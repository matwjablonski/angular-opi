import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import type { Book } from '../shared/book';
import { Reviews } from './reviews';

@Component({
  imports: [Reviews],
  template: `
    @if (book(); as book) {
      <h2 id="ssr-demo-book-title">{{ book.title }}</h2>
      <p>{{ book.author }}</p>
      @defer (on interaction; hydrate on interaction) {
        <app-ssr-reviews />
      } @placeholder {
        <button id="load-reviews" type="button">Pokaż opinie</button>
      }
    } @else if (book() === null) {
      <p role="alert">Nie udało się odczytać książki. Sprawdź identyfikator i mock API.</p>
    } @else {
      <p role="status">Wczytywanie książki…</p>
    }
  `,
})
export class SsrBook {
  readonly #route = inject(ActivatedRoute);
  readonly #http = inject(HttpClient);
  readonly #id = this.#route.snapshot.paramMap.get('id') ?? '';
  readonly #transferCache = this.#route.snapshot.queryParamMap.get('case') !== 'double-fetch';

  readonly book = toSignal(this.#http
    .get<{ book: Book }>(`http://localhost:3001/api/books/${encodeURIComponent(this.#id)}`, {
      params: { trace: 'ssr' },
      transferCache: this.#transferCache,
    })
    .pipe(map(response => response.book), catchError(() => of(null))));
}
