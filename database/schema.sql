-- =====================================================================
--  DATABASESKJEMA FOR HUSARBEID
-- =====================================================================
--  Fire tabeller:
--
--    families ──< users ──< completions >── chores >── families
--
--  «──<» betyr «én til mange». Én familie har mange brukere, én bruker
--  har mange registreringer (completions), osv.
--
--  Fila kjøres hver gang serveren starter (se backend/db.js).
--  «IF NOT EXISTS» gjør at tabeller som allerede finnes, får være i fred.
-- =====================================================================

-- En familie. Ukemålet er hvor mange oppgaver familien vil klare på en uke.
CREATE TABLE IF NOT EXISTS families (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL,
  weekly_goal  INTEGER NOT NULL DEFAULT 40
);

-- Et familiemedlem som kan logge inn.
CREATE TABLE IF NOT EXISTS users (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id      INTEGER NOT NULL REFERENCES families(id),   -- fremmednøkkel
  username       TEXT    NOT NULL UNIQUE,
  display_name   TEXT    NOT NULL,
  password_hash  TEXT    NOT NULL,                  -- bcrypt-hash, ALDRI passordet i klartekst
  role           TEXT    NOT NULL DEFAULT 'member', -- 'admin' (voksen) eller 'member'
  color          TEXT    NOT NULL DEFAULT '#5ACFBC' -- personens farge i appen
);

-- En oppgave familien kan gjøre, f.eks. «Vaske badet».
CREATE TABLE IF NOT EXISTS chores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id  INTEGER NOT NULL REFERENCES families(id),
  name       TEXT    NOT NULL,
  minutes    INTEGER NOT NULL DEFAULT 10,  -- vanlig tidsbruk
  points     INTEGER NOT NULL DEFAULT 1,   -- poeng for oppgaven (1–10). Tunge oppgaver gir flere poeng.
  -- active = 0 betyr «slettet». Raden blir liggende fordi gamle
  -- registreringer fortsatt peker på den.
  active     INTEGER NOT NULL DEFAULT 1
);

-- Én rad hver gang noen har gjort en oppgave: HVEM, HVA og NÅR.
-- Poengene KOPIERES hit når man registrerer. Da endres ikke gamle
-- registreringer hvis en voksen senere endrer poengene på oppgaven.
CREATE TABLE IF NOT EXISTS completions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(id),
  chore_id      INTEGER NOT NULL REFERENCES chores(id),
  completed_at  TEXT    NOT NULL,   -- tidspunkt som tekst, f.eks. 2026-11-27T09:14:00.000Z
  minutes       INTEGER NOT NULL,   -- tid brukt
  points        INTEGER NOT NULL    -- poeng man fikk
);
