---
name: angular-developer
description: Use when writing, refactoring, reviewing or testing Angular code (components, templates, signals, RxJS, forms, HttpClient, routing, SSR/hydration, Vitest/TestBed), or when deciding how to structure an Angular front-end feature, its state, data layer, accessibility or performance.
argument-hint: '[component, service, template, form, routing, http, state]'
---

# Angular developer

$ARGUMENTS

## Zasada nadrzędna

Pisz nowoczesny, idiomatyczny Angular (standalone, sygnały, nowa składnia szablonów), ale **najpierw dopasuj się do projektu**. Konwencje repozytorium (`AGENTS.md`, `CLAUDE.md`, istniejący kod, `angular.json`, `package.json`, `.prettierrc`) mają pierwszeństwo przed tym skillem. Ten skill opisuje zasady ogólne; nie przenoś do projektu wzorców, których projekt świadomie nie używa.

## Zanim napiszesz kod

1. Sprawdź wersję Angulara w `package.json` i użyj API dostępnych w tej wersji (nie zgaduj — przy wątpliwości sprawdź `node_modules/@angular/core` lub dokumentację angular.dev).
2. Przeczytaj 1–2 sąsiednie pliki tego samego rodzaju (komponent, serwis, spec) i skopiuj ich styl: nazewnictwo, szablon inline vs plik, pola `#private`, sposób testowania.
3. Ustal, czy projekt działa w SSR, czy jest zoneless, jakiego test runnera używa (Vitest / Jasmine / Jest) i jakie ma polecenia lint/test/build.
4. Określ zakres: zmieniaj tylko to, o co poproszono. Nie refaktoruj „przy okazji” — w projektach szkoleniowych niedoskonałości bywają celowe.

## Szybka ściąga

| Obszar | Rób | Unikaj |
| --- | --- | --- |
| Komponenty | standalone, `input()`/`output()`/`model()`, `ChangeDetectionStrategy.OnPush`, mała jedna odpowiedzialność | NgModules w nowym kodzie, `@Input()`/`@Output()` w nowym kodzie, „god components” |
| Szablony | `@if`/`@for`/`@switch`/`@defer`, `track` po stabilnym id, interpolacja | `*ngIf`/`*ngFor`, `track $index` dla danych z id, wywołania ciężkich metod w szablonie, `innerHTML` z danymi |
| Stan | `signal`, `computed`, `linkedSignal`, stan wyprowadzony zamiast kopiowanego | `effect()` do synchronizacji stanu, mutowanie tablic/obiektów w sygnale |
| DI | `inject()`, `InjectionToken` dla kontraktów, `providedIn: 'root'` lub zasięg feature | wstrzykiwanie przez konstruktor w nowym kodzie, globalne singletony z mutowalnym stanem bez potrzeby |
| Async / RxJS | `switchMap` dla wyszukiwania, `toSignal` do szablonu, `takeUntilDestroyed`, błąd jako stan | ręczne `subscribe` bez sprzątania, zagnieżdżone `subscribe`, strumień „umierający” po pierwszym błędzie |
| HTTP | serwis/repozytorium za kontraktem, mapowanie DTO → model na granicy | DTO (`snake_case`) w komponentach, `HttpClient` bezpośrednio w widokach |
| Formularze | typowane Reactive Forms, `nonNullable`, `ValidatorFn`, mapowanie formularz → DTO w czystej funkcji | `any`, `UntypedFormGroup`, logika walidacji w szablonie |
| Routing | `loadComponent`/`loadChildren`, `withComponentInputBinding`, stan wyszukiwania w query params | eager import wszystkich widoków, przełączanie widoków flagą zamiast routera (w docelowym kodzie) |
| SSR | `isPlatformBrowser`/`afterNextRender` dla API przeglądarki, `@defer` dla nieistotnych części | `window`/`document`/`localStorage` w logice renderowanej na serwerze |
| A11y | semantyczny HTML, etykiety, `role="status"`/`role="alert"`, zarządzanie fokusem | klikalne `div`, brak etykiet pól, informacja tylko kolorem |
| Testy | test zachowania użytkownika, `HttpTestingController` + `verify()`, `TestScheduler` dla czasu | testowanie szczegółów implementacji, prawdziwe opóźnienia (`setTimeout`) w testach |

## Szczegóły tematyczne

Czytaj tylko plik potrzebny do bieżącego zadania:

- [references/components-templates.md](references/components-templates.md) — projektowanie komponentów, API `input`/`output`/`model`, kompozycja, szablony, style.
- [references/state-data-rxjs.md](references/state-data-rxjs.md) — sygnały, `linkedSignal`, `resource`, warstwa danych, DTO, RxJS, stan globalny (`@ngrx/signals`).
- [references/forms-routing-ssr.md](references/forms-routing-ssr.md) — formularze, routing, SSR/hydratacja, wydajność, dostępność, bezpieczeństwo.
- [references/testing.md](references/testing.md) — TestBed, HTTP, RxJS marble, testy komponentów i co testować.

## Przykład wzorcowy

Mały komponent prezentacyjny + kontener ze stanem wyprowadzonym:

```ts
// shared/book-card.ts — prezentacyjny: nie zna HTTP ani routera
@Component({
  selector: 'app-book-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article>
      <h3>{{ book().title }}</h3>
      <p>{{ book().author }}</p>
      <button type="button" (click)="selected.emit(book().id)">Szczegóły</button>
    </article>
  `,
})
export class BookCard {
  readonly book = input.required<Book>();
  readonly selected = output<string>();
}

// catalog/catalog-view.ts — kontener: stan + dane z kontraktu
@Component({
  selector: 'app-catalog-view',
  imports: [BookCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label>Szukaj <input [value]="query()" (input)="query.set($event.target.value)" /></label>
    @for (book of visibleBooks(); track book.id) {
      <app-book-card [book]="book" (selected)="open($event)" />
    } @empty {
      <p role="status">Brak książek dla „{{ query() }}”.</p>
    }
  `,
})
export class CatalogView {
  readonly #books = inject(BOOKS_REPOSITORY);   // kontrakt, nie konkretna klasa
  readonly #router = inject(Router);
  readonly query = signal('');
  readonly visibleBooks = computed(() => {      // wyprowadzony, nie kopiowany przez effect
    const q = this.query().trim().toLowerCase();
    return this.#books.all().filter(b => b.title.toLowerCase().includes(q));
  });

  open(id: string) { this.#router.navigate(['/books', id]); }
}
```

Dlaczego tak: komponent prezentacyjny jest reużywalny i łatwy do testu; kontener zależy od kontraktu (podmiana na HTTP bez zmian widoku); `computed` zamiast `effect` eliminuje rozjazd stanu; `track book.id` zachowuje DOM przy filtrowaniu.

## Częste błędy

- **`effect()` ustawiający inny sygnał** → użyj `computed` lub `linkedSignal`. `effect` służy do efektów ubocznych poza Angularem (logowanie, localStorage, biblioteki DOM).
- **Mutacja w sygnale** (`items().push(x)`) → `items.update(list => [...list, x])`; inaczej `computed` i OnPush nie zauważą zmiany.
- **Wyścig odpowiedzi** przy wyszukiwaniu → `switchMap`, nie `mergeMap`; dodaj `debounceTime` + `distinctUntilChanged`.
- **`catchError` na zewnętrznym strumieniu** kończy go na zawsze → łap błąd wewnątrz `switchMap` i zamieniaj na stan `{ kind: 'error' }`.
- **Wyciek subskrypcji** → `toSignal`, `async` pipe lub `takeUntilDestroyed()`; ręczne `subscribe` tylko z uzasadnieniem.
- **`window is not defined` w SSR** → przenieś kod do `afterNextRender` / za `isPlatformBrowser`, albo wstrzyknij `DOCUMENT`.
- **Hydration mismatch (NG0500)** → nie generuj różnych danych na serwerze i kliencie (losowość, `Date.now()`, warunki na `window`).
- **Brak `track` lub `track $index`** dla listy encji → `track item.id`.
- **Komponent robi wszystko** (HTTP, mapowanie, stan, widok) → wydziel repozytorium, czystą funkcję mapującą, komponent prezentacyjny — ale bez abstrakcji „na zapas”, tylko tam, gdzie jest realne drugie użycie lub granica odpowiedzialności.

## Weryfikacja przed zakończeniem

Uruchom polecenia projektu (sprawdź w `package.json`/`AGENTS.md`), zwykle: sprawdzenie typów/lint, testy jednorazowo (`ng test --watch=false`), a przy zmianach konfiguracji, SSR, routingu lub zależności — `ng build`. Raportuj faktyczny wynik; nie deklaruj sukcesu bez uruchomienia.
