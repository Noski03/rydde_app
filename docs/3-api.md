# 3. API-endepunkter

API-et følger **REST**: adressen sier *hva* (f.eks. `/api/chores` = oppgaver), og metoden sier *hva du vil gjøre*: `GET` henter, `POST` lager nytt, `DELETE` sletter.
Alle svar er JSON. Feil ser slik ut: `{ "error": "Forklaring på norsk." }`

**Hvem?** – ✅ alle · 🔑 innlogget · 👤 eieren eller en voksen · 🛡️ bare voksne

| Metode | Adresse | Hvem | Sendes inn | Svar |
|---|---|---|---|---|
| POST | `/api/auth/login` | ✅ | `{ username, password }` | **200** `{ user }` + sesjons-cookie · **400** tomme felt · **401** feil brukernavn/passord |
| POST | `/api/auth/logout` | ✅ | – | **200** – sesjonen slettes |
| GET | `/api/auth/me` | 🔑 | – | **200** `{ user }` (navn, rolle, farge, ukemål) · **401** |
| GET | `/api/chores` | 🔑 | – | **200** `[{ id, name, minutes, points }]` |
| POST | `/api/chores` | 🛡️ | `{ name, minutes, points }` (poeng 1–10) | **201** · **400** · **403** |
| DELETE | `/api/chores/:id` | 🛡️ | – | **200** · **403** · **404** |
| GET | `/api/completions` | 🔑 | – | **200** ukas registreringer, nyeste først |
| POST | `/api/completions` | 🔑 | `{ choreId, minutes }` | **201** · **400** ugyldige data · **404** ukjent oppgave |
| DELETE | `/api/completions/:id` | 👤 | – | **200** · **403** · **404** |
| GET | `/api/stats?period=week` | 🔑 | `period` = `week` eller `month` | **200** `{ total, totalPoints, members: [{ displayName, count, points, minutes }] }`, flest poeng først · **400** |
| GET | `/api/users` | 🔑 | – | **200** familiemedlemmene (aldri passordhashen) |
| POST | `/api/users` | 🛡️ | `{ displayName, username, password, color, role }` | **201** · **400** · **403** · **409** brukernavnet er tatt |

**Viktig ved registrering:** hvem som gjorde oppgaven, og når, bestemmes av **serveren**: brukeren fra sesjonen, og klokka nå. Poengene hentes fra oppgaven i databasen. Sender noen med `userId` eller `points`, blir det ignorert.

## HTML-sidene

| Adresse | Hvem | Ikke innlogget |
|---|---|---|
| `/logg-inn`, `/om` | ✅ | vises |
| `/`, `/historikk`, `/statistikk` | 🔑 | sendes til `/logg-inn` |
| `/familie` | 🛡️ | sendes til `/logg-inn` (medlemmer sendes til `/`) |

## Statuskodene

| Kode | Betyr |
|---|---|
| 200 / 201 | OK / laget noe nytt |
| 400 | Ugyldige data |
| 401 | Ikke logget inn |
| 403 | Logget inn, men ikke lov |
| 404 | Finnes ikke (eller tilhører en annen familie) |
| 409 | Finnes allerede (brukernavn) |
| 500 | Feil på serveren |

## Prøv selv

Logg inn, trykk **F12**, gå til **Console** og skriv:

```js
await (await fetch('/api/stats?period=week')).json()
```
