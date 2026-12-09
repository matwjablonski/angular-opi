import { Component, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, type ValidatorFn } from '@angular/forms';
import { ShelfStore, type Status } from '../shelf/shelf-store';
import type { Book } from '../shared/book';

export const dateRange: ValidatorFn = group => {
  const start = group.get('startedOn')?.value as string | undefined;
  const end = group.get('targetOn')?.value as string | undefined;
  return start && end && end < start ? { invalidRange: true } : null;
};

@Component({
  selector: 'app-detail-view',
  imports: [ReactiveFormsModule],
  template: `
    @if (book(); as selected) {
      <h2 id="page-title" tabindex="-1">{{ selected.title }}</h2>
      <p>{{ selected.author }} · {{ selected.year }}</p>
      <p>{{ selected.description }}</p>
      <form [formGroup]="form" (ngSubmit)="save(selected.id)">
        <label>Status
          <select formControlName="status">
            <option value="planned">Do przeczytania</option>
            <option value="reading">Czytam</option>
            <option value="done">Przeczytana</option>
          </select>
        </label>
        <label>Data rozpoczęcia <input type="date" formControlName="startedOn" /></label>
        <label>Data końca <input type="date" formControlName="targetOn" /></label>
        @if (form.hasError('invalidRange')) {
          <p role="alert">Data końca nie może być wcześniejsza od rozpoczęcia.</p>
        }
        <button type="submit">Zapisz plan</button>
      </form>
    } @else {
      <h2 id="page-title" tabindex="-1">Nie znaleziono książki</h2>
      <p>Wróć do katalogu i wybierz istniejący tytuł.</p>
    }
  `,
})
export class DetailView {
  readonly book = input<Book>();
  readonly #shelf = inject(ShelfStore);

  readonly form = new FormGroup({
    status: new FormControl<Status>('planned', { nonNullable: true }),
    startedOn: new FormControl('', { nonNullable: true }),
    targetOn: new FormControl('', { nonNullable: true }),
  }, { validators: [dateRange] });

  ngOnChanges(): void {
    const book = this.book();
    const saved = book && this.#shelf.items()[book.id];
    this.form.reset({
      status: saved?.status ?? 'planned',
      startedOn: saved?.startedOn ?? '',
      targetOn: saved?.targetOn ?? '',
    });
  }

  save(bookId: string): void {
    if (!this.form.valid) return;
    const { status, startedOn, targetOn } = this.form.getRawValue();
    this.#shelf.setPlan({ bookId, status, startedOn: startedOn || null, targetOn: targetOn || null });
  }
}
