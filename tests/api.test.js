// =====================================================================
//  AUTOMATISKE TESTER AV API-ET          npm test
// =====================================================================
//  Testene starter appen med en EGEN, midlertidig database, så den
//  ekte databasen ikke blir endret. Hver test sender forespørsler slik
//  nettleseren gjør, og sjekker svaret med assert («påstå»).
// =====================================================================
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');

// Egen testdatabase – må settes FØR backend/db.js lastes inn
const testDb = path.join(os.tmpdir(), `husarbeid-test-${process.pid}.db`);
process.env.DB_PATH = testDb;

const app = require('../backend/app');
const db = require('../backend/db');
const { seed, TEST_PASSWORD } = require('../database/seed');

let server;
let baseUrl;

before(async () => {
  seed(db);
  server = app.listen(0); // 0 = finn en ledig port selv
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
  db.close();
  fs.rmSync(testDb, { force: true });
});

// En liten «nettleser» som husker sesjons-cookien mellom forespørslene
function createClient() {
  let cookie = '';
  return async function request(method, url, body) {
    const res = await fetch(baseUrl + url, {
      method,
      redirect: 'manual',
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(cookie && { Cookie: cookie }),
      },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    const data = await res.json().catch(() => null);
    return { status: res.status, data, headers: res.headers };
  };
}

async function loggedIn(username) {
  const request = createClient();
  const res = await request('POST', '/api/auth/login', { username, password: TEST_PASSWORD });
  assert.equal(res.status, 200);
  return request;
}

const userId = (username) => db.prepare('SELECT id FROM users WHERE username = ?').get(username).id;


// ----- INNLOGGING -----
test('innlogging med riktig brukernavn og passord fungerer', async () => {
  const request = createClient();
  const res = await request('POST', '/api/auth/login', { username: 'oskar', password: TEST_PASSWORD });
  assert.equal(res.status, 200);
  assert.equal(res.data.user.displayName, 'Oskar');
  assert.equal(res.data.user.password_hash, undefined, 'passordhashen skal aldri sendes ut');

  const me = await request('GET', '/api/auth/me');
  assert.equal(me.status, 200);
});

test('feil passord gir 401 og en forståelig feilmelding', async () => {
  const res = await createClient()('POST', '/api/auth/login', { username: 'oskar', password: 'feil' });
  assert.equal(res.status, 401);
  assert.equal(res.data.error, 'Feil brukernavn eller passord.');
});

test('tomt brukernavn eller passord gir 400', async () => {
  const res = await createClient()('POST', '/api/auth/login', { username: '', password: '' });
  assert.equal(res.status, 400);
});

test('passord er lagret som bcrypt-hash, ikke klartekst', () => {
  const { password_hash: hash } = db.prepare("SELECT password_hash FROM users WHERE username = 'mamma'").get();
  assert.notEqual(hash, TEST_PASSWORD);
  assert.match(hash, /^\$2[aby]\$10\$/); // slik ser en bcrypt-hash ut
});


// ----- TILGANG -----
test('ikke-innloggede får ikke bruke API-et', async () => {
  const request = createClient();
  for (const url of ['/api/auth/me', '/api/chores', '/api/completions', '/api/stats', '/api/users']) {
    assert.equal((await request('GET', url)).status, 401, `${url} skal kreve innlogging`);
  }
});

test('sidene sender ikke-innloggede til innloggingssiden', async () => {
  const res = await createClient()('GET', '/');
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/logg-inn');
});

test('utlogging avslutter sesjonen', async () => {
  const request = await loggedIn('ida');
  assert.equal((await request('GET', '/api/chores')).status, 200);
  assert.equal((await request('POST', '/api/auth/logout')).status, 200);
  assert.equal((await request('GET', '/api/chores')).status, 401);
});

test('medlemmer kan ikke bruke voksen-funksjonene', async () => {
  const request = await loggedIn('oskar');
  assert.equal((await request('POST', '/api/chores', { name: 'Juks', minutes: 5 })).status, 403);
  assert.equal((await request('GET', '/familie')).status, 302);
});


// ----- REGISTRERING -----
test('registrering lagres i databasen med riktig bruker og tidspunkt', async () => {
  const request = await loggedIn('oskar');
  const chore = (await request('GET', '/api/chores')).data[0];
  const before = Date.now();

  const res = await request('POST', '/api/completions', { choreId: chore.id, minutes: 15 });
  assert.equal(res.status, 201);

  const row = db.prepare('SELECT * FROM completions WHERE id = ?').get(res.data.id);
  assert.equal(row.user_id, userId('oskar'));
  assert.equal(row.chore_id, chore.id);
  assert.equal(row.minutes, 15);
  assert.equal(row.points, chore.points, 'poengene kopieres fra oppgaven');
  assert.ok(Date.parse(row.completed_at) >= before - 1000);

  const week = (await request('GET', '/api/completions')).data;
  assert.ok(week.some((item) => item.id === res.data.id), 'skal vises i ukelista');
});

test('man kan ikke registrere i andres navn', async () => {
  const request = await loggedIn('oskar');
  const chore = (await request('GET', '/api/chores')).data[0];
  const res = await request('POST', '/api/completions', { choreId: chore.id, minutes: 5, userId: userId('mamma'), points: 999 });
  const row = db.prepare('SELECT user_id, points FROM completions WHERE id = ?').get(res.data.id);
  assert.equal(row.user_id, userId('oskar'), 'userId fra nettleseren skal ignoreres');
  assert.equal(row.points, chore.points, 'poeng fra nettleseren skal ignoreres');
});


// ----- UGYLDIGE DATA -----
test('ugyldige data blir avvist med 400', async () => {
  const request = await loggedIn('ida');
  const chore = (await request('GET', '/api/chores')).data[0];
  const invalid = [
    {},                                  // mangler alt
    { choreId: 'abc', minutes: 10 },     // ikke et tall
    { choreId: chore.id, minutes: -5 },  // negativ tid
    { choreId: chore.id, minutes: 999 }, // urealistisk lang tid
  ];
  for (const body of invalid) {
    const res = await request('POST', '/api/completions', body);
    assert.equal(res.status, 400, `skulle blitt avvist: ${JSON.stringify(body)}`);
    assert.ok(res.data.error);
  }
});

test('ødelagt JSON gir 400, ikke serverfeil', async () => {
  const request = await loggedIn('ida');
  assert.equal((await request('POST', '/api/completions', '{ ikke json')).status, 400);
});

test('oppgave fra en annen familie gir 404', async () => {
  const request = await loggedIn('tobias'); // Familien Berg
  const hansen = db.prepare('SELECT id FROM chores WHERE family_id = 1').get();
  assert.equal((await request('POST', '/api/completions', { choreId: hansen.id, minutes: 5 })).status, 404);
  const users = (await request('GET', '/api/users')).data;
  assert.deepEqual(users.map((u) => u.username), ['lise', 'tobias'], 'ser bare egen familie');
});


// ----- SLETTING -----
test('medlemmer kan slette egne registreringer, men ikke andres', async () => {
  const ida = await loggedIn('ida');
  const chore = (await ida('GET', '/api/chores')).data[0];
  const { id } = (await ida('POST', '/api/completions', { choreId: chore.id, minutes: 5 })).data;

  const oskar = await loggedIn('oskar');
  assert.equal((await oskar('DELETE', `/api/completions/${id}`)).status, 403);
  assert.equal((await ida('DELETE', `/api/completions/${id}`)).status, 200);
});


// ----- STATISTIKK -----
test('statistikken teller riktig per person', async () => {
  const request = await loggedIn('mamma');
  const res = await request('GET', '/api/stats?period=month');
  assert.equal(res.status, 200);
  assert.equal(res.data.members.length, 4, 'alle fire skal være med, også de med 0');
  assert.equal(res.data.members.reduce((sum, m) => sum + m.count, 0), res.data.total);
  assert.equal(res.data.members.reduce((sum, m) => sum + m.points, 0), res.data.totalPoints);
  const points = res.data.members.map((m) => m.points);
  assert.deepEqual(points, [...points].sort((a, b) => b - a), 'sortert med flest poeng først');
  assert.equal((await request('GET', '/api/stats?period=year')).status, 400);
});


// ----- VOKSEN-FUNKSJONER -----
test('voksne kan legge til og slette oppgaver', async () => {
  const request = await loggedIn('mamma');
  const created = await request('POST', '/api/chores', { name: 'Vaske bilen', minutes: 40, points: 5 });
  assert.equal(created.status, 201);
  assert.equal((await request('POST', '/api/chores', { name: 'Juks', minutes: 5, points: 1000 })).status, 400,
    'for mange poeng skal avvises');
  assert.equal((await request('DELETE', `/api/chores/${created.data.id}`)).status, 200);
  const list = (await request('GET', '/api/chores')).data;
  assert.ok(!list.some((c) => c.id === created.data.id));
});

test('voksne kan legge til et familiemedlem som så kan logge inn', async () => {
  const admin = await loggedIn('mamma');
  const body = { displayName: 'Bestemor', username: 'bestemor', password: 'hemmelig123', color: '#7CC4F2', role: 'member' };
  assert.equal((await admin('POST', '/api/users', body)).status, 201);
  assert.equal((await admin('POST', '/api/users', body)).status, 409, 'brukernavnet er tatt');

  const login = await createClient()('POST', '/api/auth/login', { username: 'bestemor', password: 'hemmelig123' });
  assert.equal(login.status, 200);
});
