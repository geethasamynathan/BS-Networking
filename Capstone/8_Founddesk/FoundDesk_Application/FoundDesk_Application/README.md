# FoundDesk — Campus Lost & Found (v1.0.0)

Static HTML, CSS and JavaScript demo. No database, npm install or Docker required. Browser-local storage is not a shared production lost-and-found register. Use fictional item descriptions only. Python 3 and Node.js 20+ recommended.

## Run locally
Open CMD or PowerShell in the extracted application folder.
```bat
py -m http.server 8000 --bind 127.0.0.1 --directory site
```
If py is unavailable use python; Linux/macOS use python3. Open http://localhost:8000/. Ctrl+C stops the server. Do not open index.html via file:// because version JSON uses HTTP.
From another terminal:
```bat
node --test tests/items.test.js
curl.exe -f http://localhost:8000/health.json
curl.exe -f http://localhost:8000/version.json
```
Linux/macOS use curl.

## Initial acceptance
Reset if using a previous browser session. Six items, four unclaimed, two returned; version 1.0.0. Filter Stationery + search Library: F101 only. Clear filters. Register "Blue water bottle", Library, Accessories, 2026-12-28: F107, counts 7/5/2. Refresh preserves record. Mark F107 returned: 7/4/3; undo: 7/5/2. Reset: 6/4/2. Blank fields or invalid calendar date rejected. Six Node tests pass. The health JSON indicates static reachability, not a backend health check.

## GitHub Actions and deployment
Only site/ contents are deployable; tests/ and README stay in Git. Stamp staged version.json with version/build/commit ID, ZIP site contents with index.html at root, compute SHA-256 and publish an Actions artifact. Deploy and roll back using exact artifact. Students author Terraform configuration, AzureRM remote backend, GitHub Actions CI/CD, deployment and SRE scripts. V2 review-due filter and aging summary are deliberately absent — see assignment.
