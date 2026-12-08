import { catchError, distinctUntilChanged, map, of, startWith, switchMap, timer, type Observable, type SchedulerLike } from 'rxjs';
import type { Book } from '../shared/book';
import { normalize } from './local-search';

export type SearchState =
  | { kind: 'local' | 'loading' | 'error' }
  | { kind: 'ready'; books: readonly Book[] };

export function remoteSearch(
  query$: Observable<string>,
  load: (query: string) => Observable<readonly Book[]>,
  scheduler?: SchedulerLike,
): Observable<SearchState> {
  return query$.pipe(
    map(normalize),
    distinctUntilChanged(),
    switchMap(query => query ? timer(250, scheduler).pipe(
      switchMap(() => load(query)),
      map((books): SearchState => ({ kind: 'ready', books })),
      catchError(() => of<SearchState>({ kind: 'error' })),
      startWith<SearchState>({ kind: 'loading' }),
    ) : of<SearchState>({ kind: 'local' })),
  );
}
