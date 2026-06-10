import { Request, Response, NextFunction } from 'express';
import { literal } from 'sequelize';
import { createError } from '../middleware/errorHandler';
import { User, Lesson, Exercise } from '../models';

export async function getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [totalUsers, totalLessons, totalExercises, recentUsers] = await Promise.all([
      User.count(),
      Lesson.count(),
      Exercise.count(),
      User.findAll({
        order: [['createdAt', 'DESC']],
        limit: 5,
        attributes: ['id', 'name', 'email', 'level', 'xp', 'createdAt'],
      }),
    ]);
    res.json({ success: true, data: { totalUsers, totalLessons, totalExercises, recentUsers } });
  } catch (err) {
    next(err);
  }
}

export async function getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.findAll({
        offset,
        limit,
        attributes: {
          exclude: ['password'],
          include: [[
            literal(`(SELECT COUNT(*) FROM exercise_attempts WHERE exercise_attempts."userId" = "User"."id")`),
            'exerciseAttemptsCount',
          ]],
        },
        order: [['createdAt', 'DESC']],
      }),
      User.count(),
    ]);

    const data = users.map((u) => {
      const json = u.toJSON() as unknown as Record<string, unknown>;
      const count = Number(json.exerciseAttemptsCount) || 0;
      delete json.exerciseAttemptsCount;
      return { ...json, _count: { exerciseAttempts: count } };
    });

    res.json({ success: true, data: { users: data, total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
}

export async function createLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lesson = await Lesson.create(req.body);
    res.status(201).json({ success: true, data: lesson });
  } catch (err) {
    next(err);
  }
}

export async function updateLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [count] = await Lesson.update(req.body, { where: { id: req.params.id } });
    if (count === 0) throw createError('Lesson not found', 404);
    const lesson = await Lesson.findByPk(req.params.id);
    res.json({ success: true, data: lesson });
  } catch (err) {
    next(err);
  }
}

export async function deleteLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const count = await Lesson.destroy({ where: { id: req.params.id } });
    if (count === 0) throw createError('Lesson not found', 404);
    res.json({ success: true, message: 'Lesson deleted' });
  } catch (err) {
    next(err);
  }
}

export async function createExercise(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const exercise = await Exercise.create(req.body);
    res.status(201).json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
}

export async function updateExercise(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [count] = await Exercise.update(req.body, { where: { id: req.params.id } });
    if (count === 0) throw createError('Exercise not found', 404);
    const exercise = await Exercise.findByPk(req.params.id);
    res.json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
}

export async function deleteExercise(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const count = await Exercise.destroy({ where: { id: req.params.id } });
    if (count === 0) throw createError('Exercise not found', 404);
    res.json({ success: true, message: 'Exercise deleted' });
  } catch (err) {
    next(err);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role } = req.body;
    if (!['USER', 'ADMIN'].includes(role)) throw createError('Invalid role', 400);
    const [count] = await User.update({ role }, { where: { id: req.params.id } });
    if (count === 0) throw createError('User not found', 404);
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'role'],
    });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
