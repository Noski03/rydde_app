# 5. Egenvurdering og bruk av KI

## Bruk av KI og andre hjelpemidler

| Hjelpemiddel | Hva det ble brukt til |
|---|---|
| **Claude Design** (Anthropic) | Laget designsystemet «Dugnad» og prototypen (`docs/design/Ryddeapp-design.pdf`): farger, logo, ikoner, skjermbilder for mobil og PC, og illustrasjonen på innloggingssiden. |
| **Claude** (Anthropic), KI-assistent | Skrev en første, stor versjon av appen. Etterpå ba jeg om å gjøre den enklere, så jeg kan forklare all koden: animasjoner, «Angre», ukevelger og avanserte diagrammer ble tatt bort. Claude var også veileder mens jeg kodet innloggingssiden og oversikten for hånd i et eget øvingsprosjekt. Den forklarte ett steg om gangen, jeg skrev koden, og den sjekket det. |
| **w3schools** og **YouTube** | Når jeg prøvde å kode selv, slo jeg opp ting på w3schools og så videoer på YouTube, sammen med forklaringene fra Claude. |

**Hvordan jeg brukte Claude:** Jeg brukte Claude når jeg lurte på noe, og når jeg sa «kan du fikse den og den tingen», gjorde Claude det. Jeg ba den også forklare koden, så jeg lærte underveis og ikke bare fikk ferdig kode.

**Hva jeg har gjort selv:**

- Bestilt og valgt designet i Claude Design, og bestemt hva appen skulle hete og gjøre.
- Intervjuet familien og bestemt endringer ut fra svarene, for eksempel poeng og at det skal holde med ett trykk for å registrere.
- Kodet for hånd i et eget øvingsprosjekt (`rydde_app`). Der laget jeg innloggingssiden og oversikten i HTML og CSS selv, med Claude som veileder, og kodet en del ekstra på egen hånd. Det prosjektet leveres ikke, men det var der jeg lærte mest.
- Bedt om endringer når noe ikke var bra nok: gjøre koden enklere så jeg kan forklare den, fikse designet på store skjermer og legge til poeng.
- Testet alle funksjonene i nettleseren, både på PC og i mobilvisning.

**Hvordan jeg har kontrollert at koden fra KI er riktig:** automatiske tester (`npm test`, 17 tester), at jeg selv har testet alle funksjonene i nettleseren på PC og i mobilvisning, og gjennomgang av koden fil for fil med forklaringen i [6-slik-fungerer-koden.md](6-slik-fungerer-koden.md).

## Kilder og opphav

Alt innhold i appen som vi ikke har laget helt selv, er kreditert på siden **Om appen og kilder** (`/om`) i appen:

- **Skrifttype:** Familjen Grotesk, © 2021 The Familjen Grotesk Project Authors, [SIL Open Font License 1.1](../frontend/fonts/OFL.txt). Lisensen tillater å bruke og dele fonten fritt, så lenge lisensteksten følger med – derfor ligger `OFL.txt` ved siden av fontfila.
- **Illustrasjonen** og **logoen** er laget med KI (Claude Design). Det står under bildet: «Illustrasjon laget med KI (Claude)».
- **npm-pakker:** [Express](https://expressjs.com/) (MIT), [express-session](https://github.com/expressjs/session) (MIT), [bcrypt](https://github.com/kelektiv/node.bcrypt.js) (MIT). SQLite er innebygd i Node.js (`node:sqlite`).

**Etikk og personvern:** Fonten ligger på vår egen server i stedet for å hentes fra Google, slik at Google ikke får vite hvem som bruker appen. Appen lagrer bare det den trenger, passord lagres som hash, og hver familie ser bare sine egne data. Statistikken viser hvem som gjør mest – det kan føles urettferdig for noen, så appen viser først det familien har gjort *sammen* (ukemålet), og bruker «din del» i stedet for en ren konkurranse.

## Egenvurdering

### Brukervennlighet og universell utforming

Familien sa at de bruker mobil mest, og at 7 trykk eller mer er for mye. Derfor er appen laget mobil først: menyen ligger nederst der tommelen rekker, knappene er store, og det holder med ett trykk for å registrere en oppgave. Alle felt har en `label`, det er god kontrast, feilmeldingene sier hva som er galt, og man kan bruke hele appen med tastatur («Hopp til innhold»). Jeg har sjekket at alt ser bra ut fra små mobiler (320 px) til store PC-skjermer (1920 px).

### Funksjonalitet

Alle minimumskravene i oppgaven er oppfylt: innlogging med bcrypt og sesjon, utlogging, registrering av oppgaver, historikk, statistikk og validering på serveren. I tillegg har jeg laget flere utvidelser: poeng per oppgave, tidsbruk, ukemål, «din del», voksen-rolle med Familie-side og flere familier. Hele lista står i [1-planlegging.md](1-planlegging.md).

### Kode

Den første versjonen fra Claude var stor og vanskelig å forklare, så jeg ba om å gjøre den enklere. Nå har hver side sin egen HTML-, CSS- og JS-fil, og alt er kommentert på norsk.

### Sikkerhet

Passordene lagres som bcrypt-hash. Innloggingen bruker sesjon med en httpOnly-cookie. Rettighetene sjekkes på serveren, ikke bare i nettleseren. Alle SQL-spørringer bruker `?` mot SQL-injeksjon og filtrerer på familien, så ingen ser andres data. Hvem som gjorde en oppgave, og hvor mange poeng den gir, tar serveren fra sesjonen og databasen, så man kan ikke jukse.

### Hva var vanskeligst?

JavaScript og databasen var ganske vanskelig, men der fikk jeg mye hjelp av Claude, så det gikk greit. Det jeg brukte mest tid på, var å få flexbox og grid til å samarbeide, så oppsettet ble bra både på mobil og PC.

### Hva fungerer ikke, eller kunne vært bedre?

- Sesjonene lagres i minnet, så alle blir logget ut når serveren starter på nytt. De kunne vært lagret i databasen.
- Det er ingen grense på antall innloggingsforsøk, så noen kan prøve mange passord.
- Brukere kan ikke bytte passord selv, og voksne kan ikke fjerne familiemedlemmer.
- Man kan bare registrere noe man har gjort *nå*, ikke noe man glemte i går.
- Appen kjører over HTTP lokalt. I ekte bruk må den kjøre over HTTPS, med en hemmelig `SESSION_SECRET`.

### Hva har jeg lært?

- Hvordan jeg kan bruke KI som veileder og hjelper når jeg koder selv.
- Hvor mye av koden Claude kan lage samtidig, og at jeg kan få den til å forklare underveis, så jeg faktisk lærer noe.
- Mange små ting i HTML, CSS og JavaScript, for eksempel knapper, `src` på bilder, flexbox, grid og hvordan nettsiden henter data fra serveren med `fetch`.

### Hvilken karakter tror jeg det blir?

KI var lov så lenge jeg sa ifra om det, og det har jeg gjort. Det som kan trekke ned, er at jeg ikke kan absolutt all koden helt i hodet. Ellers synes jeg oppgaven er godt løst, så jeg tror på en **høy 5**.
