import { Component, computed, inject, linkedSignal, output, signal } from '@angular/core';
import type { Book } from '../shared/book';
import { localSearch } from './local-search';
import { BookCard } from './book-card';
import { BOOKS_REPOSITORY } from '../data/books-repository';

@Component({
  selector: 'app-catalog-view',
  imports: [BookCard],
  template: `
    <h2>Katalog</h2>
    <label>Fraza <input [value]="query()" (input)="query.set($event.target.value)" /></label>
    <p role="status">Liczba wyników: {{ local.resultCount() }}</p>
    <ul>
      @for (book of local.visibleBooks(); track $index) {
        <li>
          <app-book-card [book]="book" (selected)="selected.emit($event)" />
          <button type="button" (click)="selectedId.set(book.id)">Podgląd</button>
        </li>
      } @empty {
        <li>Nie ma pasujących książek.</li>
      }
    </ul>
    @if (preview(); as book) { <p>Wybrano do podglądu: {{ book.title }}</p> }
  `,
})
export class CatalogView {
  readonly query = signal('');
  readonly books = signal(inject(BOOKS_REPOSITORY).list());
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
