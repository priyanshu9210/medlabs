# MEDLABS v1.0.0 | Private preview

With Node.js 24 installed, open a terminal in the folder containing package.json.

**From Git** run the following commands in order.

```sh
npm ci
npm run build
npm run package
npm test
npm start
```

**From the packaged ZIP** run **npm start** and open **http://127.0.0.1:3020/** on the same computer. The packaged ZIP includes the compiled site in dist/server. Starting it requires no dependency installation or internet connection. Stop with Ctrl+C. Every run uses a new in-memory SQLite database and temporary branch keys.

Use only the built-in examples. The two branches, their hours and illustrated frontage are presentation material.

## Walkthrough

1. Choose a branch and open Our pharmacies. Try the branch disclosures and stock list. Search for 500. The branches have different practice stock. A dash means no verified price has been supplied. Try Print and CSV.
2. Under Medicines, choose Prescription review. Open the one-hour session. Tick the practice prescription, choose collection or delivery and save. The attachment is a preset scenario. No real file is accepted.
3. Open http://127.0.0.1:3020/staff/ in a second tab in the same browser profile. Select the matching branch. Paste that branch’s temporary key from the running terminal. Start review, choose an outcome and close the request. Refresh Account in the first tab.
4. In Staff, prepare a draft, validate and publish. The public snapshot stays available during edits. Lock the console afterwards. Both practice lists are initially published through these same transitions at local startup. Set EMPTY_STOCK=1 before starting to try an empty publication history.
5. Guests can ask about availability under Medicines and discuss a preset symptom under Healthcare. Private sessions can request a lab time. No booking, message, order, payment or medical advice leaves this computer.

## Rebuild and verification

Use npm ci, npm run build, npm run package and npm test in sequence. Run npm start after repackaging. For the browser tests, start a fresh server, set CHROME to your Chromium executable and BRANCH_KEY to the temporary Karnal key in the test shell, then run node scripts/flows.mjs. The optional screenshot tool uses Python Playwright. Run npm run standees with CHROME and Poppler pdftoppm installed to regenerate the PDFs and decode their QR codes. The four finished prints are in print. Keep the preview on loopback.

See CHECKLIST.md for design decisions, test coverage and launch prerequisites. Screenshots are included in the packaged ZIP only. See docs/HANDOVER.md for the baseline and review scope.
