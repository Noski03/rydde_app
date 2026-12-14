// =====================================================================
//  FAMILIE – voksne kan legge til og slette oppgaver og familiemedlemmer
// =====================================================================
//  Serveren sender bare denne siden til voksne, og API-et sjekker det
//  samme (requireAdmin). Prøver et barn seg likevel, svarer serveren 403.
// =====================================================================
import { api } from './api.js';
import { lagElement, lagAvatar, startSide, visMelding } from './felles.js';

const meg = await startSide();


// ---------------------------------------------------------------------
//  OPPGAVER
// ---------------------------------------------------------------------
async function tegnOppgaver() {
  const oppgaver = await api('/api/chores');
  const liste = document.querySelector('#oppgaveliste');
  liste.innerHTML = '';

  for (const oppgave of oppgaver) {
    const li = lagElement('li');
    const knapp = lagElement('button', 'Slett', 'slett');
    knapp.type = 'button';
    knapp.setAttribute('aria-label', `Slett ${oppgave.name}`);
    knapp.addEventListener('click', () => slettOppgave(oppgave));
    li.append(lagElement('span', `${oppgave.name} (${oppgave.minutes} min, ${oppgave.points} poeng)`, 'navn'), knapp);
    liste.append(li);
  }
}

async function slettOppgave(oppgave) {
  if (!confirm(`Slette «${oppgave.name}»? Registreringer som er gjort, blir ikke borte.`)) return;
  try {
    await api(`/api/chores/${oppgave.id}`, { method: 'DELETE' });
    tegnOppgaver();
  } catch (feil) {
    visMelding(document.querySelector('#oppgave-melding'), feil.message, true);
  }
}

document.querySelector('#oppgaveskjema').addEventListener('submit', async (event) => {
  event.preventDefault();
  const melding = document.querySelector('#oppgave-melding');
  try {
    await api('/api/chores', {
      method: 'POST',
      body: {
        name: document.querySelector('#oppgave-navn').value,
        minutes: Number(document.querySelector('#oppgave-minutter').value),
        points: Number(document.querySelector('#oppgave-poeng').value),
      },
    });
    visMelding(melding, 'Oppgaven er lagt til.');
    event.target.reset(); // tøm skjemaet
    tegnOppgaver();
  } catch (feil) {
    visMelding(melding, feil.message, true); // serverens feilmelding, f.eks. «Navnet må ha …»
  }
});


// ---------------------------------------------------------------------
//  FAMILIEMEDLEMMER
// ---------------------------------------------------------------------
async function tegnMedlemmer() {
  const medlemmer = await api('/api/users');
  const liste = document.querySelector('#medlemsliste');
  liste.innerHTML = '';

  for (const person of medlemmer) {
    const rolle = person.role === 'admin' ? 'voksen' : 'medlem';
    const navn = person.id === meg.id ? `${person.displayName} (deg)` : person.displayName;
    const li = lagElement('li');
    li.append(
      lagAvatar(person.displayName, person.color),
      lagElement('span', `${navn} – @${person.username}, ${rolle}`, 'navn'),
    );
    liste.append(li);
  }
}

document.querySelector('#medlemsskjema').addEventListener('submit', async (event) => {
  event.preventDefault();
  const melding = document.querySelector('#medlem-melding');
  try {
    // Serveren sjekker alt og hasher passordet med bcrypt
    const ny = await api('/api/users', {
      method: 'POST',
      body: {
        displayName: document.querySelector('#medlem-navn').value,
        username: document.querySelector('#medlem-brukernavn').value.trim(),
        password: document.querySelector('#medlem-passord').value,
        color: document.querySelector('#medlem-farge').value,
        role: document.querySelector('#medlem-rolle').value,
      },
    });
    visMelding(melding, `${ny.displayName} er lagt til og kan logge inn som «${ny.username}».`);
    event.target.reset();
    tegnMedlemmer();
  } catch (feil) {
    visMelding(melding, feil.message, true);
  }
});


// ----- START -----
tegnOppgaver();
tegnMedlemmer();
