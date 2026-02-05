# Barber Booking App

Web app completa per gestire le prenotazioni di un barbiere con frontend statico e backend Node.js.

## Struttura progetto

```
frontend/
  index.html
  styles.css
  script.js
backend/
  package.json
  server.js
database/
  (barber.sqlite verrà creato automaticamente)
```

## Requisiti

- Node.js 18+ (o superiore)
- npm

## Avvio del progetto

### 1. Avviare il backend

```bash
cd backend
npm install
npm start
```

Il server sarà disponibile su `http://localhost:3000`.

### 2. Avviare il frontend

Apri il file `frontend/index.html` nel browser.

In alternativa puoi usare un server statico, ad esempio:

```bash
cd frontend
npx serve
```

Poi visita `http://localhost:3000` (se `serve` usa quella porta).

## Note

- Il database SQLite viene creato automaticamente dentro la cartella `database`.
- Gli orari disponibili sono gestiti dal backend e si aggiornano in base alle prenotazioni salvate.
