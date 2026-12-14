// =====================================================================
//  /api/auth – innlogging, utlogging og «hvem er jeg?»
// =====================================================================
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const { findUserById, requireLogin } = require('../middleware/auth');

const router = express.Router();

const findByUsername = db.prepare('SELECT id, password_hash FROM users WHERE username = ?');


// POST /api/auth/login      body: { username, password }
router.post('/login', async (req, res, next) => {
  const { username, password } = req.body ?? {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Skriv inn både brukernavn og passord.' });
  }

  const user = findByUsername.get(String(username).trim().toLowerCase());

  // bcrypt.compare hasher passordet som ble skrevet inn, og sjekker om det
  // blir likt hashen i databasen. Selve passordet lagres aldri.
  const passwordOk = user && await bcrypt.compare(String(password), user.password_hash);

  // Samme melding uansett hva som var feil – da kan ingen finne ut
  // hvilke brukernavn som finnes.
  if (!passwordOk) {
    return res.status(401).json({ error: 'Feil brukernavn eller passord.' });
  }

  // Lag en ny sesjon og husk hvem som er logget inn. Dette ER innloggingen.
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = user.id;
    res.json({ user: findUserById.get(user.id) });
  });
});


// POST /api/auth/logout
router.post('/logout', (req, res, next) => {
  // Sletter sesjonen på serveren. Cookien i nettleseren blir da verdiløs.
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('husarbeid.sid');
    res.json({ message: 'Du er logget ut.' });
  });
});


// GET /api/auth/me   – hvem er logget inn? Brukes av alle sidene.
router.get('/me', requireLogin, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
