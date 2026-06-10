import { Op } from 'sequelize';
import { User, SkillProgress, UserActivity, TestResult, Achievement, UserAchievement, ExerciseAttempt } from '../models';
import { getLevelFromXp, getLevelFromScore } from '../utils/xp';
import { Skill } from '../types/enums';

export async function getProgress(userId: string) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [user, skillProgressRows, recentActivity, testHistory] = await Promise.all([
    User.findByPk(userId, { attributes: ['xp', 'level', 'streak'] }),
    SkillProgress.findAll({ where: { userId } }),
    UserActivity.findAll({
      where: { userId },
      order: [['date', 'DESC']],
      limit: 30,
    }),
    TestResult.findAll({
      where: { userId },
      order: [['completedAt', 'DESC']],
      limit: 5,
    }),
  ]);

  const weeklyXp = await buildWeeklyXp(userId);

  return {
    user: user?.toJSON(),
    skillProgress: skillProgressRows.map((r) => r.toJSON()),
    recentActivity: recentActivity.map((r) => r.toJSON()),
    testHistory: testHistory.map((r) => r.toJSON()),
    weeklyXp,
  };
}

async function buildWeeklyXp(userId: string) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const activities = await UserActivity.findAll({
    where: { userId, date: { [Op.gte]: sevenDaysAgo } },
    order: [['date', 'ASC']],
  });

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const activity = activities.find(
      (a) => (a.date as unknown as string).toString().split('T')[0] === dateStr
    );
    return { date: dateStr, xp: activity?.xpEarned ?? 0, lessons: activity?.lessonsCompleted ?? 0 };
  });
}

export async function recordActivity(userId: string, xpEarned: number, lessonCompleted = false): Promise<void> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [activity, created] = await UserActivity.findOrCreate({
    where: { userId, date: today },
    defaults: { userId, date: today, xpEarned: 0, exercisesDone: 0, lessonsCompleted: 0, timeSpent: 0 },
  });

  if (created) {
    await activity.update({ xpEarned, exercisesDone: 1, lessonsCompleted: lessonCompleted ? 1 : 0 });
  } else {
    await activity.increment({
      xpEarned,
      exercisesDone: 1,
      ...(lessonCompleted && { lessonsCompleted: 1 }),
    });
  }

  await updateStreak(userId);
}

async function updateStreak(userId: string): Promise<void> {
  const user = await User.findByPk(userId, { attributes: ['id', 'streak', 'lastActiveDate'] });
  if (!user) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
  if (lastActive) lastActive.setHours(0, 0, 0, 0);

  if (!lastActive) {
    await user.update({ streak: 1, lastActiveDate: today });
  } else {
    const diffDays = Math.round((today.getTime() - lastActive.getTime()) / 86_400_000);
    if (diffDays === 1) {
      await user.increment('streak');
      await user.update({ lastActiveDate: today });
    } else if (diffDays > 1) {
      await user.update({ streak: 1, lastActiveDate: today });
    }
    // diffDays === 0 → same day, no change
  }
}

export async function updateSkillProgress(userId: string, skill: Skill, scoreChange: number): Promise<void> {
  const [sp, created] = await SkillProgress.findOrCreate({
    where: { userId, skill },
    defaults: { userId, skill, score: scoreChange, level: getLevelFromScore(scoreChange), totalXp: scoreChange },
  });

  if (!created) {
    const newScore = Math.min(100, sp.score * 0.8 + scoreChange * 0.2);
    await sp.update({ score: newScore, level: getLevelFromScore(newScore) });
    await sp.increment('totalXp', { by: Math.round(scoreChange) });
  }
}

export async function addXpToUser(userId: string, xp: number): Promise<number> {
  await User.increment('xp', { by: xp, where: { id: userId } });
  const user = await User.findByPk(userId, { attributes: ['xp'] });
  const newXp = user?.xp ?? 0;
  await User.update({ level: getLevelFromXp(newXp) }, { where: { id: userId } });
  return newXp;
}

export async function checkAndAwardAchievements(userId: string): Promise<{ type: string; name: string; icon: string }[]> {
  const [user, allAchievements, earnedRows, attemptCount, skillProgressRows] = await Promise.all([
    User.findByPk(userId, { attributes: ['xp', 'streak'] }),
    Achievement.findAll(),
    UserAchievement.findAll({ where: { userId }, attributes: ['achievementId'] }),
    ExerciseAttempt.count({ where: { userId } }),
    SkillProgress.findAll({ where: { userId } }),
  ]);

  if (!user) return [];

  const earnedIds = new Set(earnedRows.map((r) => r.achievementId));
  const newlyEarned: { type: string; name: string; icon: string }[] = [];

  for (const achievement of allAchievements) {
    if (earnedIds.has(achievement.id)) continue;
    const cond = achievement.condition;

    let earned = false;
    if (typeof cond.xp === 'number' && user.xp >= cond.xp) earned = true;
    if (typeof cond.streak === 'number' && user.streak >= cond.streak) earned = true;
    if (typeof cond.exercisesCompleted === 'number' && attemptCount >= cond.exercisesCompleted) earned = true;
    if (cond.skillLevel === 'ADVANCED' && skillProgressRows.some((sp) => sp.level === 'ADVANCED')) earned = true;
    if (cond.allSkillsIntermediate) {
      const intermediate = ['INTERMEDIATE', 'ADVANCED'];
      earned = skillProgressRows.length === 4 && skillProgressRows.every((sp) => intermediate.includes(sp.level));
    }

    if (earned) {
      await UserAchievement.create({ userId, achievementId: achievement.id });
      if (achievement.xpReward > 0) await addXpToUser(userId, achievement.xpReward);
      newlyEarned.push({ type: achievement.type, name: achievement.name, icon: achievement.icon });
    }
  }

  return newlyEarned;
}
