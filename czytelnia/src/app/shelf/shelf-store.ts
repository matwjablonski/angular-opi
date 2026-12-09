import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { withDevtools } from '@ngrx-toolkit/core';

export type Status = 'planned' | 'reading' | 'done';
export type ShelfItem = {
  bookId: string;
  status: Status;
  startedOn: string | null;
  targetOn: string | null;
};

export const ShelfStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ShelfStore'),
  withState({ items: {} as Record<string, ShelfItem> }),
  withMethods(store => ({
    setPlan(plan: ShelfItem): void {
      patchState(store, ({ items }) => ({ items: { ...items, [plan.bookId]: plan } }));
    },
    remove(bookId: string): void {
      patchState(store, ({ items }) => {
        const { [bookId]: _removed, ...rest } = items;
        return { items: rest };
      });
    },
  })),
);
