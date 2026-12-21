// Tiny JSON-file store (no database needed). Writes are serialised and atomic.
// Every run belongs to an "owner" (anonymous browser id), so visitors only see their own runs.
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'runs.json');
const MAX_PER_OWNER = +process.env.MAX_RUNS || 50;
const MAX_TOTAL = 5000;
let queue = Promise.resolve();
const serial = (fn) => { const p = queue.then(fn); queue = p.catch(() => {}); return p; };
const fail = (status, message) => Object.assign(new Error(message), { status });
const pub = ({ owner, ...run }) => run; // never expose the owner id

async function read() {
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')); }
  catch (e) {
    if (e.code === 'ENOENT') return [];
    if (e instanceof SyntaxError) { // corrupt file: keep a copy, start fresh instead of failing forever
      await fs.rename(FILE, `${FILE}.corrupt-${Date.now()}`).catch(() => {});
      return [];
    }
    throw e;
  }
}
async function write(list) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(list, null, 2));
  await fs.rename(tmp, FILE);
}
const mine = (list, id, owner) => list.find((r) => r.id === id && r.owner === owner);

exports.list = (owner) => serial(async () =>
  (await read()).filter((r) => r.owner === owner).map(({ id, name, updatedAt }) => ({ id, name, updatedAt }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
exports.get = (id, owner) => serial(async () => { const r = mine(await read(), id, owner); return r ? pub(r) : null; });
exports.create = (owner, name, state, results) => serial(async () => {
  const list = await read();
  if (list.length >= MAX_TOTAL) throw fail(503, 'Storage is full');
  if (list.filter((r) => r.owner === owner).length >= MAX_PER_OWNER) throw fail(409, `Run limit reached (${MAX_PER_OWNER}) - delete an old run first`);
  const now = new Date().toISOString();
  const run = { id: crypto.randomUUID(), owner, name, state, results, createdAt: now, updatedAt: now };
  list.push(run); await write(list); return pub(run);
});
exports.update = (id, owner, name, state, results) => serial(async () => {
  const list = await read(); const run = mine(list, id, owner);
  if (!run) return null;
  Object.assign(run, { name, state, results, updatedAt: new Date().toISOString() });
  await write(list); return pub(run);
});
exports.remove = (id, owner) => serial(async () => {
  const list = await read(); const run = mine(list, id, owner);
  if (!run) return false;
  await write(list.filter((r) => r !== run)); return true;
});
