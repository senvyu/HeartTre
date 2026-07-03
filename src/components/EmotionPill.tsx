import { motion } from 'framer-motion';
import type { Emotion } from '../types';

interface EmotionPillProps {
  emotion: Emotion;
  selected?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: 'sm' | 'md';
}

export function EmotionPill({ emotion, selected = false, onClick, size = 'md' }: EmotionPillProps) {
  const sizeClasses = size === 'sm'
    ? 'px-2.5 py-1 text-xs gap-1'
    : 'px-3.5 py-2 text-sm gap-1.5';

  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.04 }}
      onClick={onClick}
      className={`flex items-center ${sizeClasses} rounded-full border transition-all duration-300 ${
        selected
          ? 'border-transparent'
          : 'border-border bg-elevate/50 text-ink-soft hover:border-border/80'
      }`}
      style={{
        backgroundColor: selected ? emotion.softColor : undefined,
        borderColor: selected ? emotion.color + '60' : undefined,
        color: selected ? emotion.color : undefined,
      }}
    >
      <span className={size === 'sm' ? 'text-sm' : 'text-base'}>{emotion.emoji}</span>
      <span className="font-medium">{emotion.name}</span>
    </motion.button>
  );
}
