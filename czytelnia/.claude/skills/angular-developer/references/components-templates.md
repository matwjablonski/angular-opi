# Komponenty, szablony i style

## Podział odpowiedzialności

- **Komponent prezentacyjny**: dane przez `input()`, zdarzenia przez `output()`, brak `inject()` usług danych i routera. Reużywalny, testowany samym TestBed bez mocków HTTP.
- **Komponent kontenerowy / widok (route component)**: składa prezentacyjne, trzyma stan widoku, rozmawia z kontraktem danych lub store.
- **Usługa / repozytorium**: dostęp do danych, mapowanie DTO, cache. Bez wiedzy o DOM.
- **Czysta funkcja**: walidacja, mapowanie, filtrowanie, logika strumieni — najłatwiejsza do testu, preferuj ją przed metodą komponentu.

Komponenty mają być **małe i reużywalne**, ale wydzielaj nowy komponent, gdy ma jasną odpowiedzialność, drugie użycie lub upraszcza test — nie dziel UI mechanicznie na drobiazgi.

## API komponentu

```ts
readonly book = input.required<Book>();          // wymagane
readonly compact = input(false, { transform: booleanAttribute });
readonly selected = output<string>();            // emituj id/zdarzenie domenowe, nie DOM Event
readonly rating = model(0);                      // dwukierunkowe [(rating)]
```

- Pola publiczne `readonly`; prywatne jako `#field`.
- Nie mutuj obiektów otrzymanych przez `input()` — emituj zdarzenie, właściciel stanu aktualizuje dane.
- Emituj wartości domenowe (`id`, `{ status }`), nie `MouseEvent`.
- `host: { ... }` w dekoratorze zamiast `@HostBinding`/`@HostListener` w nowym kodzie.
- Selektor z prefiksem projektu (`app-`), nazwy klas zgodne z konwencją repo (np. bez sufiksu `Component`, jeśli tak robi projekt).
- `ChangeDetectionStrategy.OnPush` (o ile nie jest już domyślne w wersji/konfiguracji projektu).
- Szablon inline dla małych komponentów; osobny plik, gdy szablon jest duży albo projekt tak robi.

## Szablony

- Nowa składnia: `@if (x(); as value)`, `@for (...; track item.id) { } @empty { }`, `@switch`, `@let`.
- `track` po stabilnym identyfikatorze encji. `$index` tylko dla statycznych list bez tożsamości.
- W szablonie odczytuj sygnały i proste wyrażenia. Ciężkie obliczenia → `computed` (memoizacja), nie metoda wołana w szablonie.
- Stany asynchroniczne jawnie: ładowanie / błąd / pusto / wynik. Modeluj je unią z dyskryminatorem (`kind`) i `@switch`.
- `@defer (on viewport) { } @placeholder { } @loading { }` dla ciężkich, niekrytycznych fragmentów.
- Wiązania klas/stylów: `[class.active]="isActive()"`, `[style.width.px]="w()"`; `ngClass`/`ngStyle` tylko gdy prościej.
- Dane użytkownika wyłącznie interpolacją. `[innerHTML]` tylko dla zaufanej, zsanityzowanej treści; nigdy `bypassSecurityTrust*` dla danych z zewnątrz.
- Obrazy: `NgOptimizedImage` (`ngSrc`, `width`/`height`, `priority` dla LCP).

## Style

- Style komponentu lokalne (emulowana enkapsulacja); trzymaj je małe (budżety `anyComponentStyle`).
- Wspólne tokeny (kolory, odstępy) jako CSS custom properties w stylach globalnych; komponenty je konsumują.
- Unikaj `::ng-deep` i `ViewEncapsulation.None`; do stylowania z zewnątrz udostępnij custom properties lub klasy na hoście.
- Layout: CSS Grid/Flexbox, jednostki względne, mobile-first, `prefers-reduced-motion` dla animacji.

## Kompozycja

- Projekcja treści (`<ng-content select="...">`) zamiast mnożenia inputów konfigurujących wygląd.
- Dyrektywy (także `hostDirectives`) do współdzielonego zachowania (np. fokus, tooltip) zamiast dziedziczenia komponentów.
- Pipe'y czyste dla formatowania używanego w wielu miejscach; jednorazowe formatowanie → `computed`.
