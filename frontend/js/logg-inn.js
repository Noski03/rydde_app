// =====================================================================
//  INNLOGGINGSSIDEN
// =====================================================================
import { api } from './api.js';

const skjema = document.querySelector('#innloggingsskjema');
const feilmelding = document.querySelector('#feilmelding');

// «submit» skjer når man trykker «Logg inn» eller Enter i et felt
skjema.addEventListener('submit', async (event) => {
  event.preventDefault(); // ikke last siden på nytt – vi sender med fetch i stedet

  const brukernavn = document.querySelector('#brukernavn').value.trim();
  const passord = document.querySelector('#passord').value;

  // Rask sjekk i nettleseren. Serveren sjekker uansett på nytt.
  if (!brukernavn || !passord) {
    feilmelding.textContent = 'Skriv inn både brukernavn og passord.';
    return;
  }

  try {
    // Send brukernavn og passord til serveren. Er de riktige, får vi en
    // sesjons-cookie tilbake, og da er vi logget inn.
    await api('/api/auth/login', { method: 'POST', body: { username: brukernavn, password: passord } });
    window.location.href = '/'; // videre til oversikten
  } catch (feil) {
    feilmelding.textContent = feil.message; // «Feil brukernavn eller passord.»
    document.querySelector('#passord').value = '';
  }
});
