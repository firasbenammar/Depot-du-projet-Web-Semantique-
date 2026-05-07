import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-inner container">
        <a routerLink="/" class="navbar-brand">
          <span class="brand-icon">🎬</span>
          <span class="brand-text">Film<span class="brand-accent">Catalog</span></span>
        </a>

        <button class="menu-toggle" (click)="menuOpen = !menuOpen" [class.active]="menuOpen" id="menu-toggle">
          <span></span><span></span><span></span>
        </button>

        <ul class="navbar-links" [class.open]="menuOpen">
          <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="menuOpen = false" id="nav-home">Home</a></li>
          <li><a routerLink="/films" routerLinkActive="active" (click)="menuOpen = false" id="nav-films">Films</a></li>
          <li><a routerLink="/actors" routerLinkActive="active" (click)="menuOpen = false" id="nav-actors">Actors</a></li>
          <li><a routerLink="/search" routerLinkActive="active" (click)="menuOpen = false" id="nav-search">Search</a></li>
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      background: rgba(6, 6, 11, 0.85);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      height: 64px;
    }

    .navbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 100%;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: -0.5px;
    }

    .brand-icon {
      font-size: 1.5rem;
    }

    .brand-text {
      color: var(--text-primary);
    }

    .brand-accent {
      color: var(--accent-light);
    }

    .navbar-links {
      display: flex;
      list-style: none;
      gap: 8px;

      a {
        display: block;
        padding: 8px 18px;
        border-radius: 8px;
        color: var(--text-secondary);
        font-weight: 500;
        font-size: 0.9rem;
        transition: all 0.25s ease;
        text-decoration: none;

        &:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.05);
        }

        &.active {
          color: var(--accent-light);
          background: var(--accent-subtle);
        }
      }
    }

    .menu-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;

      span {
        display: block;
        width: 22px;
        height: 2px;
        background: var(--text-secondary);
        border-radius: 2px;
        transition: all 0.3s ease;
      }

      &.active span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
      }
      &.active span:nth-child(2) {
        opacity: 0;
      }
      &.active span:nth-child(3) {
        transform: rotate(-45deg) translate(5px, -5px);
      }
    }

    @media (max-width: 768px) {
      .menu-toggle {
        display: flex;
      }

      .navbar-links {
        position: fixed;
        top: 64px;
        left: 0;
        right: 0;
        flex-direction: column;
        background: rgba(6, 6, 11, 0.95);
        backdrop-filter: blur(16px);
        padding: 16px;
        gap: 4px;
        border-bottom: 1px solid var(--border);
        transform: translateY(-100%);
        opacity: 0;
        pointer-events: none;
        transition: all 0.3s ease;

        &.open {
          transform: translateY(0);
          opacity: 1;
          pointer-events: all;
        }
      }
    }
  `]
})
export class NavbarComponent {
  menuOpen = false;
}
