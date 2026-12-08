import { TestBed } from '@angular/core/testing';
import { seedBooks } from '../data/books';
import { ShelfStore } from '../shelf/shelf-store';
import { DetailView } from './detail-view';

describe('plan czytania w Signal Forms', () => {
  it('odrzuca zły zakres, zapisuje poprawny i resetuje pola dla innej książki', async () => {
    await TestBed.configureTestingModule({ imports: [DetailView] }).compileComponents();
    const shelf = TestBed.inject(ShelfStore);
    const fixture = TestBed.createComponent(DetailView);
    fixture.componentRef.setInput('book', seedBooks[0]);
    await fixture.whenStable();

    const dates = fixture.nativeElement.querySelectorAll('input[type="date"]') as NodeListOf<HTMLInputElement>;
    const setDate = (input: HTMLInputElement, value: string): void => {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    };
    const submit = async (): Promise<void> => {
      const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await fixture.whenStable();
      fixture.detectChanges();
    };

    setDate(dates[0], '2026-12-10');
    setDate(dates[1], '2026-12-01');
    await submit();
    expect(shelf.items()['b1']).toBeUndefined();
    expect(dates[0].value).toBe('2026-12-10');
    expect(dates[1].value).toBe('2026-12-01');
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Data końca');

    setDate(dates[1], '');
    const status = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    status.value = 'reading';
    status.dispatchEvent(new Event('input', { bubbles: true }));
    status.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    await submit();
    expect(shelf.items()['b1']).toEqual({
      bookId: 'b1', status: 'reading', startedOn: '2026-12-10', targetOn: null,
    });

    fixture.componentRef.setInput('book', seedBooks[1]);
    await fixture.whenStable();
    expect(dates[0].value).toBe('');
    expect(dates[1].value).toBe('');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    fixture.componentRef.setInput('book', seedBooks[0]);
    await fixture.whenStable();
    expect(dates[0].value).toBe('2026-12-10');
    expect(dates[1].value).toBe('');
    expect(status.value).toBe('reading');
  });

  it('nie resetuje edycji tej samej książki po zmianie półki', async () => {
    await TestBed.configureTestingModule({ imports: [DetailView] }).compileComponents();
    const shelf = TestBed.inject(ShelfStore);
    const fixture = TestBed.createComponent(DetailView);
    fixture.componentRef.setInput('book', seedBooks[0]);
    await fixture.whenStable();

    const start = fixture.nativeElement.querySelector('input[type="date"]') as HTMLInputElement;
    start.value = '2026-12-10';
    start.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.planForm().dirty()).toBe(true);

    shelf.setPlan({ bookId: 'b1', status: 'done', startedOn: null, targetOn: null });
    await fixture.whenStable();
    expect(start.value).toBe('2026-12-10');
    expect(fixture.componentInstance.planForm().dirty()).toBe(true);

    fixture.componentRef.setInput('book', seedBooks[1]);
    await fixture.whenStable();
    expect(start.value).toBe('');
    expect(fixture.componentInstance.planForm().dirty()).toBe(false);
  });
});
