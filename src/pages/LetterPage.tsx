import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useLetter, formatDate, getTimeLabel, isTimeReached, type LetterItem } from '../context/LetterContext';
import { useTheme } from '../context/ThemeContext';

export function LetterPage() {
  const { letters, addLetter, openLetter, isOpened } = useLetter();
  const { theme, toggleTheme } = useTheme();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();
  const maxYear = currentYear + 100;

  const [openYear, setOpenYear] = useState(String(currentYear));
  const [openMonth, setOpenMonth] = useState(String(currentMonth));
  const [openDay, setOpenDay] = useState(String(currentDay));
  const [isSealing, setIsSealing] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [openedLetter, setOpenedLetter] = useState<LetterItem | null>(null);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const parsedYear = parseInt(openYear);
  const parsedMonth = parseInt(openMonth);
  const parsedDay = parseInt(openDay);

  const yearNum = isNaN(parsedYear) ? currentYear : Math.min(Math.max(parsedYear, currentYear), maxYear);
  const monthMin = yearNum === currentYear ? currentMonth : 1;
  const monthNum = isNaN(parsedMonth) ? monthMin : Math.min(Math.max(parsedMonth, monthMin), 12);
  const maxDays = getDaysInMonth(yearNum, monthNum);
  const dayMin = (yearNum === currentYear && monthNum === currentMonth) ? currentDay : 1;
  const dayNum = isNaN(parsedDay) ? dayMin : Math.min(Math.max(parsedDay, dayMin), maxDays);

  useEffect(() => {
    if (!isNaN(parsedYear) && (parsedYear < currentYear || parsedYear > maxYear)) {
      setOpenYear(String(yearNum));
    }
  }, [parsedYear, currentYear, maxYear, yearNum]);

  useEffect(() => {
    if (!isNaN(parsedMonth) && (parsedMonth < monthMin || parsedMonth > 12)) {
      setOpenMonth(String(monthNum));
    }
  }, [parsedMonth, monthMin, monthNum]);

  useEffect(() => {
    if (!isNaN(parsedDay) && (parsedDay < dayMin || parsedDay > maxDays)) {
      setOpenDay(String(dayNum));
    }
  }, [parsedDay, dayMin, maxDays, dayNum]);

  useEffect(() => {
    if (!isNaN(parsedYear) && !isNaN(parsedDay) && parsedYear === yearNum) {
      const newMaxDays = getDaysInMonth(yearNum, monthNum);
      if (parsedDay > newMaxDays) {
        setOpenDay(String(newMaxDays));
      }
      const newDayMin = (yearNum === currentYear && monthNum === currentMonth) ? currentDay : 1;
      if (parsedDay < newDayMin) {
        setOpenDay(String(newDayMin));
      }
    }
  }, [yearNum, monthNum, parsedYear, parsedDay, currentYear, currentMonth, currentDay]);

  const isFutureDate = () => {
    const selectedDate = new Date(yearNum, monthNum - 1, dayNum);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  };

  const canSeal = title.trim().length > 0 && content.trim().length > 0 && isFutureDate();

  const handleYearChange = (value: string) => {
    if (value === '') {
      setOpenYear('');
      return;
    }
    const num = parseInt(value);
    if (isNaN(num)) return;
    const clamped = Math.min(Math.max(num, currentYear), maxYear);
    setOpenYear(String(clamped));

    const newMonthMin = clamped === currentYear ? currentMonth : 1;
    const currentMonthNum = parseInt(openMonth);
    if (!isNaN(currentMonthNum) && currentMonthNum < newMonthMin) {
      setOpenMonth(String(newMonthMin));
    }

    const newMonthNum = Math.min(Math.max(!isNaN(currentMonthNum) ? currentMonthNum : newMonthMin, newMonthMin), 12);
    const newMaxDays = getDaysInMonth(clamped, newMonthNum);
    const newDayMin = (clamped === currentYear && newMonthNum === currentMonth) ? currentDay : 1;
    const currentDayNum = parseInt(openDay);
    if (!isNaN(currentDayNum)) {
      const newDayClamped = Math.min(Math.max(currentDayNum, newDayMin), newMaxDays);
      if (newDayClamped !== currentDayNum) {
        setOpenDay(String(newDayClamped));
      }
    }
  };

  const handleMonthChange = (value: string) => {
    if (value === '') {
      setOpenMonth('');
      return;
    }
    const num = parseInt(value);
    if (isNaN(num)) return;
    const monthMin = yearNum === currentYear ? currentMonth : 1;
    const clamped = Math.min(Math.max(num, monthMin), 12);
    setOpenMonth(String(clamped));

    const newMaxDays = getDaysInMonth(yearNum, clamped);
    const newDayMin = (yearNum === currentYear && clamped === currentMonth) ? currentDay : 1;
    const currentDayNum = parseInt(openDay);
    if (!isNaN(currentDayNum)) {
      const newDayClamped = Math.min(Math.max(currentDayNum, newDayMin), newMaxDays);
      if (newDayClamped !== currentDayNum) {
        setOpenDay(String(newDayClamped));
      }
    }
  };

  const handleDayChange = (value: string) => {
    if (value === '') {
      setOpenDay('');
      return;
    }
    const num = parseInt(value);
    if (isNaN(num)) return;
    const dayMin = (yearNum === currentYear && monthNum === currentMonth) ? currentDay : 1;
    const clamped = Math.min(Math.max(num, dayMin), maxDays);
    setOpenDay(String(clamped));
  };

  const handleYearBlur = () => {
    if (isNaN(parsedYear) || openYear === '') {
      setOpenYear(String(currentYear));
    } else {
      setOpenYear(String(yearNum));
    }
  };

  const handleMonthBlur = () => {
    if (isNaN(parsedMonth) || openMonth === '') {
      setOpenMonth(String(monthMin));
    } else {
      setOpenMonth(String(monthNum));
    }
  };

  const handleDayBlur = () => {
    if (isNaN(parsedDay) || openDay === '') {
      setOpenDay(String(dayMin));
    } else {
      setOpenDay(String(dayNum));
    }
  };

  const handleSeal = () => {
    if (!canSeal || isSealing) return;
    setIsSealing(true);

    const openDate = new Date(
      yearNum,
      monthNum - 1,
      dayNum,
      0, 0, 0
    );

    setTimeout(() => {
      addLetter(title.trim(), content.trim(), openDate);
      setTitle('');
      setContent('');
      setOpenYear(String(currentYear));
      setOpenMonth(String(currentMonth));
      setOpenDay(String(currentDay));
      setIsSealing(false);
    }, 1000);
  };

  const handleLetterClick = (letter: LetterItem) => {
    if (isTimeReached(letter.openAt)) {
      if (!isOpened(letter.id)) {
        openLetter(letter.id);
      }
      setOpenedLetter(letter);
    } else {
      setShowBubble(true);
      setTimeout(() => setShowBubble(false), 2000);
    }
  };

  const sortedLetters = useMemo(() => {
    return [...letters].sort((a, b) => b.openAt - a.openAt);
  }, [letters]);

  const pendingLetters = sortedLetters.filter(l => !isTimeReached(l.openAt));
  const availableLetters = sortedLetters.filter(l => isTimeReached(l.openAt));

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      <div className="px-5 py-4 flex-shrink-0 flex items-center justify-between">
        <div>
          <h1 className="font-serif-sc text-xl font-medium tracking-widest text-ink">
            时空信件
          </h1>
          <p className="text-ink-muted text-xs mt-1">把心事交给时间，在对的时候启封</p>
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
        <div className="bg-surface rounded-2xl border border-border p-4 mb-6 shadow-card">
          <h2 className="text-ink text-sm font-medium mb-4">写一封给未来的信</h2>

          <div className="space-y-3">
            <div>
              <label className="text-ink-muted text-xs block mb-1.5">信件标题</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="给这封信起个名字..."
                className="w-full bg-elevate/60 border border-border rounded-xl px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-teal/40 transition-colors"
              />
            </div>

            <div>
              <label className="text-ink-muted text-xs block mb-1.5">开启时间</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={openYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  onBlur={handleYearBlur}
                  placeholder="年"
                  min={currentYear}
                  max={maxYear}
                  className="flex-1 bg-elevate/60 border border-border rounded-xl px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-teal/40 transition-colors text-center"
                />
                <span className="flex items-center text-ink-muted text-xs">年</span>
                <input
                  type="number"
                  value={openMonth}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  onBlur={handleMonthBlur}
                  placeholder="月"
                  min={monthMin}
                  max={12}
                  className="w-16 bg-elevate/60 border border-border rounded-xl px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-teal/40 transition-colors text-center"
                />
                <span className="flex items-center text-ink-muted text-xs">月</span>
                <input
                  type="number"
                  value={openDay}
                  onChange={(e) => handleDayChange(e.target.value)}
                  onBlur={handleDayBlur}
                  placeholder="日"
                  min={dayMin}
                  max={maxDays}
                  className="w-16 bg-elevate/60 border border-border rounded-xl px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-teal/40 transition-colors text-center"
                />
                <span className="flex items-center text-ink-muted text-xs">日</span>
              </div>
            </div>

            <div>
              <label className="text-ink-muted text-xs block mb-1.5">信件内容</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="此刻，想对未来的自己说些什么..."
                rows={4}
                className="w-full bg-elevate/60 border border-border rounded-xl px-3 py-2.5 text-sm text-ink leading-relaxed placeholder:text-ink-muted/60 focus:outline-none focus:border-teal/40 transition-colors resize-none"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              whileHover={canSeal ? { boxShadow: '0 0 30px rgba(110, 207, 184, 0.4)' } : {}}
              onClick={handleSeal}
              disabled={!canSeal || isSealing}
              className={`w-full py-3 rounded-xl text-sm font-medium tracking-widest transition-all ${
                canSeal && !isSealing
                  ? 'bg-gradient-to-r from-teal/90 to-teal text-deep'
                  : 'bg-elevate text-ink-muted cursor-not-allowed'
              }`}
            >
              {isSealing ? '已封存 ✓' : '封存信件'}
            </motion.button>
          </div>
        </div>

        <h2 className="text-ink text-sm font-medium mb-3">我的信件</h2>

        <div className="relative">
          <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-border/60"></div>

          <div className="space-y-4">
            {availableLetters.length > 0 && (
              <div className="relative">
                <p className="text-xs text-amber font-medium mb-2 pl-10">已开启</p>
                <div className="space-y-3">
                  {availableLetters.map((letter, index) => (
                    <motion.div
                      key={letter.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08, duration: 0.3 }}
                      className="relative pl-10"
                    >
                      <motion.div
                        animate={{
                          scale: [1, 1.15, 1],
                          opacity: [0.6, 1, 0.6],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="absolute left-[10px] top-5 w-4 h-4 rounded-full bg-amber shadow-[0_0_12px_rgba(251,191,36,0.6)] z-10"
                      ></motion.div>

                      <div
                        onClick={() => handleLetterClick(letter)}
                        className="relative bg-surface rounded-2xl border border-amber/30 p-4 shadow-card cursor-pointer hover:border-amber/50 transition-all group"
                      >
                        <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                          style={{
                            boxShadow: 'inset 0 0 30px rgba(251, 191, 36, 0.1)',
                          }}
                        ></div>
                        <div className="relative z-10">
                          <div className="flex items-start gap-3">
                            <div className="text-2xl flex-shrink-0">📭</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <p className="text-ink font-medium text-sm truncate">{letter.title}</p>
                                <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0 bg-amber/15 text-amber">
                                  已开启
                                </span>
                              </div>
                              <p className="text-ink-muted text-xs mb-1">
                                {getTimeLabel(letter.openAt)} · 给{formatDate(letter.openAt)}的自己
                              </p>
                              <p className="text-ink-muted text-xs">
                                {formatDate(letter.sealedAt)} 封存 · {formatDate(letter.openAt)} 开启
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {pendingLetters.length > 0 && (
              <div className="relative">
                <p className="text-xs text-teal font-medium mb-2 pl-10">等待中</p>
                <div className="space-y-3">
                  {pendingLetters.map((letter, index) => (
                    <motion.div
                      key={letter.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: (availableLetters.length + index) * 0.08, duration: 0.3 }}
                      className="relative pl-10"
                    >
                      <div className="absolute left-[13px] top-5 w-3 h-3 rounded-full bg-teal/60 z-10 border-2 border-surface"></div>

                      <div className="relative">
                        <div
                          onClick={() => handleLetterClick(letter)}
                          className="bg-surface rounded-2xl border border-border p-4 shadow-card cursor-pointer hover:border-teal/40 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <div className="text-2xl flex-shrink-0">📬</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <p className="text-ink font-medium text-sm truncate">{letter.title}</p>
                                <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0 bg-teal/15 text-teal">
                                  等待中
                                </span>
                              </div>
                              <p className="text-ink-muted text-xs mb-1">
                                {getTimeLabel(letter.openAt)} · 给{formatDate(letter.openAt)}的自己
                              </p>
                              <p className="text-ink-muted text-xs">
                                {formatDate(letter.sealedAt)} 封存 · {formatDate(letter.openAt)} 开启
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {letters.length === 0 && (
              <div className="text-center py-12 pl-10">
                <div className="text-4xl mb-3">✉️</div>
                <p className="text-ink-muted text-sm">还没有信件，给未来的自己写一封吧</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showBubble && (
          <div
            style={{
              position: 'absolute',
              top: '33%',
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              zIndex: 50,
              pointerEvents: 'none',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              style={{ pointerEvents: 'auto' }}
            >
              <div className="relative bg-teal text-white rounded-2xl px-6 py-4 shadow-glow-teal">
                <p className="text-white text-sm font-medium whitespace-nowrap">暂时还未到时间呢，再耐心等等吧～</p>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-teal rotate-45"></div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {openedLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-deep/80 backdrop-blur-sm z-50 flex items-center justify-center px-6"
            onClick={() => setOpenedLetter(null)}
          >
            <motion.div
              initial={{ scale: 0.8, rotateY: -90, opacity: 0 }}
              animate={{ scale: 1, rotateY: 0, opacity: 1 }}
              exit={{ scale: 0.8, rotateY: 90, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-surface rounded-2xl border border-amber/40 p-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber/20 via-amber/60 to-amber/20"></div>
                
                <div className="absolute inset-0 opacity-5 pointer-events-none"
                  style={{
                    backgroundImage: `radial-gradient(circle at 20% 30%, rgba(251,191,36,0.8) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(251,191,36,0.6) 0%, transparent 50%)`,
                  }}
                ></div>

                <div className="relative z-10">
                  <div className="text-center mb-5">
                    <motion.div
                      animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="text-5xl mb-3"
                    >
                      💌
                    </motion.div>
                    <h3 className="font-serif-sc text-lg text-ink tracking-wider">
                      {openedLetter.title}
                    </h3>
                    <p className="text-ink-muted text-xs mt-1">
                      {formatDate(openedLetter.sealedAt)} 封存 · {formatDate(openedLetter.openAt)} 开启
                    </p>
                  </div>

                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="border-t border-border/60 pt-5"
                  >
                    <p className="text-ink text-sm leading-relaxed whitespace-pre-wrap">
                      {openedLetter.content}
                    </p>
                  </motion.div>

                  <div className="mt-6 pt-4 border-t border-border/60 text-right">
                    <p className="text-ink-muted text-xs">—— 来自过去的你</p>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setOpenedLetter(null)}
                    className="w-full mt-5 py-2.5 rounded-xl text-sm font-medium bg-amber/15 text-amber hover:bg-amber/25 transition-colors"
                  >
                    收起信件
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
