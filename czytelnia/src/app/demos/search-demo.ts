import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  catchError, concat, debounceTime, map, of, startWith, Subject, switchMap, tap, timer,
  type Observable,
} from 'rxjs';
import type { Book } from '../shared/book';

type SearchRequest = { query: string; delay?: number; fail?: boolean };
type SearchState =
  | { kind: 'idle' }
  | { kind: 'waiting' | 'error'; query: string }
  | { kind: 'ready'; query: string; books: Book[] };

export function searchBooks(
  requests$: Observable<SearchRequest>,
  load: (request: SearchRequest) => Observable<Book[]>,
  cancelEarly: boolean,
): Observable<SearchState> {
  const search = (request: SearchRequest) => load(request).pipe(
    map((books): SearchState => ({ kind: 'ready', query: request.query, books })),
    catchError(() => of<SearchState>({ kind: 'error', query: request.query })),
  );
  const waiting = (request: SearchRequest): SearchState => ({ kind: 'waiting', query: request.query });

  return cancelEarly
    ? requests$.pipe(switchMap(request => timer(250).pipe(
        switchMap(() => search(request)),
        startWith(waiting(request)),
      )))
    : requests$.pipe(
        debounceTime(250),
        switchMap(request => search(request).pipe(startWith(waiting(request)))),
      );
}

@Component({
  selector: 'app-search-demo',
  template: `
    <h2>Czy stary wynik może wrócić po zmianie pola?</h2>
    <label>Fraza <input [value]="query()" [disabled]="running()" (input)="search($event.target.value)" /></label>
    <label>
      <input type="checkbox" [checked]="cancelEarly()" [disabled]="running()"
        (change)="cancelEarly.set($event.target.checked)" />
      Anuluj od razu; odczekaj przed wysłaniem nowego żądania
    </label>
    <button type="button" [disabled]="running()" (click)="runRace()">Odtwórz dwie frazy</button>
    <button type="button" [disabled]="running()" (click)="search('Fowler', true)">Pokaż błąd HTTP</button>
    @if (state(); as state) {
      @switch (state.kind) {
        @case ('waiting') { <p role="status">Czekam na wynik dla „{{ state.query }}”.</p> }
        @case ('error') { <p role="alert">Nie udało się wyszukać „{{ state.query }}”.</p> }
        @case ('ready') {
          <p role="status">Wynik dla „{{ state.query }}” ({{ state.books.length }}).</p>
          <ul>
            @for (book of state.books; track book.id) { <li>{{ book.title }}</li> }
          </ul>
        }
      }
    }
    @if (history().length) {
      <p>Wyniki dostarczone do widoku: {{ history().join(' → ') }}</p>
    }
  `,
})
export class SearchDemo {
  readonly #http = inject(HttpClient);
  readonly #destroyRef = inject(DestroyRef);
  readonly #requests = new Subject<SearchRequest>();
  readonly #idle: SearchState = { kind: 'idle' };
  readonly query = signal('');
  readonly cancelEarly = signal(false);
  readonly running = signal(false);
  readonly history = signal<string[]>([]);

  readonly state = toSignal(toObservable(this.cancelEarly).pipe(
    switchMap(cancelEarly => searchBooks(this.#requests, request => this.#load(request), cancelEarly)
      .pipe(startWith(this.#idle))),
    tap(state => {
      if (state.kind === 'ready') this.history.update(history => [...history.slice(-5), state.query]);
      if ((state.kind === 'ready' || state.kind === 'error') && state.query === 'Fowler') {
        this.running.set(false);
      }
    }),
  ), { initialValue: this.#idle });

  search(query: string, fail = false): void {
    this.#send({ query, fail });
  }

  runRace(): void {
    this.running.set(true);
    this.history.set([]);
    // Pierwsza odpowiedź: ok. 700 ms. Druga fraza: 600 ms, nowe żądanie: 850 ms.
    concat(
      of<SearchRequest>({ query: 'Martin', delay: 450 }),
      timer(600).pipe(map((): SearchRequest => ({ query: 'Fowler' }))),
    ).pipe(takeUntilDestroyed(this.#destroyRef)).subscribe(request => this.#send(request));
  }

  #send(request: SearchRequest): void {
    this.query.set(request.query);
    this.#requests.next(request);
  }

  #load(request: SearchRequest): Observable<Book[]> {
    return this.#http.get<{ books: Book[] }>('http://localhost:3001/api/books', {
      params: {
        q: request.query,
        ...(request.delay ? { delay: request.delay } : {}),
        ...(request.fail ? { fail: '1' } : {}),
      },
    }).pipe(map(({ books }) => books));
  }
}
