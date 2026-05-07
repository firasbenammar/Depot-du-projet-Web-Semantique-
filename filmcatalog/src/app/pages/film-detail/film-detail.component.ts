import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SparqlService } from '../../services/sparql.service';
import { FilmDetail, Film, Actor } from '../../models/film.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-film-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="container">
        <!-- Back Link -->
        <a routerLink="/films" class="back-link animate-fade-in" id="back-to-films">← Back to Films</a>

        <!-- Loading -->
        <div *ngIf="loading" class="spinner-container">
          <div class="spinner"></div>
          <span class="spinner-text">Loading film details...</span>
        </div>

        <!-- Not Found -->
        <div *ngIf="!loading && !film" class="error-container">
          <div class="error-icon">🎬</div>
          <div class="error-title">Film Not Found</div>
          <div class="error-message">The requested film could not be found in the catalog.</div>
          <a routerLink="/films" class="btn btn-primary">Browse Films</a>
        </div>

        <!-- Film Detail -->
        <div *ngIf="!loading && film" class="detail-layout animate-fade-in-up">
          <!-- Poster + Info -->
          <div class="detail-header">
            <div class="poster-container">
              <div class="poster">🎬</div>
            </div>
            <div class="detail-info">
              <div class="detail-genres">
                <span class="badge" *ngFor="let g of film.genres">{{ g }}</span>
              </div>
              <h1 class="detail-title">{{ film.title }}</h1>
              <div class="detail-meta">
                <span class="meta-item">📅 {{ film.year }}</span>
                <span class="meta-item rating">⭐ {{ film.rating.toFixed(1) }}</span>
                <span class="meta-item">🎬 {{ film.director }}</span>
              </div>
              <p class="detail-desc">{{ film.description }}</p>
            </div>
          </div>

          <!-- Actors Section -->
          <section class="detail-section" *ngIf="actors.length > 0">
            <h2 class="section-title">🎭 Cast</h2>
            <div class="actors-grid">
              <div class="actor-chip" *ngFor="let actor of actors">
                <div class="actor-avatar">{{ actor.name.charAt(0) }}</div>
                <span class="actor-name">{{ actor.name }}</span>
              </div>
            </div>
          </section>

          <!-- Similar Films -->
          <section class="detail-section" *ngIf="similarFilms.length > 0">
            <h2 class="section-title">🎞️ Similar Films</h2>
            <div class="similar-grid">
              <a *ngFor="let sim of similarFilms"
                 [routerLink]="['/films', sim.id]"
                 class="similar-card"
                 [id]="'similar-' + sim.id">
                <div class="similar-poster">🎬</div>
                <div class="similar-info">
                  <div class="similar-title">{{ sim.title }}</div>
                  <div class="similar-meta">
                    <span>{{ sim.year }}</span>
                    <span class="similar-rating">⭐ {{ sim.rating.toFixed(1) }}</span>
                  </div>
                </div>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 500;
      padding: 8px 0;
      margin-bottom: 24px;
      text-decoration: none;
      transition: var(--transition);

      &:hover {
        color: var(--accent-light);
      }
    }

    .detail-layout {
      padding-bottom: 80px;
    }

    .detail-header {
      display: flex;
      gap: 40px;
      margin-bottom: 48px;
      align-items: flex-start;
    }

    .poster-container {
      flex-shrink: 0;
    }

    .poster {
      width: 260px;
      height: 380px;
      background: linear-gradient(135deg, var(--bg-elevated), var(--bg-card));
      border-radius: var(--radius-lg);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 5rem;
      box-shadow: var(--shadow-lg);
    }

    .detail-info {
      flex: 1;
      padding-top: 8px;
    }

    .detail-genres {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }

    .detail-title {
      font-size: 2.5rem;
      font-weight: 800;
      letter-spacing: -1.5px;
      line-height: 1.15;
      margin-bottom: 16px;
    }

    .detail-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin-bottom: 24px;

      .meta-item {
        color: var(--text-secondary);
        font-size: 1rem;
        font-weight: 500;

        &.rating {
          color: var(--star-gold);
          font-weight: 700;
        }
      }
    }

    .detail-desc {
      color: var(--text-secondary);
      font-size: 1rem;
      line-height: 1.8;
      max-width: 640px;
    }

    .detail-section {
      margin-bottom: 48px;
    }

    /* Actors */
    .actors-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .actor-chip {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 40px;
      transition: var(--transition);

      &:hover {
        border-color: var(--accent);
        background: var(--bg-elevated);
      }
    }

    .actor-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent), var(--accent-light));
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.85rem;
      color: white;
    }

    .actor-name {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    /* Similar Films */
    .similar-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }

    .similar-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      overflow: hidden;
      text-decoration: none;
      transition: var(--transition);

      &:hover {
        border-color: var(--accent);
        transform: translateY(-4px);
        box-shadow: var(--shadow-glow);
      }
    }

    .similar-poster {
      height: 120px;
      background: linear-gradient(135deg, var(--bg-elevated), var(--bg-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem;
    }

    .similar-info {
      padding: 14px;
    }

    .similar-title {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .similar-meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .similar-rating {
      color: var(--star-gold);
    }

    @media (max-width: 768px) {
      .detail-header {
        flex-direction: column;
        gap: 24px;
      }

      .poster {
        width: 100%;
        max-width: 260px;
        height: 300px;
        margin: 0 auto;
      }

      .detail-title {
        font-size: 1.8rem;
      }
    }
  `]
})
export class FilmDetailComponent implements OnInit {
  film: FilmDetail | null = null;
  actors: Actor[] = [];
  similarFilms: Film[] = [];
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private sparql: SparqlService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.loading = true;

    this.sparql.getFilmById(id).subscribe({
      next: (film) => {
        this.film = film;
        if (film) {
          // Load actors and similar films in parallel
          forkJoin({
            actors: this.sparql.getFilmActors(id),
            similar: this.sparql.getSimilarFilms(id)
          }).subscribe({
            next: (result) => {
              this.actors = result.actors;
              this.similarFilms = result.similar;
              this.loading = false;
            },
            error: () => {
              this.loading = false;
            }
          });
        } else {
          this.loading = false;
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
