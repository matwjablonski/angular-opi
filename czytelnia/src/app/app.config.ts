import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { BOOKS_REPOSITORY, HttpBooksRepository } from './data/books-repository';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    { provide: BOOKS_REPOSITORY, useClass: HttpBooksRepository },
    provideRouter(routes),
    provideClientHydration(),
  ],
};
