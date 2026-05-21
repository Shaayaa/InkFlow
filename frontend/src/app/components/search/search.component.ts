import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { MangaService } from '../../services/manga.service';
import { MangaCardComponent } from '../card/manga-card.component';
import { Manga } from '../../models/manga.model';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatIconModule,
    MatButtonModule, MatSelectModule, MatProgressSpinnerModule, MatPaginatorModule, MangaCardComponent],
  template: `
    <div class="search-page">
      <div class="search-header">
        <h2>Browse Titles</h2>
        <div class="filters">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Search manga, manhwa, manhua...</mat-label>
            <input matInput [(ngModel)]="query" (ngModelChange)="onQueryChange($event)" />
            <mat-icon matPrefix>search</mat-icon>
            <button *ngIf="query" matSuffix mat-icon-button (click)="clearQuery()">
              <mat-icon>close</mat-icon>
            </button>
          </mat-form-field>

          <mat-form-field appearance="outline" class="lang-filter">
            <mat-label>Language</mat-label>
            <mat-select [(ngModel)]="selectedLang" (ngModelChange)="doSearch()">
              <mat-option value="">All</mat-option>
              <mat-option value="ko">🇰🇷 Manhwa (Korean)</mat-option>
              <mat-option value="zh">🇨🇳 Manhua (Chinese)</mat-option>
              <mat-option value="ja">🇯🇵 Manga (Japanese)</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <div *ngIf="loading" class="spinner-wrap">
        <mat-spinner diameter="48"></mat-spinner>
      </div>

      <div *ngIf="!loading && results.length === 0 && searched" class="empty-state">
        <mat-icon>search_off</mat-icon>
        <p>No results found for "{{ query }}"</p>
      </div>

      <div *ngIf="!loading && results.length > 0">
        <p class="result-count">{{ total }} results</p>
        <div class="manga-grid">
          <app-manga-card *ngFor="let manga of results" [manga]="manga" />
        </div>
        <mat-paginator
          [length]="total"
          [pageSize]="20"
          [pageIndex]="page - 1"
          (page)="onPageChange($event)"
          hidePageSize
        />
      </div>
    </div>
  `,
  styles: [`
    .search-page { padding: 24px 16px; max-width: 1400px; margin: 0 auto; }
    h2 { font-size: 1.8rem; font-weight: 700; margin: 0 0 20px; }
    .filters { display: flex; gap: 16px; flex-wrap: wrap; }
    .search-field { flex: 1; min-width: 260px; }
    .lang-filter { width: 220px; }
    .manga-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 16px; margin-bottom: 24px;
    }
    .spinner-wrap { display: flex; justify-content: center; padding: 60px; }
    .result-count { color: rgba(255,255,255,0.5); font-size: 0.9rem; margin-bottom: 16px; }
    .empty-state { text-align: center; padding: 80px 20px; color: rgba(255,255,255,0.4); }
    .empty-state mat-icon { font-size: 64px; width: 64px; height: 64px; margin-bottom: 16px; }
    @media(max-width:600px) { .manga-grid { grid-template-columns: repeat(2,1fr); } }
  `]
})
export class SearchComponent implements OnInit, OnDestroy {
  query = '';
  selectedLang = 'ko';
  results: Manga[] = [];
  total = 0;
  page = 1;
  loading = false;
  searched = false;
  private destroy$ = new Subject<void>();
  private search$ = new Subject<string>();

  constructor(private mangaService: MangaService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.search$.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.doSearch());
    this.doSearch();
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  onQueryChange(q: string) { this.page = 1; this.search$.next(q); }

  clearQuery() { this.query = ''; this.page = 1; this.doSearch(); }

  doSearch() {
    this.loading = true;
    this.searched = true;
    this.mangaService.search(this.query, this.selectedLang || undefined, this.page).subscribe({
      next: res => { this.results = res.data; this.total = res.total; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onPageChange(e: PageEvent) { this.page = e.pageIndex + 1; this.doSearch(); window.scrollTo(0, 0); }
}
