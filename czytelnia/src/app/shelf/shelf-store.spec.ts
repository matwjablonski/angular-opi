import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ShelfStore } from './shelf-store';

@Component({ template: '' })
class Consumer {
  readonly store = inject(ShelfStore);
}

describe('zakres półki', () => {
  it('udostępnia ten sam plan dwóm konsumentom', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const first = TestBed.createComponent(Consumer).componentInstance;
    const second = TestBed.createComponent(Consumer).componentInstance;
    expect(first.store).toBe(second.store);
    first.store.setPlan({ bookId: 'b1', status: 'reading', startedOn: null, targetOn: null });
    expect(second.store.items()['b1']?.status).toBe('reading');
  });
});
