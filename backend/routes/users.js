// =====================================================================
//  /api/users – familiemedlemmene
// =====================================================================
//  Alle kan se hvem som er i familien. Bare voksne kan legge til nye.
// =====================================================================
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const { BCRYPT_ROUNDS } = require('../config');
const { requireAdmin } = require('../middleware/auth');
const { validateNewUser } = require('../validation');

const router = express.Router();


// GET /api/users  →  medlemmene i min familie (uten passordhash!)
router.get('/', (req, res) => {
  const users = db.prepare(`
    SELECT id, username, display_name AS displayName, role, color
    FROM users WHERE family_id = ? ORDER BY id`).all(req.user.familyId);
  res.json(users);
});


// POST /api/users  (voksen)   body: { displayName, username, password, color, role }
router.post('/', requireAdmin, async (req, res) => {
  const body = req.body ?? {};
  const errors = validateNewUser(body);
  if (errors.length > 0) return res.status(400).json({ error: errors.join(' ') });

  if (db.prepare('SELECT id FROM users WHERE username = ?').get(body.username)) {
    return res.status(409).json({ error: 'Brukernavnet er allerede i bruk.' }); // 409 = finnes fra før
  }

  // bcrypt lager et tilfeldig «salt» og blander det inn i hashen,
  // så to like passord får ulik hash.
  const passwordHash = await bcrypt.hash(body.password, BCRYPT_ROUNDS);

  const result = db.prepare(`
    INSERT INTO users (family_id, username, display_name, password_hash, role, color)
    VALUES (?, ?, ?, ?, ?, ?)`)
    .run(req.user.familyId, body.username, body.displayName.trim(), passwordHash, body.role, body.color);

  res.status(201).json({ id: result.lastInsertRowid, displayName: body.displayName.trim(), username: body.username });
});

module.exports = router;
