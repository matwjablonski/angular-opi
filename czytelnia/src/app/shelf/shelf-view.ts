import { Component, computed, inject } from '@angular/core';
import { BOOKS_REPOSITORY } from '../data/books-repository';
import { ShelfCounts } from './shelf-counts';
import { ShelfStore } from './shelf-store';

@Component({
  selector: 'app-shelf-view',
  imports: [ShelfCounts],
  template: `
    <h2 id="page-title" tabindex="-1">Moja półka</h2>
    <ul>
      @for (item of items(); track item.bookId) {
        @let title = titles.get(item.bookId) ?? item.bookId;
        <li>
          {{ title }} — {{ item.status }}
          <button type="button" [attr.aria-label]="'Usuń z półki: ' + title" (click)="remove(item.bookId)">
            Usuń z półki
          </button>
        </li>
      } @empty { <li>Półka jest pusta.</li> }
    </ul>
    @defer (on interaction) {
      <app-shelf-counts [counts]="counts()" />
    } @placeholder {
      <button type="button">Pokaż statystyki</button>
    }
  `,
})
export class ShelfView {
  readonly #shelf = inject(ShelfStore);
  readonly titles = new Map(inject(BOOKS_REPOSITORY).list().map(book => [book.id, book.title]));
  readonly items = computed(() => Object.values(this.#shelf.items()));
  readonly counts = computed(() => {
    const counts = { planned: 0, reading: 0, done: 0 };
    for (const item of this.items()) counts[item.status]++;
    return counts;
  });

  remove(bookId: string): void {
    this.#shelf.remove(bookId);
  }
}
