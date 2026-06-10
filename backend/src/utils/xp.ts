import { Level } from '../types/enums';

const LEVEL_THRESHOLDS: Record<Level, number> = {
  [Level.BEGINNER]: 0,
  [Level.INTERMEDIATE]: 500,
  [Level.ADVANCED]: 2000,
};

export function getLevelFromXp(xp: number): Level {
  if (xp >= LEVEL_THRESHOLDS[Level.ADVANCED]) return Level.ADVANCED;
  if (xp >= LEVEL_THRESHOLDS[Level.INTERMEDIATE]) return Level.INTERMEDIATE;
  return Level.BEGINNER;
}

export function getXpForNextLevel(currentXp: number): { current: number; required: number; level: Level } {
  const currentLevel = getLevelFromXp(currentXp);
  const levels = Object.keys(LEVEL_THRESHOLDS) as Level[];
  const currentIndex = levels.indexOf(currentLevel);
  const nextLevel = levels[currentIndex + 1];

  if (!nextLevel) {
    return { current: currentXp, required: LEVEL_THRESHOLDS[Level.ADVANCED], level: Level.ADVANCED };
  }

  return {
    current: currentXp - LEVEL_THRESHOLDS[currentLevel],
    required: LEVEL_THRESHOLDS[nextLevel] - LEVEL_THRESHOLDS[currentLevel],
    level: nextLevel,
  };
}

export function getLevelFromScore(score: number): Level {
  if (score >= 80) return Level.ADVANCED;
  if (score >= 50) return Level.INTERMEDIATE;
  return Level.BEGINNER;
}

export const LEVEL_LABELS: Record<Level, string> = {
  [Level.BEGINNER]: 'Beginner',
  [Level.INTERMEDIATE]: 'Intermediate',
  [Level.ADVANCED]: 'Advanced',
};
