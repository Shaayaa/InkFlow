export interface Manga {
  id: string;
  title: string;
  description?: string;
  coverUrl?: string;
  status?: string;
  year?: number;
  originalLanguage?: string;
  contentRating?: string;
  tags?: string[];
  authors?: string[];
  altTitles?: string[];
}

export interface Chapter {
  id: string;
  chapter: string;
  title?: string;
  pages: number;
  publishAt: string;
  group?: string;
}

export interface Page {
  index: number;
  url: string;
  urlLow: string;
}

export interface LibraryItem extends Manga {
  added_at: string;
  last_chapter_id?: string;
  last_chapter_num?: string;
}

export interface ReadingProgress {
  manga_id: string;
  chapter_id: string;
  chapter_num?: string;
  page: number;
}

export interface HistoryItem {
  manga_id: string;
  manga_title: string;
  chapter_id: string;
  chapter_num?: string;
  cover_url?: string;
  read_at: string;
}
