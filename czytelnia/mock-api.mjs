import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const books = JSON.parse(await readFile(new URL('./data/books.json', import.meta.url), 'utf8'));
const bookById = new Map(books.map((book) => [book.id, book]));
const shelf = new Map([['b1', {
  bookId: 'b1', status: 'planned', startedOn: null, targetOn: null,
}]]);
const statuses = new Set(['planned', 'reading', 'done']);
const port = 3001;

function validDate(value) {
  if (value == null) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function shelfDto(item) {
  return {
    book_id: item.bookId,
    status: item.status,
    started_on: item.startedOn,
    target_on: item.targetOn,
  };
}

function send(response, status, value) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': 'http://localhost:4200',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10_000) {
        reject(new Error('Body too large'));
        request.destroy();
      }
    });
    request.on('end', () => {
      try { resolve(JSON.parse(body)); } catch { reject(new Error('Invalid JSON')); }
    });
    request.on('error', reject);
  });
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://localhost:${port}`);
  const path = url.pathname;

  if (request.method === 'OPTIONS') {
    send(response, 204, null);
    return;
  }
  if (url.searchParams.get('fail') === '1') {
    send(response, 503, { error: 'Wymuszony błąd warsztatowy' });
    return;
  }

  if (request.method === 'GET' && path === '/api/books') {
    const query = (url.searchParams.get('q') ?? '').trim().toLocaleLowerCase('pl');
    const delay = Math.min(3000, Math.max(0, Number(url.searchParams.get('delay') ?? 0) || 0));
    const found = books.filter((book) =>
      `${book.title} ${book.author}`.toLocaleLowerCase('pl').includes(query));
    setTimeout(() => send(response, 200, { books: found }), delay);
    return;
  }
  if (request.method === 'GET' && path.startsWith('/api/books/')) {
    const book = bookById.get(decodeURIComponent(path.slice('/api/books/'.length)));
    if (url.searchParams.get('trace') === 'ssr') {
      const source = request.headers.origin ? 'przeglądarka' : 'serwer lub skrypt';
      process.stdout.write(`[SSR demo] GET ${path} — ${source}\n`);
    }
    send(response, book ? 200 : 404, book ? { book } : { error: 'Nie znaleziono książki' });
    return;
  }
  if (request.method === 'GET' && path === '/api/shelf') {
    send(response, 200, {
      items: [...shelf.values()].map(shelfDto),
    });
    return;
  }
  if (request.method === 'PUT' && path.startsWith('/api/shelf/')) {
    const bookId = decodeURIComponent(path.slice('/api/shelf/'.length));
    if (!bookById.has(bookId)) {
      send(response, 404, { error: 'Nie znaleziono książki' });
      return;
    }
    try {
      const body = await readJson(request);
      if (!body || !statuses.has(body.status)
        || !validDate(body.started_on) || !validDate(body.target_on)
        || (body.started_on && body.target_on && body.target_on < body.started_on)) {
        send(response, 400, { error: 'Nieprawidłowy status lub daty' });
        return;
      }
      const item = {
        bookId,
        status: body.status,
        startedOn: body.started_on ?? null,
        targetOn: body.target_on ?? null,
      };
      shelf.set(bookId, item);
      send(response, 200, { item: shelfDto(item) });
    } catch {
      send(response, 400, { error: 'Nieprawidłowy JSON' });
    }
    return;
  }

  send(response, 404, { error: 'Nieznany endpoint' });
}).listen(port, 'localhost', () => {
  process.stdout.write(`Czytelnia API: http://localhost:${port}\n`);
});
