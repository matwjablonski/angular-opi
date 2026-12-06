import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('Czytelnia starter', () => {
  it('pokazuje książki i otwiera szczegóły', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('app-catalog-view li').length).toBe(8);
    fixture.nativeElement.querySelector('app-catalog-view li button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-detail-view h2').textContent).toBe('Czysty kod');
  });
});
