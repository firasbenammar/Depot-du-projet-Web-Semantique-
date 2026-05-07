import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SparqlService } from '../../services/sparql.service';
import { Film } from '../../models/film.model';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="container">
        <!-- Header -->
        <div class="page-header animate-fade-in-up">
          <h1 class="page-title">🔍 Advanced Search</h1>
          <p class="page-desc">Filter films by title, genre, year, and rating</p>
        </div>

        <!-- Filters -->
        <div class="filters-panel card-glass animate-fade-in-up">
          <div class="filters-grid">
            <!-- Title -->
            <div class="filter-group">
              <label class="filter-label">Title</label>
              <div class="input-group">
                <span class="input-icon">🔤</span>
                <input class="form-input" type="text"
                       placeholder="Search by title..."
                       [(ngModel)]="filters.title"
                       id="search-title-input" />
              </div>
            </div>

            <!-- Genre -->
            <div class="filter-group">
              <label class="filter-label">Genre</label>
              <select class="form-select" [(ngModel)]="filters.genre" id="search-genre-select">
                <option value="">All Genres</option>
                <option *ngFor="let g of genres" [value]="g">{{ g }}</option>
              </select>
            </div>

            <!-- Year Min -->
            <div class="filter-group">
              <label class="filter-label">Year From</label>
              <div class="input-group">
                <span class="input-icon">📅</span>
                <input class="form-input" type="number"
                       placeholder="e.g. 1990"
                       [(ngModel)]="filters.yearMin"
                       id="search-year-min" />
              </div>
            </div>

            <!-- Year Max -->
            <div class="filter-group">
              <label class="filter-label">Year To</label>
              <div class="input-group">
                <span class="input-icon">📅</span>
                <input class="form-input" type="number"
                       placeholder="e.g. 2024"
                       [(ngModel)]="filters.yearMax"
                       id="search-year-max" />
              </div>
            </div>

            <!-- Rating Min -->
            <div class="filter-group">
              <label class="filter-label">Min Rating</label>
              <div class="input-group">
                <span class="input-icon">⭐</span>
                <input class="form-input" type="number" step="0.1" min="0" max="10"
                       placeholder="e.g. 7.0"
                       [(ngModel)]="filters.ratingMin"
                       id="search-rating-min" />
              </div>
            </div>

            <!-- Search Button -->
            <div class="filter-group filter-actions">
              <label class="filter-label">&nbsp;</label>
              <button class="btn btn-primary search-btn" (click)="search()" id="search-submit-btn">
                🔍 Search
              </button>
            </div>
          </div>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="spinner-container">
          <div class="spinner"></div>
          <span class="spinner-text">Searching in GraphDB...</span>
        </div>

        <!-- Results -->
        <div *ngIf="!loading && searched" class="results-section animate-fade-in">
          <h2 class="section-title">📋 Results ({{ results.length }})</h2>

          <div *ngIf="results.length === 0" class="empty-state">
            <div class="empty-icon">🔍</div>
            <div class="empty-title">No films match your criteria</div>
            <p>Try adjusting your filters</p>
          </div>

          <div class="film-grid" *ngIf="results.length > 0">
            <div class="film-card"
                 *ngFor="let film of results; let i = index"
                 (click)="goToFilm(film)"
                 [id]="'result-card-' + i">
              <div class="film-card-poster">🎬</div>
              <div class="film-card-body">
                <div class="film-card-title">{{ film.title }}</div>
                <div class="film-card-meta">
                  <span>{{ film.year }}</span>
                  <span>•</span>
                  <span>{{ film.director }}</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div class="film-card-rating">⭐ {{ film.rating.toFixed(1) }}</div>
                  <span class="badge">{{ film.genre }}</span>
                </div>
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

    .filters-panel {
      margin-bottom: 40px;
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      align-items: end;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .filter-label {
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }

    .filter-actions {
      display: flex;
      flex-direction: column;
    }

    .search-btn {
      height: 48px;
      width: 100%;
      font-size: 1rem;
    }

    .results-section {
      padding-bottom: 80px;
    }

    .form-input {
      padding-left: 44px;
    }

    @media (max-width: 768px) {
      .filters-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class SearchComponent implements OnInit {
  filters = {
    title: '',
    genre: '',
    yearMin: null as number | null,
    yearMax: null as number | null,
    ratingMin: null as number | null
  };

  genres: string[] = [];
  results: Film[] = [];
  loading = false;
  searched = false;

  constructor(private sparql: SparqlService, private router: Router) {}

  ngOnInit(): void {
    this.sparql.getAllGenres().subscribe({
      next: (genres) => this.genres = genres
    });
  }

  search(): void {
    this.loading = true;
    this.searched = true;
    this.sparql.searchFilms(
      this.filters.title || undefined,
      this.filters.genre || undefined,
      this.filters.yearMin || undefined,
      this.filters.yearMax || undefined,
      this.filters.ratingMin || undefined
    ).subscribe({
      next: (films) => {
        this.results = films;
        this.loading = false;
      },
      error: () => {
        this.results = [];
        this.loading = false;
      }
    });
  }

  goToFilm(film: Film): void {
    this.router.navigate(['/films', film.id]);
  }
}
