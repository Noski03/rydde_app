// =====================================================================
//  /api/stats – statistikk: hvem gjør hva hjemme?
// =====================================================================
//  Her gjør DATABASEN regnejobben med GROUP BY, COUNT og SUM.
// =====================================================================
const express = require('express');
const db = require('../db');
const { startOfWeek, daysAgo } = require('../weeks');

const router = express.Router();


// GET /api/stats?period=week   (denne uka)
// GET /api/stats?period=month  (de siste 28 dagene)
router.get('/', (req, res) => {
  const period = req.query.period ?? 'week';
  if (period !== 'week' && period !== 'month') {
    return res.status(400).json({ error: 'period må være week eller month.' });
  }
  const from = period === 'week' ? startOfWeek() : daysAgo(28);

  // GROUP BY users.id lager én rad per person. COUNT teller oppgavene,
  // SUM legger sammen poeng og minutter. LEFT JOIN tar med dem som har 0.
  // COALESCE gjør «ingen verdi» (NULL) om til 0.
  const members = db.prepare(`
    SELECT users.id, users.display_name AS displayName, users.color,
           COUNT(completions.id)                 AS count,
           COALESCE(SUM(completions.points), 0)  AS points,
           COALESCE(SUM(completions.minutes), 0) AS minutes
    FROM users
    LEFT JOIN completions
           ON completions.user_id = users.id
          AND completions.completed_at >= ?
    WHERE users.family_id = ?
    GROUP BY users.id
    ORDER BY points DESC`)
    .all(from.toISOString(), req.user.familyId);

  const total = members.reduce((sum, member) => sum + member.count, 0);
  const totalPoints = members.reduce((sum, member) => sum + member.points, 0);
  res.json({ period, total, totalPoints, members });
});

module.exports = router;
