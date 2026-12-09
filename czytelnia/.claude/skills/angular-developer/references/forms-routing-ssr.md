# Formularze, routing, SSR, wydajność, dostępność, bezpieczeństwo

## Formularze

- Typowane Reactive Forms: `inject(NonNullableFormBuilder)` lub `new FormControl('', { nonNullable: true })`. Bez `any`/`Untyped*`.
- Walidatory jako `ValidatorFn` (czyste funkcje, testowalne bez TestBed); walidacja między polami na poziomie `FormGroup`.
- Mapowanie wartości formularza → DTO w osobnej czystej funkcji (`toPlanDto(form.getRawValue())`).
- Błędy pokazuj po interakcji (`touched`/submit), powiązane z polem (`aria-describedby`, `aria-invalid`).
- Submit: `exhaustMap` lub blokada przycisku w trakcie; błędy serwera 400 mapuj na pola.
- Signal Forms: używaj tylko, jeśli projekt już je przyjął (sprawdź status API w wersji projektu).

## Routing

- Leniwe ładowanie: `loadComponent: () => import('./catalog/catalog-view').then(m => m.CatalogView)`.
- `provideRouter(routes, withComponentInputBinding())` → parametry trasy jako `input()` komponentu.
- Stan odtwarzalny (fraza, filtr, strona) w query params (`?q=`) — działa odświeżenie, link, przycisk wstecz.
- Guardy i resolvery funkcyjne (`CanActivateFn`, `ResolveFn`), krótkie, korzystające z `inject()`.
- Providery feature'u w `providers` trasy, gdy stan ma żyć tylko w tej części aplikacji.
- Dostępność nawigacji: tytuły tras (`title`), po nawigacji przenieś fokus na nagłówek `h1` (`tabindex="-1"`), `aria-current` przez `routerLinkActive`.
- Linki to `<a routerLink>`, akcje to `<button>`.

## SSR i hydratacja

- `provideClientHydration()` (ew. `withEventReplay()`, `withIncrementalHydration()` jeśli projekt używa).
- Tryby renderowania per trasa (`app.routes.server.ts`): `Server` dla treści SEO/świeżych, `Prerender` dla statycznych, `Client` dla zalogowanych/interaktywnych.
- Bez bezpośredniego `window`, `document`, `localStorage`, `navigator` w kodzie wykonywanym na serwerze: `afterNextRender`, `isPlatformBrowser(inject(PLATFORM_ID))`, `inject(DOCUMENT)`.
- Deterministyczny render: brak losowości i zależności od czasu/rozmiaru okna w pierwszym renderze (inaczej NG0500).
- Dane pobrane na serwerze trafiają do klienta przez HttpClient transfer cache — nie dubluj żądań.
- `@defer` dla części niekrytycznych (statystyki, komentarze, wykresy).

## Wydajność

- OnPush + sygnały; minimalizuj pracę w szablonie (`computed`).
- Leniwe trasy i `@defer`; pilnuj budżetów w `angular.json`, nie podnoś ich bez uzasadnienia.
- `track` po id; długie listy → wirtualizacja (CDK) lub paginacja.
- `NgOptimizedImage`, `priority` dla obrazu LCP.
- Importuj tylko to, czego używasz (bez całych bibliotek dla jednej funkcji); nowe zależności tylko z wyraźną potrzebą.
- Mierz zanim optymalizujesz (Angular DevTools profiler, Lighthouse, Core Web Vitals).

## Dostępność (WCAG 2.2 AA)

- Semantyczny HTML: `button`, `a`, `nav[aria-label]`, `main`, nagłówki w kolejności.
- Każde pole ma `<label>`; grupy → `fieldset`/`legend`.
- Komunikaty dynamiczne: `role="status"` (informacja), `role="alert"` (błąd).
- Pełna obsługa klawiaturą, widoczny fokus, zarządzanie fokusem przy dialogach i nawigacji (CDK `a11y`: `FocusTrap`, `LiveAnnouncer`).
- Kontrast min. 4.5:1, informacja nie tylko kolorem, obsługa `prefers-reduced-motion`.

## Bezpieczeństwo

- Polegaj na sanitizacji Angulara: interpolacja zamiast `innerHTML`; bez `bypassSecurityTrust*` dla danych zewnętrznych.
- Żadnych sekretów w kodzie front-endu ani w `environment.ts`.
- Tokeny/nagłówki przez interceptor; CSRF/XSRF zgodnie z backendem (`withXsrfConfiguration`).
- Walidacja po stronie klienta to UX, nie zabezpieczenie — serwer waliduje zawsze.
