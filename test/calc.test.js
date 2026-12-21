const test = require('node:test');
const assert = require('node:assert');
const { calculate, NA } = require('../server/calc');

test('perfect line gives the hand-calculated sodium', () => {
  const state = { stock: 2.5, flask: 25, sv: 10, wv: 90, serv: 200,
    std: [[0, 0], [2, 20], [4, 40], [10, 100]],
    smp: [{ n: 'T', c: '#aabbcc', r: [4, 4, 4], l: 157.36 }] };
  const out = calculate(state).samples[0];
  assert.ok(Math.abs(out.equivalentVolume - 0.4) < 1e-9);        // 4 / slope 10
  assert.ok(Math.abs(out.naMgPer100ml - 4 * NA * 100) < 1e-6);   // 0.4 mg/mL x DF10 x Na fraction
  assert.ok(Math.abs(out.differenceFromLabelPct) < 0.1);
});

test('needs two standards', () => {
  assert.throws(() => calculate({ std: [[0, 0]], smp: [] }), /two standard/);
});
