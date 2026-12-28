# LightWatch V1 – local run and validation

Static HTML/CSS/JavaScript application for a fictional streetlight maintenance desk.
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

Requires Python 3 and Node.js 20+. On Linux/macOS replace py with python3.
Open http://127.0.0.1:8000/ and keep the server running; stop with Ctrl+C.
Do not open index.html via file://.

## V1 acceptance
- Confirm release shows 1.0.0 / local-starter and empty counts.
- Report SL-101, North, Not working, "Light stays off after dusk".
- Try another active report for SL-101 with different case; it must be rejected.
- Submit SL-102 in the same zone. Resolve SL-101 and submit a new report for SL-101.
- Filter Open and Resolved; refresh to verify persistence. The totals cover all records.
- Open /health.json and /version.json; both should return HTTP 200 and valid JSON.
- Capture evidence that all seven Node unit tests passed.

## Structure
- site/: web root (index.html, styles.css, logic.js, app.js, health.json, version.json).
- tests/: Node built-in test runner tests; not part of the published web root.
- README.md: local execution procedure.

The GitHub Actions, Terraform and deployment scripts are assignment tasks, intentionally
not supplied. Follow the separate student brief for Azure V1 and V2 deployment.
