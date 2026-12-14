// =====================================================================
//  TESTDATA        npm run seed
// =====================================================================
//  Fyller databasen med to familier, brukere, oppgaver og fire uker
//  med registreringer.  OBS: sletter alt som var der fra før!
// =====================================================================
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcrypt');
const { BCRYPT_ROUNDS } = require('../backend/config');
const { daysAgo } = require('../backend/weeks');

const TEST_PASSWORD = 'dugnad123';

// perDay = hvor mange oppgaver personen gjør på en dag (høyst).
// Tallene er ulike med vilje, så statistikken har noe å vise.
const FAMILIES = [
  {
    name: 'Familien Hansen',
    weeklyGoal: 40,
    members: [
      { username: 'mamma', displayName: 'Mamma', role: 'admin', color: '#5ACFBC', perDay: 4 },
      { username: 'pappa', displayName: 'Pappa', role: 'admin', color: '#F5C24E', perDay: 3 },
      { username: 'ida', displayName: 'Ida', role: 'member', color: '#E8608A', perDay: 2 },
      { username: 'oskar', displayName: 'Oskar', role: 'member', color: '#AE94F8', perDay: 2 },
    ],
    chores: [
      { name: 'Tømme oppvaskmaskinen', minutes: 10, points: 2 },
      { name: 'Tørke av kjøkkenbenken', minutes: 5, points: 1 },
      { name: 'Lage middag', minutes: 45, points: 5 },
      { name: 'Ta ut søppel', minutes: 5, points: 1 },
      { name: 'Støvsuge stua', minutes: 20, points: 3 },
      { name: 'Vaske badet', minutes: 30, points: 4 },
      { name: 'Brette klær', minutes: 15, points: 2 },
      { name: 'Vanne planter', minutes: 5, points: 1 },
      { name: 'Gå tur med hunden', minutes: 30, points: 3 },
    ],
  },
  {
    // En familie til – for å teste at familiene ikke ser hverandres data
    name: 'Familien Berg',
    weeklyGoal: 24,
    members: [
      { username: 'lise', displayName: 'Lise', role: 'admin', color: '#7CC4F2', perDay: 3 },
      { username: 'tobias', displayName: 'Tobias', role: 'member', color: '#B5D86A', perDay: 2 },
    ],
    chores: [
      { name: 'Vaske opp', minutes: 15, points: 2 },
      { name: 'Støvsuge', minutes: 20, points: 3 },
      { name: 'Handle mat', minutes: 40, points: 4 },
    ],
  },
];

// Et tilfeldig heltall fra 0 til og med max
const random = (max) => Math.floor(Math.random() * (max + 1));

function seed(db) {
  // Slett tabellene (i riktig rekkefølge på grunn av fremmednøklene) og lag
  // dem på nytt fra schema.sql. Da får databasen alltid den nyeste strukturen.
  db.exec(`
    DROP TABLE IF EXISTS completions;
    DROP TABLE IF EXISTS chores;
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS families;
  `);
  db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

  const insertFamily = db.prepare('INSERT INTO families (name, weekly_goal) VALUES (?, ?)');
  const insertUser = db.prepare(`INSERT INTO users (family_id, username, display_name, password_hash, role, color)
                                 VALUES (?, ?, ?, ?, ?, ?)`);
  const insertChore = db.prepare('INSERT INTO chores (family_id, name, minutes, points) VALUES (?, ?, ?, ?)');
  const insertCompletion = db.prepare('INSERT INTO completions (user_id, chore_id, completed_at, minutes, points) VALUES (?, ?, ?, ?, ?)');

  for (const family of FAMILIES) {
    const familyId = insertFamily.run(family.name, family.weeklyGoal).lastInsertRowid;

    const choreIds = family.chores.map((chore) =>
      insertChore.run(familyId, chore.name, chore.minutes, chore.points).lastInsertRowid);

    for (const member of family.members) {
      // Hver bruker får sin egen hash – bcrypt lager nytt salt hver gang
      const hash = bcrypt.hashSync(TEST_PASSWORD, BCRYPT_ROUNDS);
      const userId = insertUser.run(familyId, member.username, member.displayName, hash, member.role, member.color).lastInsertRowid;

      // Registreringer for de siste 28 dagene
      for (let day = 28; day >= 0; day--) {
        const tasksToday = random(member.perDay);
        for (let i = 0; i < tasksToday; i++) {
          const index = random(family.chores.length - 1);
          let when = daysAgo(day);
          when.setHours(8 + random(12), random(59)); // en gang mellom 08 og 20
          // Ingen registreringer fram i tid: havner tidspunktet senere enn nå,
          // flytter vi det til litt tidligere i dag i stedet.
          if (when > new Date()) when = new Date(Date.now() - random(120) * 60 * 1000);
          const chore = family.chores[index];
          insertCompletion.run(userId, choreIds[index], when.toISOString(), chore.minutes, chore.points);
        }
      }
    }
  }
}

module.exports = { seed, TEST_PASSWORD };

// Kjør seed hvis fila startes direkte:  node database/seed.js
if (require.main === module) {
  const db = require('../backend/db');
  seed(db);
  console.log(`Ferdig! Alle testbrukerne har passordet: ${TEST_PASSWORD}`);
}
