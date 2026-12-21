const express = require('express');
const path = require('path');
const routes = require('./routes');
const limiter = require('./limit');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // correct client IP behind Render/Railway/Fly proxies
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    // inline handlers/styles are used by the simulation, so 'unsafe-inline' is needed; everything else stays on this origin
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
  });
  next();
});
app.use('/api', limiter());

app.use('/api', routes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Server error' : err.message });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => console.log(`Sodium simulation running at http://localhost:${port}`));
  process.on('SIGTERM', () => server.close(() => process.exit(0))); // clean stop on hosting platforms
}
module.exports = app;
