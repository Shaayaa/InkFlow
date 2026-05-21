import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Bubble { x: number; y: number; r: number; speed: number; phase: number; amp: number; }

@Component({
  selector: 'app-hero-water',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="hero-water-inner" aria-hidden="true">
      <canvas #waveCanvas class="wave-canvas" aria-hidden="true"></canvas>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }
    .hero-water-inner { position: absolute; inset: auto 0 0 0; height: 46%; pointer-events: none; z-index: 1; overflow: visible; }
    .wave-canvas { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; display: block; }
  `]
})
export class HeroWaterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('waveCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D | null;
  private raf = 0;
  private bubbles: Bubble[] = [];
  private last = 0;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private bubbleCount = 6; // tunable

  constructor(private zone: NgZone) {}

  ngAfterViewInit() {
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this.resize();
    window.addEventListener('resize', this.resize);
    this.initBubbles();
    if (!prefersReduced) {
      this.zone.runOutsideAngular(() => { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); });
    } else {
      this.drawStatic();
    }
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
  }

  private resize = () => {
    const canvas = this.canvasRef.nativeElement;
    this.width = canvas.clientWidth || window.innerWidth;
    this.height = Math.max(120, Math.round(window.innerHeight * 0.46));
    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    canvas.style.width = this.width + 'px';
    canvas.style.height = this.height + 'px';
    if (this.ctx) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private initBubbles() {
    this.bubbles = [];
    for (let i = 0; i < this.bubbleCount; i++) {
      this.bubbles.push({
        x: Math.random(),
        y: Math.random() * 0.9 + 0.05,
        r: 4 + Math.random() * 14,
        speed: 0.12 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        amp: 6 + Math.random() * 12
      });
    }
  }

  private loop = (now: number) => {
    const dt = Math.min(40, now - this.last) / 1000;
    this.last = now;
    this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  }

  private update(dt: number) {
    for (const b of this.bubbles) {
      b.y -= b.speed * dt;
      b.phase += dt * 1.2;
      if (b.y < -0.15) {
        b.y = 1.05 + Math.random() * 0.15;
        b.x = Math.random();
      }
    }
  }

  private draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvasRef.nativeElement.width / this.dpr;
    const h = this.canvasRef.nativeElement.height / this.dpr;
    ctx.clearRect(0, 0, w, h);

    // draw layered waves with cyan-purple water palette
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, 'rgba(54,209,220,0.10)'); // cyan
    gradient.addColorStop(1, 'rgba(91,59,210,0.06)'); // purple
    ctx.fillStyle = gradient;

    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      const amplitude = 6 + layer * 6;
      const freq = 0.0025 + layer * 0.0012;
      const phase = performance.now() * (0.0006 + layer * 0.0009) + layer * 0.2;
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y = h * (0.6 - layer * 0.04) + Math.sin((x * freq) + phase) * amplitude + layer * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.globalAlpha = 0.22 / (layer + 1);
      ctx.fill();
    }

    // draw bubbles
    for (const b of this.bubbles) {
      const bx = b.x * w + Math.sin(b.phase) * b.amp;
      const by = b.y * h;
      const r = b.r;
      const grd = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, r * 0.1, bx, by, r);
      grd.addColorStop(0, 'rgba(255,255,255,0.95)');
      grd.addColorStop(0.4, 'rgba(130,230,255,0.7)');
      grd.addColorStop(0.75, 'rgba(160,140,250,0.22)');
      grd.addColorStop(1, 'rgba(120,90,200,0.06)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawStatic() {
    if (!this.ctx) return;
    // static fallback for reduced motion
    const ctx = this.ctx;
    const w = this.canvasRef.nativeElement.width / this.dpr;
    const h = this.canvasRef.nativeElement.height / this.dpr;
    ctx.clearRect(0, 0, w, h);
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, 'rgba(155,89,182,0.08)');
    gradient.addColorStop(1, 'rgba(41,128,185,0.04)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.5, h * 0.5, w, h);
    ctx.closePath();
    ctx.globalAlpha = 0.12;
    ctx.fill();
  }
}
