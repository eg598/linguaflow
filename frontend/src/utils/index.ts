import { Level, LEVEL_XP } from '../types';

export function getXpProgress(xp: number, level: Level): { current: number; required: number; percentage: number } {
  const levels = Object.keys(LEVEL_XP) as Level[];
  const currentIdx = levels.indexOf(level);
  const currentThreshold = LEVEL_XP[level];
  const nextLevel = levels[currentIdx + 1];

  if (!nextLevel) return { current: xp - currentThreshold, required: 1000, percentage: 100 };

  const nextThreshold = LEVEL_XP[nextLevel];
  const current = xp - currentThreshold;
  const required = nextThreshold - currentThreshold;
  return { current, required, percentage: Math.min(100, Math.floor((current / required) * 100)) };
}

export function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
}

export function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-500/20 border-green-500/30';
  if (score >= 60) return 'bg-yellow-500/20 border-yellow-500/30';
  if (score >= 40) return 'bg-orange-500/20 border-orange-500/30';
  return 'bg-red-500/20 border-red-500/30';
}

export function getDifficultyLabel(difficulty: number): string {
  const labels = ['', 'Beginner', 'Elementary', 'Intermediate', 'Upper-Intermediate', 'Advanced'];
  return labels[difficulty] || 'Unknown';
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
