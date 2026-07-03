// 放流粒子特效 - 文字碎裂喷涌 + 河流贝塞尔轨迹
// 粒子数量：单次 30-50 个（桌面端），移动端减半
// 轨迹：3次贝塞尔曲线，粒子沿曲线运动 + 随机抖动
// 生命周期：约 2.5-3 秒，逐渐缩小淡出

import { ParticleConfig, random, bezierPoint } from './config';

interface FlowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;        // 0 ~ 1
  lifeSpeed: number;
  color: string;
  glow: number;
  // 贝塞尔曲线参数
  curveT: number;      // 当前曲线进度 0~1
  curveSpeed: number;  // 曲线推进速度
  curveOffsetX: number; // 轨迹横向偏移
  curveOffsetY: number; // 轨迹纵向偏移
  phase: 'burst' | 'flow'; // 爆发阶段 / 流动阶段
  burstTime: number;   // 爆发持续时间比例
}

interface FlowEffectOptions {
  color: string;
  sourceX: number;     // 爆发源点 X
  sourceY: number;     // 爆发源点 Y
  targetY?: number;    // 河流流向终点 Y（默认画面底部偏下）
  curveIntensity?: number; // 曲线弯曲幅度
}

export class FlowEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private particles: FlowParticle[] = [];
  private animationId: number = 0;
  private isRunning: boolean = false;
  private dpr: number = 1;
  private width: number = 0;
  private height: number = 0;
  
  private options: FlowEffectOptions;
  private startTime: number = 0;
  private onComplete?: () => void;

  constructor(canvas: HTMLCanvasElement, options: FlowEffectOptions) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = options;
    this.dpr = ParticleConfig.getDevicePixelRatio();
  }

  // 启动放流动画
  start(onComplete?: () => void) {
    if (!this.ctx) return;
    
    this.onComplete = onComplete;
    this.resize();
    this.createParticles();
    this.startTime = Date.now();
    this.isRunning = true;
    this.animate();
  }

  // 立即停止并清理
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
    const count = ParticleConfig.getParticleCount(ParticleConfig.MAX_FLOW_PARTICLES);
    const { sourceX, sourceY, color } = this.options;
    
    this.particles = [];
    
    for (let i = 0; i < count; i++) {
      // 爆发角度：主要向下，扇形分布
      const angle = random(Math.PI * 0.3, Math.PI * 0.7);
      const speed = random(1.5, 4);
      
      // 贝塞尔曲线控制点
      const curveIntensity = this.options.curveIntensity ?? 80;
      const targetY = this.options.targetY ?? this.height + 50;
      
      // 每个粒子有自己的微偏离轨迹
      const offsetX = random(-curveIntensity * 0.6, curveIntensity * 0.6);
      const offsetY = random(-20, 20);
      
      this.particles.push({
        x: sourceX + random(-30, 30),
        y: sourceY + random(-20, 20),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: random(1.5, 4),
        opacity: random(0.7, 1),
        life: 0,
        lifeSpeed: random(0.003, 0.006),
        color,
        glow: random(4, 12),
        curveT: 0,
        curveSpeed: random(0.004, 0.008),
        curveOffsetX: offsetX,
        curveOffsetY: offsetY,
        phase: 'burst',
        burstTime: random(0.15, 0.3),
      });
    }
  }

  // 获取贝塞尔曲线上的点（S型河流轨迹）
  private getCurvePoint(t: number, particle: FlowParticle): { x: number; y: number } {
    const { sourceX, sourceY } = this.options;
    const targetY = this.options.targetY ?? this.height + 50;
    const curveIntensity = this.options.curveIntensity ?? 80;
    
    // 4个控制点构成 S 型曲线
    const p0 = { x: sourceX, y: sourceY };
    const p1 = { 
      x: sourceX + curveIntensity + particle.curveOffsetX * 0.5, 
      y: sourceY + (targetY - sourceY) * 0.3 
    };
    const p2 = { 
      x: sourceX - curveIntensity * 0.7 + particle.curveOffsetX, 
      y: sourceY + (targetY - sourceY) * 0.65 
    };
    const p3 = { 
      x: sourceX + particle.curveOffsetX * 0.3, 
      y: targetY + particle.curveOffsetY 
    };
    
    return bezierPoint(t, p0, p1, p2, p3);
  }

  private animate = () => {
    if (!this.isRunning || !this.ctx) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    let allDead = true;

    this.particles.forEach((p) => {
      if (p.life >= 1) return;
      allDead = false;

      p.life += p.lifeSpeed;

      if (p.phase === 'burst') {
        // 爆发阶段：自由喷射 + 重力
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // 轻微重力
        p.vx *= 0.98; // 空气阻力
        
        // 进入流动阶段
        if (p.life > p.burstTime) {
          p.phase = 'flow';
          p.curveT = 0;
        }
      } else {
        // 流动阶段：沿贝塞尔曲线运动
        p.curveT += p.curveSpeed;
        const curvePos = this.getCurvePoint(p.curveT, p);
        
        // 添加微小的横向抖动，模拟水流中的漂浮感
        const jitterX = Math.sin(p.life * 20 + p.size * 10) * 2;
        const jitterY = Math.cos(p.life * 15 + p.size * 8) * 1.5;
        
        p.x = curvePos.x + jitterX;
        p.y = curvePos.y + jitterY;
      }

      // 大小和透明度随生命周期变化
      // 爆发时快速放大，流动时逐渐缩小消失
      let scale: number;
      let opacity: number;
      
      if (p.phase === 'burst') {
        const burstProgress = p.life / p.burstTime;
        scale = 0.5 + burstProgress * 0.8;
        opacity = p.opacity * Math.min(1, burstProgress * 2);
      } else {
        const flowProgress = (p.life - p.burstTime) / (1 - p.burstTime);
        scale = 1.3 - flowProgress * 0.9;
        opacity = p.opacity * (1 - flowProgress);
      }

      // 绘制发光粒子
      const size = Math.max(0.5, p.size * scale);
      
      this.ctx!.save();
      this.ctx!.globalAlpha = Math.max(0, Math.min(1, opacity));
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
      if (this.onComplete) {
        this.onComplete();
      }
      return;
    }

    this.animationId = requestAnimationFrame(this.animate);
  };
}
