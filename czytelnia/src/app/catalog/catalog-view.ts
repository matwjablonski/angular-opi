import { AsyncPipe } from '@angular/common';
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Component, computed, inject, linkedSignal, output, signal } from '@angular/core';
import type { Book } from '../shared/book';
import { localSearch, normalize } from './local-search';
import { BookCard } from './book-card';
import { BOOKS_REPOSITORY } from '../data/books-repository';

@Component({
  selector: 'app-catalog-view',
  imports: [BookCard, AsyncPipe],
  template: `
    <h2>Katalog</h2>
    <label>Fraza <input [value]="query()" (input)="query.set($event.target.value)" /></label>
    @let displayed = (results$ | async) ?? [];
    <p role="status">Liczba wyników: {{ displayed.length }}</p>
    <ul>
      @for (book of displayed; track $index) {
        <li>
          <app-book-card [book]="book" (selected)="selected.emit($event)" />
          <button type="button" (click)="selectedId.set(book.id)">Podgląd</button>
        </li>
      } @empty {
        <li>Nie ma pasujących książek.</li>
      }
    </ul>
    @if (visiblePreview(displayed); as book) { <p>Wybrano do podglądu: {{ book.title }}</p> }
  `,
})
export class CatalogView {
  readonly query = signal('');
  readonly repository = inject(BOOKS_REPOSITORY);
  readonly books = signal(this.repository.list());
  readonly results$ = toObservable(this.query).pipe(
    map(normalize),
    debounceTime(250),
    distinctUntilChanged(),
    switchMap(query => query ? this.repository.search(query) : of(this.books())),
  );
  visiblePreview(books: readonly Book[]) {
    return books.find(book => book.id === this.selectedId());
  }
  readonly local = localSearch(this.books, this.query);
  readonly selectedId = linkedSignal<readonly Book[], string | null>({
    source: this.local.visibleBooks,
    computation: (books, previous) => {
      const id = previous?.value ?? null;
      return books.some(book => book.id === id) ? id : null;
    },
  });
  readonly preview = computed(() =>
    this.local.visibleBooks().find(book => book.id === this.selectedId()),
  );
  readonly selected = output<Book>();
}
