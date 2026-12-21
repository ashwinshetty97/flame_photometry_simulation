// Builds ONE self-contained HTML file (no backend, no Save/Load bar) from public/ - handy for sharing or static hosting.
//   npm run build:single            -> dist/sodium-flame-photometry-sim.html
//   node scripts/build-single.js out.html
const fs = require('fs');
const path = require('path');

const pub = path.join(__dirname, '..', 'public');
const out = process.argv[2] || path.join(__dirname, '..', 'dist', 'sodium-flame-photometry-sim.html');
const read = (f) => fs.readFileSync(path.join(pub, f), 'utf8').trim();

let html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
html = html
  .replace('<link rel="stylesheet" href="css/style.css">', () => `<style>\n${read('css/style.css')}\n</style>`)
  .replace(/<div class="tools">[\s\S]*?<\/div>/, '')                       // Save/Load needs the backend
  .replace(/<script src="js\/api\.js"><\/script>/, '')
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (m, f) => `<script>\n${read(f).replace('refreshRuns();', '')}\n</script>`)
  .replace('</title>', () => `</title>\n<meta name="claude:search" content="Interactive chemistry simulation of sodium estimation by flame photometry. Prepare NaCl standards and dilute buttermilk and ORS samples in animated beakers, enter photometer readings, build the calibration graph step by step with zoom and extrapolation, watch a flame react to each reading and get sodium in mg. Also called a flame photometer lab or calibration curve simulator.">`);

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Wrote ${out} (${(html.length / 1024).toFixed(1)} KB)`);
