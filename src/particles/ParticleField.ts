// 全局背景粒子场 - 营造深空尘埃的静谧感
// 粒子数量：桌面端 ≤80，移动端减半
// 特性：缓慢漂浮 + 呼吸闪烁 + 鼠标视差 + 微量情绪色点缀

import { ParticleConfig, random } from './config';

interface BgParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  baseOpacity: number;
  twinkleSpeed: number;
  twinklePhase: number;
  driftSpeedX: number;
  driftSpeedY: number;
  isAccent: boolean;       // 是否为情绪色点缀粒子
  accentColor: string;      // 点缀色
  depth: number;            // 视差深度 0.2-1.0
}

export class ParticleField {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private particles: BgParticle[] = [];
  private animationId: number = 0;
  private isRunning: boolean = false;
  
  // 视差偏移（鼠标/触摸引起）
  private parallaxX: number = 0;
  private parallaxY: number = 0;
  private targetParallaxX: number = 0;
  private targetParallaxY: number = 0;
  
  // 情绪色
  private accentColor: string = '#F0B86E';
  private accentCount: number = 3;  // 点缀粒子数量
  
  // 主题
  private isDark: boolean = true;
  private lightParticleColor: string = '#5A554D';
  
  private dpr: number = 1;
  private width: number = 0;
  private height: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = ParticleConfig.getDevicePixelRatio();
  }

  // 设置情绪色（会影响点缀粒子）
  setAccentColor(color: string) {
    this.accentColor = color;
    // 更新现有点缀粒子的颜色
    this.particles.forEach((p) => {
      if (p.isAccent) {
        p.accentColor = color;
      }
    });
  }

  // 设置主题
  setTheme(isDark: boolean) {
    this.isDark = isDark;
  }

  // 初始化粒子
  init() {
    if (!this.ctx) return;
    
    this.resize();
    this.createParticles();
    this.bindEvents();
  }

  private resize() {
    if (!this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
  }

  private createParticles() {
    const count = ParticleConfig.getParticleCount(ParticleConfig.MAX_BG_PARTICLES);
    const accentCount = Math.min(this.accentCount, Math.floor(count * 0.05));
    
    this.particles = [];
    
    for (let i = 0; i < count; i++) {
      const isAccent = i < accentCount;
      const x = random(0, this.width);
      const y = random(0, this.height);
      
      this.particles.push({
        x,
        y,
        baseX: x,
        baseY: y,
        size: random(0.8, 2.5),
        baseOpacity: random(0.15, 0.5),
        twinkleSpeed: random(0.003, 0.01),
        twinklePhase: random(0, Math.PI * 2),
        driftSpeedX: random(-0.08, 0.08),
        driftSpeedY: random(-0.05, 0.05),
        isAccent,
        accentColor: this.accentColor,
        depth: random(0.2, 1.0),
      });
    }
  }

  private bindEvents() {
    // 鼠标移动视差（桌面端）
    const handleMouseMove = (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      // 归一化到 -1 ~ 1，最大视差位移 12px
      this.targetParallaxX = ((mx / rect.width) - 0.5) * 2 * 12;
      this.targetParallaxY = ((my / rect.height) - 0.5) * 2 * 12;
    };

    // 触摸视差（移动端，轻微跟随）
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const rect = this.canvas.getBoundingClientRect();
      const tx = e.touches[0].clientX - rect.left;
      const ty = e.touches[0].clientY - rect.top;
      this.targetParallaxX = ((tx / rect.width) - 0.5) * 2 * 8;
      this.targetParallaxY = ((ty / rect.height) - 0.5) * 2 * 8;
    };

    const handleResize = () => {
      this.dpr = ParticleConfig.getDevicePixelRatio();
      this.resize();
      this.createParticles();
    };

    // 页面可见性变化时暂停/恢复
    const handleVisibility = () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.start();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    // 存引用以便清理
    (this as any)._cleanup = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }

  // 启动动画循环
  start() {
    if (this.isRunning || !this.ctx) return;
    this.isRunning = true;
    this.animate();
  }

  // 暂停动画
  pause() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    }
  }

  // 销毁
  destroy() {
    this.pause();
    if ((this as any)._cleanup) {
      (this as any)._cleanup();
    }
    this.particles = [];
  }

  private animate = () => {
    if (!this.isRunning || !this.ctx) return;

    // 视差平滑插值
    this.parallaxX += (this.targetParallaxX - this.parallaxX) * 0.03;
    this.parallaxY += (this.targetParallaxY - this.parallaxY) * 0.03;

    this.ctx.clearRect(0, 0, this.width, this.height);

    this.particles.forEach((p) => {
      // 闪烁呼吸
      p.twinklePhase += p.twinkleSpeed;
      const twinkle = 0.6 + 0.4 * Math.sin(p.twinklePhase);
      const opacity = p.baseOpacity * twinkle;

      // 缓慢漂移
      p.baseX += p.driftSpeedX;
      p.baseY += p.driftSpeedY;

      // 边界循环
      if (p.baseX < -10) p.baseX = this.width + 10;
      if (p.baseX > this.width + 10) p.baseX = -10;
      if (p.baseY < -10) p.baseY = this.height + 10;
      if (p.baseY > this.height + 10) p.baseY = -10;

      // 视差位移（深度越大位移越大）
      const px = p.baseX + this.parallaxX * p.depth;
      const py = p.baseY + this.parallaxY * p.depth;

      // 绘制
      this.ctx!.beginPath();
      this.ctx!.arc(px, py, p.size, 0, Math.PI * 2);
      
      if (p.isAccent) {
        // 点缀粒子：情绪色 + 轻微发光
        this.ctx!.fillStyle = p.accentColor;
        this.ctx!.globalAlpha = opacity * 0.9;
        this.ctx!.shadowColor = p.accentColor;
        this.ctx!.shadowBlur = p.size * 3;
      } else {
        // 普通粒子：根据主题选择颜色
        this.ctx!.fillStyle = this.isDark ? '#F0EDE8' : this.lightParticleColor;
        this.ctx!.globalAlpha = opacity;
        this.ctx!.shadowBlur = 0;
      }
      
      this.ctx!.fill();
      this.ctx!.globalAlpha = 1;
      this.ctx!.shadowBlur = 0;
    });

    this.animationId = requestAnimationFrame(this.animate);
  };
}
