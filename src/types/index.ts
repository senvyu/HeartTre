export type EmotionId = 'joy' | 'excitement' | 'love' | 'calm' | 'curiosity' | 'wonder' | 'contemplation' | 'passion';

export interface Emotion {
  id: EmotionId;
  name: string;
  emoji: string;
  color: string;
  softColor: string;
  glowClass: string;
}

export interface ResonanceCard {
  id: string;
  emotionId: EmotionId;
  nickname: string;
  avatarEmoji: string;
  distance: string;
  content: string;
  time: string;
}

export interface FootprintItem {
  id: string;
  date: string;
  time: string;
  emotionId: EmotionId;
  content: string;
}

export type LetterStatus = 'waiting' | 'opened';
export type LetterRecipient = 'future-self' | 'specific-person' | 'stranger';

export interface Letter {
  id: string;
  recipient: LetterRecipient;
  recipientLabel: string;
  title: string;
  content: string;
  sealedAt: string;
  openAt: string;
  status: LetterStatus;
}

export interface CityEmotionStat {
  emotionId: EmotionId;
  percentage: number;
}

export interface CityHeatPoint {
  x: number;
  y: number;
  size: number;
  emotionId: EmotionId;
}

export interface CityDistrict {
  id: string;
  name: string;
  path: string;
  labelX: number;
  labelY: number;
  primaryEmotionId: EmotionId;
  emotionStats: CityEmotionStat[];
  peopleCount: number;
  nextLevelId?: string;
}

export interface MapLevel {
  id: string;
  name: string;
  viewBox: string;
  regions: CityDistrict[];
  backTo?: string;
}

export interface CompanionMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export interface CompanionReplyRule {
  keywords: string[];
  replies: string[];
}

export type TabId = 'release' | 'resonance' | 'city' | 'footprint' | 'letter' | 'companion';
