import { Component, input } from '@angular/core';
import type { Book } from '../shared/book';

@Component({
  selector: 'app-detail-view',
  template: `
    @if (book(); as selected) {
      <h2>{{ selected.title }}</h2>
      <p>{{ selected.author }} · {{ selected.year }}</p>
      <p>{{ selected.description }}</p>
    } @else {
      <p>Nie znaleziono książki.</p>
    }
  `,
})
export class DetailView {
  readonly book = input<Book>();
}
