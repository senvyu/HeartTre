import type { Emotion } from '../types';

export const emotions: Emotion[] = [
  {
    id: 'joy',
    name: '喜悦',
    emoji: '✨',
    color: '#E8C87A',
    softColor: 'rgba(232, 200, 122, 0.15)',
    glowClass: 'shadow-glow-gold',
  },
  {
    id: 'excitement',
    name: '兴奋',
    emoji: '🎆',
    color: '#F0B86E',
    softColor: 'rgba(240, 184, 110, 0.15)',
    glowClass: 'shadow-glow-amber',
  },
  {
    id: 'love',
    name: '爱意',
    emoji: '🌸',
    color: '#D4859A',
    softColor: 'rgba(212, 133, 154, 0.15)',
    glowClass: 'shadow-glow-rose',
  },
  {
    id: 'calm',
    name: '宁静',
    emoji: '🌿',
    color: '#6ECFB8',
    softColor: 'rgba(110, 207, 184, 0.15)',
    glowClass: 'shadow-glow-teal',
  },
  {
    id: 'curiosity',
    name: '好奇',
    emoji: '🔮',
    color: '#9B8EC4',
    softColor: 'rgba(155, 142, 196, 0.15)',
    glowClass: 'shadow-glow-lavender',
  },
  {
    id: 'wonder',
    name: '惊叹',
    emoji: '🌌',
    color: '#7AB8E8',
    softColor: 'rgba(122, 184, 232, 0.15)',
    glowClass: 'shadow-glow-sky',
  },
  {
    id: 'contemplation',
    name: '沉思',
    emoji: '🌙',
    color: '#9B8EC4',
    softColor: 'rgba(155, 142, 196, 0.15)',
    glowClass: 'shadow-glow-lavender',
  },
  {
    id: 'passion',
    name: '热忱',
    emoji: '🔥',
    color: '#E8917A',
    softColor: 'rgba(232, 145, 122, 0.15)',
    glowClass: 'shadow-glow-coral',
  },
];

export const getEmotionById = (id: string): Emotion | undefined => {
  return emotions.find(e => e.id === id);
};
