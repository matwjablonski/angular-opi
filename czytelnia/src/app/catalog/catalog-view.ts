import { Component, output, signal } from '@angular/core';
import { Book } from '../app';
import { seedBooks } from '../data/books';

@Component({
  selector: 'app-catalog-view',
  template: `
    <h2>Katalog</h2>
    <ul>
      @for (book of books(); track $index) {
        <li>
          <strong>{{ book.title }}</strong> — {{ book.author }}
          <button type="button" (click)="selected.emit(book)">Szczegóły</button>
        </li>
      }
    </ul>
  `,
})
export class CatalogView {
  readonly books = signal<Book[]>(seedBooks);
  readonly selected = output<Book>();
}
