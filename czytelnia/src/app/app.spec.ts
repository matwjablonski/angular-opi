import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { BOOKS_REPOSITORY, SeedBooksRepository } from './data/books-repository';

describe('Czytelnia', () => {
  it('ładuje katalog i pustą półkę przez URL', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: BOOKS_REPOSITORY, useClass: SeedBooksRepository }],
    });
    const harness = await RouterTestingHarness.create('/books');
    expect(harness.routeNativeElement?.querySelectorAll('li').length).toBe(8);
    await harness.navigateByUrl('/books/b1');
    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('Czysty kod');
    await harness.navigateByUrl('/books/unknown');
    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('Nie znaleziono książki');
    await harness.navigateByUrl('/shelf');
    expect(harness.routeNativeElement?.textContent).toContain('Półka jest pusta');
  });
});
