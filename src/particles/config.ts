// 粒子系统全局配置与性能预算控制
// 所有粒子数量上限在此处统一管理，便于后续调优

export const ParticleConfig = {
  // 全局性能预算
  MAX_BG_PARTICLES: 80,        // 背景粒子上限（桌面端）
  MAX_BURST_PARTICLES: 60,     // 单次爆发粒子上限
  MAX_FLOW_PARTICLES: 50,      // 放流河流轨迹粒子上限
  MAX_EMOTION_BURST: 12,       // 情绪按钮点击爆发粒子上限

  // 移动端降级系数
  MOBILE_FACTOR: 0.5,

  // 通用物理参数
  GRAVITY: 0.05,
  FRICTION: 0.98,
  AIR_RESISTANCE: 0.99,

  // 工具函数：根据设备类型获取实际粒子数量
  getParticleCount(baseCount: number): number {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    return Math.round(baseCount * (isMobile ? ParticleConfig.MOBILE_FACTOR : 1));
  },

  // 工具函数：获取 devicePixelRatio 并限制上限（避免高DPI设备压力过大）
  getDevicePixelRatio(): number {
    if (typeof window === 'undefined') return 1;
    const dpr = window.devicePixelRatio || 1;
    const isMobile = window.innerWidth < 768;
    // 移动端限制最大 dpr 为 2，避免 3x 屏渲染压力过大
    return Math.min(dpr, isMobile ? 2 : 2.5);
  },

  // 颜色工具：hex 转 rgba
  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  },
};

// 贝塞尔曲线工具
export function bezierPoint(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number }
): { x: number; y: number } {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  const x = uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x;
  const y = uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y;

  return { x, y };
}

// 随机数工具
export const random = (min: number, max: number): number => min + Math.random() * (max - min);
export const randomInt = (min: number, max: number): number => Math.floor(random(min, max + 1));
