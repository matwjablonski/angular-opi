import { Component, input } from '@angular/core';
import { FocusOnRender } from '../shared/focus-on-render';
import type { Status } from './shelf-store';

@Component({
  selector: 'app-shelf-counts',
  imports: [FocusOnRender],
  template: `<p appFocusOnRender tabindex="-1">Do przeczytania: {{ counts().planned }} · Czytam: {{ counts().reading }} · Przeczytane: {{ counts().done }}</p>`,
})
export class ShelfCounts {
  readonly counts = input.required<Record<Status, number>>();
}
