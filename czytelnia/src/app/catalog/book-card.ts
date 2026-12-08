import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Book } from '../shared/book';

@Component({
  selector: 'app-book-card',
  imports: [RouterLink],
  template: `
    <strong>{{ book().title }}</strong> — {{ book().author }}
    <a [routerLink]="['/books', book().id]">Szczegóły</a>
  `,
})
export class BookCard {
  readonly book = input.required<Book>();
}
