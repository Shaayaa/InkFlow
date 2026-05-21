import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'search',
    loadComponent: () => import('./components/search/search.component').then(m => m.SearchComponent)
  },
  {
    path: 'manga/:id',
    loadComponent: () => import('./components/manga-detail/manga-detail.component').then(m => m.MangaDetailComponent)
  },
  {
    path: 'read/:chapterId',
    loadComponent: () => import('./components/reader/reader.component').then(m => m.ReaderComponent)
  },
  {
    path: 'library',
    loadComponent: () => import('./components/library/library.component').then(m => m.LibraryComponent)
  },
  {
    path: 'team',
    loadComponent: () => import('./components/developer-team/developer-team.component').then(m => m.DeveloperTeamComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
