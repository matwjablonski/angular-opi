import { TestBed } from '@angular/core/testing';
import { BOOKS_REPOSITORY, SeedBooksRepository } from './data/books-repository';
import { App } from './app';

describe('Czytelnia starter', () => {
  it('pokazuje książki i otwiera szczegóły', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: BOOKS_REPOSITORY, useClass: SeedBooksRepository }],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    await new Promise(resolve => setTimeout(resolve, 270));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('app-catalog-view li').length).toBe(8);
    fixture.nativeElement.querySelector('app-catalog-view li button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-detail-view h2').textContent).toBe('Czysty kod');
  });
});
