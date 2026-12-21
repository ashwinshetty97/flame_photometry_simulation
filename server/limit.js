// Minimal in-memory rate limiter for write requests (per IP, fixed window).
module.exports = function limiter(max = +process.env.RATE_LIMIT || 60, windowMs = 60000) {
  const hits = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.reset < now) hits.delete(k); }, windowMs).unref();
  return (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') return next();
    const now = Date.now(); let h = hits.get(req.ip);
    if (!h || h.reset < now) { h = { n: 0, reset: now + windowMs }; hits.set(req.ip, h); }
    if (++h.n > max) { res.set('Retry-After', Math.ceil((h.reset - now) / 1000)); return res.status(429).json({ error: 'Too many requests - slow down' }); }
    next();
  };
};
