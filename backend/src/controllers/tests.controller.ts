import { Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { AuthRequest } from '../types';
import { Skill } from '../types/enums';
import { getLevelFromScore } from '../utils/xp';
import * as progressService from '../services/progress.service';
import { PlacementQuestion, TestResult, User } from '../models';

export async function getPlacementQuestions(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const questions = await PlacementQuestion.findAll({
      order: [['skill', 'ASC'], ['order', 'ASC']],
    });
    res.json({ success: true, data: questions });
  } catch (err) {
    next(err);
  }
}

export async function submitPlacementTest(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { answers } = req.body as { answers: Array<{ questionId: string; answer: string }> };
    const userId = req.user!.userId;

    const questions = await PlacementQuestion.findAll({
      where: { id: { [Op.in]: answers.map((a) => a.questionId) } },
    });

    const skillScores: Record<Skill, { correct: number; total: number }> = {
      [Skill.VOCABULARY]: { correct: 0, total: 0 },
      [Skill.GRAMMAR]: { correct: 0, total: 0 },
      [Skill.READING]: { correct: 0, total: 0 },
      [Skill.LISTENING]: { correct: 0, total: 0 },
    };

    for (const answer of answers) {
      const question = questions.find((q) => q.id === answer.questionId);
      if (!question) continue;
      skillScores[question.skill].total++;
      if (question.correctAnswer === answer.answer) {
        skillScores[question.skill].correct++;
      }
    }

    const scores = {
      vocabulary: skillScores[Skill.VOCABULARY].total
        ? (skillScores[Skill.VOCABULARY].correct / skillScores[Skill.VOCABULARY].total) * 100
        : 0,
      grammar: skillScores[Skill.GRAMMAR].total
        ? (skillScores[Skill.GRAMMAR].correct / skillScores[Skill.GRAMMAR].total) * 100
        : 0,
      reading: skillScores[Skill.READING].total
        ? (skillScores[Skill.READING].correct / skillScores[Skill.READING].total) * 100
        : 0,
      listening: skillScores[Skill.LISTENING].total
        ? (skillScores[Skill.LISTENING].correct / skillScores[Skill.LISTENING].total) * 100
        : 0,
    };

    const overallScore = (scores.vocabulary + scores.grammar + scores.reading + scores.listening) / 4;
    const level = getLevelFromScore(overallScore);
    const xpEarned = Math.floor(overallScore * 2);

    await Promise.all([
      TestResult.create({
        userId,
        type: 'placement',
        vocabularyScore: scores.vocabulary,
        grammarScore: scores.grammar,
        readingScore: scores.reading,
        listeningScore: scores.listening,
        overallScore,
        level,
        xpEarned,
      }),
      User.update({ level, placementDone: true }, { where: { id: userId } }),
      progressService.addXpToUser(userId, xpEarned),
    ]);

    await Promise.all(
      Object.entries(scores).map(([skill, score]) =>
        progressService.updateSkillProgress(userId, skill.toUpperCase() as Skill, score)
      )
    );

    await progressService.recordActivity(userId, xpEarned);
    await progressService.checkAndAwardAchievements(userId);

    const questionsWithAnswers = questions.map((q) => ({
      ...q.toJSON(),
      userAnswer: answers.find((a) => a.questionId === q.id)?.answer,
      isCorrect: answers.find((a) => a.questionId === q.id)?.answer === q.correctAnswer,
    }));

    res.json({
      success: true,
      data: { scores, overallScore, level, xpEarned, questions: questionsWithAnswers },
    });
  } catch (err) {
    next(err);
  }
}

export async function getTestResults(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const results = await TestResult.findAll({
      where: { userId: req.user!.userId },
      order: [['completedAt', 'DESC']],
    });
    res.json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
}
