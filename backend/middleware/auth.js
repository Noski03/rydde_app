// =====================================================================
//  MIDDLEWARE FOR INNLOGGING OG RETTIGHETER
// =====================================================================
//  Middleware er funksjoner som kjøres FØR selve ruten. De kan enten
//  slippe forespørselen videre med next(), eller stoppe den ved å svare selv.
// =====================================================================
const db = require('../db');

// Henter brukeren og familien. NB: password_hash er ikke med – den skal aldri ut.
const findUserById = db.prepare(`
  SELECT users.id, users.username, users.display_name AS displayName,
         users.role, users.color, users.family_id AS familyId,
         families.name AS familyName, families.weekly_goal AS weeklyGoal
  FROM users
  JOIN families ON families.id = users.family_id
  WHERE users.id = ?`);

// 1. Hvem er logget inn? Sesjonen husker bare id-en; resten slår vi opp.
function loadUser(req, res, next) {
  req.user = req.session.userId ? findUserById.get(req.session.userId) : null;
  next();
}

// 2. For API-et:  401 = ikke logget inn,  403 = logget inn, men ikke lov
function requireLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Du må være logget inn.' });
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Bare voksne har tilgang til dette.' });
  }
  next();
}

// 3. For HTML-sidene: send brukeren til riktig side i stedet for en feilkode
function requireLoginPage(req, res, next) {
  if (!req.user) return res.redirect('/logg-inn');
  next();
}

function requireAdminPage(req, res, next) {
  if (req.user.role !== 'admin') return res.redirect('/');
  next();
}

module.exports = { findUserById, loadUser, requireLogin, requireAdmin, requireLoginPage, requireAdminPage };
