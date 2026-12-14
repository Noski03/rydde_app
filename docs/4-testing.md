# 4. Testing

## Automatiske tester

Kjør med `npm test`. Testene ligger i [`tests/api.test.js`](../tests/api.test.js) og bruker en egen, midlertidig database.

| Krav fra oppgaven | Test | Resultat |
|---|---|---|
| Logge inn med riktig brukernavn og passord | innlogging med riktig brukernavn og passord fungerer | ✅ |
| Feil passord gir forståelig feilmelding | feil passord gir 401 og en forståelig feilmelding | ✅ |
| | tomt brukernavn eller passord gir 400 | ✅ |
| Passord som hash | passord er lagret som bcrypt-hash, ikke klartekst | ✅ |
| Ikke-innloggede får ikke tilgang | ikke-innloggede får ikke bruke API-et | ✅ |
| | sidene sender ikke-innloggede til innloggingssiden | ✅ |
| Utlogging avslutter sesjonen | utlogging avslutter sesjonen | ✅ |
| Rettigheter | medlemmer kan ikke bruke voksen-funksjonene | ✅ |
| Registrering lagres i databasen | registrering lagres i databasen med riktig bruker og tidspunkt | ✅ |
| Backend sjekker hvem som er innlogget | man kan ikke registrere i andres navn | ✅ |
| Ugyldige data håndteres | ugyldige data blir avvist med 400 | ✅ |
| | ødelagt JSON gir 400, ikke serverfeil | ✅ |
| Flere familier | oppgave fra en annen familie gir 404 | ✅ |
| Sletting | medlemmer kan slette egne registreringer, men ikke andres | ✅ |
| Statistikk | statistikken teller riktig per person | ✅ |
| Voksen-funksjoner | voksne kan legge til og slette oppgaver | ✅ |
| | voksne kan legge til et familiemedlem som så kan logge inn | ✅ |

**Resultat 14. desember 2026: 17 av 17 tester bestått.**

## Manuelle tester i nettleseren

| # | Hva | Forventet | Resultat |
|---|---|---|---|
| 1 | Logg inn med feil passord | «Feil brukernavn eller passord.» | ✅ |
| 2 | Logg inn som `mamma` | Kommer til oversikten, Familie-lenken vises | ✅ |
| 3 | Registrer med 999 minutter | Serverens feilmelding vises | ✅ |
| 4 | Registrer med 12 minutter | «Registrert: …», tallet går fra 14 til 15 | ✅ |
| 5 | Historikk og statistikk | Viser ukas registreringer og søyler per person | ✅ |
| 5b | Registrer «Tømme oppvaskmaskinen» | «Registrert: Tømme oppvaskmaskinen (+2 poeng)», poengene i «Din del» øker med 2 | ✅ |
| 5c | Statistikk når to har like mange poeng | «Det er likt i toppen …» i stedet for at én «leder» | ✅ |
| 5d | Familie: ny oppgave med 50 poeng | Nettleseren stopper det (maks 10). Serveren avviser det også (400). | ✅ |
| 6 | Logg inn som `oskar` (medlem) | Familie-lenken vises ikke, `/familie` sender tilbake | ✅ |
| 7 | Logg ut | Sendes til innloggingen, API-et svarer 401 | ✅ |
| 8 | Alle sidene i 320, 375, 768, 1024, 1440 og 1920 px bredde | Ingen sideveis rulling, ingenting kuttes | ✅ |
| 9 | Mobil (320–767 px) | Menyen nederst, oppgavenavn på egen linje over feltet og knappen | ✅ |
| 10 | Nettbrett (768–1023 px) | Menyen øverst, tavla og oppgavene under hverandre, «Logg ut» på én linje | ✅ |
| 11 | PC (1024 px og bredere) | Tavla 61,8 % og sidepanelet 38,2 %; historikk og statistikk står midt på | ✅ |
| 12 | Tab-tasten første gang på en side | «Hopp til innhold» vises | ✅ |
| 13 | På din egen mobil | Fungerer | ⬜ ✏️ *test selv* |
| 14 | Bare tastatur (Tab og Enter) gjennom en hel registrering | Alt kan nås, tydelig fokusramme | ✅ Logget inn, tabbet til «Registrer» og trykket Enter. Første Tab viser «Hopp til innhold». |

## Feil som ble funnet og rettet

| Feil | Løsning |
|---|---|
| På små mobiler (320 px) stakk «Registrer»-knappene ut av skjermen | Oppgavenavnet fikk egen linje (`flex-wrap: wrap` og `flex: 1 1 100%`) |
| På nettbrett ble «Logg ut» delt over to linjer, og to kolonner ble for smale | `white-space: nowrap` på knappen; to kolonner først fra 1024 px |
| På store skjermer lå historikk og statistikk helt til venstre | `max-width` + `margin: 0 auto` på `.side` |
| Innloggingssiden ble bredere enn skjermen ved 768 px | `min-width: 0` på de to kolonnene |
| Etter «Registrer» på mobil så man ikke at det virket (meldingen var langt nede) | Knappen viser «Registrert ✓» i to sekunder |
| På store PC-skjermer sluttet den mørke tavla midt på siden, og rutene lå helt til venstre | Tavla har `position: sticky` og skjermens høyde; innholdet står i en kolonne på maks 610 px midt i tavla |
| Statistikken sa «Mamma leder» selv om Oskar hadde like mange poeng | Egen tekst når de to øverste har like mange poeng |

**Test på egen mobil:** finn PC-ens IP-adresse med `ipconfig`, koble mobilen til samme wifi, og åpne `http://<IP-adressen>:3000`.
