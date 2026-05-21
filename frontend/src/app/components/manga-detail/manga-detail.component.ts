import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MangaService } from '../../services/manga.service';
import { LibraryService } from '../../services/library.service';
import { Manga, Chapter } from '../../models/manga.model';

@Component({
  selector: 'app-manga-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatChipsModule,
    MatProgressSpinnerModule, MatDividerModule, MatTooltipModule, MatSnackBarModule],
  template: `
    <div *ngIf="loading" class="spinner-wrap"><mat-spinner diameter="56"></mat-spinner></div>

    <div *ngIf="manga && !loading" class="detail-page">
      <!-- Banner -->
      <div class="banner" [style.backgroundImage]="'url(' + manga.coverUrl + ')'">
        <div class="banner-overlay"></div>
        <div class="banner-content">
          <div class="cover-wrapper">
            <img [src]="manga.coverUrl || 'assets/no-cover.png'" [alt]="manga.title" class="cover" />
          </div>
          <div class="info">
            <div class="lang-tag">{{ langLabel(manga.originalLanguage) }}</div>
            <h1>{{ manga.title }}</h1>
            <p class="alt-titles" *ngIf="manga.altTitles?.length">
              {{ manga.altTitles?.join(' • ') }}
            </p>
            <div class="meta-row">
              <span class="status" [class]="manga.status">{{ manga.status }}</span>
              <span *ngIf="manga.year">{{ manga.year }}</span>
              <span *ngIf="manga.authors?.length">By {{ manga.authors?.join(', ') }}</span>
            </div>
            <div class="tags">
              <span class="tag" *ngFor="let tag of manga.tags">{{ tag }}</span>
            </div>
            <div class="actions">
              <button mat-raised-button color="primary" *ngIf="chapters.length"
                [routerLink]="['/read', chapters[chapters.length-1].id]"
                [queryParams]="{mangaId: manga.id, chapterNum: chapters[chapters.length-1].chapter}">
                <mat-icon>play_arrow</mat-icon> Start Reading
              </button>
              <button mat-raised-button [color]="inLibrary ? 'warn' : 'accent'" (click)="toggleLibrary()">
                <mat-icon>{{ inLibrary ? 'bookmark_remove' : 'bookmark_add' }}</mat-icon>
                {{ inLibrary ? 'Remove from Library' : 'Add to Library' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Description -->
      <div class="section">
        <h3>Synopsis</h3>
        <p class="description" [class.collapsed]="!descExpanded" (click)="descExpanded = !descExpanded">
          {{ manga.description || 'No description available.' }}
        </p>
        <button mat-button *ngIf="manga.description && manga.description.length > 300"
          (click)="descExpanded = !descExpanded">
          {{ descExpanded ? 'Show less' : 'Show more' }}
        </button>
      </div>

      <mat-divider></mat-divider>

      <!-- Chapters -->
      <div class="section">
        <div class="section-header">
          <h3>Chapters ({{ totalChapters }})</h3>
        </div>
        <div *ngIf="loadingChapters" class="spinner-wrap"><mat-spinner diameter="36"></mat-spinner></div>
        <div class="chapter-list" *ngIf="!loadingChapters">
          <a *ngFor="let ch of chapters"
            class="chapter-row"
            [routerLink]="['/read', ch.id]"
            [queryParams]="{mangaId: manga!.id, chapterNum: ch.chapter}">
            <div class="ch-left">
              <mat-icon>menu_book</mat-icon>
              <div>
                <div class="ch-num">Chapter {{ ch.chapter }}<span *ngIf="ch.title"> — {{ ch.title }}</span></div>
                <div class="ch-meta">{{ ch.pages }} pages <span *ngIf="ch.group">· {{ ch.group }}</span></div>
              </div>
            </div>
            <span class="ch-date">{{ ch.publishAt | date:'MMM d, y' }}</span>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .spinner-wrap { display:flex; justify-content:center; padding: 80px; }
    .banner { position: relative; min-height: 380px; background-size: cover; background-position: center top; }
    .banner-overlay { position:absolute; inset:0; background: linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 60%, rgba(0,0,0,0.2) 100%); }
    .banner-content { position:relative; display:flex; gap:32px; padding:40px 32px; max-width:1200px; margin:0 auto; }
    .cover-wrapper { flex-shrink:0; }
    .cover { width:180px; border-radius:12px; box-shadow:0 8px 32px rgba(0,0,0,0.6); }
    .info { flex:1; color:white; }
    .lang-tag { display:inline-block; background:#e040fb; color:white; border-radius:4px;
      padding:2px 10px; font-size:12px; font-weight:700; text-transform:uppercase; margin-bottom:10px; }
    h1 { font-size:clamp(1.5rem,3vw,2.2rem); font-weight:800; margin:0 0 8px; }
    .alt-titles { color:rgba(255,255,255,0.5); font-size:0.85rem; margin:0 0 12px; }
    .meta-row { display:flex; gap:16px; align-items:center; flex-wrap:wrap; margin-bottom:12px; font-size:0.9rem; color:rgba(255,255,255,0.7); }
    .status { font-weight:700; text-transform:capitalize; }
    .status.ongoing { color:#4caf50; }
    .status.completed { color:#2196f3; }
    .tags { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:20px; }
    .tag { font-size:12px; padding:4px 10px; border-radius:20px; background:rgba(255,255,255,0.12); color:rgba(255,255,255,0.75); }
    .actions { display:flex; gap:12px; flex-wrap:wrap; }
    .section { padding:24px 32px; max-width:1200px; margin:0 auto; }
    h3 { font-size:1.2rem; font-weight:700; margin:0 0 12px; }
    .description { line-height:1.7; color:rgba(255,255,255,0.75); cursor:pointer; }
    .description.collapsed { display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; }
    .section-header { display:flex; justify-content:space-between; align-items:center; }
    .chapter-list { display:flex; flex-direction:column; gap:2px; }
    .chapter-row { display:flex; justify-content:space-between; align-items:center;
      padding:12px 16px; border-radius:8px; cursor:pointer; text-decoration:none; color:inherit;
      transition:background 0.15s; }
    .chapter-row:hover { background:rgba(255,255,255,0.08); }
    .ch-left { display:flex; align-items:center; gap:12px; }
    .ch-num { font-weight:500; font-size:0.95rem; }
    .ch-meta { font-size:0.8rem; color:rgba(255,255,255,0.4); margin-top:2px; }
    .ch-date { font-size:0.8rem; color:rgba(255,255,255,0.35); white-space:nowrap; }
    @media(max-width:600px) {
      .banner-content { flex-direction:column; padding:24px 16px; }
      .cover { width:130px; }
      .section { padding:16px; }
    }
  `]
})
export class MangaDetailComponent implements OnInit {
  manga: Manga | null = null;
  chapters: Chapter[] = [];
  totalChapters = 0;
  loading = true;
  loadingChapters = true;
  descExpanded = false;

  constructor(
    private route: ActivatedRoute,
    private mangaService: MangaService,
    public libraryService: LibraryService,
    private snack: MatSnackBar
  ) {}

  get inLibrary(): boolean { return this.manga ? this.libraryService.isInLibrary(this.manga.id) : false; }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.mangaService.getManga(id).subscribe({
      next: m => { this.manga = m; this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.mangaService.getChapters(id).subscribe({
      next: res => { this.chapters = res.data; this.totalChapters = res.total; this.loadingChapters = false; },
      error: () => { this.loadingChapters = false; }
    });
  }

  langLabel(lang?: string): string {
    const map: Record<string, string> = { ko: 'Manhwa 🇰🇷', zh: 'Manhua 🇨🇳', 'zh-hk': 'Manhua 🇨🇳', ja: 'Manga 🇯🇵' };
    return map[lang || ''] || lang || '';
  }

  toggleLibrary() {
    if (!this.manga) return;
    this.libraryService.toggleLibrary(this.manga).subscribe(() => {
      const msg = this.inLibrary ? `Added to library` : `Removed from library`;
      this.snack.open(msg, 'OK', { duration: 2500 });
    });
  }
}
