import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export interface LetterItem {
  id: string;
  title: string;
  content: string;
  sealedAt: number;
  openAt: number;
}

interface LetterContextType {
  letters: LetterItem[];
  addLetter: (title: string, content: string, openAt: Date) => void;
  isOpened: (id: string) => boolean;
  openLetter: (id: string) => void;
  openedIds: Set<string>;
}

const LetterContext = createContext<LetterContextType | null>(null);

const STORAGE_KEY = 'hearttree_letters';
const OPENED_KEY = 'hearttree_opened_letters';

function parseDate(str: string): number {
  return new Date(str.replace(/年|月/g, '/').replace(/日/g, '')).getTime();
}

function loadLetters(): LetterItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as LetterItem[];
    }
  } catch {
    // ignore
  }
  
  return [
    {
      id: 'letter_test_1',
      title: '给2026年5月的自己',
      content: '爱你老己',
      sealedAt: new Date('2026/01/01').getTime(),
      openAt: new Date('2026/05/20').getTime(),
    },
  ];
}

function loadOpenedIds(): Set<string> {
  try {
    const stored = localStorage.getItem(OPENED_KEY);
    if (stored) {
      return new Set(JSON.parse(stored) as string[]);
    }
  } catch {
    // ignore
  }
  return new Set();
}

export function LetterProvider({ children }: { children: ReactNode }) {
  const [letters, setLetters] = useState<LetterItem[]>(() => loadLetters());
  const [openedIds, setOpenedIds] = useState<Set<string>>(() => loadOpenedIds());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
  }, [letters]);

  useEffect(() => {
    localStorage.setItem(OPENED_KEY, JSON.stringify(Array.from(openedIds)));
  }, [openedIds]);

  const addLetter = useCallback((title: string, content: string, openAt: Date) => {
    const newLetter: LetterItem = {
      id: `letter_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title,
      content,
      sealedAt: Date.now(),
      openAt: openAt.getTime(),
    };
    setLetters((prev) => [newLetter, ...prev]);
  }, []);

  const isOpened = useCallback((id: string) => openedIds.has(id), [openedIds]);

  const openLetter = useCallback((id: string) => {
    setOpenedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  return (
    <LetterContext.Provider value={{ letters, addLetter, isOpened, openLetter, openedIds }}>
      {children}
    </LetterContext.Provider>
  );
}

export function useLetter() {
  const ctx = useContext(LetterContext);
  if (!ctx) {
    throw new Error('useLetter must be used within LetterProvider');
  }
  return ctx;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

export function getTimeLabel(timestamp: number): string {
  const now = Date.now();
  const diff = timestamp - now;
  const absDiff = Math.abs(diff);
  const days = Math.floor(absDiff / (24 * 60 * 60 * 1000));
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (diff <= 0) {
    if (days < 1) return '今天';
    if (days < 30) return `${days}天前`;
    if (months < 12) return `${months}个月前`;
    return `${years}年前`;
  } else {
    if (days < 1) return '今天晚些时候';
    if (days < 30) return `${days}天后`;
    if (months < 12) return `${months}个月后`;
    return `${years}年后`;
  }
}

export function isTimeReached(timestamp: number): boolean {
  return Date.now() >= timestamp;
}
