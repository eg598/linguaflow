import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { Lesson, Task, Question, LessonProgress } from '../models';
import { createError } from '../middleware/errorHandler';
import * as progressService from '../services/progress.service';
import { Skill } from '../types/enums';

const QUESTIONS_PER_LESSON = 25; // 5 tasks × 5 questions

export async function getLessons(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { skill, level } = req.query;
    const where: Record<string, unknown> = { isPublished: true };
    if (skill) where.skill = skill;
    if (level) where.level = level;

    const lessons = await Lesson.findAll({
      where,
      order: [['skill', 'ASC'], ['level', 'ASC'], ['order', 'ASC']],
    });

    // Attach user progress if authenticated
    let progressMap: Record<string, LessonProgress> = {};
    if (req.user) {
      const progressRows = await LessonProgress.findAll({
        where: { userId: req.user.userId },
        attributes: ['lessonId', 'score', 'isCompleted', 'completedTaskOrders', 'correctAnswers', 'currentTaskOrder', 'currentQuestionOrder'],
      });
      for (const p of progressRows) {
        progressMap[p.lessonId] = p;
      }
    }

    const data = lessons.map((l) => ({
      ...l.toJSON(),
      userProgress: progressMap[l.id] ? progressMap[l.id].toJSON() : null,
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getLessonById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const lesson = await Lesson.findByPk(req.params.id, {
      include: [
        {
          model: Task,
          as: 'tasks',
          order: [['order', 'ASC']],
          include: [
            {
              model: Question,
              as: 'questions',
              attributes: ['id', 'taskId', 'order', 'text', 'options'],
              order: [['order', 'ASC']],
            },
          ],
        },
      ],
      order: [[{ model: Task, as: 'tasks' }, 'order', 'ASC']],
    });

    if (!lesson) throw createError('Lesson not found', 404);

    let userProgress: LessonProgress | null = null;
    if (req.user) {
      userProgress = await LessonProgress.findOne({
        where: { userId: req.user.userId, lessonId: lesson.id },
      });
    }

    res.json({
      success: true,
      data: {
        ...lesson.toJSON(),
        userProgress: userProgress?.toJSON() ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getLessonProgress(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const progress = await LessonProgress.findOne({ where: { userId, lessonId: id } });

    res.json({ success: true, data: progress?.toJSON() ?? null });
  } catch (err) {
    next(err);
  }
}

export async function submitAnswer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: lessonId } = req.params;
    const { questionId, answer } = req.body as { questionId: string; answer: string };
    const userId = req.user!.userId;

    // Load question with its task and task's lesson
    const question = await Question.findByPk(questionId, {
      include: [
        {
          model: Task,
          as: 'task',
          include: [{ model: Lesson, as: 'lesson' }],
        },
      ],
    }) as (Question & { task: Task & { lesson: Lesson } }) | null;

    if (!question) throw createError('Question not found', 404);
    if (question.task.lessonId !== lessonId) throw createError('Question does not belong to this lesson', 400);

    const taskOrder = question.task.order;
    const questionOrder = question.order;
    const isCorrect = question.correctAnswer === answer;

    // Get or create progress
    const [progress] = await LessonProgress.findOrCreate({
      where: { userId, lessonId },
      defaults: {
        userId,
        lessonId,
        currentTaskOrder: taskOrder,
        currentQuestionOrder: questionOrder,
        completedTaskOrders: [],
        score: 0,
        totalQuestions: QUESTIONS_PER_LESSON,
        correctAnswers: 0,
        isCompleted: false,
        completedAt: null,
      },
    });

    // Guard: don't allow answering questions from completed tasks
    if (progress.completedTaskOrders.includes(taskOrder)) {
      res.json({
        success: true,
        data: {
          isCorrect,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
          progress: progress.toJSON(),
          xpEarned: 0,
          isLessonComplete: progress.isCompleted,
          isTaskComplete: true,
        },
      });
      return;
    }

    const newCorrect = progress.correctAnswers + (isCorrect ? 1 : 0);
    const newScore = Math.round((newCorrect / QUESTIONS_PER_LESSON) * 100);

    // Advance position
    let nextTaskOrder = taskOrder;
    let nextQuestionOrder = questionOrder + 1;
    const completedTaskOrders = [...progress.completedTaskOrders];
    let isTaskComplete = false;
    let isLessonComplete = false;

    if (nextQuestionOrder > 5) {
      isTaskComplete = true;
      if (!completedTaskOrders.includes(taskOrder)) {
        completedTaskOrders.push(taskOrder);
      }
      nextTaskOrder = taskOrder + 1;
      nextQuestionOrder = 1;

      if (completedTaskOrders.length >= 5) {
        isLessonComplete = true;
      }
    }

    await progress.update({
      currentTaskOrder: isLessonComplete ? taskOrder : nextTaskOrder,
      currentQuestionOrder: isLessonComplete ? questionOrder : nextQuestionOrder,
      completedTaskOrders,
      score: newScore,
      correctAnswers: newCorrect,
      isCompleted: isLessonComplete,
      completedAt: isLessonComplete ? new Date() : null,
    });

    // Award XP
    const xpEarned = isCorrect ? 5 : 1;
    await progressService.addXpToUser(userId, xpEarned);
    await progressService.recordActivity(userId, xpEarned);

    if (isLessonComplete) {
      const lesson = question.task.lesson;
      await progressService.addXpToUser(userId, lesson.xpReward);
      await progressService.updateSkillProgress(userId, lesson.skill as Skill, newScore);
      await progressService.recordActivity(userId, lesson.xpReward, true);
      await progressService.checkAndAwardAchievements(userId);
    }

    res.json({
      success: true,
      data: {
        isCorrect,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        progress: progress.toJSON(),
        xpEarned,
        isTaskComplete,
        isLessonComplete,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function resetProgress(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: lessonId } = req.params;
    const userId = req.user!.userId;

    await LessonProgress.destroy({ where: { userId, lessonId } });

    res.json({ success: true, data: null });
  } catch (err) {
    next(err);
  }
}
