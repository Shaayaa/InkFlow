import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-developer-team',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <section class="team-page">
      <div class="team-hero">
        <div class="team-hero-content">
          <h1>Meet the InkFlow Team</h1>
          <p>Built by a passionate developer team focused on delivering the best manga reading experience.</p>
          <a mat-stroked-button routerLink="/">
            <mat-icon>arrow_back</mat-icon>
            Back to Home
          </a>
        </div>
      </div>

      <div class="team-content">
        <div class="team-card">
          <div class="profile-avatar">SS</div>
          <div class="profile-details">
            <h2>shahas shrestha</h2>
            <p class="role">CTO</p>
            <p class="bio">Lead developer and architect behind InkFlow. Passionate about building fast, polished experiences for manga fans.</p>
            <p class="contact">Phone: <a href="tel:7034880007">703-488-0007</a></p>
          </div>
        </div>

        <div class="team-note">
          <h3>Contact Us</h3>
          <p>If you have feedback, questions, or want to work together, reach out anytime using the phone number above.</p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .team-page { min-height: 100vh; padding: 96px 24px 40px; color: rgba(255,255,255,0.95); }
      .team-hero { background: rgba(15,23,42,0.92); border-radius: 24px; padding: 40px; text-align: center; margin-bottom: 32px; }
      .team-hero-content { max-width: 800px; margin: 0 auto; }
      .team-hero h1 { font-size: clamp(2rem, 4vw, 3.6rem); margin: 0 0 16px; }
      .team-hero p { margin: 0 auto 24px; max-width: 640px; color: rgba(255,255,255,0.75); font-size: 1.05rem; }
      .team-content { display: grid; gap: 24px; max-width: 1100px; margin: 0 auto; }
      .team-card { display: grid; grid-template-columns: auto 1fr; gap: 24px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 28px; align-items: center; }
      .profile-avatar { width: 120px; height: 120px; border-radius: 24px; background: linear-gradient(135deg, #7c3aed, #06b6d4); display: grid; place-items: center; font-size: 2.5rem; font-weight: 800; color: white; }
      .profile-details h2 { margin: 0 0 8px; font-size: 2rem; }
      .role { margin: 0 0 14px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
      .bio { margin: 0 0 16px; line-height: 1.7; color: rgba(255,255,255,0.8); }
      .contact a { color: #60a5fa; text-decoration: none; }
      .team-note { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 28px; }
      .team-note h3 { margin: 0 0 12px; font-size: 1.5rem; }
      .team-note p { margin: 0; color: rgba(255,255,255,0.78); line-height: 1.8; }
      @media (max-width: 840px) {
        .team-card { grid-template-columns: 1fr; text-align: center; }
        .team-card .profile-details { text-align: center; }
      }
    `
  ]
})
export class DeveloperTeamComponent {}
