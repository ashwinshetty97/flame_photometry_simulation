const express = require('express');
const store = require('./store');
const { calculate } = require('./calc');
const { sanitizeState, sanitizeName } = require('./validate');

const r = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const notFound = () => Object.assign(new Error('Run not found'), { status: 404 });
// results are a snapshot; a run with fewer than 2 usable standards is still saved without them
const tryCalc = (state) => { try { return calculate(state); } catch { return null; } };

// Anonymous per-browser id (sent by public/js/api.js) - keeps visitors' runs separate on a public site
const owner = (req, res, next) => {
  const id = req.get('X-Client-Id');
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return next(Object.assign(new Error('Missing or invalid X-Client-Id'), { status: 400 }));
  req.owner = id.toLowerCase(); next();
};

r.get('/health', (req, res) => res.json({ ok: true }));

// Stateless calculation (same maths as the Results tab)
r.post('/calculate', wrap(async (req, res) => res.json(calculate(sanitizeState(req.body.state)))));

r.use('/runs', owner);
r.get('/runs', wrap(async (req, res) => res.json(await store.list(req.owner))));
r.get('/runs/:id', wrap(async (req, res) => {
  const run = await store.get(req.params.id, req.owner); if (!run) throw notFound(); res.json(run);
}));
r.post('/runs', wrap(async (req, res) => {
  const name = sanitizeName(req.body.name), state = sanitizeState(req.body.state);
  res.status(201).json(await store.create(req.owner, name, state, tryCalc(state)));
}));
r.put('/runs/:id', wrap(async (req, res) => {
  const name = sanitizeName(req.body.name), state = sanitizeState(req.body.state);
  const run = await store.update(req.params.id, req.owner, name, state, tryCalc(state)); if (!run) throw notFound(); res.json(run);
}));
r.delete('/runs/:id', wrap(async (req, res) => {
  if (!(await store.remove(req.params.id, req.owner))) throw notFound(); res.status(204).end();
}));

module.exports = r;
