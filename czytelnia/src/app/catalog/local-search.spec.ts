import { signal } from '@angular/core';
import { seedBooks } from '../data/books';
import { localSearch } from './local-search';

describe('lokalny filtr katalogu', () => {
  it('wylicza tę samą listę i licznik po zmianie frazy lub danych', () => {
    const books = signal(seedBooks.slice());
    const query = signal(' Fowler ');
    const { visibleBooks, resultCount } = localSearch(books, query);
    
    expect(visibleBooks().map(book => book.id)).toEqual(['b2']);
    expect(resultCount()).toBe(1);
    
    books.set(books().filter(book => book.id !== 'b2'));
    expect(visibleBooks()).toEqual([]);
    expect(resultCount()).toBe(0);
    
    query.set('nieistniejąca fraza');
    expect(visibleBooks()).toEqual([]);
    expect(resultCount()).toBe(0);
  });
});
