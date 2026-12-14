// =====================================================================
//  FELLES – hjelpefunksjoner som alle sidene bruker
// =====================================================================
//  Funksjoner med «export» kan hentes inn i andre filer med
//  import { lagElement } from './felles.js';
// =====================================================================
import { api } from './api.js';


// Lager et HTML-element med tekst, f.eks. lagElement('li', 'Ta ut søppel').
// Teksten settes med textContent, ALDRI innerHTML. Skriver noen <script>
// i navnet sitt, vises det bare som tekst og blir ikke kjørt (XSS-beskyttelse).
export function lagElement(tag, tekst = '', klasse = '') {
  const element = document.createElement(tag);
  element.textContent = tekst;
  if (klasse) element.className = klasse;
  return element;
}

// Avatar: firkant i personens farge med forbokstaven, f.eks. «M» for Mamma
export function lagAvatar(navn, farge) {
  const avatar = lagElement('span', navn.charAt(0).toUpperCase(), 'avatar');
  avatar.style.background = farge;
  avatar.setAttribute('aria-hidden', 'true'); // navnet står uansett ved siden av
  return avatar;
}

// 45 → «45 min»,  95 → «1 t 35 min»,  120 → «2 t»
export function formatMinutter(minutter) {
  const timer = Math.floor(minutter / 60);  // hele timer
  const rest = minutter % 60;               // % gir resten: 95 % 60 = 35
  if (timer === 0) return `${rest} min`;
  if (rest === 0) return `${timer} t`;
  return `${timer} t ${rest} min`;
}

// Et tidspunkt som tekst → «torsdag kl. 09:14»
export function formatTidspunkt(isoTekst) {
  const dato = new Date(isoTekst);
  const dag = dato.toLocaleDateString('nb-NO', { weekday: 'long' });
  const klokke = dato.toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
  return `${dag} kl. ${klokke}`;
}

// Viser en melding i et element. feil = true gjør den rød.
export function visMelding(element, tekst, feil = false) {
  element.textContent = tekst;
  element.className = feil ? 'melding feil' : 'melding';
}


// Kjøres øverst på alle sidene etter innlogging:
//  • spør serveren hvem som er logget inn
//  • viser Familie-lenken bare for voksne
//  • kobler til «Logg ut»-knappen
export async function startSide() {
  // Er man ikke logget inn, svarer serveren 401, og api() sender oss til innloggingen
  const { user } = await api('/api/auth/me');

  // NB: Den ekte sperren for voksen-sidene ligger på serveren (requireAdmin).
  // Dette skjuler bare lenken for barna.
  if (user.role === 'admin') {
    document.querySelector('#familie-lenke').hidden = false;
  }

  document.querySelector('#logg-ut').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' });
    window.location.href = '/logg-inn';
  });

  return user;
}
