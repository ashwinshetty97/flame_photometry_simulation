const test = require('node:test');
const assert = require('node:assert');
const os = require('os'); const path = require('path');
process.env.DATA_FILE = path.join(os.tmpdir(), `limits-${process.pid}.json`);
process.env.MAX_RUNS = '2'; process.env.RATE_LIMIT = '6';
const app = require('../server/index');

const ID = '33333333-3333-4333-8333-333333333333';
const state = { stock: 2.5, flask: 25, sv: 10, wv: 90, serv: 200, std: [[0, 0], [2, 20]], smp: [{ n: 'S', c: '#aabbcc', r: [1, 1, 1], l: '' }] };

test('per-owner cap, then write rate limit', async (t) => {
  const server = app.listen(0); t.after(() => server.close());
  const post = () => fetch(`http://localhost:${server.address().port}/api/runs`, { method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Client-Id': ID }, body: JSON.stringify({ name: 'r', state }) });
  assert.equal((await post()).status, 201);
  assert.equal((await post()).status, 201);
  assert.equal((await post()).status, 409);            // cap of 2 reached
  for (let i = 0; i < 3; i++) await post();             // 6th request still allowed
  assert.equal((await post()).status, 429);             // 7th write in the window is limited
});
