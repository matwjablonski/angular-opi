import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { remoteSearch, type SearchState } from './remote-search';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import type { Book } from '../shared/book';
import { localSearch } from './local-search';
import { BookCard } from './book-card';
import { BOOKS_REPOSITORY } from '../data/books-repository';

@Component({
  selector: 'app-catalog-view',
  imports: [BookCard],
  template: `
    <h2 id="page-title" tabindex="-1">Katalog</h2>
    <label>Fraza <input [value]="query()" (input)="setQuery($event.target.value)" /></label>
    @if (state().kind === 'loading') { <p role="status">Szukam…</p> }
    @else if (state().kind === 'error') { <p role="alert">Nie udało się wyszukać książek.</p> }
    @else { <p role="status">Liczba wyników: {{ displayed().length }}</p> }
    <ul [hidden]="state().kind === 'loading' || state().kind === 'error'">
      @for (book of displayed(); track book.id) {
        <li>
          <app-book-card [book]="book" />
          <button type="button" (click)="selectedId.set(book.id)">Podgląd</button>
        </li>
      } @empty {
        <li>Nie ma pasujących książek.</li>
      }
    </ul>
    @if (state().kind !== 'loading' && state().kind !== 'error') {
      @if (preview(); as book) { <p>Wybrano do podglądu: {{ book.title }}</p> }
    }
  `,
})
export class CatalogView {
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly query = toSignal(this.#route.queryParamMap.pipe(map(params => params.get('q') ?? '')), {
    initialValue: this.#route.snapshot.queryParamMap.get('q') ?? '',
  });

  setQuery(query: string): void {
    void this.#router.navigate([], {
      relativeTo: this.#route, queryParams: { q: query || null }, queryParamsHandling: 'merge',
    });
  }
  readonly repository = inject(BOOKS_REPOSITORY);
  readonly books = signal(this.repository.list());
  readonly local = localSearch(this.books, this.query);
  readonly state = toSignal(remoteSearch(toObservable(this.query), query => this.repository.search(query)), {
    initialValue: { kind: 'local' } as SearchState,
  });
  readonly displayed = linkedSignal<SearchState, readonly Book[]>({
    source: this.state,
    computation: (state, previous) => {
      if (state.kind === 'ready') return state.books;
      if (state.kind === 'local') return this.local.visibleBooks();
      // Stare wiersze pozostają zamontowane, ale nie są pokazywane pod nową frazą.
      return previous?.value ?? [];
    },
  });
  readonly selectedId = linkedSignal<readonly Book[] | null, string | null>({
    source: () => {
      const state = this.state();
      return state.kind === 'ready' ? state.books : state.kind === 'local' ? this.local.visibleBooks() : null;
    },
    computation: (books, previous) => {
      const id = previous?.value ?? null;
      return books === null || books.some(book => book.id === id) ? id : null;
    },
  });
  readonly preview = computed(() =>
    this.displayed().find(book => book.id === this.selectedId()),
  );
}
