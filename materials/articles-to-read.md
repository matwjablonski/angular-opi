# Zaawansowany Angular — lektury po warsztatach

Lista opiera się na [agendzie szkolenia](https://github.com/matwjablonski/trainings/blob/main/trainings/presentations/zaawansowany-angular/agenda.md) i ćwiczeniach z Czytelni. To teksty, które pomagają zrozumieć zachowanie aplikacji, podejmować decyzje i diagnozować problemy.

## Cztery lektury na start

| Temat warsztatu | Artykuł | Po co go czytać |
|---|---|---|
| Sygnały i stan pochodny | Max Koretskyi — [Signals in Angular: deep dive for busy developers](https://angular.love/signals-in-angular-deep-dive-for-busy-developers) | Wchodzi w kod Angulara i pokazuje, jak powstaje graf zależności. Dobra lektura po ćwiczeniach z `computed()`, zwłaszcza gdy odczyty sygnałów zależą od warunku. |
| RxJS i wyścig odpowiedzi HTTP | Angular University — [Comprehensive Guide to Higher-Order RxJs Mapping Operators](https://blog.angular-university.io/rxjs-higher-order-mapping/) | Porównuje cztery strategie obsługi równoległej pracy. Pasuje do wyszukiwarki Czytelni, gdzie nowsza fraza ma wygrać. Czy ta sama reguła byłaby dobra przy zapisie? |
| Signal Forms i walidacja między polami | Cédric Exbrayat — [Angular Signal Forms – Part 2](https://blog.ninja-squad.com/2025/11/14/angular-signal-forms-part-2) | Najtrafniejszy tekst do przykładu z 11a. Pokazuje, jak jeden walidator przypięty do pola może przez `valueOf()` zależeć od drugiego, oraz czym to się różni od walidacji na poziomie całego formularza. Przykłady pochodzą z Angulara 21, więc składnię spoza tej sekcji warto porównać z kodem warsztatowym. |
| SSR i hydratacja | Miłosz Rutkowski — [Angular SSR – wszystko, co musisz wiedzieć](https://angular.love/pl/angular-ssr-wszystko-co-musisz-wiedziec) (PL) | Uzupełnia trzy scenariusze z laboratorium Czytelni. Dlaczego nie widać drugiego żądania w Network, skąd bierze się rozjazd DOM i co dzieje się z kliknięciem przed hydratacją? Od [Angulara 22](https://blog.ninja-squad.com/2026/06/03/what-is-new-angular-22.0) incremental hydration jest domyślna przy włączonej hydratacji. |

## Dalsza lektura według modułów

| Moduł | Artykuł i co z niego wynieść |
|---|---|
| Architektura i granice funkcji | Manfred Steyer — [Sustainable Angular Architectures with Strategic Design (DDD)](https://www.angulararchitects.io/blog/sustainable-angular-architectures-1/). Starszy tekst, ale nadal dobry do rozmowy o tym, gdzie kończy się odpowiedzialność funkcji i co naprawdę warto współdzielić. |
| Stan i zdarzenia | Marko Stanimirović z zespołu NgRx — [Announcing Events Plugin for NgRx SignalStore](https://dev.to/ngrx/announcing-events-plugin-for-ngrx-signalstore-a-modern-take-on-flux-architecture-4dhn). Kiedy operacja powinna zostać zwykłą metodą store’a, a kiedy zdarzenie ma kilku niezależnych odbiorców? |
| Routing i zakres DI | Manfred Steyer — [Routing and Lazy Loading with Angular’s Standalone Components](https://www.angulararchitects.io/blog/routing-and-lazy-loading-with-standalone-components/). Pokazuje różnicę między granicą ładowania kodu a granicą widoczności providerów. |
| Wydajność i `@defer` | Cédric Exbrayat — [A guide to Angular Deferrable Views with `@defer`](https://blog.ninja-squad.com/2023/11/02/angular-defer/). Pokazuje, co rzeczywiście trafia do osobnego chunka i kiedy przeglądarka go pobiera. W parze z tekstem o SSR pomaga odróżnić odroczenie ładowania kodu od odroczenia hydratacji HTML-a. |
| Dostępność złożonych interakcji | Brian Treese — [Angular CDK Overlay: Add Accessibility with ARIA and Focus Management](https://briantree.se/angular-cdk-overlay-tutorial-adding-accessibility/). Praktyczne rozwinięcie ćwiczenia z dialogiem. Po otwarciu, przejściu klawiszem Tab i zamknięciu sprawdzasz, gdzie faktycznie jest fokus. |
| Testowanie nawigacji | Rainer Hahnekamp — [How do I test using the RouterTestingHarness?](https://www.rainerhahnekamp.com/en/how-do-i-test-using-the-routertestingharness/). Dobry kontrapunkt do „fałszywie zielonego” testu z warsztatu. Pozwala sprawdzić wynik nawigacji i wyrenderowany widok, zamiast poprzestać na tym, że wywołano metodę routera. |
| API i ponawianie zapisów | Malcolm Featonby — [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). Jedyny tekst spoza Angulara. Rozwija przypadek, w którym serwer mógł wykonać zapis, choć klient nie dostał odpowiedzi. Sam operator `retry()` tego nie rozstrzyga. |
| Bezpieczeństwo szablonu | Angular University — [Angular innerHTML and DomSanitizer: Complete Guide](https://blog.angular-university.io/angular-innerhtml/). Lektura do code review. Czy pokazany `SafeHtml` pipe sanitizuje dane, czy tylko oznacza je jako zaufane? To drugie, więc nie jest wzorcem dla niezaufanej treści. |
