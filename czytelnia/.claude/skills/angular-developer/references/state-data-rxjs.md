# Stan, warstwa danych i RxJS

## Gdzie trzymać stan

| Stan | Miejsce |
| --- | --- |
| Lokalny UI (rozwinięty panel, fraza w polu) | `signal` w komponencie |
| Wyprowadzony (filtrowana lista, licznik) | `computed` |
| Zależny, ale edytowalny (wybór resetowany po zmianie listy) | `linkedSignal` |
| Współdzielony przez kilka widoków jednego feature | serwis/store dostarczony w zasięgu feature (route `providers`) |
| Globalny, z regułami biznesowymi | store (`@ngrx/signals` `signalStore`), jeśli projekt go używa |
| Odtwarzalny z URL (fraza, strona, filtr) | query/route params jako źródło prawdy |

Zasady:
- **Jedno źródło prawdy**; reszta wyprowadzona. Nie kopiuj stanu między sygnałami przez `effect`.
- Aktualizacje niemutowalne: `set`/`update` z nowym obiektem/tablicą.
- Store wystawia sygnały tylko do odczytu (`asReadonly()`) i metody intencji (`setPlan`, `markDone`), nie surowe `set`.
- `effect()` wyłącznie dla efektów ubocznych poza grafem sygnałów (zapis do storage, integracja z biblioteką DOM, logowanie).

## Warstwa danych

```ts
export interface BooksRepository {
  search(query: string): Observable<Book[]>;
  getById(id: string): Observable<Book | undefined>;
}
export const BOOKS_REPOSITORY = new InjectionToken<BooksRepository>('BooksRepository');

// app.config.ts
{ provide: BOOKS_REPOSITORY, useClass: HttpBooksRepository }
```

- Komponenty zależą od kontraktu (`InjectionToken` / klasa abstrakcyjna), nie od implementacji — łatwa podmiana (seed → HTTP) i testy.
- **DTO kończy się na granicy**: adapter mapuje `book_id`, `started_on` na model domenowy w czystej funkcji (`fromShelfDto`, `toPlanDto`). Widoki nie znają pól API.
- Adres API z konfiguracji/tokenu, nie zaszyty w wielu miejscach.
- Interceptory funkcyjne (`withInterceptors`) dla autoryzacji, nagłówków, mapowania błędów globalnych.
- Prosty odczyt zależny od sygnału: rozważ `resource`/`httpResource` (jeśli dostępne i stabilne w wersji projektu); złożona orkiestracja czasu → RxJS.

## RxJS

- Wybór operatora spłaszczającego:
  - `switchMap` — liczy się tylko najnowsze (wyszukiwanie, nawigacja).
  - `concatMap` — kolejność ma znaczenie (zapisy po kolei).
  - `exhaustMap` — ignoruj powtórzenia w trakcie (przycisk „Zapisz”, logowanie).
  - `mergeMap` — niezależne równoległe operacje.
- Wyszukiwanie: `debounceTime` → `distinctUntilChanged` → `switchMap(req => load(req).pipe(map(toReady), catchError(toErrorState), startWith(loading)))`.
- Błąd łap **wewnątrz** `switchMap`, zamieniając na stan — zewnętrzny strumień żyje dalej.
- Most do szablonu: `toSignal(stream$, { initialValue })`; z sygnału do strumienia: `toObservable(sig)`.
- Sprzątanie: `toSignal`/`async` pipe automatycznie; ręczne `subscribe` → `takeUntilDestroyed(this.#destroyRef)`.
- Bez zagnieżdżonych `subscribe`; bez `Subject` jako publicznego API (wystaw `asObservable()` lub sygnał).
- Logikę strumieni wydzielaj do **czystej funkcji** przyjmującej źródło i loader (`searchBooks(requests$, load)`) — testowalnej `TestScheduler`.
- `shareReplay({ bufferSize: 1, refCount: true })` dla współdzielonego cache żądania.

## Obsługa błędów

- Każde żądanie ma ścieżkę błędu widoczną dla użytkownika (`role="alert"`) i możliwość ponowienia.
- Rozróżniaj błąd sieci/serwera (retry) od walidacji 4xx (komunikat przy polu).
- Nie połykaj błędów cicho (`catchError(() => EMPTY)` bez stanu i logu).
