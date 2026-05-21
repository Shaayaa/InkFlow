import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { Manga } from '../../models/manga.model';
import { LibraryService } from '../../services/library.service';

@Component({
  selector: 'app-manga-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatButtonModule, MatTooltipModule, MatChipsModule],
  template: `
    <mat-card class="manga-card" [routerLink]="['/manga', manga.id]">
      <div class="cover-wrapper">
        <img
          [src]="manga.coverUrl || 'assets/no-cover.png'"
          [alt]="manga.title"
          class="cover-img"
          loading="lazy"
        />
        <div class="lang-badge" [class]="manga.originalLanguage">
          {{ langLabel(manga.originalLanguage) }}
        </div>
        <button
          mat-mini-fab
          class="bookmark-btn"
          [color]="inLibrary ? 'warn' : 'accent'"
          [matTooltip]="inLibrary ? 'Remove from library' : 'Add to library'"
          (click)="onToggleLibrary($event)"
        >
          <mat-icon>{{ inLibrary ? 'bookmark' : 'bookmark_border' }}</mat-icon>
        </button>
      </div>
      <mat-card-content class="card-content">
        <h3 class="manga-title" [title]="manga.title">{{ manga.title }}</h3>
        <div class="meta">
          <span class="status" [class]="manga.status">{{ manga.status }}</span>
          <span *ngIf="manga.year" class="year">{{ manga.year }}</span>
        </div>
        <div class="tags" *ngIf="manga.tags?.length">
          <span class="tag" *ngFor="let tag of manga.tags?.slice(0,3)">{{ tag }}</span>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .manga-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border-radius: 12px;
    }
    .manga-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.3); }
    .cover-wrapper { position: relative; aspect-ratio: 2/3; overflow: hidden; }
    .cover-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s; }
    .manga-card:hover .cover-img { transform: scale(1.05); }
    .lang-badge {
      position: absolute; top: 8px; left: 8px;
      padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.5px; color: white;
    }
    .lang-badge.ko { background: #e53935; }
    .lang-badge.zh, .lang-badge.zh-hk { background: #f4a011; color: #111; }
    .lang-badge.ja { background: #1565c0; }
    .bookmark-btn {
      position: absolute; bottom: 8px; right: 8px;
      opacity: 0; transition: opacity 0.2s; transform: scale(0.85);
    }
    .manga-card:hover .bookmark-btn { opacity: 1; }
    .card-content { padding: 10px 12px 12px; flex: 1; }
    .manga-title { margin: 0 0 6px; font-size: 0.875rem; font-weight: 600; line-height: 1.3;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .meta { display: flex; gap: 8px; align-items: center; margin-bottom: 6px; }
    .status { font-size: 11px; font-weight: 600; text-transform: capitalize; padding: 2px 6px;
      border-radius: 4px; background: rgba(255,255,255,0.1); }
    .status.ongoing { color: #4caf50; }
    .status.completed { color: #2196f3; }
    .status.hiatus { color: #ff9800; }
    .year { font-size: 11px; color: rgba(255,255,255,0.5); }
    .tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .tag { font-size: 10px; padding: 2px 6px; border-radius: 4px;
      background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.6); }
  `]
})
export class MangaCardComponent {
  @Input() manga!: Manga;
  @Output() libraryToggled = new EventEmitter<void>();

  constructor(public libraryService: LibraryService) {}

  get inLibrary(): boolean {
    return this.libraryService.isInLibrary(this.manga.id);
  }

  langLabel(lang?: string): string {
    const map: Record<string, string> = { ko: 'KR', zh: 'CN', 'zh-hk': 'CN', ja: 'JP' };
    return map[lang || ''] || lang?.toUpperCase() || '';
  }

  onToggleLibrary(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    this.libraryService.toggleLibrary(this.manga).subscribe(() => {
      this.libraryToggled.emit();
    });
  }
}
