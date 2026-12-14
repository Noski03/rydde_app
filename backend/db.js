// =====================================================================
//  DATABASETILKOBLING
// =====================================================================
//  node:sqlite er innebygd i Node.js (versjon 22.13 og nyere), så vi
//  trenger ingen ekstra pakke for å bruke SQLite.
//
//  Andre filer henter databasen slik:   const db = require('./db');
//  Node husker (cacher) modulen, så alle får den SAMME tilkoblingen.
// =====================================================================
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const { DB_PATH } = require('./config');

const db = new DatabaseSync(DB_PATH);

// SQLite sjekker IKKE fremmednøkler med mindre vi slår det på.
// Uten denne linja kunne vi lagret en registrering for en bruker som ikke finnes.
db.exec('PRAGMA foreign_keys = ON;');

// Lag tabellene hvis de ikke finnes fra før.
const schema = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
db.exec(schema);

module.exports = db;
