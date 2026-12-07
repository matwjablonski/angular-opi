import { Component, inject, output, signal } from '@angular/core';
import type { Book } from '../shared/book';
import { BookCard } from './book-card';
import { BOOKS_REPOSITORY } from '../data/books-repository';

@Component({
  selector: 'app-catalog-view',
  imports: [BookCard],
  template: `
    <h2>Katalog</h2>
    <ul>
      @for (book of books(); track $index) {
        <li>
          <app-book-card [book]="book" (selected)="selected.emit($event)" />
        </li>
      }
    </ul>
  `,
})
export class CatalogView {
  readonly books = signal(inject(BOOKS_REPOSITORY).list());
  readonly selected = output<Book>();
}
