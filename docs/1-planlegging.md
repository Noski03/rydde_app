# 1. Planlegging

## Brukere og behov

| Bruker | Hvem | Behov |
|---|---|---|
| **Voksne (administrator)** | Foreldre, vant med apper, bruker både mobil og PC | Se hvem som gjør hva, om arbeidet er rettferdig fordelt, bestemme hvilke oppgaver som finnes, legge til familiemedlemmer, rette feil i registreringer |
| **Barn og ungdom (medlem)** | 10–18 år, bruker nesten bare mobil | Registrere en oppgave raskt (få trykk), se at innsatsen synes, se hvor mye som gjenstår av «sin del» |
| **Alle** | Ulik teknisk erfaring. Noen bruker skjermleser, stor tekst eller bare tastatur, noen er fargeblinde | Enkel navigasjon, store trykkflater, tydelige feilmeldinger, god kontrast, ikke bare farge for å skille ting |

### Hvordan informasjonen ble hentet

Jeg intervjuet familien min (familien er «kunden»), og stilte disse spørsmålene:

| # | Spørsmål | Svar fra familien |
|---|---|---|
| 1 | Hvilke husarbeidsoppgaver gjøres hjemme i løpet av en vanlig uke? | Oppvaskmaskinen, rydding, vasking, gå tur med hunden og liknende. |
| 2 | Hvem gjør mest i dag? Føles fordelingen rettferdig? | Mamma gjør garantert mest. Det er ikke helt rettferdig. |
| 3 | Hvor mange trykk er «for mange» for å registrere en oppgave? | Rundt 7 trykk eller mer er for mye – særlig hvis man må skrive inn navn og sånn. |
| 4 | Hva vil dere helst se: poeng og konkurranse, eller det familien får til sammen? | Poeng – det hjelper oss å pushe hverandre. |
| 5 | Bruker dere mest mobil eller PC? | Mest mobil til en sånn app. |
| 6 | Hvem skal kunne endre oppgavene og legge til nye i familien? | Bare de voksne. (Kanskje ikke pappa – da blir det mulig juks 😉) |

**Funn som påvirket løsningen:**

| Det familien sa | Slik løste jeg det i appen |
|---|---|
| Mamma gjør mest, og det er ikke rettferdig | Tavla viser hvem som har gjort hva i hver sin farge, og statistikken viser fordelingen per person. Da *ser* alle hvem som gjør mest. «Din del» viser hvor mye hver person bør gjøre for at det skal bli rettferdig. |
| 7 trykk er for mye, og man vil ikke skrive navn | Én knapp per oppgave: **ett trykk** på «Registrer» holder. Tiden er fylt ut på forhånd, og navn og tidspunkt tar serveren fra innloggingen. |
| Poeng hjelper oss å pushe hverandre | Hver oppgave gir 1–10 poeng, tyngre oppgaver gir flere. Statistikken rangerer hvem som har flest poeng. |
| Mest mobil | Appen er laget *mobil først*: menyen ligger nederst der tommelen rekker, og knappene er store. |
| Bare voksne skal endre oppgavene | Rollen «voksen» (admin) har en egen Familie-side. Barn får feilkode 403 hvis de prøver. (Pappa er også voksen i testdataene, så fristelsen er der … men alt han registrerer, vises i historikken 😉) |
| Oppvask, rydding, vasking, tur med hunden | Testdataene har akkurat disse oppgavene, blant annet «Gå tur med hunden». |

## Kravliste

**M** = må (minimumskrav i oppgaven), **B** = bør (utvidelse). Alle kravene er gjennomført.

| # | Krav | Prioritet |
|---|---|---|
| K1 | Brukeren logger inn med brukernavn og passord | M |
| K2 | Passord lagres som bcrypt-hash, aldri i klartekst | M |
| K3 | Innloggingen håndteres av backend med express-session, og brukeren forblir innlogget | M |
| K4 | Brukeren kan logge ut, og da avsluttes sesjonen | M |
| K5 | Ikke-innloggede får ikke se sidene eller bruke API-et | M |
| K6 | Backend sjekker hvem som er innlogget før registreringer lagres | M |
| K7 | Vise oversikt over husarbeidsoppgavene | M |
| K8 | Registrere utført oppgave – lagrer hvem og når | M |
| K9 | Vise oversikt over utførte oppgaver (historikk) | M |
| K10 | Vise statistikk: antall oppgaver per familiemedlem | M |
| K11 | Alle data kontrolleres og valideres på serveren | M |
| K12 | Mobiltilpasset, tydelig navigasjon, HTML/CSS/JavaScript | M |
| K13 | Statistikk for denne uka og de siste 4 ukene | B |
| K14 | Registrere tidsbruk – og statistikk over tid brukt | B |
| K15 | Avatarer: hver person har sin farge og forbokstav | B |
| K16 | Rangering: hvem har flest poeng, og hvor stor andel | B |
| K17 | Administratorrolle (voksen) med egne rettigheter | B |
| K18 | Voksne kan legge til og slette oppgaver | B |
| K19 | Voksne kan registrere nye familiemedlemmer | B |
| K20 | Flere familier – brukere ser bare data fra egen familie | B |
| K21 | Ukemål for familien og «din del» av det | B |
| K22 | Kreditering av alt innhold vi ikke har laget selv (side «Om appen og kilder») | B |
| K23 | Poeng per oppgave (1–10): tyngre oppgaver gir flere poeng | B |

> Den første versjonen hadde flere utvidelser (angre, animasjoner, ukevelger, flere diagrammer). De ble tatt bort for at koden skal være enkel nok til at jeg kan forklare alt.

## Prototype

Prototypen er laget i **Claude Design** (et KI-verktøy for design): [`docs/design/Ryddeapp-design.pdf`](design/Ryddeapp-design.pdf).
Den inneholder

- **Designsystemet «Dugnad»**: logo, farger (tema Marine), typografi, avstander og komponenter
- **Fargevalget**: fire retninger, der «B Marine» ble valgt
- **Skjermbilder for PC**: Logg inn, Oversikt, Historikk, Statistikk
- **Skjermbilder for mobil**: Logg inn, Oversikt, Registrer, Historikk, Statistikk

> Oppgaveteksten nevner Figma. Jeg spurte læreren før jeg begynte, og fikk lov til å lage prototypen i Claude Design i stedet.

### Hovedideen i designet: «Uka er et gyllent rektangel»

Familiens ukemål er 40 oppgaver = 8 × 5 ruter, og 8 : 5 er nesten nøyaktig det gylne snitt (φ ≈ 1,618). Hver registrert oppgave fyller én rute i fargen til den som gjorde den. Da ser alle med én gang hvor langt familien har kommet – og hvem som bærer mest.

Det gylne snitt går igjen overalt: avstandene er Fibonacci-tall (3, 5, 8, 13, 21, 34, 55, 89), og på PC deles skjermen 61,8 % / 38,2 %.

### Hva er endret fra prototypen – og hvorfor

| Endring | Hvorfor |
|---|---|
| Navnet er **Husarbeid** i stedet for «Dugnad» | Sier tydelig hva appen er til. |
| Ny side: **Familie** (bare for voksne) | Oppgaven ber om rettigheter. Designet sier at «kontoer lages av en voksen», men hadde ingen side for det. |
| **Enklere registrering:** en liste med oppgaver, et felt for minutter og en «Registrer»-knapp | Designet hadde ulike løsninger på mobil og PC. Én løsning er enklere å bruke og å forklare. |
| **Enklere statistikk:** søyler per person | De mest avanserte diagrammene ble tatt bort for å holde koden enkel. |
| **Ingen animasjoner** | Gjør koden kortere, og er også bedre for dem som blir svimle av bevegelse. |
| **Logg ut** på alle sider | I designet fantes «Logg ut» bare på oversikten på mobil. |
| **Fonten ligger på egen server** | Personvern: Google får ikke vite hvem som bruker appen. |

## Plan for innlogging og brukerrettigheter

```
Nettleser                           Server (Express)                        Database
   │  POST /api/auth/login              │                                       │
   │  { username, password }  ────────► │  SELECT … FROM users WHERE username ──► │
   │                                    │  bcrypt.compare(passord, hash)         │
   │                                    │  OK → req.session.userId = 3           │
   │ ◄──── Set-Cookie: husarbeid.sid=…  │                                       │
   │                                    │                                       │
   │  GET /api/chores                   │                                       │
   │  (cookien følger med automatisk) ► │  loadUser: hvem har denne sesjonen? ──► │
   │                                    │  requireLogin: ingen bruker → 401      │
   │ ◄──── 200 [ … oppgaver … ]         │  ellers: hent familiens oppgaver       │
```

| Handling | Ikke innlogget | Medlem | Voksen (admin) |
|---|---|---|---|
| Se innloggingssiden og «Om appen» | ✅ | ✅ | ✅ |
| Se oversikt, historikk og statistikk | ❌ sendes til innlogging | ✅ egen familie | ✅ egen familie |
| Registrere utført oppgave | ❌ 401 | ✅ som seg selv | ✅ som seg selv |
| Slette registrering | ❌ 401 | ✅ bare egne | ✅ alle i familien |
| Se Familie-siden | ❌ | ❌ sendes til oversikten | ✅ |
| Legge til og slette oppgaver | ❌ 401 | ❌ 403 | ✅ |
| Legge til familiemedlemmer | ❌ 401 | ❌ 403 | ✅ |

**Viktige sikkerhetsvalg:**

- Hvem som gjorde oppgaven hentes **alltid fra sesjonen**, aldri fra det nettleseren sender. Da kan ingen registrere i andres navn.
- Sesjonen inneholder bare bruker-id-en. Navn, rolle og familie slås opp i databasen ved hver forespørsel, så de er alltid oppdatert.
- **Alle** SQL-spørringer filtrerer på familien til den innloggede. Da kan ingen se en annen families data, selv om de gjetter en id.
- Rettighetene sjekkes på **serveren**. At Familie-fanen er skjult i nettleseren er bare for brukervennlighet – sperren ligger i `requireAdmin` og `requireAdminPage`.
