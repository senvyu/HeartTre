import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useFootprint } from '../context/FootprintContext';
import { useTheme } from '../context/ThemeContext';
import { getEmotionById } from '../mock/emotions';
import { footprintData } from '../mock/timeline';

export function FootprintPage() {
  const { footprints } = useFootprint();
  const { theme, toggleTheme } = useTheme();

  const displayItems = footprints.length > 0 ? footprints : footprintData.map((item) => ({
    id: item.id,
    emotionId: item.emotionId,
    content: item.content,
    timestamp: 0,
    dateLabel: item.date,
    timeLabel: item.time,
  }));

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 py-4 flex-shrink-0 flex items-center justify-between">
        <div>
          <h1 className="font-serif-sc text-xl font-medium tracking-widest text-ink">
            情绪足迹
          </h1>
          <p className="text-ink-muted text-xs mt-1">记录每一颗心走过的痕迹</p>
        </div>
        <button 
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full text-ink-soft hover:text-ink transition-colors flex-shrink-0"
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

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <AnimatePresence mode="popLayout">
          <div className="relative pl-6">
            <div className="absolute left-[7px] top-1 bottom-0 w-px bg-border" />

            {displayItems.map((item, index) => {
              const emotion = getEmotionById(item.emotionId);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.08, duration: 0.3 }}
                  layout
                  className="relative pb-6 last:pb-0"
                >
                  <div
                    className="absolute -left-6 top-1 w-4 h-4 rounded-full flex items-center justify-center text-[10px] z-10"
                    style={{
                      backgroundColor: emotion?.color,
                      boxShadow: `0 0 12px ${emotion?.color}80`,
                    }}
                  >
                    {emotion?.emoji}
                  </div>

                  <div className="bg-surface rounded-2xl border border-border p-4 shadow-card ml-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-ink text-sm font-medium">{item.dateLabel}</span>
                      <span className="text-ink-muted text-xs">{item.timeLabel}</span>
                    </div>
                    <div className="mb-2">
                      <span
                        className="inline-block text-xs px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: emotion?.softColor,
                          color: emotion?.color,
                        }}
                      >
                        {emotion?.emoji} {emotion?.name}
                      </span>
                    </div>
                    <p className="text-ink-soft text-sm leading-relaxed">
                      {item.content}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>

        {displayItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-ink-muted">
            <p className="text-4xl mb-3">🌱</p>
            <p className="text-sm">还没有足迹</p>
            <p className="text-xs mt-1">去放流你的第一份心绪吧</p>
          </div>
        )}
      </div>
    </div>
  );
}
