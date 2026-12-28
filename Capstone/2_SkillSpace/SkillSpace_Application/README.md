# SkillSpace — student starter v1.0.0

A static HTML/CSS/JavaScript campus-workshop demo. No database, npm install, Docker or Azure account is required for local execution. Node.js 20+ and Python 3 are recommended.

## Windows local execution (CMD or PowerShell)
Extract this folder. Open a terminal in SkillSpace_Application.
```bat
py -m http.server 8000 --bind 127.0.0.1 --directory site
```
If the py launcher is unavailable, use python instead. Open http://localhost:8000/ in a browser. Ctrl+C stops the server. Do not double-click index.html because the release JSON request may fail under file://.
Use another terminal:
```bat
node --test tests/workshops.test.js
curl.exe -f http://localhost:8000/health.json
curl.exe -f http://localhost:8000/version.json
```
Linux/macOS: python3 instead of py; curl instead of curl.exe.

## Expected baseline
6 workshops, 40 seats, 0 reservations. Select Technology and search Azure: W101 only. Reserve W101: 39 total seats, 1 reservation. Refresh: reservation persists. Cancel: 40 seats. W105 is sold out and disabled. Reset clears local demo state. Release 1.0.0. Tests pass. Health JSON is a static reachability marker, not an application backend health check.

## GitHub Actions workflow inputs
Only site/ contents are deployable. tests/ and README.md remain in the repository. The GitHub Actions packaging job should stamp site/version.json in the staged artifact with the release version and unique build/commit ID before packaging. Do not modify the source tree as a CI side effect. Publish the ZIP and SHA-256 via GitHub Actions artifacts; deploy the exact downloaded artifact. Build a ZIP with index.html at its root. Keep the same artifact through upload, deployment and rollback. No cloud credentials belong in this project. Students create their own IaC, .github/workflows/ci-cd.yml (GitHub Actions), service setup, monitoring and release scripts as specified separately.
