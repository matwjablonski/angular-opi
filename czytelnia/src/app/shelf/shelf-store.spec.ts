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

describe('usuwanie z półki', () => {
  it('usuwa tylko wskazaną książkę i nie narusza pozostałych', () => {
    const store = TestBed.inject(ShelfStore);
    const kept = { bookId: 'b2', status: 'done' as const, startedOn: '2026-01-01', targetOn: '2026-02-01' };
    store.setPlan({ bookId: 'b1', status: 'reading', startedOn: null, targetOn: null });
    store.setPlan(kept);
    store.setPlan({ bookId: 'b3', status: 'planned', startedOn: null, targetOn: null });

    store.remove('b1');

    expect(Object.keys(store.items()).sort()).toEqual(['b2', 'b3']);
    expect(store.items()['b2']).toEqual(kept);
    expect(store.items()['b3']?.status).toBe('planned');
  });
});
