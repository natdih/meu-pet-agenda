const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDirectory = path.join(__dirname, 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

const db = new sqlite3.Database(path.join(dataDirectory, 'meupet.db'));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS agendamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tutor TEXT NOT NULL,
    telefone TEXT NOT NULL,
    pet TEXT NOT NULL,
    especie TEXT NOT NULL,
    porte TEXT NOT NULL,
    servico TEXT NOT NULL,
    data TEXT NOT NULL,
    hora TEXT NOT NULL,
    leva_busca TEXT NOT NULL,
    endereco TEXT,
    observacoes TEXT,
    status TEXT NOT NULL DEFAULT 'Agendado',
    UNIQUE(data, hora)
  )`);
});

module.exports = db;
