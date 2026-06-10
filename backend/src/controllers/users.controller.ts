import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../types';
import { createError } from '../middleware/errorHandler';
import { User, SkillProgress, UserAchievement, Achievement, ExerciseAttempt } from '../models';

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const [user, attemptCount] = await Promise.all([
      User.findByPk(userId, {
        attributes: { exclude: ['password'] },
        include: [
          { model: SkillProgress, as: 'skillProgress' },
          {
            model: UserAchievement,
            as: 'achievements',
            include: [{ model: Achievement, as: 'achievement' }],
          },
        ],
        order: [[{ model: UserAchievement, as: 'achievements' }, 'earnedAt', 'DESC']],
      }),
      ExerciseAttempt.count({ where: { userId } }),
    ]);
    if (!user) throw createError('User not found', 404);
    const data = { ...user.toJSON(), _count: { exerciseAttempts: attemptCount } };
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { name, avatar, currentPassword, newPassword } = req.body;
    const updateData: Record<string, unknown> = {};

    if (name) updateData.name = name;
    if (avatar) updateData.avatar = avatar;

    if (newPassword) {
      const user = await User.findByPk(userId);
      if (!user) throw createError('User not found', 404);
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) throw createError('Current password is incorrect', 400);
      updateData.password = await bcrypt.hash(newPassword, 12);
    }

    await User.update(updateData, { where: { id: userId } });
    const updated = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'avatar', 'level', 'xp', 'streak'],
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
