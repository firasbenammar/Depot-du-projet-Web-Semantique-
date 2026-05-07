export interface Film {
  id: string;
  title: string;
  year: number;
  rating: number;
  genre: string;
  director: string;
}

export interface FilmDetail extends Film {
  description: string;
  actors: Actor[];
  similarFilms: Film[];
  genres: string[];
}

export interface Actor {
  id: string;
  name: string;
  filmCount: number;
}

export interface Stats {
  totalFilms: number;
  totalActors: number;
  totalDirectors: number;
  totalGenres: number;
}

export interface SparqlResult {
  head: {
    vars: string[];
  };
  results: {
    bindings: SparqlBinding[];
  };
}

export interface SparqlBinding {
  [key: string]: {
    type: string;
    value: string;
    datatype?: string;
  };
}
