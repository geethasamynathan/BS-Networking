# LabAssist — Equipment Fault Desk (v1.0.0)

Static HTML, CSS and JavaScript application with simulated tickets. No server-side database, npm install or Docker is required. Local storage is browser-specific and not a shared fault register. Node.js 20+ and Python 3 are recommended.

## Run locally (Windows CMD or PowerShell)
From this extracted folder:
```bat
py -m http.server 8000 --bind 127.0.0.1 --directory site
```
If py is unavailable use python; on Linux/macOS use python3. Open http://localhost:8000/. Ctrl+C stops server. Do not double-click index.html because the release JSON may fail under file://.

Open a second terminal at the same folder:
```bat
node --test tests/tickets.test.js
curl.exe -f http://localhost:8000/health.json
curl.exe -f http://localhost:8000/version.json
```
On Linux/macOS use curl.

## Expected baseline
Reset demo if browser has previous data. 6 tickets, 4 open, 2 resolved, release 1.0.0. Category Network and search Wi-Fi yields L103. Clear both filters. Create a High priority Computers ticket "Mouse broken" at Lab B: L107 appears and totals become 7/5/2. Refresh: the ticket persists. Mark L107 resolved: 7/4/3; reopen: 7/5/2. Reset restores 6/4/2. Blank fields are rejected. Six tests pass. Health JSON is a static reachability marker, not a server-side health check.

## GitHub Actions workflow inputs
Only site/ contents are deployable; tests and README stay in the repo. Stage site/ and stamp version.json with release version and unique build/commit ID, archive with index.html at root, calculate SHA-256 and publish GitHub Actions artifact. Use the exact ZIP through deployment and rollback. Students build their Terraform AzureRM configuration with remote Azure Blob state, GitHub Actions workflow, setup, deployment and SRE scripts. No credentials are included. V2 change requirements are in the assignment document; not implemented in v1.
