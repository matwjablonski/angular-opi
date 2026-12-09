import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'books', pathMatch: 'full' },
  { path: 'books', loadComponent: () => import('./catalog/catalog-view').then(m => m.CatalogView) },
  { path: 'books/:id', loadComponent: () => import('./detail/detail-route').then(m => m.DetailRoute) },
  { path: 'shelf', loadComponent: () => import('./shelf/shelf-view').then(m => m.ShelfView) },
  { path: '**', redirectTo: 'books' },
];
