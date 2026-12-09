import { computed, type Signal } from '@angular/core';
import type { Book } from '../shared/book';

export function normalize(value: string): string {
  return value.trim().toLocaleLowerCase('pl');
}

export function localSearch(books: Signal<readonly Book[]>, query: Signal<string>) {
  const visibleBooks = computed(() => {
    const term = normalize(query());
    return books().filter(book => normalize(`${book.title} ${book.author}`).includes(term));
  });
  return { visibleBooks, resultCount: computed(() => visibleBooks().length) };
}
