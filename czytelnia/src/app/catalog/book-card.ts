import { Component, input, output } from '@angular/core';
import type { Book } from '../shared/book';

@Component({
  selector: 'app-book-card',
  template: `
    <strong>{{ book().title }}</strong> — {{ book().author }}
    <button type="button" (click)="selected.emit(book())">Szczegóły</button>
  `,
})
export class BookCard {
  readonly book = input.required<Book>();
  readonly selected = output<Book>();
}
