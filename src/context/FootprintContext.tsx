import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { EmotionId } from '../types';

export interface FootprintRecord {
  id: string;
  emotionId: EmotionId;
  content: string;
  timestamp: number;
  dateLabel: string;
  timeLabel: string;
}

interface FootprintContextType {
  footprints: FootprintRecord[];
  addFootprint: (emotionId: EmotionId, content: string) => void;
}

const FootprintContext = createContext<FootprintContextType | null>(null);

const STORAGE_KEY = 'hearttree_footprints';

function formatDateLabel(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays}天前`;
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatTimeLabel(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function loadFromStorage(): FootprintRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as FootprintRecord[];
  } catch {
    return [];
  }
}

function saveToStorage(items: FootprintRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function FootprintProvider({ children }: { children: ReactNode }) {
  const [footprints, setFootprints] = useState<FootprintRecord[]>(() => loadFromStorage());

  useEffect(() => {
    saveToStorage(footprints);
  }, [footprints]);

  const addFootprint = useCallback((emotionId: EmotionId, content: string) => {
    const timestamp = Date.now();
    const newRecord: FootprintRecord = {
      id: `fp_${timestamp}_${Math.random().toString(36).slice(2, 8)}`,
      emotionId,
      content,
      timestamp,
      dateLabel: formatDateLabel(timestamp),
      timeLabel: formatTimeLabel(timestamp),
    };
    setFootprints((prev) => [newRecord, ...prev]);
  }, []);

  return (
    <FootprintContext.Provider value={{ footprints, addFootprint }}>
      {children}
    </FootprintContext.Provider>
  );
}

export function useFootprint() {
  const ctx = useContext(FootprintContext);
  if (!ctx) {
    throw new Error('useFootprint must be used within FootprintProvider');
  }
  return ctx;
}
