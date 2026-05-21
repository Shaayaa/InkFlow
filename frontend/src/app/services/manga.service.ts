import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Manga, Chapter, Page } from '../models/manga.model';

const API = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class MangaService {
  constructor(private http: HttpClient) {}

  getTrending(): Observable<{ data: Manga[] }> {
    return this.http.get<{ data: Manga[] }>(`${API}/manga/trending`);
  }

  getLatest(): Observable<{ data: Manga[] }> {
    return this.http.get<{ data: Manga[] }>(`${API}/manga/latest`);
  }

  search(query: string, lang?: string, page = 1): Observable<{ data: Manga[]; total: number }> {
    let params = new HttpParams().set('q', query).set('page', page.toString());
    if (lang) params = params.set('lang', lang);
    return this.http.get<{ data: Manga[]; total: number }>(`${API}/manga/search`, { params });
  }

  getManga(id: string): Observable<Manga> {
    return this.http.get<Manga>(`${API}/manga/${id}`);
  }

  getChapters(id: string, page = 1): Observable<{ data: Chapter[]; total: number }> {
    const params = new HttpParams().set('page', page.toString());
    return this.http.get<{ data: Chapter[]; total: number }>(`${API}/manga/${id}/chapters`, { params });
  }

  getPages(chapterId: string): Observable<{ pages: Page[]; total: number }> {
    return this.http.get<{ pages: Page[]; total: number }>(`${API}/manga/chapter/${chapterId}/pages`);
  }
}
