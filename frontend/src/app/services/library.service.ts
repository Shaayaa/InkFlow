import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Manga, LibraryItem, HistoryItem } from '../models/manga.model';

const API = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  libraryIds = signal<Set<string>>(new Set());

  constructor(private http: HttpClient) {
    this.loadLibraryIds();
  }

  private loadLibraryIds() {
    this.http.get<{ data: LibraryItem[] }>(`${API}/library`).subscribe(res => {
      this.libraryIds.set(new Set(res.data.map(i => i.id)));
    });
  }

  getLibrary(): Observable<{ data: LibraryItem[] }> {
    return this.http.get<{ data: LibraryItem[] }>(`${API}/library`);
  }

  isInLibrary(id: string): boolean {
    return this.libraryIds().has(id);
  }

  addToLibrary(manga: Manga): Observable<any> {
    return this.http.post(`${API}/library`, {
      id: manga.id,
      title: manga.title,
      description: manga.description,
      cover_url: manga.coverUrl,
      status: manga.status,
      content_rating: manga.contentRating,
      tags: manga.tags
    }).pipe(tap(() => {
      const ids = new Set(this.libraryIds());
      ids.add(manga.id);
      this.libraryIds.set(ids);
    }));
  }

  removeFromLibrary(id: string): Observable<any> {
    return this.http.delete(`${API}/library/${id}`).pipe(tap(() => {
      const ids = new Set(this.libraryIds());
      ids.delete(id);
      this.libraryIds.set(ids);
    }));
  }

  toggleLibrary(manga: Manga): Observable<any> {
    return this.isInLibrary(manga.id)
      ? this.removeFromLibrary(manga.id)
      : this.addToLibrary(manga);
  }

  saveProgress(mangaId: string, chapterId: string, chapterNum: string, page: number) {
    return this.http.post(`${API}/library/progress`, {
      manga_id: mangaId, chapter_id: chapterId, chapter_num: chapterNum, page
    });
  }

  getProgress(mangaId: string, chapterId: string): Observable<{ page: number }> {
    return this.http.get<{ page: number }>(`${API}/library/progress/${mangaId}/${chapterId}`);
  }

  getHistory(): Observable<{ data: HistoryItem[] }> {
    return this.http.get<{ data: HistoryItem[] }>(`${API}/library/history/recent`);
  }
}
