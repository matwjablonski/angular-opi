import { Component, computed, linkedSignal, signal } from '@angular/core';
import type { Book } from '../shared/book';
import { seedBooks } from '../data/books';

@Component({
  selector: 'app-signals-demo',
  template: `
    <h2>Lista się zmienia. Co z licznikiem?</h2>
    <label>Fraza <input [value]="query()" (input)="query.set($event.target.value)" /></label>
    <label>
      <input type="checkbox" [checked]="fixed()" (change)="fixed.set($event.target.checked)" />
      Wersja z computed i linkedSignal
    </label>
    <p>Liczba wyników: {{ fixed() ? resultCount() : initialCount }}</p>
    <ul>
      @for (book of visibleBooks(); track book.id) {
        <li>
          <button type="button" (click)="select(book.id)">{{ book.title }}</button>
          — {{ book.author }}
        </li>
      }
    </ul>
    <p>Wybór: {{ (fixed() ? selectedId() : independentSelection()) ?? 'brak' }}</p>
  `,
})
export class SignalsDemo {
  readonly query = signal('');
  readonly fixed = signal(false);
  readonly initialCount = seedBooks.length;
  readonly independentSelection = signal<string | null>(null);

  readonly visibleBooks = computed(() => {
    const q = this.query().trim().toLowerCase();
    return seedBooks.filter(book => `${book.title} ${book.author}`.toLowerCase().includes(q));
  });
  readonly resultCount = computed(() => this.visibleBooks().length);
  readonly selectedId = linkedSignal<readonly Book[], string | null>({
    source: this.visibleBooks,
    computation: (books, previous) => {
      const id = previous?.value ?? null;
      return books.some(book => book.id === id) ? id : null;
    },
  });

  select(id: string): void {
    this.independentSelection.set(id);
    this.selectedId.set(id);
  }
}
