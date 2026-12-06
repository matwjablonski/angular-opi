import { Component, signal } from '@angular/core';
import { SignalsDemo } from './signals-demo';
import { SearchDemo } from './search-demo';
import { PlanDemo } from './plan-demo';

@Component({
  selector: 'app-root',
  imports: [SignalsDemo, SearchDemo, PlanDemo],
  template: `
    <h1>Czytelnia — demonstracje</h1>
    <nav aria-label="Demonstracje">
      <button type="button" (click)="demo.set('signals')">Signals</button>
      <button type="button" (click)="demo.set('search')">Wyszukiwanie HTTP</button>
      <button type="button" (click)="demo.set('plan')">Plan czytania</button>
    </nav>
    <main>
      @switch (demo()) {
        @case ('signals') { <app-signals-demo /> }
        @case ('search') { <app-search-demo /> }
        @case ('plan') { <app-plan-demo /> }
      }
    </main>
  `,
})
export class DemoRoot {
  readonly demo = signal<'signals' | 'search' | 'plan'>('signals');
}
