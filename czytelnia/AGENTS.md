# AGENTS.md — Czytelnia

Instrukcje dla agentów AI pracujących w projekcie `czytelnia/`. Plik opisuje architekturę, polecenia i zasady zmian. Kod, `package.json` i `angular.json` mają pierwszeństwo, jeśli coś się tu zdezaktualizuje.

## Czym jest projekt

Czytelnia to **starter warsztatowy** szkolenia „Zaawansowany Angular”. Aplikacja pokazuje katalog książek, szczegóły książki i półkę czytelnika. Kod jest **celowo niedokończony i miejscami celowo niedoskonały**: uczestnicy rozwijają go w 23 zadaniach opisanych w `../materials/tasks/1.md`–`23.md` (oraz w `../materials/workbook.pdf`).

Konsekwencje dla agenta:

- Nie „naprawiaj” na własną rękę miejsc, które są tematem zadań (np. `track $index` w katalogu, typ `Book` w `app.ts`, przełączanie widoków sygnałem zamiast routera, pusty `routes`, bezpośredni import `seedBooks` w `CatalogView`, pusta półka). Zmieniaj je tylko wtedy, gdy użytkownik o to prosi albo realizujesz konkretne zadanie.
- Przy realizacji zadania trzymaj się jego zakresu i nazw z treści zadania (np. `BooksRepository`, `ShelfStore`, `setPlan`, `BookCard`, `shared/book.ts`). Nie wykonuj z wyprzedzeniem kolejnych zadań.
- Komunikaty UI, nazwy testów i treści dydaktyczne są po polsku — zachowaj ten język.

## Stos technologiczny

- Angular 22 (standalone components, sygnały, nowa składnia szablonów `@if`/`@for`/`@switch`/`@defer`), bez NgModules.
- Angular SSR (`@angular/ssr`, Express 5) z hydratacją klienta.
- RxJS 7.8, `@angular/core/rxjs-interop` (`toSignal`, `toObservable`, `takeUntilDestroyed`).
- `@ngrx/signals` — zainstalowane, jeszcze nieużywane (zadanie 9: `ShelfStore`).
- Reactive Forms (typowane `FormGroup`/`FormControl`).
- Testy: Vitest 5 przez builder `@angular/build:unit-test`, środowisko jsdom, globalne `describe`/`it`/`expect`.
- TypeScript 6, Prettier (`printWidth: 100`, pojedyncze cudzysłowy, parser `angular` dla HTML), 2 spacje.

## Polecenia

Uruchamiaj w katalogu `czytelnia/`.

| Cel | Polecenie |
| --- | --- |
| Instalacja | `npm ci` |
| Aplikacja główna (dev, :4200) | `npm start` / `npm run dev` |
| Mock API (:3001) — w drugim terminalu | `node mock-api.mjs` |
| Aplikacja demonstracyjna | `npm run demo` |
| Laboratorium SSR | `npm run demo:ssr` |
| Sprawdzenie typów | `npm run lint` (`tsc --noEmit -p tsconfig.app.json`) |
| Testy jednorazowo | `npm test -- --watch=false` |
| Build produkcyjny | `npm run build` |
| Serwer SSR po buildzie | `npm run serve:ssr:czytelnia` |

Po zmianach uruchom co najmniej `npm run lint` i `npm test -- --watch=false`; przy zmianach konfiguracji, SSR lub budżetów także `npm run build`.

## Architektura

### Trzy aplikacje w jednym projekcie Angular

`angular.json` definiuje jeden projekt `czytelnia` z trzema wariantami punktu wejścia (konfiguracje builda/serve):

| Wariant | Konfiguracja | Wejście przeglądarki | Wejście serwera | Root |
| --- | --- | --- | --- | --- |
| Aplikacja warsztatowa | domyślna | `src/main.ts` | `src/main.server.ts` | `App` (`src/app/app.ts`) |
| Demonstracje | `demo` | `src/main.demo.ts` | (dziedziczy) | `DemoRoot` (`src/app/demos/`) |
| Laboratorium SSR | `ssr-demo` | `src/main.ssr-demo.ts` | `src/main.ssr-demo.server.ts` | `SsrDemoRoot` (`src/app/ssr-demo/`) |

Wspólny serwer Express: `src/server.ts` (statyczne pliki z `dist/.../browser` + `AngularNodeAppEngine`). `outputMode: "server"`.

Warianty `demos/` i `ssr-demo/` to **gotowe materiały prowadzącego** ilustrujące tematy szkolenia (sygnały, wyścigi RxJS, formularze, strategie renderowania). Nie są częścią aplikacji warsztatowej; nie importuj z nich do `App` i nie modyfikuj ich przy realizacji zadań uczestnika, chyba że użytkownik wprost o to prosi.

### Aplikacja warsztatowa (`src/app/`) — stan wyjściowy

```
src/app/
├── app.ts / app.html / app.css   # root: typ Book, sygnały view i selectedBook, przełączanie widoków
├── app.config.ts                 # providery: error listeners, HttpClient, Router, hydratacja
├── app.config.server.ts          # merge z provideServerRendering(withRoutes(serverRoutes))
├── app.routes.ts                 # puste Routes (zadanie 12+)
├── app.routes.server.ts          # '**' → RenderMode.Client (zadanie 15: Server dla szczegółów)
├── app.spec.ts                   # test integracyjny: katalog → szczegóły
├── catalog/catalog-view.ts       # lista książek z seedBooks, output `selected`
├── detail/detail-view.ts         # prezentacja książki, input `book`
├── shelf/shelf-view.ts           # placeholder półki
└── data/books.ts                 # seedBooks — lokalna kopia data/books.json
```

Przepływ danych: `CatalogView` czyta `seedBooks` → emituje `selected` → `App.openBook()` ustawia `selectedBook` i `view` → `DetailView` dostaje książkę przez `input()`.

### Docelowy kształt (wg zadań)

Kierunek, do którego prowadzą zadania — przydatny przy ocenie, gdzie umieścić nowy kod:

- `shared/book.ts` — model `Book`; `BookCard` jako mały komponent prezentacyjny (input `book`, output `selected`).
- Warstwa danych za kontraktem: `BooksRepository` + `InjectionToken`, implementacja `SeedBooksRepository` (`useClass` w `app.config.ts`), później `search(query)` i `getById()` przez HTTP.
- Stan katalogu w sygnałach: `query` → `computed` `visibleBooks` → `linkedSignal` dla wyboru.
- Wyszukiwanie: `debounceTime` + `distinctUntilChanged` + `switchMap`, wynik przez `toSignal`, błąd jako stan (strumień nie umiera).
- Stan półki: `ShelfStore` z `@ngrx/signals`, dostarczony w zasięgu wspólnym dla katalogu, szczegółów i półki; adapter HTTP mapujący DTO (`book_id`, `started_on`, `target_on`) na model store — widoki nie znają pól DTO.
- Routing: leniwe `loadComponent` dla katalogu, półki i `books/:id`; fraza w parametrze `?q`; fokus na nagłówku po nawigacji.
- SSR: `RenderMode.Server` dla szczegółów książki, hydratacja, `@defer` dla statystyk półki.

### Mock API (`mock-api.mjs`)

Czysty Node (`node:http`), port 3001, CORS tylko dla `http://localhost:4200`. Dane z `data/books.json` (wczytywane przy starcie — po zmianie zrestartuj API); półka w pamięci procesu.

| Metoda i ścieżka | Odpowiedź |
| --- | --- |
| `GET /api/books?q=&delay=` | `{ books }`; filtr po tytule i autorze, `delay` do 3000 ms |
| `GET /api/books/:id[?trace=ssr]` | `{ book }` lub 404; `trace=ssr` loguje, kto pyta (serwer/przeglądarka) |
| `GET /api/shelf` | `{ items: ShelfDto[] }` (snake_case) |
| `PUT /api/shelf/:id` | body `{ status, started_on, target_on }`; walidacja statusu (`planned`/`reading`/`done`), dat `YYYY-MM-DD` i zakresu → `{ item }` lub 400/404 |
| dowolne z `?fail=1` | wymuszone 503 (do ćwiczeń obsługi błędów) |

`data/books.json` i `src/app/data/books.ts` zawierają te same 8 książek — zmieniając dane, zmień oba pliki albo świadomie opisz rozbieżność. Test `app.spec.ts` zakłada 8 pozycji i „Czysty kod” jako pierwszą.

## Konwencje kodu

Wzoruj się na istniejącym kodzie (szczególnie `src/app/demos/`):

- Komponenty standalone, selektor z prefiksem `app-`, szablon inline dla małych komponentów; nazwy klas bez sufiksu `Component` (`CatalogView`, `DetailView`), pliki kebab-case (`catalog-view.ts`).
- Stan w sygnałach (`signal`, `computed`, `linkedSignal`), API komponentów przez `input()` / `output()`; pola publiczne `readonly`.
- Zależności przez `inject()`, prywatne pola z `#` (`readonly #http = inject(HttpClient)`).
- Nowa składnia przepływu sterowania (`@if`, `@for` ze stabilnym `track`, `@switch`, `@defer`); nie używaj `*ngIf`/`*ngFor`.
- RxJS: subskrypcje zamykane przez `takeUntilDestroyed`, most do szablonu przez `toSignal`; logikę strumieni wydzielaj do czystych funkcji testowalnych `TestScheduler` (jak `searchBooks`).
- Typowane Reactive Forms z `nonNullable`, walidatory jako `ValidatorFn`, mapowanie formularz → DTO w osobnej funkcji (`toPlanDto`).
- Stany asynchroniczne jawne (ładowanie / błąd / wynik), komunikaty z `role="status"` / `role="alert"`; dbaj o dostępność (etykiety, `aria-label` nawigacji, fokus).
- Treści z danych wyświetlaj interpolacją, nie `innerHTML`.
- Komponenty małe i reużywalne, o jednej odpowiedzialności — ale bez abstrakcji na zapas.
- Kod musi działać w SSR: bez bezpośredniego `window`/`document` w logice renderowanej na serwerze.

## Testy

- Pliki `*.spec.ts` obok kodu; `tsconfig.spec.json` dołącza typy `vitest/globals`.
- `TestBed` do komponentów, `provideHttpClientTesting` + `HttpTestingController` do HTTP (kończ `http.verify()`), `TestScheduler` do logiki czasowej RxJS.
- Opisy testów po polsku, nazwane zachowaniem użytkownika.

## Czego nie robić

- Nie zmieniaj portów (4200, 3001) ani adresu CORS bez dostosowania obu stron.
- Nie dodawaj zależności bez wyraźnej potrzeby; `@ngrx/signals` już jest.
- Nie przekraczaj budżetów produkcyjnych (initial 500 kB ostrzeżenie / 1 MB błąd; styl komponentu 4 kB / 8 kB).
- Nie commituj `dist/`, `node_modules/` ani `.angular/`.
- Nie edytuj materiałów w `../materials/` przy pracy nad kodem, chyba że użytkownik o to prosi.
