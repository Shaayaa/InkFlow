import { Component, OnInit, AfterViewInit, ElementRef, Renderer2, HostListener, ViewChild, ViewContainerRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MangaService } from '../../services/manga.service';
import { MangaCardComponent } from '../card/manga-card.component';
import { Manga } from '../../models/manga.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTabsModule, MangaCardComponent],
  template: `
    <div class="home">
      <!-- Hero -->
      <section class="hero">
          <div class="hero-content">
          <h1>Your Gateway to<br><span class="accent">Manhua & Manhwa</span></h1>
          <p>Discover thousands of Korean manhwa and Chinese manhua, all in one place. Free, updated daily.</p>
          <div class="hero-actions">
            <a mat-raised-button color="primary" routerLink="/search">
              <mat-icon>search</mat-icon> Browse Library
            </a>
            <a mat-stroked-button routerLink="/library">
              <mat-icon>bookmarks</mat-icon> My Library
            </a>
            <a mat-stroked-button routerLink="/team">
              <mat-icon>people</mat-icon> Meet the Team
            </a>
          </div>
          <div class="hero-stats">
            <div class="stat"><strong>{{displayCount}}</strong><span>Titles</span></div>
            <div class="stat"><strong class="badge">Free</strong><span>Always</span></div>
            <div class="stat"><strong>{{displayUpdates}}</strong><span>Updates</span></div>
          </div>
          <ng-template #waterHost></ng-template>
        </div>
      </section>

      <!-- Content -->
      <div class="content-section">
        <mat-tab-group animationDuration="200ms">
          <mat-tab label="🔥 Trending">
            <div class="tab-content">
              <div *ngIf="loadingTrending" class="spinner-wrap">
                <mat-spinner diameter="48"></mat-spinner>
              </div>
              <div *ngIf="!loadingTrending" class="manga-grid">
                <app-manga-card *ngFor="let manga of trending" [manga]="manga" />
              </div>
            </div>
          </mat-tab>
          <mat-tab label="🆕 Latest Updates">
            <div class="tab-content">
              <div *ngIf="loadingLatest" class="spinner-wrap">
                <mat-spinner diameter="48"></mat-spinner>
              </div>
              <div *ngIf="!loadingLatest" class="manga-grid">
                <app-manga-card *ngFor="let manga of latest" [manga]="manga" />
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styles: [`
    .home { min-height: 100vh; }

    .hero {
      --tx: 0px; --ty: 0px; --bg-pos: 20% 20%;
      background: radial-gradient(circle at var(--bg-pos), rgba(124,58,237,0.14), transparent 18%),
                  radial-gradient(circle at 78% 14%, rgba(7,114,248,0.08), transparent 16%),
                  linear-gradient(180deg, #02030a 0%, #041026 40%, #07243a 100%);
      padding: 100px 24px 60px;
      text-align: center;
      position: relative;
      overflow: hidden;
      transition: background-position 400ms ease;
    }

    .hero::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.04));
      mix-blend-mode: overlay;
      pointer-events: none;
      transition: transform 400ms ease;
    }

    .hero.animated::before { transform: translateY(-6px); }

    .hero-content {
      max-width: 820px;
      margin: 0 auto;
      transform: translate3d(var(--tx), var(--ty), 0);
      transition: transform 300ms cubic-bezier(.2,.9,.3,1);
      position: relative;
      z-index: 2;
    }

    /* water + bubbles decorative layer moved to global styles to reduce component size */
    .hero-water { position: absolute; inset: auto 0 0 0; height: 46%; pointer-events: none; z-index: 1; overflow: visible; }

    h1 {
      font-size: clamp(2rem, 5vw, 4rem);
      font-weight: 900;
      margin: 0 0 16px;
      line-height: 1.02;
      color: #ffffff;
      text-shadow: 0 6px 24px rgba(0,0,0,0.6);
      opacity: 0; transform: translateY(18px);
      animation: fadeUp 700ms forwards ease; animation-delay: 180ms;
    }

    .accent { color: #f048ff; background: linear-gradient(90deg,#ff6ec7,#b388ff); -webkit-background-clip: text; background-clip: text; color: transparent; }

    .hero p {
      font-size: 1.05rem; color: rgba(255,255,255,0.8); margin: 12px 0 28px;
      opacity: 0; transform: translateY(10px);
      animation: fadeUp 700ms forwards ease; animation-delay: 320ms;
    }

    .hero-actions { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; margin-bottom: 40px; }
    .hero-actions a {
      padding: 12px 26px; border-radius: 999px; font-weight: 700; transition: transform 220ms ease, box-shadow 220ms ease;
      opacity: 0; transform: translateY(8px);
      animation: fadeUp 700ms forwards ease; animation-delay: 420ms;
    }
    .hero-actions a:hover { transform: translateY(-6px) scale(1.02); box-shadow: 0 12px 30px rgba(160,80,255,0.12); }

    .hero-stats { display: flex; gap: 40px; justify-content: center; margin-top: 8px; }
    .stat { display: flex; flex-direction: column; align-items: center; color: white; opacity: 0; transform: translateY(8px); }
    .stat:nth-child(1) { animation: fadeUp 700ms forwards ease; animation-delay: 520ms; }
    .stat:nth-child(2) { animation: fadeUp 700ms forwards ease; animation-delay: 600ms; }
    .stat:nth-child(3) { animation: fadeUp 700ms forwards ease; animation-delay: 680ms; }

    .stat strong { font-size: 1.6rem; font-weight: 900; color: #f048ff; }
    .stat span { font-size: 0.78rem; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 1px; }

    .content-section { padding: 0 16px 40px; max-width: 1400px; margin: 0 auto; }
    .tab-content { padding: 24px 0; }
    .manga-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; }
    .spinner-wrap { display: flex; justify-content: center; padding: 60px; }

    @keyframes fadeUp {
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 900px) {
      .hero { padding: 72px 16px 48px; }
      .hero-content { padding: 0 8px; }
    }

    @media (max-width: 600px) {
      .manga-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
      .hero-stats { gap: 18px; }
      .hero-actions a { padding: 10px 18px; }
    }

    /* reduce motion accessibility */
    @media (prefers-reduced-motion: reduce) {
      .hero, .hero-content, .hero-decor .dot, .hero-actions a, .stat { transition: none !important; animation: none !important; }
    }
  `]
})
export class HomeComponent implements OnInit, AfterViewInit {
  trending: Manga[] = [];
  latest: Manga[] = [];
  loadingTrending = true;
  loadingLatest = true;

  constructor(private mangaService: MangaService, private el: ElementRef, private renderer: Renderer2) {}

  @ViewChild('waterHost', { read: ViewContainerRef, static: true }) waterHost!: ViewContainerRef;

  ngAfterViewInit() {
    const hero = this.el.nativeElement.querySelector('.hero');
    if (hero) {
      this.renderer.addClass(hero, 'animated');
    }
    this.startCountUp();
    // lazy-load the heavy HeroWaterComponent to reduce initial bundle
    import('./hero-water.component').then(m => {
      const comp = m.HeroWaterComponent;
      try { this.waterHost.createComponent(comp); } catch(e) { /* ignore */ }
    }).catch(() => {});

    // localized ripple on CTA buttons
    const actions = this.el.nativeElement.querySelector('.hero-actions');
    if (actions && typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      actions.addEventListener('pointerdown', (ev: PointerEvent) => {
        const target = ev.target as HTMLElement;
        const btn = target.closest('a') as HTMLElement;
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'js-ripple';
        const size = Math.max(rect.width, rect.height) * 1.6;
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (ev.clientX - rect.left - size/2) + 'px';
        ripple.style.top = (ev.clientY - rect.top - size/2) + 'px';
        btn.appendChild(ripple);
        requestAnimationFrame(() => ripple.classList.add('animate'));
        setTimeout(() => { ripple.remove(); }, 800);
      });
    }
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove(e: PointerEvent) {
    const hero = this.el.nativeElement.querySelector('.hero');
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0..1
    const y = (e.clientY - rect.top) / rect.height; // 0..1
    const tx = (x - 0.5) * 20; // translate range
    const ty = (y - 0.5) * 14;
    this.renderer.setStyle(hero, '--tx', tx + 'px');
    this.renderer.setStyle(hero, '--ty', ty + 'px');
    const bgPosX = 20 + (x - 0.5) * 10; // percent
    const bgPosY = 20 + (y - 0.5) * 8;
    this.renderer.setStyle(hero, '--bg-pos', `${bgPosX}% ${bgPosY}%`);
  }

  @HostListener('pointerleave', ['$event'])
  onPointerLeave() {
    const hero = this.el.nativeElement.querySelector('.hero');
    if (!hero) return;
    this.renderer.setStyle(hero, '--tx', '0px');
    this.renderer.setStyle(hero, '--ty', '0px');
    this.renderer.setStyle(hero, '--bg-pos', `20% 20%`);
  }

  // Count-up for the first stat (Titles) and for Updates
  targetCount = 50000;
  displayCount = '0';
  targetUpdates = 120;
  displayUpdates = '0';

  startCountUp() {
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.displayCount = this.formatCount(this.targetCount);
      this.displayUpdates = String(this.targetUpdates) + '+';
      return;
    }
    this.animateNumber(this.targetCount, 1200, v => this.displayCount = this.formatCount(v));
    // smaller, snappier count for updates
    this.animateNumber(this.targetUpdates, 900, v => this.displayUpdates = String(v) + '+');
  }

  animateNumber(target: number, duration: number, cb: (v: number) => void) {
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.floor(target * eased);
      cb(current);
      if (t < 1) requestAnimationFrame(tick);
      else cb(target);
    };
    requestAnimationFrame(tick);
  }

  formatCount(n: number) {
    if (n >= 1000) return Math.round(n / 1000) + 'K+';
    return String(n);
  }

  ngOnInit() {
    this.mangaService.getTrending().subscribe({
      next: res => { this.trending = res.data; this.loadingTrending = false; },
      error: () => { this.loadingTrending = false; }
    });
    this.mangaService.getLatest().subscribe({
      next: res => { this.latest = res.data; this.loadingLatest = false; },
      error: () => { this.loadingLatest = false; }
    });
  }
}
