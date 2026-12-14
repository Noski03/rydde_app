// =====================================================================
//  STATISTIKK – hvem gjør hva hjemme?
// =====================================================================
//  Serveren har allerede regnet ut tallene med GROUP BY i SQL
//  (se backend/routes/stats.js). Her tegner vi dem som søyler.
// =====================================================================
import { api } from './api.js';
import { lagElement, formatMinutter, startSide } from './felles.js';

await startSide();
const periodeValg = document.querySelector('#periode');


async function tegnStatistikk() {
  const { total, totalPoints, members } = await api(`/api/stats?period=${periodeValg.value}`);
  const periodetekst = periodeValg.value === 'week' ? 'denne uka' : 'de siste 4 ukene';

  // Oppsummeringen. members er sortert av serveren: flest poeng først.
  const innsikt = document.querySelector('#innsikt');
  if (total === 0) {
    innsikt.textContent = `Ingen oppgaver er registrert ${periodetekst} ennå.`;
  } else if (members.length > 1 && members[1].points === members[0].points) {
    // To eller flere har like mange poeng øverst – da leder ingen alene
    innsikt.textContent = `Det er likt i toppen med ${members[0].points} poeng! Familien har ${totalPoints} poeng ${periodetekst}.`;
  } else {
    const prosent = Math.round((members[0].points / totalPoints) * 100);
    innsikt.textContent = `${members[0].displayName} leder med ${members[0].points} poeng – ${prosent} % av familiens ${totalPoints} poeng ${periodetekst}.`;
  }

  // Den som har flest poeng, får full søyle. Resten blir en andel av den.
  const storst = Math.max(1, ...members.map((person) => person.points));

  const soyler = document.querySelector('#soyler');
  soyler.innerHTML = '';
  let plass = 0;
  for (const person of members) {
    plass++; // 1., 2., 3. … (lista er allerede sortert)
    const li = lagElement('li');

    const topp = lagElement('div', '', 'soyle-topp');
    topp.append(
      lagElement('span', `${plass}. ${person.displayName}`),
      lagElement('span', `${person.points} poeng`),
    );
    const detaljer = lagElement('p', `${person.count} oppgaver · ${formatMinutter(person.minutes)}`, 'dempet');

    const spor = lagElement('div', '', 'spor');
    const fyll = lagElement('div', '', 'fyll');
    fyll.style.width = `${(person.points / storst) * 100}%`; // f.eks. 30 av 30 poeng → 100 %
    fyll.style.background = person.color;
    spor.append(fyll);

    li.append(topp, spor, detaljer);
    soyler.append(li);
  }
}

// Tegn på nytt når man bytter periode
periodeValg.addEventListener('change', tegnStatistikk);
tegnStatistikk();
