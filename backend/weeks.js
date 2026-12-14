// =====================================================================
//  DATOER – når starter «denne uka»?
// =====================================================================

// Mandag kl. 00:00 i uka vi er i nå.
function startOfWeek() {
  const today = new Date();
  // getDay(): søndag = 0, mandag = 1 … lørdag = 6.
  // (getDay() + 6) % 7 gjør om til: mandag = 0 … søndag = 6
  const daysSinceMonday = (today.getDay() + 6) % 7;
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysSinceMonday);
}

// For n dager siden, kl. 00:00.
function daysAgo(n) {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - n);
}

module.exports = { startOfWeek, daysAgo };
