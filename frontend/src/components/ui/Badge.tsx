import React from 'react';
import { cn } from '../../utils';
import { Level, Skill, LEVEL_LABELS, SKILL_LABELS } from '../../types';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, variant = 'default', size = 'md', className }: BadgeProps) {
  const variants = {
    default: 'bg-white/10 text-white/70 border-white/10',
    success: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    danger: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    purple: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
  };
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-xs px-2.5 py-1' };

  return (
    <span className={cn('inline-flex items-center gap-1 font-medium rounded-full border', variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  const colors: Record<Level, BadgeProps['variant']> = {
    BEGINNER: 'default',
    INTERMEDIATE: 'success',
    ADVANCED: 'purple',
  };
  return <Badge variant={colors[level]}>{LEVEL_LABELS[level]}</Badge>;
}

export function SkillBadge({ skill }: { skill: Skill }) {
  const colors: Record<Skill, BadgeProps['variant']> = {
    VOCABULARY: 'purple',
    GRAMMAR: 'info',
    READING: 'success',
    LISTENING: 'warning',
  };
  return <Badge variant={colors[skill]}>{SKILL_LABELS[skill]}</Badge>;
}
