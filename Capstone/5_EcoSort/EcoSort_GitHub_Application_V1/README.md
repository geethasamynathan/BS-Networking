# EcoSort V1 – local run and validation

Static HTML/CSS/JavaScript application for a fictional recycling intake facility.
No backend, database, npm installation or Docker is required. Synthetic data only.
Browser localStorage is per browser and origin, not shared with other users or sites.

## Windows CMD

Extract the ZIP and open CMD in the extracted folder.

```cmd
py --version
node --version
node --test tests/logic.test.js
py -m http.server 8000 --bind 127.0.0.1 --directory site
```

Requires Python 3 and Node.js 20+. On Linux/macOS use python3 in place of py.
Open http://127.0.0.1:8000/ and keep the server running; stop with Ctrl+C.
Do not open index.html via file://.

## V1 acceptance
- Confirm release 1.0.0 / local-starter and empty totals.
- Register RB-101, Paper, 25.50 kg. Try the same ID in lowercase; reject the duplicate.
- Register RB-102, Plastic, 10.25 kg. Total weight should be 35.75 kg.
- Mark RB-101 processed and try to register its ID again (must reject).
- Filter Pending and Processed; refresh to verify persistence. Totals cover all records.
- Verify invalid weights (zero, negative, more than 1000 kg) are rejected.
- Open /health.json and /version.json; both should return HTTP 200 and valid JSON.
- Run all seven unit tests and capture results.

## Structure
- site/: web root (index.html, styles.css, logic.js, app.js, health.json, version.json).
- tests/: Node built-in test runner tests; not published to web root.
- README.md: local execution procedure.

Terraform, GitHub Actions workflow and deployment scripts are student assignment
tasks, intentionally not supplied. Follow the separate brief for V1 and V2.
