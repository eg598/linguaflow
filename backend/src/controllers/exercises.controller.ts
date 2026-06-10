import { Request, Response, NextFunction } from 'express';
import { literal } from 'sequelize';
import { AuthRequest } from '../types';
import { Skill } from '../types/enums';
import * as progressService from '../services/progress.service';
import { createError } from '../middleware/errorHandler';
import { Lesson, Exercise, ExerciseAttempt } from '../models';

export async function getLessons(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { skill, level } = req.query;
    const where: Record<string, unknown> = { isPublished: true };
    if (skill) where.skill = skill;
    if (level) where.level = level;

    const lessons = await Lesson.findAll({
      where,
      order: [['skill', 'ASC'], ['order', 'ASC']],
      attributes: {
        include: [[
          literal(`(SELECT COUNT(*) FROM exercises WHERE exercises."lessonId" = "Lesson"."id")`),
          'exercisesCount',
        ]],
      },
    });

    const data = lessons.map((l) => {
      const json = l.toJSON() as unknown as Record<string, unknown>;
      const count = Number(json.exercisesCount) || 0;
      delete json.exercisesCount;
      return { ...json, _count: { exercises: count } };
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getLessonById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lesson = await Lesson.findByPk(req.params.id, {
      include: [
        {
          model: Exercise,
          as: 'exercises',
          where: { isPublished: true },
          required: false,
        },
      ],
      order: [[{ model: Exercise, as: 'exercises' }, 'order', 'ASC']],
    });
    if (!lesson) throw createError('Lesson not found', 404);
    res.json({ success: true, data: lesson });
  } catch (err) {
    next(err);
  }
}

export async function getExercises(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { lessonId, type, difficulty } = req.query;
    const where: Record<string, unknown> = { isPublished: true };
    if (lessonId) where.lessonId = lessonId;
    if (type) where.type = type;
    if (difficulty) where.difficulty = Number(difficulty);

    const exercises = await Exercise.findAll({
      where,
      order: [['order', 'ASC']],
      include: [{ model: Lesson, as: 'lesson', attributes: ['title', 'skill'] }],
    });
    res.json({ success: true, data: exercises });
  } catch (err) {
    next(err);
  }
}

export async function submitExercise(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { exerciseId, answer, timeSpent = 0 } = req.body;
    const userId = req.user!.userId;

    const exercise = await Exercise.findByPk(exerciseId, {
      include: [{ model: Lesson, as: 'lesson' }],
    }) as (Exercise & { lesson: Lesson }) | null;
    if (!exercise) throw createError('Exercise not found', 404);

    const content = exercise.content as Record<string, unknown>;
    const isCorrect = checkAnswer(exercise.type, content, answer);
    const score = isCorrect ? 100 : 0;
    const xpEarned = isCorrect ? exercise.xpReward : Math.floor(exercise.xpReward * 0.1);

    await ExerciseAttempt.create({ userId, exerciseId, isCorrect, score, timeSpent, xpEarned, answer });

    await progressService.addXpToUser(userId, xpEarned);
    await progressService.updateSkillProgress(userId, exercise.lesson.skill as Skill, score);
    await progressService.recordActivity(userId, xpEarned);
    await progressService.checkAndAwardAchievements(userId);

    const explanation = (content.explanation as string) || null;
    const correctAnswer = content.correctAnswer || content.answers;

    res.json({
      success: true,
      data: { isCorrect, score, xpEarned, explanation, correctAnswer },
    });
  } catch (err) {
    next(err);
  }
}

function checkAnswer(type: string, content: Record<string, unknown>, userAnswer: unknown): boolean {
  switch (type) {
    case 'MULTIPLE_CHOICE':
      return content.correctAnswer === userAnswer;
    case 'FILL_IN_BLANKS': {
      const correct = (content.answers as string[]).map((a) => a.toLowerCase().trim());
      const user = (userAnswer as string[]).map((a) => a.toLowerCase().trim());
      return correct.every((c, i) => c === user[i]);
    }
    case 'MATCH_WORDS': {
      const correctPairs = content.pairs as Array<{ left: string; right: string }>;
      const userPairs = userAnswer as Record<string, string>;
      return correctPairs.every((p) => userPairs[p.left] === p.right);
    }
    case 'READING_COMPREHENSION': {
      const correctAnswers = content.answers as Record<string, string>;
      const userAnswers = userAnswer as Record<string, string>;
      return Object.entries(correctAnswers).every(([k, v]) => userAnswers[k] === v);
    }
    default:
      return false;
  }
}
