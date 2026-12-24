# Contact Data QC Tool (Stage 1)

Static, client-side build of the QC rule engine. Files are parsed in the browser; no contact data is uploaded or stored.

## Files
- `index.html` – UI (entry point; must stay named `index.html`, lowercase)
- `engine.js` – rule engine (31 implemented SOP rules, see QC_Rule_Inventory workbook)
- `app.js` – upload, results table, filters, export
- `vendor/xlsx.full.min.js` – SheetJS 0.18.5 (Apache-2.0), bundled so no third-party CDN is needed
- `test_engine.js` – quick Node check: `node test_engine.js`

## Host on Bitbucket Cloud
1. Create a repository named exactly `<workspaceID>.bitbucket.io` (workspace ID must be DNS-safe: no underscores).
2. Push these files to the repository root on the main branch.
3. Open `https://<workspaceID>.bitbucket.io`.

Notes: one bitbucket.io site per workspace; the site is publicly reachable by URL even if the repository is private; Bitbucket injects an analytics script (rum.js). To keep the tool separate from other sites, put it in a subfolder (e.g. `/qc/`) – each subfolder with an `index.html` is served at `https://<workspaceID>.bitbucket.io/qc/`.

## Limits of this stage
Only deterministic formatting/consistency rules run. Source-dependent rules (address selection, 500 km, identity match, live LinkedIn/phone/email checks, AI-assisted rules) and the Backendless/Vercel back end are not included.

## Login
Default sign-in: ID `qcadmin`, password `Qc@2026!change`.
To change it: `node make-credentials.js <id> <new-password>` and commit the regenerated `auth-config.js` (it stores a salted SHA-256 hash, not the password).

**Security limit:** this is a browser-side gate only. All files, including the rule engine, are still downloadable by anyone with the URL, and a hash can be brute-forced offline if the password is weak. Do not treat it as protection for sensitive data. Real authentication needs the Backendless/Vercel back end with server-side checks.
