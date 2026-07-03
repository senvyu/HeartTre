import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { ResonanceCard } from '../types';

interface ResonanceItem extends ResonanceCard {
  resonatedAt: number;
  isSaved: boolean;
}

interface ResonanceContextType {
  resonanceItems: ResonanceItem[];
  savedItems: ResonanceItem[];
  addResonance: (card: ResonanceCard) => void;
  toggleSave: (id: string) => void;
  hasResonated: (id: string) => boolean;
  isSaved: (id: string) => boolean;
}

const ResonanceContext = createContext<ResonanceContextType | null>(null);

const STORAGE_KEY = 'hearttree_resonance_items';
const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

function loadFromStorage(): ResonanceItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const items = JSON.parse(stored) as ResonanceItem[];
    const now = Date.now();
    return items.filter(
      (item) => item.isSaved || now - item.resonatedAt < TWENTY_FOUR_HOURS
    );
  } catch {
    return [];
  }
}

function saveToStorage(items: ResonanceItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function ResonanceProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ResonanceItem[]>(() => loadFromStorage());

  useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) => {
        const now = Date.now();
        const filtered = prev.filter(
          (item) => item.isSaved || now - item.resonatedAt < TWENTY_FOUR_HOURS
        );
        if (filtered.length !== prev.length) {
          saveToStorage(filtered);
        }
        return filtered;
      });
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    saveToStorage(items);
  }, [items]);

  const addResonance = useCallback((card: ResonanceCard) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === card.id);
      if (existing) return prev;
      return [
        { ...card, resonatedAt: Date.now(), isSaved: false },
        ...prev,
      ];
    });
  }, []);

  const toggleSave = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isSaved: !item.isSaved } : item
      )
    );
  }, []);

  const hasResonated = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const isSaved = useCallback(
    (id: string) => items.some((item) => item.id === id && item.isSaved),
    [items]
  );

  const resonanceItems = items.filter((item) => !item.isSaved);
  const savedItems = items.filter((item) => item.isSaved);

  return (
    <ResonanceContext.Provider
      value={{
        resonanceItems,
        savedItems,
        addResonance,
        toggleSave,
        hasResonated,
        isSaved,
      }}
    >
      {children}
    </ResonanceContext.Provider>
  );
}

export function useResonance() {
  const ctx = useContext(ResonanceContext);
  if (!ctx) {
    throw new Error('useResonance must be used within ResonanceProvider');
  }
  return ctx;
}
