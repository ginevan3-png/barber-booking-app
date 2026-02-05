// Backend API per gestire prenotazioni e disponibilita per il barbiere.
const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Percorso del database SQLite salvato nella cartella database.
const dbPath = path.join(__dirname, '..', 'database', 'barber.sqlite');
const db = new sqlite3.Database(dbPath);

// Middleware base.
app.use(cors());
app.use(express.json());

// Inizializza la tabella delle prenotazioni se non esiste.
const initQuery = `
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    service TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(date, time)
  )
`;

db.serialize(() => {
  db.run(initQuery);
});

// Elenco dei servizi disponibili.
const services = [
  { id: 'taglio', label: 'Taglio capelli' },
  { id: 'barba', label: 'Barba' },
  { id: 'combo', label: 'Combo (taglio + barba)' }
];

// Orari base disponibili per la giornata.
const dailySlots = [
  '09:00', '10:00', '11:00', '12:00',
  '14:00', '15:00', '16:00', '17:00', '18:00'
];

// Endpoint informativo per i servizi.
app.get('/api/services', (_req, res) => {
  res.json(services);
});

// Restituisce gli orari disponibili per una data specifica.
app.get('/api/slots', (req, res) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ message: 'Data mancante.' });
  }

  const query = 'SELECT time FROM bookings WHERE date = ?';
  db.all(query, [date], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Errore database.' });
    }

    const bookedTimes = rows.map((row) => row.time);
    const available = dailySlots.filter((slot) => !bookedTimes.includes(slot));
    res.json({ date, available });
  });
});

// Salva una nuova prenotazione nel database.
app.post('/api/bookings', (req, res) => {
  const { name, phone, service, date, time } = req.body;

  if (!name || !phone || !service || !date || !time) {
    return res.status(400).json({ message: 'Compila tutti i campi.' });
  }

  if (!services.find((item) => item.id === service)) {
    return res.status(400).json({ message: 'Servizio non valido.' });
  }

  const insertQuery = `
    INSERT INTO bookings (name, phone, service, date, time, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const createdAt = new Date().toISOString();

  db.run(insertQuery, [name, phone, service, date, time, createdAt], function onInsert(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ message: 'Orario gia prenotato.' });
      }
      return res.status(500).json({ message: 'Errore salvataggio.' });
    }

    res.status(201).json({
      id: this.lastID,
      name,
      phone,
      service,
      date,
      time
    });
  });
});

// Avvio server.
app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
