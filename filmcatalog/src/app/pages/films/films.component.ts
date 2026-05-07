import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SparqlService } from '../../services/sparql.service';
import { Film } from '../../models/film.model';

@Component({
  selector: 'app-films',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="container">
        <!-- Header -->
        <div class="page-header animate-fade-in-up">
          <div>
            <h1 class="page-title">🎞️ Films</h1>
            <p class="page-desc">Browse the complete catalog — {{ filteredFilms.length }} films found</p>
          </div>
        </div>

        <!-- Search Bar -->
        <div class="search-bar animate-fade-in-up">
          <div class="input-group">
            <span class="input-icon">🔍</span>
            <input
              class="form-input"
              type="text"
              placeholder="Search films by title..."
              [(ngModel)]="searchTerm"
              (ngModelChange)="filterFilms()"
              id="films-search-input"
            />
          </div>
          <div class="sort-toggle">
            <button class="btn btn-ghost" (click)="toggleSort()" id="sort-toggle-btn">
              {{ sortAsc ? '↑' : '↓' }} Rating
            </button>
          </div>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="spinner-container">
          <div class="spinner"></div>
          <span class="spinner-text">Fetching films from GraphDB...</span>
        </div>

        <!-- Error -->
        <div *ngIf="error && !loading" class="error-container">
          <div class="error-icon">⚠️</div>
          <div class="error-title">Connection Error</div>
          <div class="error-message">Unable to fetch films. Make sure GraphDB is running.</div>
          <button class="btn btn-primary" (click)="loadFilms()" id="films-retry-btn">Retry</button>
        </div>

        <!-- Table -->
        <div *ngIf="!loading && !error" class="table-wrapper animate-fade-in">
          <div *ngIf="filteredFilms.length === 0" class="empty-state">
            <div class="empty-icon">🎬</div>
            <div class="empty-title">No films found</div>
            <p>Try a different search term</p>
          </div>

          <table *ngIf="filteredFilms.length > 0" class="data-table" id="films-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Year</th>
                <th>Rating</th>
                <th>Genre</th>
                <th>Director</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let film of filteredFilms; let i = index"
                  (click)="goToFilm(film)"
                  [id]="'film-row-' + i">
                <td>{{ i + 1 }}</td>
                <td class="title-cell">{{ film.title }}</td>
                <td>{{ film.year }}</td>
                <td class="rating-cell">⭐ {{ film.rating.toFixed(1) }}</td>
                <td><span class="badge">{{ film.genre }}</span></td>
                <td>{{ film.director }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24px 0;
      flex-wrap: wrap;
      gap: 16px;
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

    .search-bar {
      display: flex;
      gap: 12px;
      margin-bottom: 32px;
      align-items: center;
    }

    .input-group {
      flex: 1;
    }

    .sort-toggle .btn {
      white-space: nowrap;
    }

    .table-wrapper {
      overflow-x: auto;
      border-radius: var(--radius-md);
    }

    @media (max-width: 768px) {
      .search-bar {
        flex-direction: column;
      }
      .sort-toggle {
        width: 100%;
        .btn { width: 100%; }
      }
    }
  `]
})
export class FilmsComponent implements OnInit {
  allFilms: Film[] = [];
  filteredFilms: Film[] = [];
  searchTerm = '';
  sortAsc = false;
  loading = true;
  error = false;

  constructor(private sparql: SparqlService, private router: Router) {}

  ngOnInit(): void {
    this.loadFilms();
  }

  loadFilms(): void {
    this.loading = true;
    this.error = false;
    this.sparql.getAllFilms().subscribe({
      next: (films) => {
        this.allFilms = films;
        this.filterFilms();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  filterFilms(): void {
    let filtered = this.allFilms;
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(f => f.title.toLowerCase().includes(term));
    }
    filtered = [...filtered].sort((a, b) =>
      this.sortAsc ? a.rating - b.rating : b.rating - a.rating
    );
    this.filteredFilms = filtered;
  }

  toggleSort(): void {
    this.sortAsc = !this.sortAsc;
    this.filterFilms();
  }

  goToFilm(film: Film): void {
    this.router.navigate(['/films', film.id]);
  }
}
