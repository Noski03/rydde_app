// =====================================================================
//  INNSTILLINGER – samlet på ett sted
// =====================================================================
const path = require('node:path');

module.exports = {
  // Porten serveren lytter på: http://localhost:3000
  PORT: Number(process.env.PORT) || 3000,

  // Hvor databasefila ligger. Testene bruker en egen fil (DB_PATH).
  DB_PATH: process.env.DB_PATH || path.join(__dirname, '..', 'database', 'ryddeapp.db'),

  // Hemmeligheten som signerer sesjons-cookien, så ingen kan lage en falsk.
  // I en ekte app skal den stå i en miljøvariabel, ikke i koden.
  SESSION_SECRET: process.env.SESSION_SECRET || 'bytt-meg-ut-i-en-ekte-app',

  // Hvor mange runder bcrypt bruker. Høyere = tregere å knekke passordet.
  BCRYPT_ROUNDS: 10,
};
