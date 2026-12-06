# Czytelnia — starter Angular

To starter do 23 zadań szkolenia. Opisy zadań i miejsce na notatki są w `materials/workbook.pdf` w głównym katalogu repozytorium uczestnika.

```bash
npm ci
npm start
```

W drugim terminalu uruchom lokalne API z tego samego katalogu:

```bash
node mock-api.mjs
```

API działa pod `http://localhost:3001`. Dane książek są w `data/books.json`; po ich zmianie uruchom API ponownie. Stan półki jest przechowywany w pamięci procesu.

Starter celowo zawiera kod do rozwijania podczas szkolenia. Po wykonaniu zadań sprawdź go przez `npm run build` i `npm test -- --watch=false`.
