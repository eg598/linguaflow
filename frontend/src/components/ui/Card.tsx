import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className, hover = false, glass = true, onClick, padding = 'md' }: CardProps) {
  const base = 'rounded-2xl border transition-all duration-200';
  const glassStyle = glass ? 'bg-white/5 border-white/10 backdrop-blur-sm' : 'bg-dark-300 border-white/5';
  const hoverStyle = hover ? 'hover:border-primary-500/40 hover:bg-white/8 cursor-pointer' : '';
  const paddings = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' };

  const Comp = onClick ? motion.div : 'div';
  const motionProps = onClick ? { whileHover: { scale: 1.01 }, whileTap: { scale: 0.99 } } : {};

  return (
    <Comp
      className={cn(base, glassStyle, hoverStyle, paddings[padding], className)}
      onClick={onClick}
      {...motionProps}
    >
      {children}
    </Comp>
  );
}
