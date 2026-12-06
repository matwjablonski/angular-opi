import { provideHttpClient } from '@angular/common/http';
import { Component, type ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, RouterLink, RouterOutlet, type Routes } from '@angular/router';

@Component({ template: '<h2>Laboratorium SSR Czytelni</h2><p>Wybierz trasę lub wariant do porównania.</p>' })
class Home {}

@Component({ template: '<h2 id="ssg-about">O Czytelni</h2><p>Ta treść nie wymaga danych z żądania.</p>' })
class About {}

@Component({ template: '<h2 id="csr-shelf">Moja półka</h2><p>Przykład ekranu renderowanego w przeglądarce.</p>' })
class Shelf {}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <h1>Czytelnia — strategie renderowania</h1>
    <nav aria-label="Scenariusze SSR">
      <ul>
        <li><a href="/about">O Czytelni (SSG)</a></li>
        <li><a href="/shelf">Moja półka (CSR)</a></li>
        <li><a href="/books/b1">Książka (SSR z transfer cache)</a></li>
        <li><a href="/books/b1?case=double-fetch">Książka (SSR bez transfer cache)</a></li>
        <li><a href="/books/b1?case=broken-dom">Książka (celowy błąd hydratacji)</a></li>
        <li><a routerLink="/books/b1">Książka (nawigacja po stronie klienta)</a></li>
      </ul>
    </nav>
    <main><router-outlet /></main>
  `,
})
export class SsrDemoRoot {}

const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: 'shelf', component: Shelf },
  { path: 'books/:id', loadComponent: () => import('./book').then(m => m.SsrBook) },
  { path: '**', redirectTo: '' },
];

export const ssrDemoConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient(), provideClientHydration()],
};
