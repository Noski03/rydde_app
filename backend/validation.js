// =====================================================================
//  VALIDERING – kontroll av data som kommer fra nettleseren
// =====================================================================
//  Vi stoler ALDRI på det nettleseren sender. Hvem som helst kan sende
//  forespørsler rett til API-et og hoppe over sjekkene i frontend.
//  Derfor sjekkes alt på nytt her på serveren.
//
//  Hver funksjon returnerer en liste med feilmeldinger.
//  Tom liste = alt er i orden.
// =====================================================================

// Familiefargene man kan velge mellom (de samme står i frontend/js/familie.js)
const ALLOWED_COLORS = ['#5ACFBC', '#F5C24E', '#E8608A', '#AE94F8', '#7CC4F2', '#B5D86A'];

// Er dette et helt tall mellom min og maks?
function isIntegerBetween(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

// Er dette en tekst med riktig lengde (etter at mellomrom i endene er fjernet)?
function isTextBetween(value, min, max) {
  return typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
}


// POST /api/completions   { choreId, minutes }
function validateCompletion(body) {
  const errors = [];
  if (!isIntegerBetween(body.choreId, 1, 1000000)) {
    errors.push('Velg en gyldig oppgave.');
  }
  if (!isIntegerBetween(body.minutes, 1, 240)) {
    errors.push('Tid brukt må være et helt tall mellom 1 og 240 minutter.');
  }
  return errors;
}

// POST /api/chores   { name, minutes, points }   (bare voksne)
function validateChore(body) {
  const errors = [];
  if (!isTextBetween(body.name, 2, 40)) {
    errors.push('Navnet må ha mellom 2 og 40 tegn.');
  }
  if (!isIntegerBetween(body.minutes, 1, 240)) {
    errors.push('Vanlig tidsbruk må være mellom 1 og 240 minutter.');
  }
  if (!isIntegerBetween(body.points, 1, 10)) {
    errors.push('Poeng må være et helt tall mellom 1 og 10.');
  }
  return errors;
}

// POST /api/users   { displayName, username, password, color, role }   (bare voksne)
function validateNewUser(body) {
  const errors = [];
  if (!isTextBetween(body.displayName, 1, 30)) {
    errors.push('Navnet må ha mellom 1 og 30 tegn.');
  }
  // Regulært uttrykk: bare a–z, tall og _, 3 til 20 tegn
  if (typeof body.username !== 'string' || !/^[a-z0-9_]{3,20}$/.test(body.username)) {
    errors.push('Brukernavnet må ha 3–20 tegn: små bokstaver a–z, tall og _.');
  }
  if (!isTextBetween(body.password, 8, 72)) {
    errors.push('Passordet må ha minst 8 tegn.');
  }
  if (!ALLOWED_COLORS.includes(body.color)) {
    errors.push('Velg en av fargene.');
  }
  if (body.role !== 'admin' && body.role !== 'member') {
    errors.push('Rollen må være voksen eller medlem.');
  }
  return errors;
}

// Gjør om en id fra adressen (f.eks. "12") til et tall, eller null hvis den er ugyldig.
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

module.exports = { ALLOWED_COLORS, validateCompletion, validateChore, validateNewUser, parseId };
