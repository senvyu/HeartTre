// 情绪按钮点击粒子爆发效果
// 粒子数量：8-12 个
// 寿命：400-600ms
// 轨迹：从点击点向四周散开，如烟花/蒲公英
// 特性：支持快速打断重启，无排队延迟

import { ParticleConfig, random } from './config';

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  lifeSpeed: number;
  color: string;
  glow: number;
  gravity: number;
}

interface BurstEffectOptions {
  color: string;
  x: number;
  y: number;
  count?: number;
  spread?: number;     // 扩散半径系数
  duration?: number;   // 持续时间（毫秒）
}

export class BurstEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private particles: BurstParticle[] = [];
  private animationId: number = 0;
  private isRunning: boolean = false;
  private dpr: number = 1;
  private width: number = 0;
  private height: number = 0;
  private onComplete?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = ParticleConfig.getDevicePixelRatio();
  }

  burst(options: BurstEffectOptions, onComplete?: () => void) {
    this.onComplete = onComplete;
    
    if (!this.ctx) return;
    
    // 如果正在运行，立即重置（支持快速打断）
    if (this.isRunning) {
      this.particles = [];
    }
    
    this.resize();
    this.createParticles(options);
    
    if (!this.isRunning) {
      this.isRunning = true;
      this.animate();
    }
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    }
    this.particles = [];
  }

  clear() {
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  private resize() {
    if (!this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    // 只在尺寸变化时重新设置（避免每帧重置）
    if (this.canvas.width !== Math.round(rect.width * this.dpr) || 
        this.canvas.height !== Math.round(rect.height * this.dpr)) {
      this.canvas.width = rect.width * this.dpr;
      this.canvas.height = rect.height * this.dpr;
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }
  }

  private createParticles(options: BurstEffectOptions) {
    const { 
      color, 
      x, 
      y, 
      count = ParticleConfig.getParticleCount(ParticleConfig.MAX_EMOTION_BURST),
      spread = 1.2,
      duration = 500
    } = options;
    
    this.particles = [];
    
    const lifeSpeed = 1000 / (duration * 60); // 60fps 下的生命周期速度
    
    for (let i = 0; i < count; i++) {
      // 随机角度：全向扩散
      const angle = random(0, Math.PI * 2);
      const speed = random(1.5, 4) * spread;
      
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: random(2.5, 5),
        opacity: random(0.8, 1),
        life: 0,
        lifeSpeed: random(lifeSpeed * 0.7, lifeSpeed * 1.3),
        color,
        glow: random(8, 16),
        gravity: 0.05, // 轻微向下重力
      });
    }
  }

  private animate = () => {
    if (!this.isRunning || !this.ctx) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    let allDead = true;

    this.particles.forEach((p) => {
      if (p.life >= 1) return;
      allDead = false;

      p.life += p.lifeSpeed;
      
      // 运动
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      
      // 空气阻力
      p.vx *= 0.96;
      p.vy *= 0.98;

      // 生命曲线：先快速显现，后缓慢淡出
      let alpha: number;
      if (p.life < 0.2) {
        alpha = (p.life / 0.2) * p.opacity;
      } else {
        alpha = p.opacity * (1 - (p.life - 0.2) / 0.8);
      }
      
      // 大小：先放大后缩小
      const scale = p.life < 0.3 
        ? 0.5 + (p.life / 0.3) * 0.8 
        : 1.3 - ((p.life - 0.3) / 0.7) * 0.9;
      
      const size = Math.max(0.5, p.size * scale);

      // 绘制
      this.ctx!.save();
      this.ctx!.globalAlpha = Math.max(0, Math.min(1, alpha));
      this.ctx!.fillStyle = p.color;
      this.ctx!.shadowColor = p.color;
      this.ctx!.shadowBlur = p.glow * scale;
      
      this.ctx!.beginPath();
      this.ctx!.arc(p.x, p.y, size, 0, Math.PI * 2);
      this.ctx!.fill();
      
      this.ctx!.restore();
    });

    if (allDead) {
      this.isRunning = false;
      this.ctx.clearRect(0, 0, this.width, this.height);
      if (this.onComplete) {
        this.onComplete();
      }
      return;
    }

    this.animationId = requestAnimationFrame(this.animate);
  };
}
