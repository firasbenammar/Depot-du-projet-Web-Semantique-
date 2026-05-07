import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SparqlService } from '../../services/sparql.service';
import { Stats } from '../../models/film.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="hero-content container">
        <div class="hero-badge animate-fade-in">Semantic Web Application</div>
        <h1 class="hero-title animate-fade-in-up">🎬 Film Catalog</h1>
        <p class="hero-subtitle animate-fade-in-up">Powered by <span class="highlight">GraphDB</span> & <span class="highlight">SPARQL</span></p>
        <p class="hero-desc animate-fade-in-up">Explore a rich collection of films, actors, and directors through the power of semantic data and linked knowledge graphs.</p>
        <div class="hero-actions animate-fade-in-up">
          <a routerLink="/films" class="btn btn-primary" id="hero-browse-films">
            <span>🎥</span> Browse Films
          </a>
          <a routerLink="/search" class="btn btn-ghost" id="hero-search">
            <span>🔍</span> Advanced Search
          </a>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="stats-section container">
      <h2 class="section-title">📊 Catalog Overview</h2>

      <div *ngIf="loading" class="spinner-container">
        <div class="spinner"></div>
        <span class="spinner-text">Querying GraphDB...</span>
      </div>

      <div *ngIf="error && !loading" class="error-container">
        <div class="error-icon">⚠️</div>
        <div class="error-title">Connection Error</div>
        <div class="error-message">Could not connect to GraphDB at localhost:7200. Make sure the server is running.</div>
        <button class="btn btn-primary" (click)="loadStats()" id="retry-btn">Retry</button>
      </div>

      <div *ngIf="!loading && !error" class="stats-grid">
        <div class="stat-card card-glass" *ngFor="let stat of statCards; let i = index" [style.animation-delay]="(i * 0.1) + 's'">
          <div class="stat-icon">{{ stat.icon }}</div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-bar">
            <div class="stat-bar-fill" [style.width]="stat.value > 0 ? '100%' : '0%'"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Links -->
    <section class="quick-links container" *ngIf="!loading && !error">
      <h2 class="section-title">🚀 Quick Access</h2>
      <div class="links-grid">
        <a routerLink="/films" class="link-card" id="quick-films">
          <div class="link-icon">🎞️</div>
          <div class="link-title">All Films</div>
          <div class="link-desc">Browse the complete film catalog with ratings and details</div>
          <div class="link-arrow">→</div>
        </a>
        <a routerLink="/actors" class="link-card" id="quick-actors">
          <div class="link-icon">🎭</div>
          <div class="link-title">Actors</div>
          <div class="link-desc">Discover actors and their filmographies</div>
          <div class="link-arrow">→</div>
        </a>
        <a routerLink="/search" class="link-card" id="quick-search">
          <div class="link-icon">🔎</div>
          <div class="link-title">Advanced Search</div>
          <div class="link-desc">Filter by genre, year, and rating</div>
          <div class="link-arrow">→</div>
        </a>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <p>FilmCatalog © 2025 — Built with Angular 17 • GraphDB • SPARQL</p>
      </div>
    </footer>
  `,
  styles: [`
    /* Hero */
    .hero {
      position: relative;
      min-height: 520px;
      display: flex;
      align-items: center;
      padding-top: 64px;
      overflow: hidden;
    }

    .hero-bg {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at 20% 50%, rgba(26, 86, 219, 0.15) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
        linear-gradient(180deg, var(--bg-darkest) 0%, var(--bg-dark) 100%);
      z-index: 0;
    }

    .hero-content {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 60px 24px;
    }

    .hero-badge {
      display: inline-block;
      padding: 6px 16px;
      border-radius: 20px;
      background: var(--accent-subtle);
      color: var(--accent-light);
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 1px;
      text-transform: uppercase;
      border: 1px solid rgba(26, 86, 219, 0.2);
      margin-bottom: 24px;
    }

    .hero-title {
      font-size: 4rem;
      font-weight: 900;
      letter-spacing: -2px;
      line-height: 1.1;
      margin-bottom: 16px;
      background: linear-gradient(135deg, #fff 0%, #93c5fd 50%, #1a56db 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle {
      font-size: 1.4rem;
      color: var(--text-secondary);
      font-weight: 400;
      margin-bottom: 12px;
    }

    .highlight {
      color: var(--accent-light);
      font-weight: 600;
    }

    .hero-desc {
      font-size: 1rem;
      color: var(--text-muted);
      max-width: 560px;
      margin: 0 auto 32px;
      line-height: 1.7;
    }

    .hero-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* Stats */
    .stats-section {
      padding: 60px 24px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 24px;
    }

    .stat-card {
      text-align: center;
      animation: fadeInUp 0.6s ease-out both;
    }

    .stat-icon {
      font-size: 2.5rem;
      margin-bottom: 12px;
    }

    .stat-value {
      font-size: 2.8rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1;
      margin-bottom: 8px;
      background: linear-gradient(135deg, #fff, var(--accent-light));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .stat-label {
      font-size: 0.85rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1.5px;
      font-weight: 600;
      margin-bottom: 16px;
    }

    .stat-bar {
      height: 3px;
      background: var(--border);
      border-radius: 2px;
      overflow: hidden;
    }

    .stat-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent), var(--accent-light));
      border-radius: 2px;
      transition: width 1s ease-out;
    }

    /* Quick Links */
    .quick-links {
      padding: 20px 24px 80px;
    }

    .links-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }

    .link-card {
      display: block;
      padding: 28px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      text-decoration: none;
      transition: var(--transition);
      position: relative;
      overflow: hidden;

      &:hover {
        border-color: var(--accent);
        transform: translateY(-4px);
        box-shadow: var(--shadow-glow);

        .link-arrow {
          transform: translateX(4px);
          color: var(--accent-light);
        }
      }
    }

    .link-icon {
      font-size: 2rem;
      margin-bottom: 16px;
    }

    .link-title {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 8px;
    }

    .link-desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 16px;
    }

    .link-arrow {
      font-size: 1.2rem;
      color: var(--text-muted);
      transition: var(--transition);
    }

    /* Footer */
    .footer {
      padding: 32px 24px;
      text-align: center;
      border-top: 1px solid var(--border);
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    @media (max-width: 768px) {
      .hero-title {
        font-size: 2.5rem;
      }
      .hero-subtitle {
        font-size: 1.1rem;
      }
      .stat-value {
        font-size: 2.2rem;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  loading = true;
  error = false;
  statCards: { icon: string; value: number; label: string }[] = [];

  constructor(private sparql: SparqlService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.error = false;
    this.sparql.getStats().subscribe({
      next: (stats) => {
        this.statCards = [
          { icon: '🎬', value: stats.totalFilms, label: 'Total Films' },
          { icon: '🎭', value: stats.totalActors, label: 'Total Actors' },
          { icon: '🎬', value: stats.totalDirectors, label: 'Total Directors' },
          { icon: '🏷️', value: stats.totalGenres, label: 'Total Genres' }
        ];
        this.loading = false;
        if (stats.totalFilms === 0 && stats.totalActors === 0) {
          this.error = true;
        }
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }
}
