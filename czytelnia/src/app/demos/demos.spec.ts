import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { map, Subject, timer } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { PlanDemo } from './plan-demo';
import { searchBooks } from './search-demo';
import { SignalsDemo } from './signals-demo';

describe('Czytelnia — demonstracje', () => {
  it('wylicza licznik i zachowuje tylko nadal widoczny wybór', () => {
    const demo = TestBed.createComponent(SignalsDemo).componentInstance;
    demo.select('b2');
    demo.query.set('Fowler');
    expect(demo.resultCount()).toBe(1);
    expect(demo.selectedId()).toBe('b2');

    demo.query.set('Evans');
    expect(demo.resultCount()).toBe(1);
    expect(demo.selectedId()).toBeNull();
    expect(demo.independentSelection()).toBe('b2');
  });

  it.each([
    { cancelEarly: false, ready: ['Martin', 'Fowler'] },
    { cancelEarly: true, ready: ['Fowler'] },
  ])('pokazuje, które odpowiedzi docierają do widoku ($cancelEarly)', ({ cancelEarly, ready }) => {
    const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
    const results: string[] = [];

    scheduler.run(() => {
      const requests = new Subject<{ query: string; delay?: number }>();
      searchBooks(requests, request => timer(request.delay ?? 0).pipe(map(() => [])), cancelEarly)
        .subscribe(state => {
          if (state.kind === 'ready') results.push(state.query);
        });
      scheduler.schedule(() => requests.next({ query: 'Martin', delay: 450 }), 0);
      scheduler.schedule(() => requests.next({ query: 'Fowler' }), 600);
    });

    expect(results).toEqual(ready);
  });

  it('waliduje daty i zachowuje formularz po błędzie zapisu', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(PlanDemo);
    await fixture.whenStable();
    const demo = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const element = fixture.nativeElement as HTMLElement;
    const start = element.querySelector<HTMLInputElement>('[formControlName=startedOn]')!;
    const end = element.querySelector<HTMLInputElement>('[formControlName=targetOn]')!;
    const setDate = (input: HTMLInputElement, value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };

    setDate(start, '2026-12-10');
    setDate(end, '2026-12-01');
    demo.save();
    expect(demo.form.hasError('invalidRange')).toBe(true);
    http.expectNone(() => true);

    setDate(end, '');
    demo.fail.set(true);
    demo.save();
    demo.save();
    const first = http.expectOne('http://localhost:3001/api/shelf/b1?fail=1');
    expect(first.request.body).toEqual({
      status: 'planned', started_on: '2026-12-10', target_on: null,
    });
    first.flush({}, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(start.value).toBe('2026-12-10');
    expect(demo.error()).toContain('Nie udało się zapisać');
    expect(demo.saved()).toBeNull();

    demo.fail.set(false);
    demo.save();
    const retry = http.expectOne('http://localhost:3001/api/shelf/b1');
    retry.flush({ item: retry.request.body });
    expect(demo.error()).toBeNull();
    expect(demo.saved()?.started_on).toBe('2026-12-10');
    http.verify();
  });
});
