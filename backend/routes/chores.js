// =====================================================================
//  /api/chores – husarbeidsoppgavene
// =====================================================================
//  Alle innloggede kan SE oppgavene. Bare voksne kan legge til og slette.
//  Alle spørringer filtrerer på familien til den innloggede, så ingen
//  ser en annen families oppgaver.
// =====================================================================
const express = require('express');
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');
const { validateChore, parseId } = require('../validation');

const router = express.Router();


// GET /api/chores  →  familiens oppgaver
router.get('/', (req, res) => {
  const chores = db.prepare(`
    SELECT id, name, minutes, points FROM chores
    WHERE family_id = ? AND active = 1
    ORDER BY id`).all(req.user.familyId);
  res.json(chores);
});


// POST /api/chores  (voksen)   body: { name, minutes, points }
router.post('/', requireAdmin, (req, res) => {
  const errors = validateChore(req.body ?? {});
  if (errors.length > 0) return res.status(400).json({ error: errors.join(' ') });

  const { minutes, points } = req.body;
  const name = req.body.name.trim();
  const result = db.prepare('INSERT INTO chores (family_id, name, minutes, points) VALUES (?, ?, ?, ?)')
    .run(req.user.familyId, name, minutes, points);

  res.status(201).json({ id: result.lastInsertRowid, name, minutes, points });
});


// DELETE /api/chores/:id  (voksen)
// Vi setter active = 0 i stedet for å slette raden, fordi gamle
// registreringer peker på oppgaven (fremmednøkkel).
router.delete('/:id', requireAdmin, (req, res) => {
  const result = db.prepare('UPDATE chores SET active = 0 WHERE id = ? AND family_id = ?')
    .run(parseId(req.params.id), req.user.familyId);

  if (result.changes === 0) return res.status(404).json({ error: 'Fant ikke oppgaven.' });
  res.json({ message: 'Oppgaven er slettet.' });
});

module.exports = router;
