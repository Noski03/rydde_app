// =====================================================================
//  HISTORIKK – alt familien har gjort denne uka
// =====================================================================
import { api } from './api.js';
import { lagElement, lagAvatar, formatTidspunkt, startSide, visMelding } from './felles.js';

const meg = await startSide();
const filter = document.querySelector('#filter');

let registreringer = []; // ukas registreringer, hentet fra serveren


// Tegner lista ut fra hva som er valgt i filteret
function tegnListe() {
  const liste = document.querySelector('#historikk');
  liste.innerHTML = '';

  // filter: «alle», eller bare registreringene til én person
  const valgt = filter.value;
  const synlige = valgt === 'alle'
    ? registreringer
    : registreringer.filter((r) => r.userId === Number(valgt));

  if (synlige.length === 0) {
    liste.append(lagElement('li', 'Ingen registreringer denne uka ennå.'));
    return;
  }

  for (const registrering of synlige) {
    const li = lagElement('li');

    // Teksten: «Mamma: Lage middag» og «torsdag kl. 17:30 · 45 min · 5 poeng»
    const tekst = lagElement('span', '', 'tekst');
    tekst.append(
      lagElement('span', `${registrering.displayName}: ${registrering.choreName}`, 'hva'),
      lagElement('span', `${formatTidspunkt(registrering.completedAt)} · ${registrering.minutes} min · ${registrering.points} poeng`, 'naar'),
    );
    li.append(lagAvatar(registrering.displayName, registrering.color), tekst);

    // Slett-knapp: på egne registreringer, eller på alle hvis du er voksen.
    // (Serveren sjekker det samme – knappen er bare skjult for å ikke forvirre.)
    if (registrering.userId === meg.id || meg.role === 'admin') {
      const knapp = lagElement('button', 'Slett', 'slett');
      knapp.type = 'button';
      knapp.setAttribute('aria-label', `Slett ${registrering.choreName}, ${formatTidspunkt(registrering.completedAt)}`);
      knapp.addEventListener('click', () => slett(registrering));
      li.append(knapp);
    }
    liste.append(li);
  }
}


async function slett(registrering) {
  // confirm() spør brukeren og gir true (OK) eller false (Avbryt)
  if (!confirm(`Slette «${registrering.choreName}»?`)) return;

  const melding = document.querySelector('#melding');
  try {
    await api(`/api/completions/${registrering.id}`, { method: 'DELETE' });
    registreringer = await api('/api/completions'); // hent lista på nytt
    tegnListe();
    visMelding(melding, 'Registreringen er slettet.');
  } catch (feil) {
    visMelding(melding, feil.message, true);
  }
}


// ----- START -----
// Lag ett valg i filteret per familiemedlem
const medlemmer = await api('/api/users');
for (const person of medlemmer) {
  const valg = lagElement('option', person.id === meg.id ? `${person.displayName} (deg)` : person.displayName);
  valg.value = person.id;
  filter.append(valg);
}
filter.addEventListener('change', tegnListe); // tegn på nytt når filteret endres

registreringer = await api('/api/completions');
tegnListe();
