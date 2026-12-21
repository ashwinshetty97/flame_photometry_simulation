const test = require('node:test');
const assert = require('node:assert');
const os = require('os'); const path = require('path'); const fs = require('fs');
process.env.DATA_FILE = path.join(os.tmpdir(), `runs-${process.pid}.json`);
const app = require('../server/index');

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222';
const state = { stock: 2.5, flask: 25, sv: 10, wv: 90, serv: 200,
  std: [[0, 0], [2, 20], [4, 40]], smp: [{ n: 'Buttermilk', c: '#efe3c2', r: [2.4, 2.5, 2.3], l: '' }] };

async function api(t) {
  const server = app.listen(0); t.after(() => server.close());
  const base = `http://localhost:${server.address().port}/api`;
  return (p, o = {}, who = A) => fetch(base + p, { ...o, headers: { 'Content-Type': 'application/json', ...(who ? { 'X-Client-Id': who } : {}) } });
}

test('run lifecycle and validation', async (t) => {
  const j = await api(t);
  let res = await j('/runs', { method: 'POST', body: JSON.stringify({ name: 'Run 1', state }) });
  assert.equal(res.status, 201);
  const run = await res.json();
  assert.ok(run.results.samples[0].naMgPer100ml > 0);
  assert.equal(run.owner, undefined, 'owner id must not leak');
  assert.equal(run.results.samples[0].name, 'Buttermilk');
  assert.equal((await (await j('/runs')).json()).length, 1);
  assert.equal((await j('/runs/' + run.id)).status, 200);

  res = await j('/runs', { method: 'POST', body: JSON.stringify({ name: 'x', state: { ...state, smp: [{ ...state.smp[0], c: 'red;x' }] } }) });
  assert.equal(res.status, 400);
  res = await j('/runs', { method: 'POST', body: '{bad json' });
  assert.equal(res.status, 400);

  assert.equal((await j('/runs/' + run.id, { method: 'DELETE' })).status, 204);
  assert.equal((await j('/runs/' + run.id)).status, 404);
});

test('runs are private to their owner', async (t) => {
  const j = await api(t);
  const run = await (await j('/runs', { method: 'POST', body: JSON.stringify({ name: 'Mine', state }) })).json();
  assert.equal((await j('/runs/' + run.id, {}, B)).status, 404);
  assert.equal((await j('/runs/' + run.id, { method: 'DELETE' }, B)).status, 404);
  assert.equal((await j('/runs/' + run.id, { method: 'PUT', body: JSON.stringify({ name: 'x', state }) }, B)).status, 404);
  assert.equal((await (await j('/runs', {}, B)).json()).length, 0);
  assert.equal((await j('/runs', {}, null)).status, 400);        // no id
  assert.equal((await j('/runs', {}, 'not-a-uuid')).status, 400); // bad id
});

test('stateless calculate and security headers', async (t) => {
  const j = await api(t);
  const res = await j('/calculate', { method: 'POST', body: JSON.stringify({ state }) }, null);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('content-security-policy').includes("default-src 'self'"));
  assert.equal((await j('/nope', {}, null)).status, 404);
});

test('a corrupt data file is set aside instead of breaking the API', async (t) => {
  const j = await api(t);
  fs.writeFileSync(process.env.DATA_FILE, '{ this is not json');
  const res = await j('/runs');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), []);
  assert.ok(fs.readdirSync(os.tmpdir()).some((f) => f.startsWith(path.basename(process.env.DATA_FILE) + '.corrupt-')));
});
