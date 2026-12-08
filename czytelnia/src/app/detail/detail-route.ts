import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BOOKS_REPOSITORY } from '../data/books-repository';
import { DetailView } from './detail-view';

@Component({
  imports: [DetailView, RouterLink],
  template: `
    <a routerLink="/books">Wróć do katalogu</a>
    <app-detail-view [book]="book()" />
  `,
})
export class DetailRoute {
  readonly #route = inject(ActivatedRoute);
  readonly #repo = inject(BOOKS_REPOSITORY);
  readonly #params = toSignal(this.#route.paramMap, { initialValue: this.#route.snapshot.paramMap });
  readonly book = computed(() => this.#repo.getById(this.#params().get('id') ?? ''));
}
