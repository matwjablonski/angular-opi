# Testy

## Co testować

- **Zachowanie widoczne dla użytkownika**: co jest wyrenderowane, co się dzieje po kliknięciu/wpisaniu, jakie żądanie poszło. Nie prywatne pola i nie kolejność wywołań wewnętrznych.
- Czyste funkcje (mapowanie DTO, walidatory, logika strumieni) — szybkie testy jednostkowe bez TestBed.
- Każdy stan asynchroniczny: ładowanie, błąd, pusto, wynik.
- Opisy testów w języku projektu, nazwane zachowaniem („pokazuje komunikat, gdy API zwróci 503”).

## Komponenty (TestBed)

```ts
it('po kliknięciu karty emituje id książki', async () => {
  const fixture = TestBed.createComponent(BookCard);
  fixture.componentRef.setInput('book', { id: '1', title: 'Czysty kod', author: 'R. Martin' });
  const emitted: string[] = [];
  fixture.componentInstance.selected.subscribe(id => emitted.push(id));
  await fixture.whenStable();

  fixture.nativeElement.querySelector('button').click();

  expect(emitted).toEqual(['1']);
});
```

- Inputy przez `fixture.componentRef.setInput()`, nie przez przypisanie pól.
- `await fixture.whenStable()` (szczególnie zoneless) zamiast ręcznego `detectChanges()` wszędzie.
- Szukaj elementów po roli/tekście/etykiecie, nie po klasach CSS.
- Zależności podmieniaj przez providery (`{ provide: BOOKS_REPOSITORY, useValue: fake }`) — fake z realnym zachowaniem lepszy niż mock każdej metody.

## HTTP

```ts
TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
const http = TestBed.inject(HttpTestingController);
// ...wywołanie
http.expectOne(r => r.url.endsWith('/api/books') && r.params.get('q') === 'kod').flush({ books: [] });
http.verify(); // w afterEach lub na końcu testu
```

- Testuj też ścieżkę błędu: `.flush(null, { status: 503, statusText: 'Unavailable' })`.
- Sprawdzaj mapowanie DTO → model na granicy adaptera.

## RxJS i czas

- Logika strumieni jako czysta funkcja + `TestScheduler` (marble): `debounceTime`, wyścigi `switchMap`, retry.
- Bez prawdziwych opóźnień; fałszywe timery runnera (`vi.useFakeTimers()` w Vitest) tylko gdy marble nie pasuje.

## Runner

- Używaj runnera skonfigurowanego w projekcie (`ng test`; Vitest/Jasmine/Jest) i jego API (`vi.fn` vs `jasmine.createSpy`).
- Jednorazowe uruchomienie: `ng test --watch=false` (lub skrypt z `package.json`).
- Test, który nigdy nie padł, niczego nie dowodzi: przy nowym zachowaniu zobacz najpierw czerwony wynik.
