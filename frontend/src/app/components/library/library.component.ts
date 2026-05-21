import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { LibraryService } from '../../services/library.service';
import { LibraryItem } from '../../models/manga.model';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatCardModule],
  template: `
    <div class="library-page">
      <div class="library-header">
        <h2><mat-icon>bookmarks</mat-icon> My Library</h2>
        <p>{{ items.length }} title{{ items.length !== 1 ? 's' : '' }} saved</p>
      </div>

      <div *ngIf="loading" class="spinner-wrap"><mat-spinner diameter="48"></mat-spinner></div>

      <div *ngIf="!loading && items.length === 0" class="empty-state">
        <mat-icon>bookmark_border</mat-icon>
        <h3>Your library is empty</h3>
        <p>Browse titles and click the bookmark icon to save them here.</p>
        <a mat-raised-button color="primary" routerLink="/search">Browse Titles</a>
      </div>

      <div *ngIf="!loading && items.length > 0" class="manga-grid">
        <div *ngFor="let item of items" class="library-card" [routerLink]="['/manga', item.id]">
          <div class="cover-wrap">
            <img [src]="item.coverUrl || 'assets/no-cover.png'" [alt]="item.title" class="cover" loading="lazy" />
            <button class="remove-btn" mat-mini-fab color="warn"
              (click)="removeFromLibrary($event, item.id)" matTitle="Remove">
              <mat-icon>bookmark_remove</mat-icon>
            </button>
          </div>
          <div class="card-info">
            <h4 [title]="item.title">{{ item.title }}</h4>
            <div class="meta">
              <span class="status" [class]="item.status">{{ item.status }}</span>
              <span *ngIf="item.last_chapter_num" class="last-read">Ch. {{ item.last_chapter_num }}</span>
            </div>
            <div class="added">Added {{ item.added_at | date:'MMM d, y' }}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .library-page { padding: 24px 16px; max-width: 1400px; margin: 0 auto; }
    .library-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; flex-wrap:wrap; }
    .library-header h2 { display:flex; align-items:center; gap:10px; font-size:1.8rem; font-weight:700; margin:0; }
    .library-header p { color:rgba(255,255,255,0.5); margin:0; }
    .spinner-wrap { display:flex; justify-content:center; padding:60px; }
    .empty-state { text-align:center; padding:80px 20px; color:rgba(255,255,255,0.4); }
    .empty-state mat-icon { font-size:72px; width:72px; height:72px; margin-bottom:16px; }
    .empty-state h3 { font-size:1.4rem; margin:0 0 8px; color:rgba(255,255,255,0.7); }
    .empty-state p { margin:0 0 24px; }
    .manga-grid {
      display:grid; grid-template-columns:repeat(auto-fill, minmax(160px, 1fr)); gap:16px;
    }
    .library-card { cursor:pointer; border-radius:12px; overflow:hidden;
      background:rgba(255,255,255,0.05); transition:transform 0.2s, box-shadow 0.2s; }
    .library-card:hover { transform:translateY(-4px); box-shadow:0 12px 24px rgba(0,0,0,0.4); }
    .cover-wrap { position:relative; aspect-ratio:2/3; overflow:hidden; }
    .cover { width:100%; height:100%; object-fit:cover; display:block; transition:transform 0.3s; }
    .library-card:hover .cover { transform:scale(1.05); }
    .remove-btn { position:absolute; bottom:8px; right:8px; opacity:0; transition:opacity 0.2s; transform:scale(0.85); }
    .library-card:hover .remove-btn { opacity:1; }
    .card-info { padding:10px 12px 12px; }
    h4 { margin:0 0 6px; font-size:0.875rem; font-weight:600; line-height:1.3;
      display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .meta { display:flex; gap:8px; align-items:center; margin-bottom:4px; }
    .status { font-size:11px; font-weight:600; text-transform:capitalize; }
    .status.ongoing { color:#4caf50; }
    .status.completed { color:#2196f3; }
    .last-read { font-size:11px; color:rgba(255,255,255,0.4); }
    .added { font-size:11px; color:rgba(255,255,255,0.3); }
    @media(max-width:600px) { .manga-grid { grid-template-columns:repeat(2,1fr); } }
  `]
})
export class LibraryComponent implements OnInit {
  items: LibraryItem[] = [];
  loading = true;

  constructor(private libraryService: LibraryService) {}

  ngOnInit() {
    this.libraryService.getLibrary().subscribe({
      next: res => { this.items = res.data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  removeFromLibrary(event: Event, id: string) {
    event.stopPropagation();
    event.preventDefault();
    this.libraryService.removeFromLibrary(id).subscribe(() => {
      this.items = this.items.filter(i => i.id !== id);
    });
  }
}
