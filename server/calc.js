// Server-side version of the Results-tab maths (mirrors public/js/views.js).
const NA = 22.99 / 58.44; // sodium fraction in NaCl

const ok = (x) => x !== '' && x !== null && Number.isFinite(+x);
const avg = (a) => a.reduce((p, c) => p + c, 0) / a.length;

function fit(std) {
  const p = std.filter((a) => ok(a[0]) && ok(a[1])).map((a) => [+a[0], +a[1]]);
  if (p.length < 2) return null;
  const mx = avg(p.map((a) => a[0])), my = avg(p.map((a) => a[1]));
  let xy = 0, xx = 0, yy = 0;
  for (const [x, y] of p) { xy += (x - mx) * (y - my); xx += (x - mx) ** 2; yy += (y - my) ** 2; }
  if (!xx) return null;
  const m = xy / xx;
  return { m, b: my - m * mx, r2: yy ? (xy * xy) / (xx * yy) : 1 };
}

const mean = (r) => {
  const v = r.filter(ok).map(Number);
  return v.length ? avg(v) : NaN;
};

function calculate(state) {
  const F = fit(state.std);
  if (!F) throw Object.assign(new Error('Need at least two standard readings'), { status: 400 });
  const df = (state.sv + state.wv) / state.sv;
  const stockMgPerMl = state.stock * 10; // g/100 mL -> mg/mL
  const samples = state.smp.map((s) => {
    const r = mean(s.r);
    const V = (r - F.b) / F.m;                 // equivalent stock volume (mL)
    const c1 = (V * stockMgPerMl) / state.flask; // NaCl in measured solution (mg/mL)
    const c2 = c1 * df;                          // NaCl in undiluted sample (mg/mL)
    const na = c2 * NA;                          // Na (mg/mL)
    const out = { name: s.n, meanReading: r, equivalentVolume: V, naclMeasured: c1, naclSample: c2,
      naMgPerMl: na, naMgPer100ml: na * 100, naMgPerServing: na * state.serv };
    if (ok(s.l) && +s.l > 0) out.differenceFromLabelPct = ((na * 100 - s.l) / s.l) * 100;
    return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, typeof v === 'number' && !Number.isFinite(v) ? null : v]));
  });
  return { fit: F, dilutionFactor: df, servingMl: state.serv, samples };
}

module.exports = { calculate, fit, mean, NA };
