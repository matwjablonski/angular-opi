import { TestBed } from '@angular/core/testing';
import { BOOKS_REPOSITORY, SeedBooksRepository } from '../data/books-repository';
import { ShelfStore } from './shelf-store';
import { ShelfView } from './shelf-view';

describe('półka czytelnika', () => {
  it('po kliknięciu „Usuń z półki” usuwa tylko wybraną książkę i aktualizuje liczniki', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: BOOKS_REPOSITORY, useClass: SeedBooksRepository }],
    });
    const store = TestBed.inject(ShelfStore);
    store.setPlan({ bookId: 'b1', status: 'reading', startedOn: null, targetOn: null });
    store.setPlan({ bookId: 'b2', status: 'done', startedOn: null, targetOn: null });

    const fixture = TestBed.createComponent(ShelfView);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).not.toContain('Czytam: 1 · Przeczytane: 1');
    const statsButton = [...element.querySelectorAll<HTMLButtonElement>('button')]
      .find(button => button.textContent?.includes('Pokaż statystyki'));
    expect(statsButton).toBeDefined();
    statsButton!.click();
    await fixture.whenStable();
    expect(element.textContent).toContain('Czytam: 1 · Przeczytane: 1');

    const button = element.querySelector<HTMLButtonElement>(
      'button[aria-label="Usuń z półki: Czysty kod"]',
    );
    expect(button).not.toBeNull();
    button!.click();
    await fixture.whenStable();

    const rows = [...element.querySelectorAll('li')].map(li => li.textContent ?? '');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain('Refaktoryzacja');
    expect(element.textContent).not.toContain('Czysty kod');
    expect(element.textContent).toContain('Czytam: 0 · Przeczytane: 1');
  });
});
