// =====================================================================
//  API-HJELPER – all kontakt med serveren går gjennom denne
// =====================================================================
//  Eksempler:
//    const oppgaver = await api('/api/chores');
//    await api('/api/completions', { method: 'POST', body: { choreId: 3, minutes: 10 } });
// =====================================================================
export async function api(url, { method = 'GET', body } = {}) {
  const options = { method, headers: {} };

  // Sender vi data, gjøres objektet om til JSON-tekst
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  // fetch sender forespørselen. Sesjons-cookien blir med automatisk.
  const response = await fetch(url, options);
  const data = await response.json();

  // 401 = ikke logget inn → til innloggingssiden (men ikke hvis det var
  // selve innloggingen som feilet)
  if (response.status === 401 && url !== '/api/auth/login') {
    window.location.href = '/logg-inn';
  }

  // Feilkode fra serveren? Kast en feil med serverens melding, så den
  // kan fanges med try/catch og vises til brukeren.
  if (!response.ok) {
    throw new Error(data.error);
  }
  return data;
}
