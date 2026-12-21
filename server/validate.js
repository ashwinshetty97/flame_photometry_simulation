// Strict whitelist validation: only known fields, numbers as numbers, safe colour strings.
const bad = (m) => Object.assign(new Error(m), { status: 400 });
const cell = (v, what) => {
  if (v === '' || v === null || v === undefined) return '';
  if (!Number.isFinite(+v) || Math.abs(+v) > 1e9) throw bad(`${what} must be a number`);
  return +v;
};
const pos = (v, what) => {
  if (!Number.isFinite(+v) || +v <= 0 || +v > 1e6) throw bad(`${what} must be a positive number`);
  return +v;
};

function sanitizeState(s) {
  if (!s || typeof s !== 'object') throw bad('state is required');
  if (!Array.isArray(s.std) || s.std.length < 1 || s.std.length > 30) throw bad('std must have 1-30 rows');
  if (!Array.isArray(s.smp) || s.smp.length < 1 || s.smp.length > 20) throw bad('smp must have 1-20 samples');
  return {
    stock: pos(s.stock, 'stock'), flask: pos(s.flask, 'flask'), sv: pos(s.sv, 'sv'),
    wv: pos(s.wv, 'wv'), serv: pos(s.serv, 'serv'),
    std: s.std.map((r) => {
      if (!Array.isArray(r) || r.length !== 2) throw bad('each std row is [volume, reading]');
      return [cell(r[0], 'std volume'), cell(r[1], 'std reading')];
    }),
    smp: s.smp.map((x) => {
      if (!x || typeof x.n !== 'string' || x.n.length > 60) throw bad('sample name must be text up to 60 characters');
      if (!/^#[0-9a-fA-F]{6}$/.test(x.c)) throw bad('sample colour must look like #aabbcc');
      if (!Array.isArray(x.r) || x.r.length !== 3) throw bad('each sample needs 3 replicate readings');
      return { n: x.n, c: x.c, r: x.r.map((v) => cell(v, 'reading')), l: cell(x.l, 'label value') };
    }),
  };
}

function sanitizeName(n) {
  if (typeof n !== 'string' || !n.trim() || n.length > 60) throw bad('name must be 1-60 characters');
  return n.trim();
}
module.exports = { sanitizeState, sanitizeName };
