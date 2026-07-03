import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useResonance } from '../context/ResonanceContext';
import { useTheme } from '../context/ThemeContext';
import { getEmotionById } from '../mock/emotions';
import { resonancePool } from '../mock/resonance';
import type { ResonanceCard } from '../types';

type TabType = 'new' | 'saved';

export function ResonancePage() {
  const [activeTab, setActiveTab] = useState<TabType>('new');
  const { resonanceItems, savedItems, toggleSave, hasResonated, isSaved, addResonance } = useResonance();
  const { theme, toggleTheme } = useTheme();
  const [rippleId, setRippleId] = useState<string | null>(null);

  const vibrate = useCallback((pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const handleResonate = (card: ResonanceCard) => {
    const isNew = !hasResonated(card.id);
    if (isNew) {
      addResonance(card);
      vibrate([20, 30, 20]);
    } else {
      vibrate(10);
    }
    setRippleId(card.id);
    setTimeout(() => setRippleId(null), 800);
  };

  const handleSave = (id: string) => {
    const currentlySaved = isSaved(id);
    toggleSave(id);
    if (!currentlySaved) {
      vibrate([15, 20, 15]);
    } else {
      vibrate(10);
    }
  };

  const displayItems = activeTab === 'new' 
    ? [...resonanceItems, ...resonancePool.filter((c) => !hasResonated(c.id) && !isSaved(c.id))].slice(0, 20)
    : savedItems;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 py-4 flex-shrink-0 flex items-center justify-between">
        <h1 className="font-serif-sc text-xl font-medium tracking-widest text-ink">
          共鸣波
        </h1>
        <button 
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full text-ink-soft hover:text-ink transition-colors"
          title={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={theme}
              initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </motion.div>
          </AnimatePresence>
        </button>
      </div>

      <div className="flex-shrink-0 px-5 pb-3">
        <div className="relative h-24 flex items-center justify-center bg-surface/50 rounded-2xl border border-border overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute w-20 h-20 rounded-full bg-amber/20 blur-md"
          />
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [0.5, 2],
                opacity: [0.6, 0],
              }}
              transition={{
                duration: 3,
                delay: i * 1,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="absolute rounded-full border border-amber/30"
              style={{ width: 60, height: 60 }}
            />
          ))}
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="relative w-8 h-8 rounded-full bg-gradient-to-br from-gold to-amber shadow-glow-amber"
          />
          <p className="absolute bottom-3 text-ink-muted text-xs tracking-wider">
            此刻，城市中有 2,847 颗心在共鸣
          </p>
        </div>
      </div>

      <div className="flex-shrink-0 px-5 pb-3">
        <div className="flex bg-surface/50 rounded-xl p-1 border border-border">
          <button
            onClick={() => setActiveTab('new')}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'new'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink-soft'
            }`}
          >
            新近共鸣
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'saved'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink-soft'
            }`}
          >
            收藏 · {savedItems.length}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-4">
        <AnimatePresence mode="popLayout">
          {displayItems.map((card, index) => (
            <ResonanceCardItem
              key={card.id}
              card={card}
              index={index}
              isResonated={hasResonated(card.id)}
              isSaved={isSaved(card.id)}
              showRipple={rippleId === card.id}
              onResonate={() => handleResonate(card)}
              onSave={() => handleSave(card.id)}
            />
          ))}
        </AnimatePresence>
        {displayItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-ink-muted">
            <p className="text-4xl mb-3">🌊</p>
            <p className="text-sm">
              {activeTab === 'new' ? '暂无共鸣心绪' : '还没有收藏的心绪'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface CardItemProps {
  card: ResonanceCard;
  index: number;
  isResonated: boolean;
  isSaved: boolean;
  showRipple: boolean;
  onResonate: () => void;
  onSave: () => void;
}

function ResonanceCardItem({ card, index, isResonated, isSaved, showRipple, onResonate, onSave }: CardItemProps) {
  const emotion = getEmotionById(card.emotionId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      layout
      className="relative bg-surface rounded-2xl border border-border p-4 shadow-card overflow-hidden"
    >
      <AnimatePresence>
        {showRipple && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0.3, opacity: 0.5 }}
                animate={{ scale: 2.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, delay: i * 0.15, ease: 'easeOut' }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div
                  className="w-full h-full rounded-full border-2"
                  style={{
                    borderColor: emotion?.color || 'rgba(240, 184, 110, 0.5)',
                  }}
                />
              </motion.div>
            ))}
            <motion.div
              initial={{ scale: 0.5, opacity: 0.4 }}
              animate={{ scale: 3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div
                className="w-full h-full rounded-full blur-md"
                style={{
                  backgroundColor: emotion?.softColor || 'rgba(240, 184, 110, 0.2)',
                }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
          style={{
            backgroundColor: emotion?.softColor,
            border: `1px solid ${emotion?.color}30`,
          }}
        >
          {card.avatarEmoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-ink font-medium text-sm">{card.nickname}</p>
            {emotion && (
              <span
                className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: emotion.softColor,
                  color: emotion.color,
                }}
              >
                {emotion.emoji} {emotion.name}
              </span>
            )}
          </div>
          <p className="text-ink-muted text-xs mt-0.5">
            {card.time} · {card.distance}
          </p>
        </div>
      </div>
      <p className="text-ink-soft text-sm leading-relaxed mb-3">
        {card.content}
      </p>
      <div className="flex items-center gap-6 pt-2 border-t border-border/50">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onResonate}
          className={`relative flex items-center gap-1.5 text-xs transition-colors ${
            isResonated ? 'text-amber' : 'text-ink-muted hover:text-ink-soft'
          }`}
        >
          <span className={isResonated ? 'animate-pulse' : ''}>💫</span>
          <span>共鸣</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onSave}
          className={`flex items-center gap-1.5 text-xs transition-colors ${
            isSaved ? 'text-amber' : 'text-ink-muted hover:text-ink-soft'
          }`}
        >
          <span>{isSaved ? '🌟' : '🔖'}</span>
          <span>{isSaved ? '已收藏' : '收藏'}</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
