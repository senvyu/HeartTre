import { useEffect, useRef } from 'react';
import { ParticleField } from '../particles/ParticleField';
import { useTheme } from '../context/ThemeContext';

interface ParticleBgProps {
  accentColor?: string;
}

export function ParticleBg({ accentColor = '#F0B86E' }: ParticleBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<ParticleField | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!canvasRef.current) return;

    const field = new ParticleField(canvasRef.current);
    fieldRef.current = field;
    field.init();
    field.setAccentColor(accentColor);
    field.setTheme(theme === 'dark');
    field.start();

    return () => {
      field.destroy();
      fieldRef.current = null;
    };
  }, []);

  // 动态更新情绪色
  useEffect(() => {
    if (fieldRef.current) {
      fieldRef.current.setAccentColor(accentColor);
    }
  }, [accentColor]);

  // 动态更新主题
  useEffect(() => {
    if (fieldRef.current) {
      fieldRef.current.setTheme(theme === 'dark');
    }
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
