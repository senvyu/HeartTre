// 共鸣回传粒子汇聚效果
// 粒子数量：桌面端 ≤60 个，移动端减半
// 轨迹：从画面底部沿曲线向中心汇聚
// 生命周期：汇聚约 1.2s → 光核脉冲 → 残余粒子环绕

import { ParticleConfig, random, bezierPoint } from './config';

interface GatherParticle {
  x: number;
  y: number;
  size: number;
  baseSize: number;
  opacity: number;
  life: number;
  lifeSpeed: number;
  color: string;
  glow: number;
  // 贝塞尔曲线
  curveT: number;
  curveSpeed: number;
  curveP0: { x: number; y: number };
  curveP1: { x: number; y: number };
  curveP2: { x: number; y: number };
  curveP3: { x: number; y: number };
  // 状态
  phase: 'gathering' | 'core' | 'orbiting';
  angle: number;    // 环绕角度
  orbitRadius: number;
  orbitSpeed: number;
}

interface GatherEffectOptions {
  color: string;
  targetX: number;    // 汇聚中心 X
  targetY: number;    // 汇聚中心 Y
  sourceY?: number;   // 粒子来源 Y（默认画面底部）
}

export class GatherEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private particles: GatherParticle[] = [];
  private animationId: number = 0;
  private isRunning: boolean = false;
  private dpr: number = 1;
  private width: number = 0;
  private height: number = 0;
  
  private options: GatherEffectOptions;
  private corePulse: number = 0;
  private coreOpacity: number = 0;
  private startTime: number = 0;
  private onComplete?: () => void;
  private completed: boolean = false;

  constructor(canvas: HTMLCanvasElement, options: GatherEffectOptions) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = options;
    this.dpr = ParticleConfig.getDevicePixelRatio();
  }

  start(onComplete?: () => void) {
    if (!this.ctx) return;
    
    this.onComplete = onComplete;
    this.completed = false;
    this.resize();
    this.createParticles();
    this.startTime = Date.now();
    this.isRunning = true;
    this.animate();
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    }
    this.particles = [];
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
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
    const count = ParticleConfig.getParticleCount(ParticleConfig.MAX_BURST_PARTICLES);
    const { targetX, targetY } = this.options;
    const sourceY = this.options.sourceY ?? this.height + 20;
    
    this.particles = [];
    
    for (let i = 0; i < count; i++) {
      // 起点：底部随机分布
      const startX = random(targetX - this.width * 0.35, targetX + this.width * 0.35);
      const startY = sourceY + random(0, 60);
      
      // 贝塞尔曲线控制点：形成从底部向上汇聚的弧线
      // 每个粒子有不同的弯曲路径
      const curveOffset = random(-80, 80);
      const midY = random(this.height * 0.4, this.height * 0.7);
      
      const p0 = { x: startX, y: startY };
      const p1 = { x: startX + curveOffset, y: midY };
      const p2 = { x: targetX + curveOffset * 0.3, y: targetY + random(-30, 30) };
      const p3 = { x: targetX + random(-10, 10), y: targetY + random(-10, 10) };
      
      this.particles.push({
        x: startX,
        y: startY,
        size: random(2, 4.5),
        baseSize: random(2, 4.5),
        opacity: random(0.7, 1),
        life: 0,
        lifeSpeed: random(0.008, 0.015),
        color: this.options.color,
        glow: random(8, 18),
        curveT: 0,
        curveSpeed: random(0.015, 0.025),
        curveP0: p0,
        curveP1: p1,
        curveP2: p2,
        curveP3: p3,
        phase: 'gathering',
        angle: random(0, Math.PI * 2),
        orbitRadius: random(15, 35),
        orbitSpeed: random(0.02, 0.04) * (Math.random() > 0.5 ? 1 : -1),
      });
    }
  }

  private animate = () => {
    if (!this.isRunning || !this.ctx) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    const elapsed = (Date.now() - this.startTime) / 1000;
    let allGathered = true;

    // 绘制光核（汇聚到中心后显现）
    if (elapsed > 0.5) {
      const coreProgress = Math.min(1, (elapsed - 0.5) / 0.5);
      this.coreOpacity = coreProgress;
      this.corePulse = Math.sin(elapsed * 5) * 0.2 + 1;
      
      const coreSize = 30 * coreProgress * this.corePulse;
      const gradient = this.ctx.createRadialGradient(
        this.options.targetX, this.options.targetY, 0,
        this.options.targetX, this.options.targetY, coreSize
      );
      gradient.addColorStop(0, this.options.color);
      gradient.addColorStop(0.3, this.options.color + 'aa');
      gradient.addColorStop(1, this.options.color + '00');
      
      this.ctx.save();
      this.ctx.globalAlpha = coreProgress * 0.8;
      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(this.options.targetX, this.options.targetY, coreSize, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
      
      // 触发完成回调（光核形成后）
      if (!this.completed && elapsed > 0.8) {
        this.completed = true;
        if (this.onComplete) {
          this.onComplete();
        }
      }
    }

    this.particles.forEach((p) => {
      if (p.phase === 'gathering') {
        allGathered = false;
        
        p.curveT += p.curveSpeed;
        p.life += p.lifeSpeed;
        
        if (p.curveT >= 1) {
          p.phase = 'core';
          p.curveT = 1;
        }
        
        const pos = bezierPoint(Math.min(1, p.curveT), p.curveP0, p.curveP1, p.curveP2, p.curveP3);
        p.x = pos.x;
        p.y = pos.y;
        
        // 汇聚过程中逐渐增亮
        const brightness = 0.6 + p.curveT * 0.4;
        p.size = p.baseSize * brightness;
        
        this.drawParticle(p, p.opacity * brightness);
      } else if (p.phase === 'core') {
        // 光核阶段：粒子快速融入中心
        p.life += p.lifeSpeed * 0.5;
        
        // 一部分粒子继续进入环绕状态
        if (Math.random() > 0.92 && p.life < 0.8) {
          p.phase = 'orbiting';
        }
        
        const dx = this.options.targetX - p.x;
        const dy = this.options.targetY - p.y;
        p.x += dx * 0.15;
        p.y += dy * 0.15;
        p.size *= 0.96;
        
        this.drawParticle(p, p.opacity * Math.max(0, 1 - p.life * 0.5));
      } else {
        // 环绕阶段：残余粒子缓慢围绕光核旋转
        p.angle += p.orbitSpeed;
        p.x = this.options.targetX + Math.cos(p.angle) * p.orbitRadius;
        p.y = this.options.targetY + Math.sin(p.angle) * p.orbitRadius;
        p.opacity *= 0.995;
        p.size *= 0.998;
        
        if (p.opacity > 0.1) {
          allGathered = false;
          this.drawParticle(p, p.opacity * 0.5);
        }
      }
    });

    // 动画继续（即使汇聚完成，环绕粒子也继续存在一段时间）
    if (elapsed > 3 && allGathered) {
      this.isRunning = false;
      return;
    }

    this.animationId = requestAnimationFrame(this.animate);
  };

  private drawParticle(p: GatherParticle, alpha: number) {
    if (!this.ctx || alpha <= 0) return;
    
    this.ctx.save();
    this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    this.ctx.fillStyle = p.color;
    this.ctx.shadowColor = p.color;
    this.ctx.shadowBlur = p.glow;
    
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }
}
