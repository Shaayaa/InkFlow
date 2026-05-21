import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MangaService } from '../../services/manga.service';
import { LibraryService } from '../../services/library.service';
import { Page } from '../../models/manga.model';

@Component({
  selector: 'app-reader',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule, MatButtonModule, MatIconModule, MatSliderModule, MatTooltipModule],
  template: `
    <div class="reader-container" [class.hide-ui]="hideUI">
      <!-- Top bar -->
      <div class="reader-bar top-bar">
        <button mat-icon-button (click)="goBack()" matTooltip="Back">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <span class="chapter-title">Chapter {{ chapterNum }}</span>
        <span class="page-info">{{ currentPage + 1 }} / {{ pages.length }}</span>
        <button mat-icon-button (click)="toggleLowQuality()" [matTooltip]="lowQuality ? 'High quality' : 'Data saver'">
          <mat-icon>{{ lowQuality ? 'hd' : 'data_saver_on' }}</mat-icon>
        </button>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="spinner-wrap">
        <mat-spinner diameter="56"></mat-spinner>
        <p>Loading chapter...</p>
      </div>

      <!-- Pages (vertical scroll mode) -->
      <div *ngIf="!loading" class="pages-container" (click)="toggleUI()">
        <img
          *ngFor="let page of pages; let i = index"
          [src]="lowQuality ? page.urlLow : page.url"
          [alt]="'Page ' + (i+1)"
          class="manga-page"
          loading="lazy"
          (load)="onPageLoad(i)"
        />
      </div>

      <!-- Bottom bar -->
      <div class="reader-bar bottom-bar" *ngIf="!loading">
        <button mat-icon-button [disabled]="!hasPrev" (click)="navigate('prev')" matTooltip="Previous chapter">
          <mat-icon>skip_previous</mat-icon>
        </button>
        <span class="scroll-hint">Tap image to toggle controls</span>
        <button mat-icon-button [disabled]="!hasNext" (click)="navigate('next')" matTooltip="Next chapter">
          <mat-icon>skip_next</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .reader-container { background: #111; min-height: 100vh; position: relative; }
    .reader-bar {
      position: fixed; left:0; right:0; z-index: 100;
      background: rgba(0,0,0,0.85); backdrop-filter: blur(8px);
      display: flex; align-items: center; padding: 8px 16px; gap: 12px;
      transition: opacity 0.3s, transform 0.3s;
    }
    .top-bar { top:0; }
    .bottom-bar { bottom:0; justify-content: space-between; }
    .hide-ui .reader-bar { opacity: 0; pointer-events: none; }
    .chapter-title { flex:1; font-weight:600; font-size:0.95rem; }
    .page-info { font-size:0.85rem; color:rgba(255,255,255,0.6); }
    .scroll-hint { font-size:0.8rem; color:rgba(255,255,255,0.4); }
    .spinner-wrap { display:flex; flex-direction:column; align-items:center; justify-content:center;
      min-height:80vh; gap:16px; color:rgba(255,255,255,0.5); }
    .pages-container { padding: 56px 0 56px; display:flex; flex-direction:column; align-items:center; }
    .manga-page { max-width: 800px; width: 100%; display:block; margin:0 auto; }
    @media(max-width:800px) { .manga-page { max-width:100%; } }
  `]
})
export class ReaderComponent implements OnInit {
  pages: Page[] = [];
  loading = true;
  currentPage = 0;
  hideUI = false;
  lowQuality = false;
  chapterNum = '';
  mangaId = '';
  chapterId = '';
  hasPrev = false;
  hasNext = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private mangaService: MangaService,
    private libraryService: LibraryService
  ) {}

  ngOnInit() {
    this.chapterId = this.route.snapshot.paramMap.get('chapterId')!;
    this.mangaId = this.route.snapshot.queryParamMap.get('mangaId') || '';
    this.chapterNum = this.route.snapshot.queryParamMap.get('chapterNum') || '';

    this.mangaService.getPages(this.chapterId).subscribe({
      next: res => { this.pages = res.pages; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onPageLoad(i: number) { this.currentPage = i; }

  toggleUI() { this.hideUI = !this.hideUI; }

  toggleLowQuality() { this.lowQuality = !this.lowQuality; }

  goBack() {
    if (this.mangaId) this.router.navigate(['/manga', this.mangaId]);
    else this.router.navigate(['/']);
  }

  navigate(dir: 'prev' | 'next') {
    // In a full app, you'd keep a chapter list and navigate between them
    this.goBack();
  }

  @HostListener('window:scroll')
  onScroll() {
    const pages = document.querySelectorAll('.manga-page');
    pages.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
        this.currentPage = i;
      }
    });
  }
}
