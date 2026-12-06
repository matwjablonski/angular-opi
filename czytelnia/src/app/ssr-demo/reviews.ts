import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-ssr-reviews',
  template: `
    <h3>Opinie czytelników</h3>
    <p>„Dobra książka do wspólnego omówienia.”</p>
    <button id="review-vote" type="button" (click)="votes.update(n => n + 1)">
      Przydatna opinia
    </button>
    <p id="review-votes" role="status">Głosy: {{ votes() }}</p>
  `,
})
export class Reviews {
  readonly votes = signal(0);
}
