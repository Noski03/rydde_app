# Husarbeid – familiens ryddeapp

En mobiltilpasset webapp der familiemedlemmer logger inn, registrerer husarbeidet de gjør, og ser hvem som har gjort hva. Familien har et felles **ukemål** (40 oppgaver), som vises som 40 ruter. Hver oppgave fyller en rute i fargen til den som gjorde den. **Alle bidrar. Alle ser det.**

**Teknologi:** HTML, CSS og JavaScript (frontend) · Node.js og Express (backend) · SQLite (database) · express-session og bcrypt (innlogging)

## Kom i gang

Krever **Node.js 22.13 eller nyere** (appen bruker den innebygde `node:sqlite`).

```bash
npm install
npm start
```

Åpne <http://localhost:3000> og logg inn med en av testbrukerne under.

| Kommando | Hva den gjør |
|---|---|
| `npm start` | Starter serveren |
| `npm test` | Kjører de 17 automatiske testene |
| `npm run seed` | Lager nye testdata for de siste fire ukene (**sletter alt annet!**). Kjør før en demo. |

## Testbrukere

Alle har passordet **`dugnad123`**.

| Brukernavn | Navn | Familie | Rolle |
|---|---|---|---|
| `mamma` | Mamma | Familien Hansen | Voksen |
| `pappa` | Pappa | Familien Hansen | Voksen |
| `ida` | Ida | Familien Hansen | Medlem |
| `oskar` | Oskar | Familien Hansen | Medlem |
| `lise` | Lise | Familien Berg | Voksen |
| `tobias` | Tobias | Familien Berg | Medlem |

## Funksjoner

- **Innlogging og utlogging** med sesjon (express-session). Passordene lagres som bcrypt-hash.
- **Oversikt:** ukas fremgang som ruter i familiefargene, «din del» av ukemålet, dine poeng denne uka, og lista med oppgaver du kan registrere (med tid brukt). Tyngre oppgaver gir flere poeng (1–10).
- **Historikk:** alt familien har gjort denne uka, med filter per person. Du kan slette dine egne registreringer.
- **Statistikk:** poeng, antall oppgaver og tid brukt per person, sortert med flest poeng først – denne uka eller de siste 4 ukene.
- **Familie-side for voksne:** legge til oppgaver (med tid og poeng) og slette dem, og legge til familiemedlemmer.
- **Flere familier:** hver familie ser bare sine egne data.

## Mappestruktur

```
├── server.js                 Starter serveren
├── backend/                  ── SERVEREN ──
│   ├── app.js                Setter sammen alt: sesjon, sider, API, feil
│   ├── config.js             Innstillinger (port, database, hemmelighet)
│   ├── db.js                 Kobler til SQLite og lager tabellene
│   ├── validation.js         Sjekker data som kommer fra nettleseren
│   ├── weeks.js              Når starter «denne uka»?
│   ├── middleware/auth.js    Hvem er logget inn? Har de lov?
│   └── routes/               Ett API-område per fil
│       ├── auth.js           /api/auth          innlogging
│       ├── chores.js         /api/chores        oppgaver
│       ├── completions.js    /api/completions   registreringer
│       ├── stats.js          /api/stats         statistikk
│       └── users.js          /api/users         familiemedlemmer
├── frontend/                 ── NETTLESEREN ──
│   ├── html/                 Én fil per side
│   ├── css/                  felles.css + én fil per side
│   ├── js/                   api.js + felles.js + én fil per side
│   ├── img/                  Logo og illustrasjon
│   └── fonts/                Skrifttypen + lisensen
├── database/                 schema.sql (tabellene), seed.js (testdata), ryddeapp.db
├── tests/api.test.js         Automatiske tester
└── docs/                     Dokumentasjon og prototypen
```

## Dokumentasjon

1. [Planlegging – brukere, behov, kravliste og prototype](docs/1-planlegging.md)
2. [Databasemodell](docs/2-databasemodell.md)
3. [API-endepunkter](docs/3-api.md)
4. [Testing](docs/4-testing.md)
5. [Egenvurdering og bruk av KI](docs/5-egenvurdering.md)
6. [Slik fungerer koden – forklaring og øvingsoppgaver](docs/6-slik-fungerer-koden.md)

Prototypen (laget i Claude Design): [docs/design/Ryddeapp-design.pdf](docs/design/Ryddeapp-design.pdf) · ER-diagram: [docs/bilder/ER-diagram.png](docs/bilder/ER-diagram.png)

Kilder er kreditert på siden **Om appen og kilder** (`/om`) i appen.
