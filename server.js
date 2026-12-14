// =====================================================================
//  STARTER SERVEREN        npm start
// =====================================================================
const { PORT } = require('./backend/config');
const app = require('./backend/app');
const db = require('./backend/db');
const { seed, TEST_PASSWORD } = require('./database/seed');

// Første gang appen startes er databasen tom – da legger vi inn testdata.
const { count } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
if (count === 0) {
  seed(db);
  console.log(`Databasen er fylt med testdata. Passordet til alle testbrukerne er: ${TEST_PASSWORD}`);
}

app.listen(PORT, () => {
  console.log(`Husarbeid kjører på http://localhost:${PORT}`);
});
