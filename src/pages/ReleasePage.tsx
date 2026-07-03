import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { emotions, getEmotionById } from '../mock/emotions';
import { getRandomResonance } from '../mock/resonance';
import { EmotionPill } from '../components/EmotionPill';
import { Modal } from '../components/Modal';
import { useResonance } from '../context/ResonanceContext';
import { useFootprint } from '../context/FootprintContext';
import { useTheme } from '../context/ThemeContext';
import { FlowEffect } from '../particles/FlowEffect';
import { GatherEffect } from '../particles/GatherEffect';
import { BurstEffect } from '../particles/BurstEffect';
import type { EmotionId, ResonanceCard } from '../types';

type ReleasePhase = 'idle' | 'ripple' | 'gather' | 'card' | 'detail';

export function ReleasePage() {
  const { addResonance } = useResonance();
  const { addFootprint } = useFootprint();
  const { theme, toggleTheme } = useTheme();
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionId | null>(null);
  const [content, setContent] = useState('');
  const [phase, setPhase] = useState<ReleasePhase>('idle');
  const [resonanceCard, setResonanceCard] = useState<ResonanceCard | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  
  const pressTimerRef = useRef<number | null>(null);
  const progressIntervalRef = useRef<number | null>(null);
  const pressStartTimeRef = useRef(0);
  const effectCanvasRef = useRef<HTMLCanvasElement>(null);
  const flowEffectRef = useRef<FlowEffect | null>(null);
  const gatherEffectRef = useRef<GatherEffect | null>(null);
  const burstEffectRef = useRef<BurstEffect | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const LONG_PRESS_DURATION = 1200;

  const canRelease = selectedEmotion && content.trim().length > 0;

  const particles = useMemo(() => {
    return [...Array(25)].map((_, i) => {
      const colorIndex = i % 3;
      const color = colorIndex === 0 
        ? 'rgba(251, 191, 36, 0.95)' 
        : colorIndex === 1 
          ? 'rgba(240, 184, 110, 0.9)' 
          : 'rgba(217, 119, 6, 0.85)';
      const glowColor = colorIndex === 0 
        ? 'rgba(251, 191, 36, 0.8)' 
        : colorIndex === 1 
          ? 'rgba(240, 184, 110, 0.7)' 
          : 'rgba(217, 119, 6, 0.6)';
      return {
        id: i,
        size: 4 + Math.random() * 6,
        delay: i * 0.2,
        duration: 2 + Math.random() * 2,
        spread: 70 + Math.random() * 90,
        angle: (Math.PI * 2 * i) / 25 + Math.random() * 0.4,
        color,
        glowColor,
        glow: 6 + Math.random() * 10,
      };
    });
  }, []);

  const bgParticles = useMemo(() => {
    return [...Array(30)].map((_, i) => {
      const colorIndex = i % 3;
      const color = colorIndex === 0 
        ? 'rgba(251, 191, 36, 0.6)' 
        : colorIndex === 1 
          ? 'rgba(240, 184, 110, 0.5)' 
          : 'rgba(217, 119, 6, 0.45)';
      const glowColor = colorIndex === 0 
        ? 'rgba(251, 191, 36, 0.5)' 
        : colorIndex === 1 
          ? 'rgba(240, 184, 110, 0.4)' 
          : 'rgba(217, 119, 6, 0.35)';
      return {
        id: i,
        size: 2 + Math.random() * 3,
        left: 5 + Math.random() * 90,
        top: 10 + Math.random() * 80,
        delay: Math.random() * 4,
        duration: 3.5 + Math.random() * 2.5,
        maxOpacity: 0.3 + Math.random() * 0.4,
        color,
        glowColor,
        glow: 3 + Math.random() * 5,
      };
    });
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return '凌晨好';
    if (hour < 12) return '早上好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    if (hour < 22) return '晚上好';
    return '夜深了';
  };

  const getDateStr = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${month}月${day}日 · ${weekdays[now.getDay()]}`;
  };

  const vibrate = useCallback((pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const triggerRelease = useCallback(() => {
    if (!canRelease || !selectedEmotion) return;
    vibrate([30, 50, 30]);
    
    addFootprint(selectedEmotion, content.trim());
    
    const emotion = getEmotionById(selectedEmotion);
    
    // 触发放流粒子特效
    if (effectCanvasRef.current && buttonRef.current && emotion) {
      const btnRect = buttonRef.current.getBoundingClientRect();
      const canvasRect = effectCanvasRef.current.getBoundingClientRect();
      const sourceX = btnRect.left - canvasRect.left + btnRect.width / 2;
      const sourceY = btnRect.top - canvasRect.top + btnRect.height / 2;
      
      if (flowEffectRef.current) {
        flowEffectRef.current.stop();
      }
      if (gatherEffectRef.current) {
        gatherEffectRef.current.stop();
      }
      
      flowEffectRef.current = new FlowEffect(effectCanvasRef.current, {
        color: emotion.color,
        sourceX,
        sourceY,
      });
      
      flowEffectRef.current.start();
    }
    
    setPhase('ripple');

    setTimeout(() => {
      const card = getRandomResonance();
      setResonanceCard(card);
      setPhase('gather');
    }, 2200);

    setTimeout(() => {
      setPhase('card');
    }, 3600);
  }, [canRelease, selectedEmotion, content, vibrate, addFootprint]);

  const handlePressStart = useCallback(() => {
    if (!canRelease || phase !== 'idle') return;
    
    setIsPressing(true);
    setPressProgress(0);
    pressStartTimeRef.current = Date.now();
    vibrate(10);

    progressIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - pressStartTimeRef.current;
      const progress = Math.min(elapsed / LONG_PRESS_DURATION, 1);
      setPressProgress(progress);
      
      if (progress >= 0.3 && progress < 0.32) {
        vibrate(15);
      }
      if (progress >= 0.6 && progress < 0.62) {
        vibrate(15);
      }
      if (progress >= 0.9 && progress < 0.92) {
        vibrate(20);
      }
    }, 16);

    pressTimerRef.current = window.setTimeout(() => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setIsPressing(false);
      setPressProgress(0);
      triggerRelease();
    }, LONG_PRESS_DURATION);
  }, [canRelease, phase, vibrate, triggerRelease]);

  const handlePressEnd = useCallback(() => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    if (isPressing && pressProgress < 1) {
      vibrate(5);
    }
    setIsPressing(false);
    setPressProgress(0);
  }, [isPressing, pressProgress, vibrate]);

  const handleViewDetail = () => {
    setShowDetail(true);
  };

  const handleLater = () => {
    resetToIdle();
  };

  const handleAcceptResonance = () => {
    if (resonanceCard) {
      addResonance(resonanceCard);
    }
    setShowDetail(false);
    resetToIdle();
  };

  const resetToIdle = () => {
    setPhase('idle');
    setSelectedEmotion(null);
    setContent('');
    setResonanceCard(null);
    setShowDetail(false);
  };

  const handleEmotionSelect = useCallback((emotionId: EmotionId, element?: HTMLElement) => {
    setSelectedEmotion(emotionId);
    
    const emotion = getEmotionById(emotionId);
    if (emotion && effectCanvasRef.current && element && phase === 'idle') {
      const btnRect = element.getBoundingClientRect();
      const canvasRect = effectCanvasRef.current.getBoundingClientRect();
      const x = btnRect.left - canvasRect.left + btnRect.width / 2;
      const y = btnRect.top - canvasRect.top + btnRect.height / 2;
      
      if (!burstEffectRef.current) {
        burstEffectRef.current = new BurstEffect(effectCanvasRef.current);
      }
      
      burstEffectRef.current.burst({
        color: emotion.color,
        x,
        y,
        count: 16,
        spread: 1.3,
        duration: 700,
      });
    }
  }, [phase]);

  const currentEmotion = selectedEmotion ? getEmotionById(selectedEmotion) : null;
  const cardEmotion = resonanceCard ? getEmotionById(resonanceCard.emotionId) : null;

  useEffect(() => {
    if (phase === 'gather' && resonanceCard && cardEmotion && effectCanvasRef.current) {
      const canvasRect = effectCanvasRef.current.getBoundingClientRect();
      const targetX = canvasRect.width / 2;
      const targetY = canvasRect.height * 0.42;
      
      if (gatherEffectRef.current) {
        gatherEffectRef.current.stop();
      }
      if (flowEffectRef.current) {
        flowEffectRef.current.stop();
      }
      
      gatherEffectRef.current = new GatherEffect(effectCanvasRef.current, {
        color: cardEmotion.color,
        targetX,
        targetY,
      });
      
      gatherEffectRef.current.start();
    }
    
    if (phase === 'card' && gatherEffectRef.current) {
      // 卡片阶段：让汇聚效果自然淡出
      setTimeout(() => {
        if (gatherEffectRef.current) {
          gatherEffectRef.current.stop();
        }
      }, 1500);
    }
    
    if (phase === 'idle') {
      if (gatherEffectRef.current) {
        gatherEffectRef.current.stop();
      }
      if (flowEffectRef.current) {
        flowEffectRef.current.stop();
      }
    }
  }, [phase, resonanceCard, cardEmotion]);

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) {
        clearTimeout(pressTimerRef.current);
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      if (flowEffectRef.current) {
        flowEffectRef.current.stop();
      }
      if (gatherEffectRef.current) {
        gatherEffectRef.current.stop();
      }
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      <canvas
        ref={effectCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <svg viewBox="0 0 400 800" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="bgGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.1)" />
              <stop offset="40%" stopColor="rgba(240, 184, 110, 0.06)" />
              <stop offset="100%" stopColor="rgba(240, 184, 110, 0)" />
            </radialGradient>
          </defs>
          <motion.rect
            width="400"
            height="800"
            fill="url(#bgGlow)"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="200"
            cy="360"
            r="60"
            fill="none"
            stroke="rgba(251, 191, 36, 0.18)"
            strokeWidth="1.5"
            animate={{ r: [60, 380, 60], opacity: [0, 0.25, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="200"
            cy="360"
            r="60"
            fill="none"
            stroke="rgba(240, 184, 110, 0.15)"
            strokeWidth="1"
            animate={{ r: [60, 380, 60], opacity: [0, 0.22, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
          <motion.circle
            cx="200"
            cy="360"
            r="60"
            fill="none"
            stroke="rgba(217, 119, 6, 0.12)"
            strokeWidth="1"
            animate={{ r: [60, 380, 60], opacity: [0, 0.18, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
          <motion.circle
            cx="200"
            cy="360"
            r="60"
            fill="none"
            stroke="rgba(251, 191, 36, 0.1)"
            strokeWidth="0.8"
            animate={{ r: [60, 380, 60], opacity: [0, 0.15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          />
          <motion.circle
            cx="200"
            cy="360"
            r="60"
            fill="none"
            stroke="rgba(240, 184, 110, 0.08)"
            strokeWidth="0.6"
            animate={{ r: [60, 380, 60], opacity: [0, 0.12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />
          <motion.circle
            cx="200"
            cy="360"
            r="60"
            fill="none"
            stroke="rgba(217, 119, 6, 0.06)"
            strokeWidth="0.5"
            animate={{ r: [60, 380, 60], opacity: [0, 0.1, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2.5 }}
          />
          <motion.path
            d="M 200 30 Q 250 60 280 120 Q 310 180 290 260 Q 270 340 300 420 Q 330 500 290 580 Q 250 660 200 720 Q 150 660 110 580 Q 70 500 100 420 Q 130 340 110 260 Q 90 180 120 120 Q 150 60 200 30"
            fill="none"
            stroke="rgba(251, 191, 36, 0.14)"
            strokeWidth="1.2"
            animate={{
              d: [
                'M 200 30 Q 250 60 280 120 Q 310 180 290 260 Q 270 340 300 420 Q 330 500 290 580 Q 250 660 200 720 Q 150 660 110 580 Q 70 500 100 420 Q 130 340 110 260 Q 90 180 120 120 Q 150 60 200 30',
                'M 200 10 Q 280 50 310 110 Q 340 170 320 250 Q 300 330 330 410 Q 360 490 320 570 Q 280 650 200 750 Q 120 650 80 570 Q 40 490 70 410 Q 100 330 80 250 Q 60 170 90 110 Q 120 50 200 10',
                'M 200 30 Q 250 60 280 120 Q 310 180 290 260 Q 270 340 300 420 Q 330 500 290 580 Q 250 660 200 720 Q 150 660 110 580 Q 70 500 100 420 Q 130 340 110 260 Q 90 180 120 120 Q 150 60 200 30',
              ],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M 200 80 Q 240 100 265 150 Q 290 200 275 270 Q 260 340 285 410 Q 310 480 275 550 Q 240 620 200 670 Q 160 620 125 550 Q 90 480 115 410 Q 140 340 125 270 Q 110 200 135 150 Q 160 100 200 80"
            fill="none"
            stroke="rgba(240, 184, 110, 0.12)"
            strokeWidth="1"
            animate={{
              d: [
                'M 200 80 Q 240 100 265 150 Q 290 200 275 270 Q 260 340 285 410 Q 310 480 275 550 Q 240 620 200 670 Q 160 620 125 550 Q 90 480 115 410 Q 140 340 125 270 Q 110 200 135 150 Q 160 100 200 80',
                'M 200 60 Q 260 90 290 140 Q 320 190 300 260 Q 280 330 310 400 Q 340 470 300 540 Q 260 610 200 690 Q 140 610 100 540 Q 60 470 90 400 Q 120 330 100 260 Q 80 190 110 140 Q 140 90 200 60',
                'M 200 80 Q 240 100 265 150 Q 290 200 275 270 Q 260 340 285 410 Q 310 480 275 550 Q 240 620 200 670 Q 160 620 125 550 Q 90 480 115 410 Q 140 340 125 270 Q 110 200 135 150 Q 160 100 200 80',
              ],
              opacity: [0.08, 0.16, 0.08],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
          <motion.path
            d="M 200 130 Q 232 150 252 190 Q 272 230 260 290 Q 248 350 270 410 Q 292 470 260 530 Q 228 590 200 620 Q 172 590 140 530 Q 108 470 130 410 Q 152 350 140 290 Q 128 230 148 190 Q 168 150 200 130"
            fill="none"
            stroke="rgba(217, 119, 6, 0.1)"
            strokeWidth="0.8"
            animate={{
              d: [
                'M 200 130 Q 232 150 252 190 Q 272 230 260 290 Q 248 350 270 410 Q 292 470 260 530 Q 228 590 200 620 Q 172 590 140 530 Q 108 470 130 410 Q 152 350 140 290 Q 128 230 148 190 Q 168 150 200 130',
                'M 200 110 Q 250 140 275 180 Q 300 220 285 280 Q 270 340 295 400 Q 320 460 285 520 Q 250 580 200 640 Q 150 580 115 520 Q 80 460 105 400 Q 130 340 115 280 Q 100 220 125 180 Q 150 140 200 110',
                'M 200 130 Q 232 150 252 190 Q 272 230 260 290 Q 248 350 270 410 Q 292 470 260 530 Q 228 590 200 620 Q 172 590 140 530 Q 108 470 130 410 Q 152 350 140 290 Q 128 230 148 190 Q 168 150 200 130',
              ],
              opacity: [0.07, 0.14, 0.07],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
          <motion.path
            d="M 200 180 Q 225 195 240 225 Q 255 255 245 300 Q 235 345 252 390 Q 269 435 245 480 Q 221 525 200 550 Q 179 525 155 480 Q 131 435 148 390 Q 165 345 155 300 Q 145 255 160 225 Q 175 195 200 180"
            fill="none"
            stroke="rgba(251, 191, 36, 0.08)"
            strokeWidth="0.6"
            animate={{
              d: [
                'M 200 180 Q 225 195 240 225 Q 255 255 245 300 Q 235 345 252 390 Q 269 435 245 480 Q 221 525 200 550 Q 179 525 155 480 Q 131 435 148 390 Q 165 345 155 300 Q 145 255 160 225 Q 175 195 200 180',
                'M 200 160 Q 235 185 255 215 Q 275 245 262 290 Q 249 335 270 380 Q 291 425 262 470 Q 233 515 200 570 Q 167 515 138 470 Q 109 425 130 380 Q 151 335 138 290 Q 125 245 145 215 Q 165 185 200 160',
                'M 200 180 Q 225 195 240 225 Q 255 255 245 300 Q 235 345 252 390 Q 269 435 245 480 Q 221 525 200 550 Q 179 525 155 480 Q 131 435 148 390 Q 165 345 155 300 Q 145 255 160 225 Q 175 195 200 180',
              ],
              opacity: [0.05, 0.1, 0.05],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          />
        </svg>
        
        {bgParticles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              left: `${p.left}%`,
              top: `${p.top}%`,
              boxShadow: `0 0 ${p.glow}px ${p.glowColor}`,
              opacity: 0,
            }}
            animate={{
              opacity: [0, p.maxOpacity, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
      
      <div className="flex items-center justify-between px-5 py-4 flex-shrink-0 relative z-10">
        <h1 className="font-serif-sc text-xl font-medium tracking-widest text-ink">
          拾心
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

      <div className="flex-1 overflow-y-auto px-5 pb-6 relative z-10">
        <AnimatePresence mode="wait">
          {phase === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-6"
            >
              <div className="mt-2">
                <p className="text-ink-muted text-sm mb-1">{getDateStr()}</p>
                <h2 className="font-serif-sc text-2xl font-medium text-ink tracking-wide">
                  {getGreeting()}
                </h2>
                <p className="text-ink-soft text-sm mt-1">此刻，你的心在想什么？</p>
              </div>

              <div>
                <p className="text-ink-muted text-sm mb-3">选择此刻的情绪</p>
                <div className="flex flex-wrap gap-2">
                  {emotions.map((emotion) => (
                    <EmotionPill
                      key={emotion.id}
                      emotion={emotion}
                      selected={selectedEmotion === emotion.id}
                      onClick={(e: React.MouseEvent<HTMLButtonElement>) => handleEmotionSelect(emotion.id, e.currentTarget)}
                    />
                  ))}
                </div>
              </div>

              <div className="relative">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="此刻，你的心在想什么..."
                  maxLength={500}
                  className="w-full h-40 bg-elevate/60 border border-border rounded-2xl p-4 text-ink text-sm leading-relaxed placeholder:text-ink-muted/60 focus:outline-none focus:border-amber/40 transition-colors"
                />
                <div className="absolute bottom-3 right-4 text-ink-muted text-xs">
                  {content.length}/500
                </div>
              </div>

              <div className="relative flex items-center justify-center py-2">
                <div className="absolute pointer-events-none" style={{ width: 320, height: 320 }}>
                  {particles.map((p) => (
                    <motion.div
                      key={p.id}
                      className="absolute rounded-full"
                      style={{
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        left: '50%',
                        top: '50%',
                        marginLeft: -p.size / 2,
                        marginTop: -p.size / 2,
                        boxShadow: `0 0 ${p.glow}px ${p.glowColor}`,
                      }}
                      animate={{
                        x: [0, p.spread * Math.cos(p.angle)],
                        y: [0, p.spread * Math.sin(p.angle)],
                        opacity: [0, 1, 0],
                        scale: [0.5, 1.2, 0.3],
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </div>
                
                <motion.button
                  ref={buttonRef}
                  whileTap={canRelease ? { scale: isPressing ? 0.92 : 0.97 } : {}}
                  whileHover={canRelease && !isPressing ? { boxShadow: '0 0 40px rgba(240, 184, 110, 0.5)' } : {}}
                  onMouseDown={handlePressStart}
                  onMouseUp={handlePressEnd}
                  onMouseLeave={handlePressEnd}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handlePressStart();
                  }}
                  onTouchEnd={handlePressEnd}
                  onTouchCancel={handlePressEnd}
                  disabled={!canRelease}
                  className={`relative w-full py-4 rounded-2xl font-serif-sc text-lg tracking-[8px] transition-all duration-200 select-none ${
                    canRelease
                      ? 'bg-gradient-to-r from-amber/90 to-gold/90 text-deep shadow-glow-amber'
                      : 'bg-elevate text-ink-muted cursor-not-allowed'
                  }`}
                  style={{
                    boxShadow: isPressing && canRelease
                      ? '0 0 60px rgba(240, 184, 110, 0.6), inset 0 2px 10px rgba(255,255,255,0.1)'
                      : undefined,
                    transform: isPressing && canRelease ? 'scale(0.95)' : undefined,
                  }}
                >
                  {isPressing && canRelease ? (
                    <span className="flex items-center justify-center gap-2">
                      <span>释放情绪</span>
                    </span>
                  ) : (
                    '放 流'
                  )}
                </motion.button>
                {isPressing && canRelease && (
                  <motion.div
                    initial={{ opacity: 1 }}
                    className="absolute bottom-0 left-0 right-0 h-1 bg-amber/20 rounded-b-2xl overflow-hidden"
                    style={{ marginBottom: '-2px' }}
                  >
                    <motion.div
                      className="h-full bg-gradient-to-r from-amber to-gold"
                      initial={{ width: '0%' }}
                      animate={{ width: `${pressProgress * 100}%` }}
                      transition={{ duration: 0.05 }}
                    />
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'ripple' && currentEmotion && (
            <motion.div
              key="ripple"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-deep/95 z-30"
              style={{ margin: '-1.5rem' }}
            >
              <div className="relative flex flex-col items-center">
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{
                      scale: [0.2, 2.5],
                      opacity: [0.8, 0],
                    }}
                    transition={{
                      duration: 2,
                      delay: i * 0.4,
                      ease: 'easeOut',
                    }}
                    className="absolute rounded-full border-2"
                    style={{
                      width: 120,
                      height: 120,
                      borderColor: currentEmotion.color,
                    }}
                  />
                ))}
                <motion.div
                  animate={{
                    scale: [1, 1.15, 1],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
                  style={{
                    backgroundColor: currentEmotion.color,
                    boxShadow: `0 0 60px ${currentEmotion.color}`,
                  }}
                >
                  {currentEmotion.emoji}
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-10 text-ink-soft text-sm tracking-widest"
                >
                  情绪正在放流中...
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'gather' && resonanceCard && cardEmotion && (
            <motion.div
              key="gather"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-deep/95 z-30"
              style={{ margin: '-1.5rem' }}
            >
              <div className="relative flex flex-col items-center">
                {[
                  { x: -80, y: -60, color: emotions[2].color, emoji: emotions[2].emoji },
                  { x: 90, y: -40, color: emotions[3].color, emoji: emotions[3].emoji },
                  { x: -70, y: 50, color: emotions[5].color, emoji: emotions[5].emoji },
                  { x: 80, y: 70, color: emotions[7].color, emoji: emotions[7].emoji },
                ].map((orb, i) => (
                  <motion.div
                    key={i}
                    initial={{ x: orb.x, y: orb.y, opacity: 0.8, scale: 1 }}
                    animate={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
                    transition={{
                      duration: 1.2,
                      delay: 0.2 + i * 0.1,
                      ease: 'easeInOut',
                    }}
                    className="absolute w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{
                      backgroundColor: orb.color,
                      boxShadow: `0 0 20px ${orb.color}`,
                    }}
                  >
                    {orb.emoji}
                  </motion.div>
                ))}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.5 }}
                  className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                  style={{
                    backgroundColor: cardEmotion.color,
                    boxShadow: `0 0 80px ${cardEmotion.color}`,
                  }}
                >
                  {resonanceCard.avatarEmoji}
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="mt-8 text-center"
                >
                  <p className="text-ink text-base font-medium tracking-wider">
                    此刻，有人与你共鸣
                  </p>
                  <p className="text-ink-muted text-xs mt-2 tracking-wide">
                    一条相似频率的心绪正在回传...
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'card' && resonanceCard && cardEmotion && (
            <motion.div
              key="card"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-deep/95 z-30 px-5"
              style={{ margin: '-1.5rem' }}
            >
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="w-full max-w-[280px]"
              >
                <div
                  className="bg-surface rounded-3xl p-5 border border-border overflow-hidden"
                  style={{
                    boxShadow: `0 0 30px ${cardEmotion.color}20, 0 8px 30px rgba(0,0,0,0.25)`,
                  }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                      style={{
                        backgroundColor: cardEmotion.softColor,
                        border: `1px solid ${cardEmotion.color}40`,
                      }}
                    >
                      {resonanceCard.avatarEmoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-ink font-medium text-sm">{resonanceCard.nickname}</p>
                      <p className="text-ink-muted text-xs mt-0.5">
                        {resonanceCard.time} · {resonanceCard.distance}
                      </p>
                    </div>
                    <span
                      className="text-xs px-2.5 py-1 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: cardEmotion.softColor,
                        color: cardEmotion.color,
                      }}
                    >
                      {cardEmotion.emoji} {cardEmotion.name}
                    </span>
                  </div>
                  <p className="text-ink-soft text-sm leading-relaxed line-clamp-3">
                    {resonanceCard.content}
                  </p>
                </div>

                <div className="flex gap-3 mt-5">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={handleLater}
                    className="flex-1 py-3 rounded-xl border border-border text-ink-soft text-sm font-medium hover:bg-elevate transition-colors"
                  >
                    稍后再看
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={handleViewDetail}
                    className="flex-1 py-3 rounded-xl text-deep text-sm font-medium"
                    style={{
                      backgroundColor: cardEmotion.color,
                      boxShadow: `0 0 20px ${cardEmotion.color}50`,
                    }}
                  >
                    查看心绪
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Modal isOpen={showDetail} onClose={() => setShowDetail(false)}>
        {resonanceCard && cardEmotion && (
          <div
            className="bg-surface rounded-3xl p-5 border border-border overflow-hidden"
            style={{
              boxShadow: `0 0 40px ${cardEmotion.color}20`,
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                style={{
                  backgroundColor: cardEmotion.softColor,
                  border: `1px solid ${cardEmotion.color}40`,
                }}
              >
                {resonanceCard.avatarEmoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-ink font-medium text-sm">{resonanceCard.nickname}</p>
                <p className="text-ink-muted text-xs mt-0.5">
                  {resonanceCard.distance} · {resonanceCard.time}
                </p>
              </div>
            </div>
            <div className="mb-4">
              <span
                className="inline-block text-xs px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: cardEmotion.softColor,
                  color: cardEmotion.color,
                }}
              >
                {cardEmotion.emoji} {cardEmotion.name}
              </span>
            </div>
            <p className="text-ink-soft text-sm leading-relaxed mb-5">
              {resonanceCard.content}
            </p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAcceptResonance}
              className="w-full py-3.5 rounded-xl text-deep text-sm font-medium tracking-wider"
              style={{
                backgroundColor: cardEmotion.color,
                boxShadow: `0 0 30px ${cardEmotion.color}50`,
              }}
            >
              收下这份共鸣
            </motion.button>
          </div>
        )}
      </Modal>
    </div>
  );
}
