import { HttpClient, HttpParams } from '@angular/common/http';
import { map, of, type Observable } from 'rxjs';
import { inject, Injectable, InjectionToken } from '@angular/core';
import type { Book } from '../shared/book';
import { seedBooks } from './books';

export interface BooksRepository {
  list(): readonly Book[];
  getById(id: string): Book | undefined;
  search(query: string): Observable<readonly Book[]>;
}

export const BOOKS_REPOSITORY = new InjectionToken<BooksRepository>('BooksRepository');

@Injectable()
export class SeedBooksRepository implements BooksRepository {
  list(): readonly Book[] { return seedBooks; }
  getById(id: string): Book | undefined { return seedBooks.find(book => book.id === id); }
  search(query: string): Observable<readonly Book[]> {
    const text = query.toLocaleLowerCase('pl');
    return of(seedBooks.filter(book =>
        `${book.title} ${book.author}`.toLocaleLowerCase('pl').includes(text)));
  }
}

@Injectable()
export class HttpBooksRepository extends SeedBooksRepository {
  readonly #http = inject(HttpClient);

  override search(query: string): Observable<readonly Book[]> {
    const params = new HttpParams().set('q', query);
    return this.#http.get<{ books: Book[] }>('http://localhost:3001/api/books', { params })
      .pipe(map(response => response.books));
  }
}
