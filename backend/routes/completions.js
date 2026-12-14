// =====================================================================
//  /api/completions – registreringer av utført husarbeid
// =====================================================================
const express = require('express');
const db = require('../db');
const { validateCompletion, parseId } = require('../validation');
const { startOfWeek } = require('../weeks');

const router = express.Router();


// GET /api/completions  →  alt familien har gjort denne uka, nyeste først
router.get('/', (req, res) => {
  // JOIN henter navnet på personen og oppgaven fra de andre tabellene,
  // ved hjelp av fremmednøklene user_id og chore_id.
  const items = db.prepare(`
    SELECT completions.id,
           completions.completed_at AS completedAt,
           completions.minutes,
           completions.points,
           users.id           AS userId,
           users.display_name AS displayName,
           users.color,
           chores.name        AS choreName
    FROM completions
    JOIN users  ON users.id  = completions.user_id
    JOIN chores ON chores.id = completions.chore_id
    WHERE users.family_id = ?
      AND completions.completed_at >= ?
    ORDER BY completions.completed_at DESC`)
    .all(req.user.familyId, startOfWeek().toISOString());

  res.json(items);
});


// POST /api/completions      body: { choreId, minutes }
// VIKTIG: Hvem som gjorde oppgaven hentes fra SESJONEN (req.user.id),
// aldri fra body. Slik kan ingen registrere i andres navn.
router.post('/', (req, res) => {
  const body = req.body ?? {};
  const errors = validateCompletion(body);
  if (errors.length > 0) return res.status(400).json({ error: errors.join(' ') });

  // Oppgaven må finnes og høre til brukerens egen familie
  const chore = db.prepare('SELECT id, name, points FROM chores WHERE id = ? AND family_id = ? AND active = 1')
    .get(body.choreId, req.user.familyId);
  if (!chore) return res.status(404).json({ error: 'Fant ikke oppgaven.' });

  // Tidspunktet settes av serveren. Poengene hentes fra oppgaven i databasen –
  // ikke fra nettleseren – så ingen kan jukse seg til flere poeng.
  const now = new Date().toISOString();
  const result = db.prepare('INSERT INTO completions (user_id, chore_id, completed_at, minutes, points) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, chore.id, now, body.minutes, chore.points);

  res.status(201).json({ id: result.lastInsertRowid, message: `Registrert: ${chore.name} (+${chore.points} poeng)` });
});


// DELETE /api/completions/:id
// Vanlige medlemmer kan bare slette sine egne. Voksne kan slette alle i familien.
router.delete('/:id', (req, res) => {
  const completion = db.prepare(`
    SELECT completions.id, completions.user_id AS userId
    FROM completions
    JOIN users ON users.id = completions.user_id
    WHERE completions.id = ? AND users.family_id = ?`)
    .get(parseId(req.params.id), req.user.familyId);

  if (!completion) return res.status(404).json({ error: 'Fant ikke registreringen.' });
  if (completion.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Du kan bare slette dine egne registreringer.' });
  }

  db.prepare('DELETE FROM completions WHERE id = ?').run(completion.id);
  res.json({ message: 'Registreringen er slettet.' });
});

module.exports = router;
