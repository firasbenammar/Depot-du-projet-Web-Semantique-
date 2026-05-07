import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { Film, FilmDetail, Actor, Stats, SparqlResult, SparqlBinding } from '../models/film.model';

@Injectable({
  providedIn: 'root'
})
export class SparqlService {

  // Use relative path — Angular proxy forwards /repositories to http://localhost:7200
  private readonly endpoint = '/repositories/filmcatalog';
  private readonly PREFIX = 'PREFIX : <http://www.semanticweb.org/filmcatalog#>\n';

  constructor(private http: HttpClient) {}

  /**
   * Execute a raw SPARQL query against GraphDB
   */
  executeQuery(sparqlQuery: string): Observable<SparqlResult> {
    const headers = new HttpHeaders({
      'Accept': 'application/sparql-results+json',
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new HttpParams().set('query', this.PREFIX + sparqlQuery);

    return this.http.post<SparqlResult>(this.endpoint, body.toString(), { headers });
  }

  /**
   * Get aggregate statistics: total movies, actors, directors, genres
   */
  getStats(): Observable<Stats> {
    const query = `
      SELECT ?totalFilms ?totalActors ?totalDirectors ?totalGenres
      WHERE {
        { SELECT (COUNT(DISTINCT ?m) AS ?totalFilms) WHERE { ?m a :Movie } }
        { SELECT (COUNT(DISTINCT ?a) AS ?totalActors) WHERE { ?a a :Actor } }
        { SELECT (COUNT(DISTINCT ?d) AS ?totalDirectors) WHERE { ?d a :Director } }
        { SELECT (COUNT(DISTINCT ?g) AS ?totalGenres) WHERE { ?g a :Genre } }
      }
    `;
    return this.executeQuery(query).pipe(
      map(result => {
        const b = result.results.bindings[0];
        return {
          totalFilms: this.toInt(b['totalFilms']),
          totalActors: this.toInt(b['totalActors']),
          totalDirectors: this.toInt(b['totalDirectors']),
          totalGenres: this.toInt(b['totalGenres'])
        };
      }),
      catchError(() => of({ totalFilms: 0, totalActors: 0, totalDirectors: 0, totalGenres: 0 }))
    );
  }

  /**
   * Get all films with basic info
   */
  getAllFilms(): Observable<Film[]> {
    const query = `
      SELECT DISTINCT ?film ?title ?year ?rating ?genreName ?dirName
      WHERE {
        ?film a :Movie ;
              :title ?title ;
              :releaseYear ?year ;
              :rating ?rating ;
              :hasGenre ?genre ;
              :directedBy ?dir .
        ?genre :genreName ?genreName .
        ?dir :name ?dirName .
      }
      ORDER BY DESC(?rating)
    `;
    return this.executeQuery(query).pipe(
      map(result => result.results.bindings.map(b => this.bindingToFilm(b))),
      catchError(() => of([]))
    );
  }

  /**
   * Get a single film by its local ID
   */
  getFilmById(id: string): Observable<FilmDetail | null> {
    const query = `
      SELECT ?film ?title ?year ?rating ?genreName ?dirName
      WHERE {
        :${id} a :Movie ;
               :title ?title ;
               :releaseYear ?year ;
               :rating ?rating ;
               :hasGenre ?genre ;
               :directedBy ?dir .
        ?genre :genreName ?genreName .
        ?dir :name ?dirName .
        BIND(:${id} AS ?film)
      }
    `;
    return this.executeQuery(query).pipe(
      map(result => {
        if (result.results.bindings.length === 0) return null;
        const bindings = result.results.bindings;
        const first = bindings[0];
        const genres = [...new Set(bindings.map(b => b['genreName']?.value).filter(Boolean))];
        return {
          ...this.bindingToFilm(first),
          description: 'A cinematic masterpiece from ' + (first['dirName']?.value || 'an acclaimed director') + '.',
          actors: [],
          similarFilms: [],
          genres
        } as FilmDetail;
      }),
      catchError(() => of(null))
    );
  }

  /**
   * Get actors for a specific film
   */
  getFilmActors(filmId: string): Observable<Actor[]> {
    const query = `
      SELECT ?actor ?actorName
      WHERE {
        :${filmId} :hasActor ?actor .
        ?actor :name ?actorName .
      }
      ORDER BY ?actorName
    `;
    return this.executeQuery(query).pipe(
      map(result => result.results.bindings.map(b => ({
        id: this.extractId(b['actor']?.value || ''),
        name: b['actorName']?.value || 'Unknown',
        filmCount: 0
      }))),
      catchError(() => of([]))
    );
  }

  /**
   * Get similar films (using :similarMovie property)
   */
  getSimilarFilms(filmId: string): Observable<Film[]> {
    const query = `
      SELECT DISTINCT ?film ?title ?year ?rating ?genreName ?dirName
      WHERE {
        {
          :${filmId} :similarMovie ?film .
        } UNION {
          :${filmId} :hasGenre ?genre .
          ?film a :Movie ;
                :hasGenre ?genre .
          FILTER(?film != :${filmId})
        }
        ?film :title ?title ;
              :releaseYear ?year ;
              :rating ?rating ;
              :hasGenre ?g ;
              :directedBy ?dir .
        ?g :genreName ?genreName .
        ?dir :name ?dirName .
      }
      ORDER BY DESC(?rating)
      LIMIT 6
    `;
    return this.executeQuery(query).pipe(
      map(result => result.results.bindings.map(b => this.bindingToFilm(b))),
      catchError(() => of([]))
    );
  }

  /**
   * Get all actors with their film count
   */
  getAllActors(): Observable<Actor[]> {
    const query = `
      SELECT ?actor ?actorName (COUNT(DISTINCT ?film) AS ?filmCount)
      WHERE {
        ?actor a :Actor ;
               :name ?actorName .
        ?film :hasActor ?actor .
      }
      GROUP BY ?actor ?actorName
      ORDER BY DESC(?filmCount)
    `;
    return this.executeQuery(query).pipe(
      map(result => result.results.bindings.map(b => ({
        id: this.extractId(b['actor']?.value || ''),
        name: b['actorName']?.value || 'Unknown',
        filmCount: this.toInt(b['filmCount'])
      }))),
      catchError(() => of([]))
    );
  }

  /**
   * Get all genres for the filter dropdown
   */
  getAllGenres(): Observable<string[]> {
    const query = `
      SELECT DISTINCT ?gName
      WHERE {
        ?genre a :Genre ;
               :genreName ?gName .
      }
      ORDER BY ?gName
    `;
    return this.executeQuery(query).pipe(
      map(result => result.results.bindings.map(b => b['gName']?.value || '').filter(Boolean)),
      catchError(() => of([]))
    );
  }

  /**
   * Search films with filters
   */
  searchFilms(title?: string, genre?: string, yearMin?: number, yearMax?: number, ratingMin?: number): Observable<Film[]> {
    let filters = '';
    if (title) {
      filters += `FILTER(CONTAINS(LCASE(?title), "${title.toLowerCase()}")).\n`;
    }
    if (genre) {
      filters += `FILTER(?genreName = "${genre}").\n`;
    }
    if (yearMin) {
      filters += `FILTER(?year >= ${yearMin}).\n`;
    }
    if (yearMax) {
      filters += `FILTER(?year <= ${yearMax}).\n`;
    }
    if (ratingMin) {
      filters += `FILTER(?rating >= ${ratingMin}).\n`;
    }

    const query = `
      SELECT DISTINCT ?film ?title ?year ?rating ?genreName ?dirName
      WHERE {
        ?film a :Movie ;
              :title ?title ;
              :releaseYear ?year ;
              :rating ?rating ;
              :hasGenre ?genre ;
              :directedBy ?dir .
        ?genre :genreName ?genreName .
        ?dir :name ?dirName .
        ${filters}
      }
      ORDER BY DESC(?rating)
    `;
    return this.executeQuery(query).pipe(
      map(result => result.results.bindings.map(b => this.bindingToFilm(b))),
      catchError(() => of([]))
    );
  }

  // ── Helpers ──────────────────────────────────────────

  private bindingToFilm(b: SparqlBinding): Film {
    return {
      id: this.extractId(b['film']?.value || ''),
      title: b['title']?.value || 'Untitled',
      year: this.toInt(b['year']),
      rating: this.toFloat(b['rating']),
      genre: b['genreName']?.value || 'Unknown',
      director: b['dirName']?.value || 'Unknown'
    };
  }

  private extractId(uri: string): string {
    const hash = uri.lastIndexOf('#');
    if (hash !== -1) return uri.substring(hash + 1);
    const slash = uri.lastIndexOf('/');
    return slash !== -1 ? uri.substring(slash + 1) : uri;
  }

  private toInt(val: { value: string } | undefined): number {
    return val ? parseInt(val.value, 10) || 0 : 0;
  }

  private toFloat(val: { value: string } | undefined): number {
    return val ? parseFloat(val.value) || 0 : 0;
  }
}
