import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule, MatBadgeModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <a routerLink="/" class="brand">
        <mat-icon>auto_stories</mat-icon>
        <span>InkFlow</span>
      </a>

      <span class="spacer"></span>

      <nav class="nav-links">
        <a mat-button routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">
          <mat-icon>home</mat-icon> Home
        </a>
        <a mat-button routerLink="/search" routerLinkActive="active">
          <mat-icon>search</mat-icon> Browse
        </a>
        <a mat-button routerLink="/library" routerLinkActive="active">
          <mat-icon>bookmarks</mat-icon> Library
        </a>
        <a mat-button routerLink="/team" routerLinkActive="active">
          <mat-icon>people</mat-icon> Team
        </a>
      </nav>
    </mat-toolbar>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: white;
      font-size: 1.3rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .spacer { flex: 1; }
    .nav-links { display: flex; gap: 4px; }
    .nav-links a { color: rgba(255,255,255,0.85); border-radius: 8px; }
    .nav-links a.active { color: white; background: rgba(255,255,255,0.15); }
    mat-icon { margin-right: 4px; }
  `]
})
export class NavbarComponent {}
