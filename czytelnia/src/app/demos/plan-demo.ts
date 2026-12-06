import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl, FormGroup, ReactiveFormsModule, type ValidatorFn,
} from '@angular/forms';
import { finalize } from 'rxjs';

type Status = 'planned' | 'reading' | 'done';
type Plan = { status: Status; startedOn: string; targetOn: string };
type PlanDto = { status: Status; started_on: string | null; target_on: string | null };

export const validateDateRange: ValidatorFn = group => {
  const start = group.get('startedOn')?.value as string | undefined;
  const end = group.get('targetOn')?.value as string | undefined;
  return start && end && end < start ? { invalidRange: true } : null;
};

export function toPlanDto(plan: Plan): PlanDto {
  return { status: plan.status, started_on: plan.startedOn || null, target_on: plan.targetOn || null };
}

@Component({
  selector: 'app-plan-demo',
  imports: [ReactiveFormsModule],
  template: `
    <h2>Plan czytania — Czysty kod</h2>
    <label>
      <input type="checkbox" [checked]="fail()" (change)="fail.set($event.target.checked)" />
      Wymuś błąd serwera
    </label>
    <form [formGroup]="form" (ngSubmit)="save()">
      <label>Status
        <select formControlName="status">
          <option value="planned">Do przeczytania</option>
          <option value="reading">Czytam</option>
          <option value="done">Przeczytana</option>
        </select>
      </label>
      <label>Data rozpoczęcia <input type="date" formControlName="startedOn" /></label>
      <label>Data końca <input type="date" formControlName="targetOn" /></label>
      <button type="submit" [disabled]="saving()">Zapisz</button>
    </form>
    @if (saving()) { <p role="status">Zapisywanie…</p> }
    @if (error(); as error) { <p role="alert">{{ error }}</p> }
    @if (saved(); as saved) {
      <p role="status">Ostatni potwierdzony zapis: {{ saved.status }}.</p>
    }
  `,
})
export class PlanDemo {
  readonly #http = inject(HttpClient);
  readonly #untilDestroyed = takeUntilDestroyed<{ item: PlanDto }>();
  readonly fail = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly saved = signal<PlanDto | null>(null);

  readonly form = new FormGroup({
    status: new FormControl<Status>('planned', { nonNullable: true }),
    startedOn: new FormControl('', { nonNullable: true }),
    targetOn: new FormControl('', { nonNullable: true }),
  }, { validators: [validateDateRange] });

  save(): void {
    if (this.saving()) return;
    this.error.set(null);
    if (!this.form.valid) {
      this.error.set('Data końca nie może być wcześniejsza od rozpoczęcia.');
      return;
    }

    this.saving.set(true);
    this.#http.put<{ item: PlanDto }>(
      'http://localhost:3001/api/shelf/b1',
      toPlanDto(this.form.getRawValue()),
      { params: this.fail() ? { fail: '1' } : {} },
    ).pipe(
      this.#untilDestroyed,
      finalize(() => this.saving.set(false)),
    ).subscribe({
      next: ({ item }) => this.saved.set(item),
      error: () => this.error.set('Nie udało się zapisać. Wpisane daty nadal są w formularzu.'),
    });
  }
}
