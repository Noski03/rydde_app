// =====================================================================
//  EXPRESS-APPEN – setter sammen alle delene
// =====================================================================
//  Express kjører koden ovenfra og ned for hver forespørsel:
//    1. JSON-tolking   2. sesjon   3. filer (css, js, bilder)
//    4. HTML-sidene    5. API-et   6. feilhåndtering
//
//  Selve oppstarten (app.listen) ligger i server.js, slik at testene
//  kan starte appen med en egen database.
// =====================================================================
const express = require('express');
const session = require('express-session');
const path = require('node:path');
const { SESSION_SECRET } = require('./config');
const { loadUser, requireLogin, requireLoginPage, requireAdminPage } = require('./middleware/auth');

const app = express();
const FRONTEND = path.join(__dirname, '..', 'frontend');


// 1. Gjør om JSON i forespørselen til et JavaScript-objekt: req.body
app.use(express.json());


// 2. SESJON – serveren husker hvem som er logget inn.
//    Nettleseren får bare en tilfeldig id i en cookie.
app.use(session({
  name: 'husarbeid.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,         // ingen cookie før noen logger inn
  cookie: {
    httpOnly: true,                 // JavaScript i nettleseren kan ikke lese cookien
    maxAge: 1000 * 60 * 60 * 24 * 7 // innlogget i 7 dager
  },
}));
app.use(loadUser); // finner brukeren til sesjonen → req.user


// 3. FILER som alle kan hente: CSS, JavaScript, bilder og fonter.
//    HTML-sidene deles IKKE ut her – de sendes under, etter innloggingssjekk.
for (const folder of ['css', 'js', 'img', 'fonts']) {
  app.use(`/${folder}`, express.static(path.join(FRONTEND, folder)));
}


// 4. HTML-SIDENE
//    page('historikk') lager en funksjon som sender frontend/html/historikk.html
const page = (name) => (req, res) => res.sendFile(path.join(FRONTEND, 'html', `${name}.html`));

app.get('/logg-inn', page('logg-inn'));
app.get('/om', page('om'));
app.get('/', requireLoginPage, page('oversikt'));
app.get('/historikk', requireLoginPage, page('historikk'));
app.get('/statistikk', requireLoginPage, page('statistikk'));
app.get('/familie', requireLoginPage, requireAdminPage, page('familie'));


// 5. API-ET. Alt unntatt /api/auth krever innlogging.
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chores', requireLogin, require('./routes/chores'));
app.use('/api/completions', requireLogin, require('./routes/completions'));
app.use('/api/stats', requireLogin, require('./routes/stats'));
app.use('/api/users', requireLogin, require('./routes/users'));


// 6. FEIL
// Adresser som ikke finnes
app.use((req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Fant ikke dette API-endepunktet.' });
  res.status(404).sendFile(path.join(FRONTEND, 'html', '404.html'));
});

// Feilhåndterer – Express kjenner den igjen på at den har FIRE parametere.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Ugyldig JSON i forespørselen.' });
  }
  console.error(err); // hele feilen i terminalen, men ikke til brukeren
  res.status(500).json({ error: 'Noe gikk galt på serveren.' });
});

module.exports = app;
