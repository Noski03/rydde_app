# 2. Databasemodell

Databasen er **SQLite**. Hele databasen er én fil: `database/ryddeapp.db`.
Tabellene lages av [`database/schema.sql`](../database/schema.sql), og testdataene av [`database/seed.js`](../database/seed.js).

## ER-diagram

![ER-diagram for databasen](bilder/ER-diagram.png)

Det samme diagrammet som tekst (GitHub tegner det automatisk):

```mermaid
erDiagram
    families ||--o{ users : "har"
    families ||--o{ chores : "har"
    users    ||--o{ completions : "utfører"
    chores   ||--o{ completions : "blir utført i"

    families {
        INTEGER id PK
        TEXT name
        INTEGER weekly_goal "ukemål"
    }
    users {
        INTEGER id PK
        INTEGER family_id FK
        TEXT username "UNIQUE"
        TEXT display_name
        TEXT password_hash "bcrypt"
        TEXT role "admin eller member"
        TEXT color
    }
    chores {
        INTEGER id PK
        INTEGER family_id FK
        TEXT name
        INTEGER minutes "vanlig tidsbruk"
        INTEGER points "poeng 1-10"
        INTEGER active "0 = slettet"
    }
    completions {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER chore_id FK
        TEXT completed_at "når"
        INTEGER minutes "tid brukt"
        INTEGER points "poeng fått"
    }
```

## Tabellene

| Tabell | Hva den lagrer | Primærnøkkel | Fremmednøkler |
|---|---|---|---|
| `families` | En familie og ukemålet dens | `id` | – |
| `users` | Et familiemedlem som kan logge inn | `id` | `family_id → families.id` |
| `chores` | En oppgave, f.eks. «Vaske badet» | `id` | `family_id → families.id` |
| `completions` | Én gang noen har gjort en oppgave | `id` | `user_id → users.id`, `chore_id → chores.id` |

## Relasjoner

- Én familie har mange brukere og mange oppgaver (1 : mange).
- Én bruker har mange registreringer, og én oppgave har mange registreringer (1 : mange).
- `completions` er en **koblingstabell**: brukere og oppgaver har et *mange-til-mange*-forhold (én bruker gjør mange oppgaver, og én oppgave gjøres av mange). Koblingstabellen lagrer i tillegg *når*, *hvor lenge* og *hvor mange poeng*.

## Viktige valg

| Valg | Hvorfor |
|---|---|
| `password_hash`, ikke passord | Lekker databasen, kan ingen lese passordene. bcrypt legger til et tilfeldig «salt», så like passord får ulik hash. |
| `family_id` i `users` og `chores` | Alle spørringer filtrerer på familien, så ingen ser en annen families data. |
| `chores.active` | En oppgave som «slettes», får `active = 0` i stedet for å fjernes. Gamle registreringer peker jo på den. |
| `completions.minutes` | Tiden kan variere fra gang til gang. `chores.minutes` er bare forslaget. |
| `points` i både `chores` og `completions` | Poengene **kopieres** fra oppgaven når man registrerer. Endrer en voksen poengene på «Vaske badet» fra 4 til 6, beholder gamle registreringer 4 poeng – historikken blir ikke feil. Serveren henter poengene fra databasen, ikke fra nettleseren, så ingen kan jukse. |
| Tidspunkt som tekst (ISO 8601) | SQLite har ingen egen datotype. Tekst som `2026-11-27T09:14:00.000Z` kan sammenlignes: `completed_at >= '2026-11-23…'` gir alt etter mandag. |

## Eksempler på SQL i appen

**Ukas registreringer med navn** (`routes/completions.js`). `JOIN` henter navn fra de andre tabellene via fremmednøklene:

```sql
SELECT completions.completed_at, users.display_name, chores.name
FROM completions
JOIN users  ON users.id  = completions.user_id
JOIN chores ON chores.id = completions.chore_id
WHERE users.family_id = ? AND completions.completed_at >= ?
ORDER BY completions.completed_at DESC;
```

**Poeng og antall per person** (`routes/stats.js`). `GROUP BY` lager én rad per person, `COUNT` teller og `SUM` legger sammen:

```sql
SELECT users.display_name,
       COUNT(completions.id)                AS count,
       COALESCE(SUM(completions.points), 0) AS points
FROM users
LEFT JOIN completions ON completions.user_id = users.id AND completions.completed_at >= ?
WHERE users.family_id = ?
GROUP BY users.id
ORDER BY points DESC;
```

`LEFT JOIN` tar med personer som har **0** oppgaver. `COALESCE` gjør «ingen verdi» (NULL) om til 0.

**Lagre en registrering.** `?` er plassholdere, så ingen kan lure inn SQL-kode (SQL-injeksjon):

```sql
INSERT INTO completions (user_id, chore_id, completed_at, minutes, points) VALUES (?, ?, ?, ?, ?);
```

## Hvordan en utvidelse påvirker databasen

| Utvidelse | Endring i databasen |
|---|---|
| Voksen-rolle *(gjort)* | Kolonnen `users.role` |
| Tidsbruk *(gjort)* | `chores.minutes` og `completions.minutes` |
| Flere familier *(gjort)* | Tabellen `families` og `family_id` i `users` og `chores` |
| Poeng per oppgave *(gjort)* | Ny kolonne `chores.points` og `completions.points`. Poengene kopieres ved registrering (se «Viktige valg»). Seed-fila sletter og lager tabellene på nytt, så `npm run seed` gir den nye strukturen. |
| Kommentar på en registrering | Ny kolonne `completions.comment TEXT` |
| Faste oppgaver («Ida tar søppelet på mandager») | Ny tabell `assignments (id, user_id, chore_id, weekday)` med to fremmednøkler |

## Testdata

`npm run seed` lager to familier og registreringer for de siste 28 dagene. Familien Hansen har ukemål 40, og Familien Berg har ukemål 24. Alle testbrukerne har passordet `dugnad123`.
