import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SparqlService } from '../../services/sparql.service';
import { Actor } from '../../models/film.model';

@Component({
  selector: 'app-actors',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="container">
        <!-- Header -->
        <div class="page-header animate-fade-in-up">
          <h1 class="page-title">🎭 Actors</h1>
          <p class="page-desc">{{ actors.length }} actors in the catalog</p>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="spinner-container">
          <div class="spinner"></div>
          <span class="spinner-text">Fetching actors from GraphDB...</span>
        </div>

        <!-- Error -->
        <div *ngIf="error && !loading" class="error-container">
          <div class="error-icon">⚠️</div>
          <div class="error-title">Connection Error</div>
          <div class="error-message">Unable to fetch actors. Make sure GraphDB is running.</div>
          <button class="btn btn-primary" (click)="loadActors()" id="actors-retry-btn">Retry</button>
        </div>

        <!-- Actors Grid -->
        <div *ngIf="!loading && !error" class="actors-list animate-fade-in">
          <div *ngIf="actors.length === 0" class="empty-state">
            <div class="empty-icon">🎭</div>
            <div class="empty-title">No actors found</div>
          </div>

          <div class="actors-grid">
            <div class="actor-card card"
                 *ngFor="let actor of actors; let i = index"
                 [style.animation-delay]="(i * 0.05) + 's'"
                 [id]="'actor-card-' + i">
              <div class="actor-avatar-lg">
                {{ getInitials(actor.name) }}
              </div>
              <div class="actor-info">
                <h3 class="actor-name">{{ actor.name }}</h3>
                <div class="actor-stats">
                  <span class="film-count">
                    🎬 {{ actor.filmCount }} {{ actor.filmCount === 1 ? 'film' : 'films' }}
                  </span>
                </div>
              </div>
              <div class="actor-bar">
                <div class="actor-bar-fill" [style.width]="getBarWidth(actor.filmCount)"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      padding: 24px 0;
    }

    .page-title {
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: -1px;
    }

    .page-desc {
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-top: 4px;
    }

    .actors-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
      padding-bottom: 80px;
    }

    .actor-card {
      display: flex;
      align-items: center;
      gap: 16px;
      animation: fadeInUp 0.5s ease-out both;
      position: relative;
      overflow: hidden;
    }

    .actor-avatar-lg {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent), #6366f1);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1rem;
      color: white;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(26, 86, 219, 0.3);
    }

    .actor-info {
      flex: 1;
      min-width: 0;
    }

    .actor-name {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .film-count {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .actor-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: var(--border);
    }

    .actor-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent), var(--accent-light));
      border-radius: 0 2px 2px 0;
      transition: width 0.8s ease-out;
    }

    @media (max-width: 768px) {
      .actors-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ActorsComponent implements OnInit {
  actors: Actor[] = [];
  loading = true;
  error = false;
  private maxFilmCount = 1;

  constructor(private sparql: SparqlService) {}

  ngOnInit(): void {
    this.loadActors();
  }

  loadActors(): void {
    this.loading = true;
    this.error = false;
    this.sparql.getAllActors().subscribe({
      next: (actors) => {
        this.actors = actors;
        this.maxFilmCount = Math.max(...actors.map(a => a.filmCount), 1);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase();
  }

  getBarWidth(count: number): string {
    return Math.round((count / this.maxFilmCount) * 100) + '%';
  }
}
