import { Component, inject, input } from '@angular/core';
import { ShelfStore, type Status } from '../shelf/shelf-store';
import type { Book } from '../shared/book';

@Component({
  selector: 'app-detail-view',
  template: `
    @if (book(); as selected) {
      <h2>{{ selected.title }}</h2>
      <p>{{ selected.author }} · {{ selected.year }}</p>
      <p>{{ selected.description }}</p>
      <button type="button" (click)="setStatus(selected.id, 'planned')">Do przeczytania</button>
      <button type="button" (click)="setStatus(selected.id, 'reading')">Czytam</button>
      <button type="button" (click)="setStatus(selected.id, 'done')">Przeczytana</button>
    } @else {
      <p>Nie znaleziono książki.</p>
    }
  `,
})
export class DetailView {
  readonly book = input<Book>();
  readonly #shelf = inject(ShelfStore);

  setStatus(bookId: string, status: Status): void {
    const saved = this.#shelf.items()[bookId];
    this.#shelf.setPlan({
      bookId, status, startedOn: saved?.startedOn ?? null, targetOn: saved?.targetOn ?? null,
    });
  }
}
