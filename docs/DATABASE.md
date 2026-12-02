# Database reference

The app talks to a document database through `S.db.collection(name).doc(id)` and `S.db.doc("collection/id")`.
Inside Claude this is the artifact database; locally `dev/claude-shim.js` emulates it in browser `localStorage` (prefix `nc:`).
There is **no SQL schema** – documents are schemaless JSON. Every document normally carries `id` (or `no` for vouchers) and `ts` (ms timestamp), often `by` / `byName`.

## Collections (auto-extracted from the source, with the module files that use them)

| Collection | Purpose | Used in module files |
|---|---|---|
| `access/*` | Single docs: appr (approval rules), names, perms, config, labrates, layout, pfcfg, zohomap | `005-settings-layout.js`, `008-access-control-approvals.js`, `029-my-day-daily-self-check-monthly-staff-star-ratin.js`, `039-leave-permission-week-off.js` … |
| `att` | Attendance & GPS site check-ins | `034-attendance-site-check-in-gps.js`, `095-start.js` |
| `audit` | Audit trail of writes (who/what/when) | `077-v80-activity-log-retention-tds-company-details-p.js` |
| `bstm` |  | `078-v81-vendor-bank-upi-details-upi-pay-bank-stateme.js`, `095-start.js` |
| `cal` |  | `025-sites-drawings-specifications-full-site-view.js`, `082-vastu-panchangam.js`, `095-start.js` |
| `cbill` | Client billing / contract per site | `063-zoho-books-import-invoices-payments-received-cli.js`, `064-client-sales-flow-drawing-main-quotation-additio.js`, `074-v79-payroll-day-book-p-l-invoice-leads-warranty.js`, `078-v81-vendor-bank-upi-details-upi-pay-bank-stateme.js` … |
| `chats` | Message-box group / direct chats | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `chq` |  | `039-leave-permission-week-off.js`, `095-start.js` |
| `ckp` |  | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `ckt` |  | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `claims` | Expense & petrol claims by staff | `020-v105-submissions-register-claim-drafts.js`, `034-attendance-site-check-in-gps.js`, `069-ai-copilot-photo-verification-odometer-bill-admi.js`, `095-start.js` |
| `clreq` |  | `019-expense-petrol-claims.js`, `020-v105-submissions-register-claim-drafts.js`, `069-ai-copilot-photo-verification-odometer-bill-admi.js`, `095-start.js` |
| `cmpl` |  | `067-complaint-desk-client-labour-material-quality-sa.js`, `095-start.js` |
| `cmsg` | Chat messages | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `cob` |  | `024-contractors-stage-wise.js`, `075-contractor-old-balance-brought-forward-from-clos.js`, `095-start.js` |
| `contacts` | Contacts directory | `032-contacts.js`, `094-events.js`, `095-start.js` |
| `contr` | Contractors (stage-wise) | `024-contractors-stage-wise.js`, `050-v244-electrical-plumbing-work-quotation-sq-ft-ra.js`, `095-start.js` |
| `cpl` | Client Price List (custom product + variant picks, printable) | `060-client-price-list-custom-no-package-no-quantity.js` |
| `cprof` | Company profile (name, address, GST, phone) | `077-v80-activity-log-retention-tds-company-details-p.js`, `095-start.js` |
| `crq` |  | `068-client-requirements-provisions-tracker-client-as.js`, `095-start.js` |
| `ctreq` |  | `024-contractors-stage-wise.js`, `095-start.js` |
| `ctset` |  | `077-v80-activity-log-retention-tds-company-details-p.js`, `095-start.js` |
| `cvar` |  | `081-v84-client-variations-extra-works.js`, `095-start.js` |
| `cvset` |  | `081-v84-client-variations-extra-works.js`, `095-start.js` |
| `cxe` |  | `017-approval-inbox-photos-in-view-ask-reply.js`, `095-start.js` |
| `dcat` | Design Catalogue items (site-wise finishes) | `056-design-catalogue-site-wise-finishes-doors-tiles.js` |
| `dclib` | Brand Library entries (title, brand, cat, kind, files[], links[]) | `056-design-catalogue-site-wise-finishes-doors-tiles.js`, `057-brand-library-shared-catalogue-storage-pdf-image.js` |
| `dcm` | Design Catalogue masters (doc cfg) | `056-design-catalogue-site-wise-finishes-doors-tiles.js` |
| `dpa` |  | `009-drawing-approvals-design-technical-client.js`, `011-ai-quick-check-of-a-drawing-dimensions-missing-i.js`, `012-markup-tool-draw-circle-arrow-write-on-a-drawing.js`, `095-start.js` |
| `dpf` |  | `009-drawing-approvals-design-technical-client.js`, `012-markup-tool-draw-circle-arrow-write-on-a-drawing.js`, `017-approval-inbox-photos-in-view-ask-reply.js`, `031-daily-work-plan-v2-team-wise-plan-labour-confirm.js` … |
| `dpf/*` |  | `009-drawing-approvals-design-technical-client.js` |
| `dpref/*` |  | `005-settings-layout.js` |
| `draw` |  | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `dwa` |  | `026-client-daily-work-report-approval-whatsapp.js`, `095-start.js` |
| `dwr` |  | `026-client-daily-work-report-approval-whatsapp.js`, `095-start.js` |
| `elq` | Electrical & plumbing quotations | `050-v244-electrical-plumbing-work-quotation-sq-ft-ra.js` |
| `fdbk` |  | `053-v248-simple-mode-ask-bar-staff-suggestions.js` |
| `gal` |  | `025-sites-drawings-specifications-full-site-view.js`, `026-client-daily-work-report-approval-whatsapp.js`, `069-ai-copilot-photo-verification-odometer-bill-admi.js`, `095-start.js` |
| `ibq` |  | `017-approval-inbox-photos-in-view-ask-reply.js`, `095-start.js` |
| `indent` |  | `073-v77-indent-po-labour-attendance-photo-reminders.js`, `080-v83-site-ai.js`, `095-start.js` |
| `invites` | Pending user invites (admin only) | `008-access-control-approvals.js`, `095-start.js` |
| `labour` | Labour entries (attendance, weekly salary) | `021-labour.js`, `095-start.js` |
| `labreq` |  | `021-labour.js`, `095-start.js` |
| `latt` |  | `073-v77-indent-po-labour-attendance-photo-reminders.js`, `095-start.js` |
| `leave` | Leave / permission / week-off requests | `039-leave-permission-week-off.js`, `095-start.js` |
| `lpay` | Labour payments / advances | `021-labour.js`, `094-events.js`, `095-start.js` |
| `masters/*` | Dropdown masters (doc main: sites, vendors, materials, brands…) | `008-access-control-approvals.js`, `092-masters.js`, `095-start.js` |
| `meets` |  | `093-v158-group-meet-portal-video-link-attendance.js`, `095-start.js` |
| `msp` | Site Material Plan (package vs client selection, approvals) | `059-site-material-plan-package-vs-client-selection-a.js` |
| `oexp` |  | `014-direct-expenses-paid-on-the-spot.js`, `095-start.js` |
| `payroll` |  | `074-v79-payroll-day-book-p-l-invoice-leads-warranty.js`, `077-v80-activity-log-retention-tds-company-details-p.js`, `095-start.js` |
| `pcash` | Petty cash advances / settlements | `034-attendance-site-check-in-gps.js`, `095-start.js` |
| `photos` | Photo documents (chunked, compressed) | `002-dialogs.js`, `008-access-control-approvals.js`, `017-approval-inbox-photos-in-view-ask-reply.js`, `019-expense-petrol-claims.js` … |
| `plist` | Price List rows (package-wise, brand/spec/size/price x4, alt variants) | `058-price-list-package-wise-common-for-all-sites.js`, `059-site-material-plan-package-vs-client-selection-a.js`, `060-client-price-list-custom-no-package-no-quantity.js`, `061-ai-helpers-for-price-list-1-read-supplier-rate-l.js` |
| `plm` | Price List master (doc cfg: groups & categories) | `058-price-list-package-wise-common-for-all-sites.js`, `060-client-price-list-custom-no-package-no-quantity.js` |
| `po` | Purchase orders | `018-purchase-orders.js`, `042-photo-pipeline-validate-compress-safe-save-retry.js`, `095-start.js` |
| `poreq` |  | `018-purchase-orders.js`, `094-events.js`, `095-start.js` |
| `qitm` |  | `065-quotation-editor-add-items-one-by-one-item-list.js`, `095-start.js` |
| `rbi` |  | `038-reminder-schedule-box.js`, `095-start.js` |
| `rbt` |  | `038-reminder-schedule-box.js`, `095-start.js` |
| `requests` |  | `008-access-control-approvals.js`, `042-photo-pipeline-validate-compress-safe-save-retry.js`, `094-events.js`, `095-start.js` |
| `rg_quot` | Quotations | `064-client-sales-flow-drawing-main-quotation-additio.js`, `065-quotation-editor-add-items-one-by-one-item-list.js`, `070-quotations-message-maker-templates.js` |
| `rg_tmpl` | Quotation / message templates | `070-quotations-message-maker-templates.js` |
| `sbud` | Site budgets | `047-reports-hub.js`, `092-masters.js`, `095-start.js` |
| `sest` |  | `025-sites-drawings-specifications-full-site-view.js`, `066-site-estimator-package-vs-client-extras-boq-labo.js`, `095-start.js` |
| `sitedocs` |  | `031-daily-work-plan-v2-team-wise-plan-labour-confirm.js`, `095-start.js` |
| `sites` | Site master per site (name, location, DP, status) | `016-site-display-picture-dp.js`, `025-sites-drawings-specifications-full-site-view.js`, `031-daily-work-plan-v2-team-wise-plan-labour-confirm.js`, `095-start.js` |
| `sitespec` | Site specification sheet rows per site | `025-sites-drawings-specifications-full-site-view.js`, `031-daily-work-plan-v2-team-wise-plan-labour-confirm.js`, `081-v84-client-variations-extra-works.js`, `095-start.js` |
| `specreq` |  | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `sprog` | Stage-wise site progress (planned / actual dates) | `025-sites-drawings-specifications-full-site-view.js`, `092-masters.js`, `095-start.js` |
| `sti` | Stock items (name, unit, min level) | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `stx` | Stock in/out transactions | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `tasks` | Tasks / daily work plan | `025-sites-drawings-specifications-full-site-view.js`, `054-v250-routine-repeating-tasks.js`, `095-start.js` |
| `tev` |  | `025-sites-drawings-specifications-full-site-view.js`, `095-start.js` |
| `tilest` | Tiles Estimator saved estimates | `049-v241-tiles-estimator-floor-wall-cutting-material.js` |
| `troute` |  | `054-v250-routine-repeating-tasks.js` |
| `users` | Registered app users (name, last seen) | `008-access-control-approvals.js`, `095-start.js` |
| `users/*` | Registered app users (name, last seen) | `095-start.js` |
| `vcred` | Vendor credit days | `069-ai-copilot-photo-verification-odometer-bill-admi.js`, `095-start.js` |
| `vob` |  | `039-leave-permission-week-off.js`, `092-masters.js`, `095-start.js` |
| `vouchers` | Purchase / expense vouchers (NC-0001…): date, site, vendor, items[], gst, pays[] (payments) | `008-access-control-approvals.js`, `039-leave-permission-week-off.js`, `040-voucher-list.js`, `042-photo-pipeline-validate-compress-safe-save-retry.js` … |
| `vpay` | Vendor bank / UPI details | `078-v81-vendor-bank-upi-details-upi-pay-bank-stateme.js`, `095-start.js` |
| `wplan` |  | `031-daily-work-plan-v2-team-wise-plan-labour-confirm.js`, `095-start.js` |
| `wreq` |  | `039-leave-permission-week-off.js`, `095-start.js` |

## Key document shapes

```jsonc
// vouchers/{no}
{ "no":"NC-0001","date":"2026-11-01","site":"Rengarajan","vendor":"Alamelu Traders","ts":1730000000000,
  "items":[{"n":"Cement","q":40,"r":410,"u":"Bag"}],"gst":18,
  "pays":[{"d":"2026-11-02","a":8000,"m":"UPI"}] }

// plist/{id}  – Price List row
{ "id":"…","cat":"Plywood","item":"Plywood 19mm","unit":"Sheet","br":["","","",""],"sp":["","","",""],"sz":["","","",""],
  "pr":[0,0,0,0],"note":"","sc":"","alt":[{"b":"Brand","p":0}],"o":1,"ts":0,"by":"" }

// plm/cfg  – Price List groups
{ "id":"cfg","groups":[{"n":"Interior","c":["Plywood","Mica"]}],"ts":0 }

// msp/{id} – Site Material Plan
{ "id":"…","site":"Rengarajan","pkg":"Standard",
  "rows":[{"id":"","pid":"","cat":"","item":"","unit":"","pb":"","pp":0,"pq":0,"cq":0,"cb":"","cp":0,"note":"","pu":0,"ph":[]}],
  "ca":{"Plywood":{"c":"approved","o":1,"l":"","lts":0,"lby":""}},"ts":0,"by":"" }

// cpl/{id} – Client Price List
{ "id":"…","name":"Client name","site":"","rows":[{"id":"","pid":"","vk":"","cat":"","item":"","unit":"","b":"","sp":"","sz":"","p":0,"note":""}],"ts":0,"by":"" }

// dclib/{id} – Brand Library entry (see seed/dclib/*.json)
{ "id":"lbseed08","title":"…","brand":"Asian Paints","cat":"paint","kind":"cat","note":"","files":[],"links":[{"u":"https://…","t":"…"}],"ts":0,"uts":0,"by":"","byName":"" }
```

## Access rules (enforced in the app, `start()` in `src/modules/095-start.js`)
* **Admin** (artifact editor) – full read/write, manages users, invites, permissions.
* **Limited user** – read/write according to the per-user permission map in `access/perms`.
* **View only** – read-only (writes throw `not_granted`).
* Contributor level cannot delete existing content in protected collections.
* Every write (except noisy collections like `photos`, `chats`, `presence`) is logged to `audit`.

## Seed data
`seed/dclib/lbseed08.json … lbseed30.json` – 23 Brand Library link entries (paint, tiles, sanitary, electrical… brand catalogue links). The local dev server loads them automatically into an empty `dclib` collection on first run.
No other seed data exists: vouchers, prices, clients and photos are *your data* and live only in the Claude-hosted database.
