import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    title: 'FilmCatalog — Home'
  },
  {
    path: 'films',
    loadComponent: () => import('./pages/films/films.component').then(m => m.FilmsComponent),
    title: 'FilmCatalog — Films'
  },
  {
    path: 'films/:id',
    loadComponent: () => import('./pages/film-detail/film-detail.component').then(m => m.FilmDetailComponent),
    title: 'FilmCatalog — Film Detail'
  },
  {
    path: 'actors',
    loadComponent: () => import('./pages/actors/actors.component').then(m => m.ActorsComponent),
    title: 'FilmCatalog — Actors'
  },
  {
    path: 'search',
    loadComponent: () => import('./pages/search/search.component').then(m => m.SearchComponent),
    title: 'FilmCatalog — Search'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
