// =====================================================================
//  OVERSIKT – forsiden etter innlogging
// =====================================================================
//  1. Hente data fra serveren
//  2. Tegne tavla (ukerektangelet) og «Din del»
//  3. Tegne oppgavelista og registrere oppgaver
// =====================================================================
import { api } from './api.js';
import { lagElement, startSide, visMelding } from './felles.js';

const meg = await startSide();      // hvem er logget inn?
const ukemal = meg.weeklyGoal;      // familiens ukemål, f.eks. 40


// ---------------------------------------------------------------------
//  2. TAVLA OG «DIN DEL»
// ---------------------------------------------------------------------
async function tegnTavle() {
  // Henter familiemedlemmene og ukas registreringer samtidig
  const [medlemmer, registreringer] = await Promise.all([
    api('/api/users'),
    api('/api/completions'),
  ]);

  // Tallet øverst
  document.querySelector('#antall').textContent = registreringer.length;
  document.querySelector('#mal').textContent = `av ${ukemal}`;
  const igjen = ukemal - registreringer.length;
  document.querySelector('#igjen').textContent = igjen > 0
    ? `oppgaver gjort. ${igjen} igjen til ukemålet.`
    : 'oppgaver gjort. Ukemålet er nådd – bra jobba!';

  // Ukerektangelet: én rute per registrering, i fargen til den som gjorde den
  const ruter = document.querySelector('#ruter');
  ruter.innerHTML = ''; // tøm før vi tegner på nytt (trygt – vi setter ingen tekst her)
  for (const registrering of registreringer) {
    const rute = lagElement('span', '', 'rute');
    rute.style.background = registrering.color;
    rute.title = `${registrering.displayName}: ${registrering.choreName}`; // vises når musa er over
    ruter.append(rute);
  }
  // Fyll opp med tomme ruter til ukemålet
  for (let i = registreringer.length; i < ukemal; i++) {
    ruter.append(lagElement('span', '', 'rute'));
  }
  ruter.setAttribute('aria-label', `${registreringer.length} av ${ukemal} oppgaver gjort denne uka`);

  // Forklaringen: hver person med farge og antall
  const forklaring = document.querySelector('#forklaring');
  forklaring.innerHTML = '';
  for (const person of medlemmer) {
    // filter plukker ut registreringene til denne personen
    const antall = registreringer.filter((r) => r.userId === person.id).length;
    const li = lagElement('li');
    const farge = lagElement('span', '', 'farge');
    farge.style.background = person.color;
    li.append(farge, `${person.displayName}: ${antall}`);
    forklaring.append(li);
  }

  // «Din del»: ukemålet delt likt på alle i familien
  const minDel = Math.ceil(ukemal / medlemmer.length);
  const mineRegistreringer = registreringer.filter((r) => r.userId === meg.id);
  const mine = mineRegistreringer.length;
  document.querySelector('#din-del').textContent = mine >= minDel
    ? `Du har gjort ${mine} av ${minDel}. Du har tatt din del – alt ekstra hjelper!`
    : `Du har gjort ${mine} av ${minDel}. ${minDel - mine} igjen for å ta din del.`;

  // Mine poeng denne uka: legg sammen poengene på alle mine registreringer
  let poeng = 0;
  for (const registrering of mineRegistreringer) {
    poeng += registrering.points;
  }
  document.querySelector('#mine-poeng').textContent = `${poeng} poeng`;
}


// ---------------------------------------------------------------------
//  3. OPPGAVELISTA
// ---------------------------------------------------------------------
async function tegnOppgaver() {
  const oppgaver = await api('/api/chores');
  const liste = document.querySelector('#oppgaver');

  for (const oppgave of oppgaver) {
    // Hver oppgave: navn med poeng, et felt for minutter og en knapp
    const li = lagElement('li');
    const navn = lagElement('span', oppgave.name, 'navn');
    navn.append(lagElement('span', `${oppgave.points} poeng`, 'poeng'));

    const minutter = document.createElement('input');
    minutter.type = 'number';
    minutter.min = 1;
    minutter.max = 240;
    minutter.value = oppgave.minutes;                    // vanlig tid som forslag
    minutter.setAttribute('aria-label', `Minutter brukt på ${oppgave.name}`);

    const knapp = lagElement('button', 'Registrer', 'knapp knapp-korall');
    knapp.type = 'button';
    knapp.addEventListener('click', () => registrer(oppgave, Number(minutter.value), knapp));

    // «min» ved siden av feltet, så man ser at tallet er minutter
    li.append(navn, minutter, lagElement('span', 'min', 'dempet'), knapp);
    liste.append(li);
  }
}

async function registrer(oppgave, minutter, knapp) {
  const melding = document.querySelector('#melding');
  try {
    // Vi sender IKKE hvem som gjorde oppgaven – serveren vet det fra sesjonen
    const svar = await api('/api/completions', {
      method: 'POST',
      body: { choreId: oppgave.id, minutes: minutter },
    });
    visMelding(melding, svar.message); // «Registrert: Ta ut søppel» (leses opp av skjermlesere)

    // Vis det på selve knappen også, så man ser at det virket
    knapp.textContent = 'Registrert ✓';
    setTimeout(() => { knapp.textContent = 'Registrer'; }, 2000); // tilbake etter 2 sekunder

    await tegnTavle(); // oppdater tavla med den nye ruta
  } catch (feil) {
    visMelding(melding, feil.message, true); // f.eks. «Tid brukt må være … mellom 1 og 240 minutter.»
  }
}


// ---------------------------------------------------------------------
//  START
// ---------------------------------------------------------------------
tegnTavle();
tegnOppgaver();
