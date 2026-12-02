# Nachiyar Construction – Site Management & Accounts (v276)

> **ADMIN BUILD.** Behaves exactly like the published app: the role comes from the Claude runtime (artifact editor = Admin). Locally you are the "Local Admin" (all screens incl. Users, Approval routing, Activity Log, Masters, Backup).
> The matching **LIMITED USER** build is a separate zip (`nachiyar_limited_user_project.zip`).

Single-page web app for a construction company (Madurai): purchase vouchers, vendor ledger, labour & contractor payments, client billing, site progress, quotations, Price List → Client Price List → Site Material Plan, Design Catalogue / Brand Library, approvals, chat, attendance, reports, AI helpers.

* **Languages:** JavaScript (≈2 MB, no framework, no build tooling beyond file concatenation), HTML, CSS. UI text is English/Tamil.
* **Storage:** a document database (JSON documents). Inside Claude it is the artifact database; locally it is emulated in your browser.
* **Dependencies:** none to install. (`package.json` has no dependencies – Node ≥ 18 is only used to concatenate files and serve them.) Optional libraries (pdf.js, jsPDF, SheetJS) are loaded from the cdnjs CDN on demand.
* **No `.env` secrets** – see `.env.example` (only `PORT`).
* **No SQL schema** – see `docs/DATABASE.md` for every collection and document shape.


## 0. FULL-STACK EDITION (read first)

This edition adds a **real backend** so the app runs fully outside Claude, with sign-in, shared data and live updates between users.

```
 Browser (dist/index.html + app.js)  ──  window.claude.use('db' | 'user' | 'assets' | 'downloads')
        │   implemented by client/claude-client.js
        ▼  HTTP  /api/*   +  Server-Sent Events /api/events (live refresh)
 Node server (server/index.js)  ──  server/auth.js (token sign-in, roles)  ──  server/store.js (documents)
        ▼
 data/db.json (all documents)  +  data/assets/ (uploaded photos / PDFs)
```

| File | Role |
|---|---|
| `server/index.js` | HTTP server: serves `dist/`, REST document API, SSE, uploads, first-run seed of the Brand Library |
| `server/store.js` | Document database (`collection → docId → JSON`), where/orderBy/limit, atomic save to `db.json` |
| `server/auth.js` | Reads `USERS` from `.env`, checks tokens, server-side write rules (only admin changes `invites` and `access/perms`; viewers are read-only) |
| `client/claude-client.js` | Browser side of the API; shows the token sign-in box; same interface the app already uses |
| `test/api.test.js` | `npm test` – API + permission checks |
| `docs/API.md` | Every endpoint |

**Run (in order)**
1. Node 18+ (tested on Node 22). No `npm install` – there are no dependencies.
2. `cp .env.example .env` and **change the tokens** in `USERS` (format `id:Name:token:role`, roles `admin | user | viewer`).
3. `npm test` → `API tests passed`.
4. `npm start` → builds and starts **http://localhost:5173**. Sign in with a token. Admin token = full app; `user` token = Limited user (no Users / Approval routing / Activity Log); `viewer` = read-only.
5. Data is saved in `data/db.json`; photos in `data/assets/`. **Back up the `data/` folder.** Stop the server with Ctrl+C (it flushes to disk).
6. `npm run local` (optional) – the old browser-only mode (localStorage, no backend) at http://localhost:5173/local.html.

**Important limits of this backend**
* Storage is one JSON file held in memory – fine for one company and thousands of vouchers; for very large photo volume or many concurrent editors move to a real database.
* Sign-in is simple shared tokens over HTTP. If you put it on the internet, put it behind **HTTPS** (reverse proxy such as Caddy/nginx) and use long random tokens.
* The app's own permission map (`access/perms`) is still enforced in the browser; the server adds only the two rules above plus the viewer read-only rule.
* **AI (rate-list reader, bill scanner, Site AI, suggestions) and voice dictation still need the Claude runtime** – this backend does not include an AI service. Those buttons show "not available".
* This is a new backend written for local/self-hosting. Your real Claude-hosted data is not migrated automatically; export from the app (Backup) and import via the app screens or by writing documents through the API.

## 1. Folder structure

```
nachiyar-site-accounts/
├─ package.json            scripts: build / check / start / serve  (no dependencies)
├─ .env.example            PORT only
├─ .gitignore
├─ README.md               this file
├─ scripts/
│  ├─ build.js             concatenates src/ -> dist/  and verifies it equals reference/
│  └─ serve.js             dependency-free static server (+ /api/seed)
├─ server/                 index.js  store.js  auth.js   (backend)
├─ client/                 claude-client.js              (browser ↔ backend)
├─ test/                   api.test.js
├─ data/                   created at run time: db.json + assets/
├─ dev/
│  └─ claude-shim.js       browser-only stand-in (npm run local)
├─ src/
│  ├─ index.template.html  page skeleton (header, nav, #view …) with 2 placeholders
│  ├─ styles/              5 CSS files (base + 4 look/skin layers) – concatenated in name order
│  └─ modules/             96 JS files, one per section of the app, concatenated in name order
│     ├─ _header.js        opens the wrapper  (()=>{'use strict';
│     ├─ 000-data.js … 095-start.js
│     └─ _footer.js        closes the wrapper })();
├─ seed/dclib/             23 Brand Library seed documents (lbseed08..30.json)
├─ docs/
│  ├─ DATABASE.md          collections + document shapes + access rules
│  └─ ACTIONS.md           every button/action name (data-act) per module file
├─ reference/
│  └─ nachiyar_voucher_app_v276.html.txt   the exact published single-file app (build is verified against it)
└─ dist/                   build output (generated)
   ├─ index.html + app.js + styles.css + claude-shim.js + seed.json   (OPEN THIS – multi-file, works with Live Server)
   └─ nachiyar_voucher_app.html        single file = the published app (Claude runtime only)
```

## 2. Setup and run (in order)

1. Install **Node.js 18 or newer** (`node -v`). Nothing else – no `npm install` needed.
2. Open the folder in VS Code (`code nachiyar-site-accounts`).
3. `cp .env.example .env` (optional – only changes the port).
4. `npm run check` → must print `OK build output is byte-identical to the published app`.
5. `npm start` → builds `dist/` and serves **http://localhost:5173** (login-free; you are a local Admin).
6. Edit any file in `src/modules/` or `src/styles/`, run `npm start` again (or `npm run build`) and refresh.

Other commands: `npm run build` (build only), `npm run serve` (serve existing dist), `node scripts/build.js --check` (verify only).

## 3. IMPORTANT – what runs where

The real app runs inside Claude as a published artifact and uses Claude's runtime (`window.claude.use(...)`): shared database, sign-in/roles, file download, asset (photo/PDF) storage, **AI (`sample`) and voice dictation**.

| Feature | Inside Claude | Local copy (this project) |
|---|---|---|
| All screens, calculators, PDFs, reports | yes | yes |
| Database | shared, live, multi-user | **browser localStorage only**, one browser, one user (Admin) |
| Users / roles / invites | real | fake local Admin |
| Photo / PDF uploads | asset store | stored as data-URLs in localStorage (small files) |
| AI features (rate-list reader, bill scanner, Site AI, suggestions) | yes (members of the owner's Claude org) | **not available** |
| Voice input | yes | browser fallback only if the browser supports it |
| Your real data (vouchers, clients, prices, photos) | in the Claude database | **not in these files** – only the 23 seed library links are included |

To move real data you would export from the app (Backup / Reports) and import it; to run it as a real multi-user product outside Claude you must replace `dev/claude-shim.js` with a real backend that provides the same `db` API (`collection().doc().get/set/update/delete/onSnapshot`, `orderBy`, `where`, `limit`).

## 4. How the code is organised and how modules connect

* **One shared scope.** All files are concatenated inside one function, so every function/constant is visible to every other file. Order matters for `const`/`let` (function declarations hoist). File names start with a 3-digit number: `000-data.js` (constants, tab lists, defaults) → `001-helpers.js` (`$`, `E`, `R` money, `num`, `note`, `dlg`, `cf`…) → feature modules → `095-start.js` (boot).
* **State** is one object `S` (current tab, loaded collections `S.V` vouchers, `S.po`, `S.cl`, `S.ls`…, role `S.role`, db handle `S.db`).
* **Boot (`095-start.js` → `start()`):** gets `db`, `user`, `downloads`, `assets`, `sample`, `dictation` from `claude.use`, determines role (Admin / Limited user / View only), wraps `S.db` with permission gate + audit log, then opens live `onSnapshot` listeners for each collection. Each snapshot updates `S.*` and re-draws the current tab.
* **Navigation:** tab ids are listed in `ALLT` (`000-data.js`); the bottom nav / side menu is built by `nav()`; `go(tab)` → `render()` → per-tab view function (`vHome`, `vList`, `vLabour`, …). Which tabs a person sees is controlled by the permission map (`access/perms`).
* **Events:** a single delegated click/change/input router reads `data-act` on the clicked element and calls the handler. See `docs/ACTIONS.md`.
* **Dialogs:** `dlg(html)` shows a modal and resolves with the input values (null on cancel); `cf(msg)` confirm; `note(msg)` toast.
* **PDF/Share:** an in-page PDF builder (`Pdf`, `pdfShow`) produces printable PDFs and WhatsApp-ready text; no print dialog.
* **Money chain (Price List flow):** `plist` (Price List, per package) → `cpl` (Client Price List: pick products & variants, print per category) → `msp` (Site Material Plan: package vs client selection, variations, client approval, upload to site, purchase tracking).
* **Purchases:** `vouchers` (with `pays[]`) feed Vendor Ledger, Day Book, Reports, Dashboard and the Accounts ledger; PO → voucher; AI bill scanner pre-fills a voucher from a bill photo.

## 5. Modules (96 source files)

| # | File | Section |
|---|---|---|
| 000 | `src/modules/000-data.js` | DATA |
| 001 | `src/modules/001-helpers.js` | HELPERS |
| 002 | `src/modules/002-dialogs.js` | DIALOGS |
| 003 | `src/modules/003-combo-boxes.js` | COMBO BOXES |
| 004 | `src/modules/004-nav.js` | NAV |
| 005 | `src/modules/005-settings-layout.js` | SETTINGS / LAYOUT |
| 006 | `src/modules/006-material-calculator.js` | MATERIAL CALCULATOR |
| 007 | `src/modules/007-dashboard.js` | DASHBOARD |
| 008 | `src/modules/008-access-control-approvals.js` | ACCESS CONTROL & APPROVALS |
| 009 | `src/modules/009-drawing-approvals-design-technical-client.js` | DRAWING APPROVALS (design -> technical -> client) |
| 010 | `src/modules/010-in-app-pdf-viewer-pdf-js-works-on-iphone-where-i.js` | In-app PDF viewer (pdf.js, works on iPhone where iframes show blank) |
| 011 | `src/modules/011-ai-quick-check-of-a-drawing-dimensions-missing-i.js` | AI quick check of a drawing (dimensions, missing items, wrong things) |
| 012 | `src/modules/012-markup-tool-draw-circle-arrow-write-on-a-drawing.js` | Markup tool: draw / circle / arrow / write on a drawing, attach it and send back to staff |
| 013 | `src/modules/013-client-expenses-paid-by-us-claimed-back-from-cli.js` | CLIENT EXPENSES (paid by us, claimed back from client – not in sales bill) |
| 014 | `src/modules/014-direct-expenses-paid-on-the-spot.js` | DIRECT EXPENSES (paid on the spot) |
| 015 | `src/modules/015-site-name-location-everywhere-auto.js` | Site name + location everywhere (auto) |
| 016 | `src/modules/016-site-display-picture-dp.js` | Site display picture (DP) |
| 017 | `src/modules/017-approval-inbox-photos-in-view-ask-reply.js` | Approval inbox: photos in View + Ask / Reply |
| 018 | `src/modules/018-purchase-orders.js` | PURCHASE ORDERS |
| 019 | `src/modules/019-expense-petrol-claims.js` | EXPENSE & PETROL CLAIMS |
| 020 | `src/modules/020-v105-submissions-register-claim-drafts.js` | v105: submissions register + claim drafts |
| 021 | `src/modules/021-labour.js` | LABOUR |
| 022 | `src/modules/022-weekly-salary-contractor-wise-one-advance-for-al.js` | Weekly salary: contractor-wise (one advance for all sites) |
| 023 | `src/modules/023-site-wise-attendance-sheet-contractor-week.js` | Site-wise attendance sheet (contractor, week) |
| 024 | `src/modules/024-contractors-stage-wise.js` | CONTRACTORS (stage-wise) |
| 025 | `src/modules/025-sites-drawings-specifications-full-site-view.js` | SITES: drawings, specifications, full site view |
| 026 | `src/modules/026-client-daily-work-report-approval-whatsapp.js` | CLIENT DAILY WORK REPORT (approval + WhatsApp) |
| 027 | `src/modules/027-dashboard-operations-all-modules.js` | DASHBOARD – OPERATIONS (all modules) |
| 028 | `src/modules/028-dashboard-charts-sales-purchase-expense.js` | Dashboard charts: sales, purchase, expense |
| 029 | `src/modules/029-my-day-daily-self-check-monthly-staff-star-ratin.js` | My Day (daily self-check) + Monthly staff star rating |
| 030 | `src/modules/030-one-tap-balances-client-vendor.js` | One-tap balances: client & vendor |
| 031 | `src/modules/031-daily-work-plan-v2-team-wise-plan-labour-confirm.js` | Daily Work Plan v2: team-wise plan -> labour confirmation -> start/done/cancel (with reason) -> client update |
| 032 | `src/modules/032-contacts.js` | CONTACTS |
| 033 | `src/modules/033-accounts-ledger-all-spending-in-one-place.js` | ACCOUNTS LEDGER (all spending in one place) |
| 034 | `src/modules/034-attendance-site-check-in-gps.js` | ATTENDANCE & SITE CHECK-IN (GPS) |
| 035 | `src/modules/035-notifications-bell.js` | NOTIFICATIONS (bell) |
| 036 | `src/modules/036-message-box-group-chats-direct-chats-approval-qu.js` | 💬 Message box: group chats, direct chats, approval questions and task messages in one place |
| 037 | `src/modules/037-tamil-panchangam-computed-for-madurai.js` | Tamil Panchangam (computed for Madurai) |
| 038 | `src/modules/038-reminder-schedule-box.js` | Reminder / schedule box |
| 039 | `src/modules/039-leave-permission-week-off.js` | LEAVE / PERMISSION / WEEK-OFF |
| 040 | `src/modules/040-voucher-list.js` | VOUCHER LIST |
| 041 | `src/modules/041-form.js` | FORM |
| 042 | `src/modules/042-photo-pipeline-validate-compress-safe-save-retry.js` | Photo pipeline: validate, compress, safe save, retry |
| 043 | `src/modules/043-pdf-built-in-the-page-no-print-dialog-needed.js` | PDF (built in the page – no print dialog needed) |
| 044 | `src/modules/044-share.js` | SHARE |
| 045 | `src/modules/045-ledger.js` | LEDGER |
| 046 | `src/modules/046-reports.js` | REPORTS |
| 047 | `src/modules/047-reports-hub.js` | REPORTS HUB |
| 048 | `src/modules/048-v76-client-billing-vendor-due-registers-timeline.js` | v76: client billing, vendor due, registers, timeline |
| 049 | `src/modules/049-v241-tiles-estimator-floor-wall-cutting-material.js` | v241: Tiles Estimator (floor / wall / cutting · material + labour · client-rate difference · labour bill · pur |
| 050 | `src/modules/050-v244-electrical-plumbing-work-quotation-sq-ft-ra.js` | v244: Electrical & Plumbing work quotation (sq.ft rate or point/piece rate · stage-wise payment · add-ons · te |
| 051 | `src/modules/051-v246-ready-to-bill-stage-complete-bill-intimatio.js` | v246: Ready-to-bill (stage complete → bill intimation) + Quick actions |
| 052 | `src/modules/052-v247-error-recovery.js` | v247: error recovery |
| 053 | `src/modules/053-v248-simple-mode-ask-bar-staff-suggestions.js` | v248: Simple mode + Ask bar + staff suggestions |
| 054 | `src/modules/054-v250-routine-repeating-tasks.js` | v250: Routine (repeating) tasks |
| 055 | `src/modules/055-v251-client-wise-project-collection-report.js` | v251: Client-wise project collection report |
| 056 | `src/modules/056-design-catalogue-site-wise-finishes-doors-tiles.js` | Design Catalogue (site-wise finishes: doors, tiles, colours, ceilings, fixtures …) |
| 057 | `src/modules/057-brand-library-shared-catalogue-storage-pdf-image.js` | Brand Library: shared catalogue storage (PDF / images / camera / links) → crop → site design |
| 058 | `src/modules/058-price-list-package-wise-common-for-all-sites.js` | Price List (package-wise, common for all sites) |
| 059 | `src/modules/059-site-material-plan-package-vs-client-selection-a.js` | Site Material Plan (package vs client selection → approvals → live on site) |
| 060 | `src/modules/060-client-price-list-custom-no-package-no-quantity.js` | Client Price List (custom, no package, no quantity – pick products & variants) |
| 061 | `src/modules/061-ai-helpers-for-price-list-1-read-supplier-rate-l.js` | AI helpers for Price List: (1) read supplier rate list photo / PDF → update rates, (2) suggest products for a  |
| 062 | `src/modules/062-ai-bill-scanner-for-the-purchase-voucher-photo-p.js` | AI bill scanner for the purchase voucher: photo / PDF of a shop bill → materials, qty, rate → review → fill th |
| 063 | `src/modules/063-zoho-books-import-invoices-payments-received-cli.js` | Zoho Books import: invoices + payments received -> Client billing |
| 064 | `src/modules/064-client-sales-flow-drawing-main-quotation-additio.js` | Client Sales Flow: drawing -> main quotation -> additional work / variants -> stage + split-up payments -> com |
| 065 | `src/modules/065-quotation-editor-add-items-one-by-one-item-list.js` | Quotation editor: add items one by one, item list, live total, numbered quotes |
| 066 | `src/modules/066-site-estimator-package-vs-client-extras-boq-labo.js` | Site Estimator (package vs client extras, BOQ, labour bill, profit) – admin only; data in sest/q_* |
| 067 | `src/modules/067-complaint-desk-client-labour-material-quality-sa.js` | Complaint Desk (client / labour / material / quality / safety complaints → assign → update → resolve → close) |
| 068 | `src/modules/068-client-requirements-provisions-tracker-client-as.js` | Client Requirements & Provisions Tracker – client asks (provisions, products, special work) mapped to construc |
| 069 | `src/modules/069-ai-copilot-photo-verification-odometer-bill-admi.js` | AI Copilot: photo verification (odometer / bill) + admin audit screen |
| 070 | `src/modules/070-quotations-message-maker-templates.js` | Quotations, message maker, templates |
| 071 | `src/modules/071-budget-planner-day-week-month.js` | Budget planner (day / week / month) |
| 072 | `src/modules/072-e-mail-approvals.js` | E-mail approvals |
| 073 | `src/modules/073-v77-indent-po-labour-attendance-photo-reminders.js` | v77: indent->PO, labour attendance, photo reminders |
| 074 | `src/modules/074-v79-payroll-day-book-p-l-invoice-leads-warranty.js` | v79: payroll, day book, P&L, invoice, leads, warranty |
| 075 | `src/modules/075-contractor-old-balance-brought-forward-from-clos.js` | Contractor old balance (brought forward from closed sites) |
| 076 | `src/modules/076-client-statement-of-accounts-all-clients-one-pag.js` | Client Statement of Accounts (all clients, one page) |
| 077 | `src/modules/077-v80-activity-log-retention-tds-company-details-p.js` | v80: activity log, retention/TDS, company details, payroll links |
| 078 | `src/modules/078-v81-vendor-bank-upi-details-upi-pay-bank-stateme.js` | v81: vendor bank/UPI details, UPI pay, bank statement import |
| 079 | `src/modules/079-new-menu-one-place-to-start-any-entry.js` | ➕ New menu: one place to start any entry |
| 080 | `src/modules/080-v83-site-ai.js` | v83: Site AI |
| 081 | `src/modules/081-v84-client-variations-extra-works.js` | v84: client variations / extra works |
| 082 | `src/modules/082-vastu-panchangam.js` | VASTU & PANCHANGAM |
| 083 | `src/modules/083-construction-guide-quick-design-svg-helpers.js` | CONSTRUCTION GUIDE & QUICK DESIGN – SVG helpers |
| 084 | `src/modules/084-civil-tools-calculators-site-tools.js` | CIVIL TOOLS (calculators + site tools) |
| 085 | `src/modules/085-quick-design-estimator-stair-headroom.js` | Quick Design: estimator + stair headroom |
| 086 | `src/modules/086-detailed-staircase-designer-straight-l-u.js` | Detailed staircase designer (straight / L / U) |
| 087 | `src/modules/087-extra-rates.js` | extra rates |
| 088 | `src/modules/088-compound-wall-plan-section.js` | compound wall: plan + section |
| 089 | `src/modules/089-room-elevation.js` | room elevation |
| 090 | `src/modules/090-wardrobe-designer.js` | wardrobe designer |
| 091 | `src/modules/091-setback-filling-finishing.js` | setback / filling / finishing |
| 092 | `src/modules/092-masters.js` | MASTERS |
| 093 | `src/modules/093-v158-group-meet-portal-video-link-attendance.js` | v158: Group meet portal (video link + attendance) |
| 094 | `src/modules/094-events.js` | EVENTS |
| 095 | `src/modules/095-start.js` | START |

## 6. Screens (tabs)

| Tab id | Screen |
|---|---|
| `elq` | ⚡ Elec & Plumbing Quote |
| `tiles` | 🔲 Tiles Estimator |
| `wplan` | 📋 Daily Work Plan |
| `myday` | 🎯 My Day & Rating |
| `creq` | 🎯 Client Requirements |
| `cmpl` | 🎧 Complaint Desk |
| `oexp` | 💵 Expenses |
| `cxe` | 🧾 Client Expenses |
| `subm` | 🗂 Submissions |
| `home` | 🏡 Home |
| `dash` | 📈 Dashboard |
| `list` | 📋 Vouchers |
| `form` | ➕ New |
| `po` | 🛒 Orders |
| `claims` | 💸 Claims |
| `labour` | 👷 Labour |
| `sites` | 🏗 Sites |
| `contacts` | 📇 Contacts |
| `accounts` | 💼 Accounts |
| `calc` | 🧮 Calculator |
| `compass` | 🧭 Compass |
| `tasks` | 📌 Tasks |
| `chat` | 💬 Chat |
| `meet` | 🎥 Group Meet |
| `req` | ✅ Requests |
| `ledger` | 🏪 Vendor Ledger |
| `report` | 📊 Reports |
| `masters` | ⚙️ Masters |
| `users` | 👥 Users |
| `calendar` | 📅 Calendar |
| `reminders` | ⏰ Reminders |
| `todo` | ☑️ To-Do |
| `notes` | 🗒 Notes |
| `gallery` | 🖼 Gallery |
| `draw` | ✏️ Drawing |
| `dcat` | 🎨 Design Catalogue |
| `plist` | 💰 Price List |
| `mplan` | 📋 Site Material Plan |
| `cplist` | 🧾 Client Price List |
| `convert` | 📐 Converter |
| `store` | 📦 Store Room |
| `checklist` | 📋 Checklist |
| `dwr` | 📣 Client Report |
| `attend` | 📍 Site Visits |
| `leave` | 🌴 Leave & OT |
| `appr` | 🔀 Approval routing |
| `wreq` | 📨 Work Requests |
| `inbox` | 🗂 Approval inbox |
| `cbill` | 💰 Client Billing |
| `sflow` | 🧭 Sales Flow |
| `estq` | 📐 Site Estimator |
| `aiaud` | 🛡 AI Copilot |
| `snag` | 🔧 Snag List |
| `safe` | 🦺 Safety Log |
| `eqp` | 🧰 Tools & Machinery |
| `docx` | 📁 Documents |
| `indent` | 📝 Material Indent |
| `pay` | 💵 Staff Payroll |
| `audit` | 🕵️ Activity Log |
| `bank` | 🏦 Bank & UPI |
| `ai` | 🤖 Site AI |
| `cvar` | 🔁 Variations & Extras |
| `lead` | 📞 Enquiries |
| `warr` | 🏠 Handover & Warranty |
| `capr` | ✅ Client Approvals |
| `quot` | 📝 Quotations |
| `bplan` | 💼 Budget Planner |
| `msgs` | ✉️ Message Maker |
| `tmpl` | 📋 Message Templates |
| `latt` | 🧑‍🏭 Labour Attendance |
| `vastu` | 🧭 Vastu & Panchangam |
| `cguide` | 📚 Construction Guide |
| `qdesign` | ✏️ Quick Design |
| `dpa` | ✅ Drawing Approvals |
| `ctools` | 🧰 Civil Tools |

## 7. What the buttons do (common patterns)

| Button / action | What happens |
|---|---|
| **➕ New / Add** | Opens a form (a `dlg` dialog or full form tab). Validates required fields, builds a JSON document with `id` + `ts` + `by`, then `S.db.collection(x).doc(id).set(doc)`. The live listener refreshes the list. Vouchers get the next number `NC-nnnn`. |
| **Edit (✏️)** | Re-opens the same form pre-filled; on OK calls `.set()` / `.update()` on the same document id. |
| **Delete (🗑)** | Asks `cf('…')` confirmation, then `.delete()` (or marks cancelled for vouchers/labour where history matters). Roles: Contributor cannot delete protected collections; View-only cannot write at all. |
| **Add payment** | Appends to the voucher's `pays[]` (date, amount, mode); balance = bill total − paid; vendor ledger and dashboards recompute. |
| **Approve / Reject / Ask** | Approval inbox routes a request (`access/appr` rules) to the approver; decision, comment and photos are stored on the request and a notification is raised. |
| **PDF / Share / WhatsApp** | Builds a PDF in the page, shows it in the viewer, then `downloads.save` or WhatsApp text share. |
| **Photo upload** | Validates, compresses, saves in chunks to `photos` (or assets), retries on failure. |
| **AI buttons (✨)** | Call `claude.use('sample')` with the text/image; result is shown for review and only saved when you press Apply. |
| **Backup / Export** | Downloads the selected collections as JSON/Excel. |

For the exact name of every button handler see `docs/ACTIONS.md` (797 action names, grouped by file).

## 8. Database

See `docs/DATABASE.md`. Seed data: `seed/dclib/*.json` (Brand Library). Local dev loads it automatically on first run.

## 9. Troubleshooting

* **Blank page** – open DevTools console; run `npm run check` to be sure the build matches the reference.
* **"Please sign in to claude.ai…"** – you opened `dist/nachiyar_voucher_app.html` directly (no runtime). Use `npm start` (it injects the local shim) instead.
* **Data vanished** – local data lives in the browser's localStorage (`nc:*` keys); clearing site data erases it.
* **AI says "not available"** – expected outside Claude.

## 10. VS Code

Open the folder, then **Run and Debug → "Server + Chrome"** (builds, starts the server, opens Chrome), or **Terminal → Run Task → "start (build + serve)"**.
`.vscode/` contains launch, tasks, settings and recommended extensions. Do not format the module files with Prettier: the build is verified byte-for-byte against `reference/`, so reformatting makes `npm run check` fail (the app itself would still work).

## 11. Verified

* `npm run check` → build byte-identical to the published app.
* All 75 screens were opened in a headless browser against the local server: no JavaScript errors. (Site Estimator draws inside a Shadow DOM, so it looks "empty" to a plain text search – it is not.)
* The only console message on an offline machine is the blocked Google Fonts request; fonts fall back to system fonts.

## 12. Opening the app: READ THIS (fixes the "raw code shown on the page" error)

* Open **`dist/index.html`** (multi-file: `app.js`, `styles.css`, `claude-shim.js`) – via `npm start` (http://localhost:5173) **or** VS Code *Live Server* (right-click `dist/index.html` → Open with Live Server).
* **Never open `reference/*.txt` or `dist/nachiyar_voucher_app.html` with Live Server.** That single 2 MB file contains the text `</body>` inside a JavaScript string; Live Server injects its reload script at the first `</body>`, which cuts the script in half and the page shows raw JavaScript. `dist/index.html` has the script as an external file, so this cannot happen.
* The single-file `dist/nachiyar_voucher_app.html` is exactly what is published inside Claude; it needs the Claude runtime and is not meant for local servers.
