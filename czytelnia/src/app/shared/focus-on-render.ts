import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

@Directive({ selector: '[appFocusOnRender]' })
export class FocusOnRender {
  readonly #element = inject(ElementRef<HTMLElement>);

  constructor() {
    afterNextRender({ write: () => this.#element.nativeElement.focus() });
  }
}
