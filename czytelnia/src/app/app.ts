import { Component, signal } from '@angular/core';
import { CatalogView } from './catalog/catalog-view';
import { DetailView } from './detail/detail-view';
import { ShelfView } from './shelf/shelf-view';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  year: number;
  description: string;
}

type View = 'catalog' | 'detail' | 'shelf';

@Component({
  selector: 'app-root',
  imports: [CatalogView, DetailView, ShelfView],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly view = signal<View>('catalog');
  readonly selectedBook = signal<Book | undefined>(undefined);

  openBook(book: Book): void {
    this.selectedBook.set(book);
    this.view.set('detail');
  }
}
