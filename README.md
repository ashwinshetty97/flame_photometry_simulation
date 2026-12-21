# Sodium by Flame Photometry – simulation web app (CM211IA PBL)

Interactive simulation: sample set-up, standard preparation, sample dilution, calibration graph (step by step) with a live flame, and the sodium calculation. An Express backend serves the app and lets you save and reload experiment runs.

## Run
    npm install
    npm start          # http://localhost:3000   (PORT=4000 npm start to change)
    npm test

    npm run build:single   # one self-contained HTML file in dist/ (no backend, no Save/Load)

Needs Node 18+. If the backend is offline the simulation still works; only Save/Load needs it.

## Calibration graph controls (tab 4)
- **Zoom in / Zoom out / Reset view** buttons; drag to pan; Ctrl + scroll (or trackpad pinch) to zoom at the cursor.
- **Fit samples** zooms to the buttermilk/ORS points so close-together samples separate.
- **Extrapolate** zooms to the samples, shows every sample at once, continues the calibration line as a dashed extrapolation, and projects each reading onto the volume axis.
- Point labels search outwards for a free spot (with a leader line); the volume tags sit under the axis in stacked rows, so nothing overlaps at any zoom level.

## API
| Method | Path | What it does |
|---|---|---|
| GET | /api/health | liveness check |
| POST | /api/calculate | `{state}` → calibration fit + sodium per sample |
| GET | /api/runs | list saved runs |
| POST | /api/runs | `{name, state}` → save a run (results snapshot stored too) |
| GET / PUT / DELETE | /api/runs/:id | read, replace, remove one run |

Runs are stored in `data/runs.json` (created on first save).

## Calculation (same in `public/js/views.js` and `server/calc.js`)
1. Least-squares line through the standards: reading = m·V + b (V = mL of stock)
2. Equivalent volume V = (mean reading − b) / m
3. NaCl in measured solution = V × stock (mg/mL) ÷ flask volume
4. × dilution factor (sample + water) ÷ sample → NaCl in the original sample
5. × 22.99/58.44 → sodium in mg/mL, mg/100 mL and mg per serving

The readings in `public/js/state.js` are demo values – replace them with your lab readings.

## Notes for public hosting
- Saved runs are private to each browser (anonymous id kept in localStorage); max 50 runs per browser, and write requests are rate-limited (60/min per IP). Set `MAX_RUNS` / `RATE_LIMIT` to change these.
- On free hosts the disk is usually wiped on restart or redeploy, so saved runs may disappear. The simulation itself is unaffected.
- `GET /api/health` is available for platform health checks. `PORT` is read from the environment.
