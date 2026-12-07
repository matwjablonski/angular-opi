import { Injectable, InjectionToken } from '@angular/core';
import type { Book } from '../shared/book';
import { seedBooks } from './books';

export interface BooksRepository {
  list(): readonly Book[];
}

export const BOOKS_REPOSITORY = new InjectionToken<BooksRepository>('BooksRepository');

@Injectable()
export class SeedBooksRepository implements BooksRepository {
  list(): readonly Book[] { return seedBooks; }
}
