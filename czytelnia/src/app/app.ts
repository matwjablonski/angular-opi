import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, DOCUMENT, inject, Injector, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { distinctUntilChanged, filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const doc = inject(DOCUMENT);
    const injector = inject(Injector);
    inject(Router).events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split(/[?#]/, 1)[0]),
      distinctUntilChanged(),
      takeUntilDestroyed(),
    ).subscribe(() => {
      afterNextRender({
        write: () => doc.getElementById('page-title')?.focus(),
      }, { injector });
    });
  }
}
