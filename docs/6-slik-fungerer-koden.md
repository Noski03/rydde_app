# 6. Slik fungerer koden

En guide for å forstå – og kunne forklare – appen. Les den med koden åpen ved siden av.

## 1. Det store bildet

```
NETTLESEREN                         SERVEREN (Node.js + Express)               DATABASEN
html/  – hva som er på siden        app.js         – setter alt sammen         SQLite
css/   – hvordan det ser ut   ◄──►  middleware/    – hvem er du? har du lov? ◄──►  ryddeapp.db
js/    – henter data (fetch)  JSON  routes/*.js    – API-endepunktene    SQL
                                    validation.js  – sjekker dataene
```

Hver side har én HTML-, én CSS- og én JS-fil med samme navn, for eksempel `historikk.html`, `historikk.css` og `historikk.js`. Det som er felles, ligger i `felles.css`, `felles.js` og `api.js`.

## 2. Innlogging steg for steg

1. Du trykker «Logg inn». `logg-inn.js` fanger `submit`, og `event.preventDefault()` hindrer at siden lastes på nytt.
2. `api('/api/auth/login', …)` sender brukernavn og passord til serveren med `fetch`.
3. `routes/auth.js` finner brukeren. `bcrypt.compare(passord, hash)` sjekker om passordet stemmer med hashen.
4. Feil → **401** og «Feil brukernavn eller passord.» (samme melding uansett hva som var feil).
5. Riktig → `req.session.userId = user.id`. **Det er dette som er «å være logget inn».** Nettleseren får en cookie med en tilfeldig sesjons-id, og den sendes med automatisk på alle senere forespørsler.
6. Ved hver forespørsel finner `loadUser` (i `middleware/auth.js`) brukeren til sesjonen → `req.user`.
7. Utlogging: `req.session.destroy()` sletter sesjonen på serveren.

## 3. En registrering, fra klikk til database

1. Du trykker «Registrer» ved en oppgave. `oversikt.js` kaller `registrer(oppgave, minutter)`.
2. Den sender `POST /api/completions` med `{ choreId, minutes }`. Vi sender **ikke** hvem du er.
3. Serveren: `requireLogin` sjekker at du er logget inn (ellers 401).
4. `validateCompletion` sjekker tallene (ellers 400 med forklaring).
5. Serveren sjekker at oppgaven hører til **din** familie (ellers 404).
6. `INSERT INTO completions …` med `req.user.id` fra **sesjonen** og klokka nå.
7. Svaret er **201**. `oversikt.js` viser «Registrert: …» og tegner tavla på nytt med den nye ruta.

## 4. Ukerektangelet

`tegnTavle()` i `oversikt.js` lager én `<span class="rute">` per registrering og gir den personens farge. Så fylles det på med tomme ruter til ukemålet (40). CSS Grid ordner resten:

```css
.ruter { display: grid; grid-template-columns: repeat(8, 1fr); }  /* 8 kolonner */
.rute  { aspect-ratio: 1; }                                         /* kvadratiske */
```

40 ruter i 8 kolonner blir 5 rader, og 8 : 5 er nesten det gylne snitt (1,618).

## 5. Statistikk med SQL

`routes/stats.js` lar databasen telle:

```sql
SELECT users.display_name, COUNT(completions.id) AS count,
       SUM(completions.points) AS points, SUM(completions.minutes) AS minutes …
FROM users LEFT JOIN completions … GROUP BY users.id ORDER BY points DESC
```

`GROUP BY` legger radene til samme person i én «bunke», og `COUNT` og `SUM` regner på hver bunke. `statistikk.js` gjør tallene om til søyler: bredden på søyla = poengene ÷ flest poeng × 100 %.

**Poeng:** hver oppgave har 1–10 poeng (`chores.points`). Når du trykker «Registrer», henter serveren poengene fra oppgaven og lagrer dem i registreringen (`completions.points`). Nettleseren sender aldri poeng – da kunne man jukset. På oversikten legger `oversikt.js` sammen poengene dine med en `for`-løkke.

## 6. Sikkerhet – hva beskytter mot hva?

| Fare | Beskyttelse | Hvor |
|---|---|---|
| Passordene lekker | bcrypt-hash | `routes/auth.js`, `routes/users.js` |
| Registrere i andres navn | bruker-id fra sesjonen, ikke fra nettleseren | `routes/completions.js` |
| Se andre familiers data | alle spørringer har `family_id = ?` | `routes/` |
| Barn bruker voksen-funksjoner | `requireAdmin` på serveren | `middleware/auth.js` |
| SQL-injeksjon | `?`-plassholdere | `routes/` |
| Lure inn skript (XSS) | tekst settes med `textContent`, ikke `innerHTML` | `felles.js` (`lagElement`) |
| Stjele cookien med JavaScript | `httpOnly` på cookien | `app.js` |

## 7. Mobil, nettbrett og PC – én CSS for alle

CSS-en er skrevet **mobil først**: vanlige regler gjelder mobilen, og `@media` legger til regler for større skjermer.

| Skjerm | Hva skjer | Hvor |
|---|---|---|
| Mobil (under 768 px) | Menyen ligger fast nederst, alt står under hverandre | `felles.css` |
| Nettbrett (fra 768 px) | Menyen flytter opp i topplinja, mer luft | `@media (min-width: 768px)` |
| PC (fra 1024 px) | Tavla og oppgavene ved siden av hverandre, 61,8 % / 38,2 %. Tavla er like høy som skjermen og blir stående når du blar (`position: sticky`). | `@media (min-width: 1024px)` i `oversikt.css` |

To små triks gjør resten: `flex-wrap: wrap` lar innhold gå over på neste linje når det ikke får plass, og `max-width` + `margin: 0 auto` holder innholdet midt på store skjermer.

**Universell utforming:** `lang="nb"`, en `<label>` til hvert felt, knapper på minst 44 px, tydelig fokusramme (`:focus-visible`), «Hopp til innhold» for tastaturbrukere, og meldinger med `role="status"`/`role="alert"`, så skjermlesere leser dem opp.

## 8. Øvingsoppgaver – en «mindre endring» til demoen

**a) Endre ukemålet til 32**
```bash
node -e "require('./backend/db').exec('UPDATE families SET weekly_goal = 32 WHERE id = 1')"
```
Last siden på nytt: 32 ruter. *Hvorfor:* målet er data i databasen. `/api/auth/me` sender det til nettleseren, og `tegnTavle()` lager så mange ruter.

**b) Tillat opptil 300 minutter**
Endre `240` til `300` i `validateCompletion` i `backend/validation.js`, og `max = 240` i `oversikt.js`. *Hvorfor:* serveren er den som bestemmer, så grensen må endres der.

**c) Bytt aksentfarge**
Endre `--korall` i `felles.css`. *Hvorfor:* alle reglene bruker `var(--korall)`.

**d) Vis antall minutter i forklaringen på oversikten**
I `tegnTavle()`, regn ut `registreringer.filter(...).reduce((sum, r) => sum + r.minutes, 0)` og legg det til i teksten.

## 9. Spørsmål læreren kan stille

- **Hvorfor lagres ikke passordet?** Bare en bcrypt-hash lagres. Den kan ikke regnes tilbake til passordet.
- **Forskjellen på 401 og 403?** 401: ikke logget inn. 403: logget inn, men ikke lov.
- **Hva skjer hvis noen sender `userId` i en POST?** Den ignoreres. Serveren bruker `req.user.id` fra sesjonen.
- **Hvorfor sjekkes data både i nettleseren og på serveren?** Nettleseren gir raskt svar, men serveren bestemmer, fordi hvem som helst kan sende forespørsler rett til API-et.
- **Hvorfor `LEFT JOIN` i statistikken?** Så personer med 0 oppgaver også vises.
- **Hvorfor `active = 0` i stedet for å slette en oppgave?** Gamle registreringer peker på oppgaven (fremmednøkkel).
