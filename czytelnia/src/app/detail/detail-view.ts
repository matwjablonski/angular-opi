import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { FormField, form, submit, validate } from '@angular/forms/signals';
import { ShelfStore, type Status } from '../shelf/shelf-store';
import type { Book } from '../shared/book';

@Component({
  selector: 'app-detail-view',
  imports: [FormField],
  template: `
    @if (book(); as selected) {
      <h2>{{ selected.title }}</h2>
      <p>{{ selected.author }} · {{ selected.year }}</p>
      <p>{{ selected.description }}</p>
      <form (submit)="save($event, selected.id)" novalidate>
        <label>Status
          <select [formField]="planForm.status">
            <option value="planned">Do przeczytania</option>
            <option value="reading">Czytam</option>
            <option value="done">Przeczytana</option>
          </select>
        </label>
        <label>Data rozpoczęcia <input type="date" [formField]="planForm.startedOn" /></label>
        <label>Data końca <input type="date" [formField]="planForm.targetOn" /></label>
        @if (planForm.targetOn().touched() && planForm.targetOn().invalid()) {
          <p role="alert">Data końca nie może być wcześniejsza od rozpoczęcia.</p>
        }
        <button type="submit" [disabled]="planForm().submitting()">Zapisz plan</button>
      </form>
    } @else {
      <p>Nie znaleziono książki.</p>
    }
  `,
})
export class DetailView {
  readonly book = input<Book>();
  readonly #shelf = inject(ShelfStore);

  readonly planModel = signal({
    status: 'planned' as Status,
    startedOn: '',
    targetOn: '',
  });
  readonly planForm = form(this.planModel, path => {
    validate(path.targetOn, ({ value, valueOf }) => {
      const start = valueOf(path.startedOn);
      const end = value();
      return start && end && end < start
        ? { kind: 'invalidRange', message: 'Data końca nie może być wcześniejsza od rozpoczęcia.' }
        : null;
    });
  });

  constructor() {
    effect(() => {
      const book = this.book();
      untracked(() => {
        const saved = book ? this.#shelf.items()[book.id] : undefined;
        this.planForm().reset({
          status: saved?.status ?? 'planned',
          startedOn: saved?.startedOn ?? '',
          targetOn: saved?.targetOn ?? '',
        });
      });
    });
  }

  async save(event: Event, bookId: string): Promise<void> {
    event.preventDefault();
    await submit(this.planForm, async field => {
      const { status, startedOn, targetOn } = field().value();
      this.#shelf.setPlan({
        bookId,
        status,
        startedOn: startedOn || null,
        targetOn: targetOn || null,
      });
    });
  }
}
