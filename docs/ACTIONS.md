# Button / action index

Every clickable control in the app carries `data-act="<name>"`; one global click router (in `src/modules/` – search for `closest('[data-act]')`) dispatches it to a handler. Names below are auto-extracted per module file, so you can search the name in VS Code to jump to the handler.

Total distinct actions: **797** (a name can appear in several files).

## `002-dialogs.js`

`clphv`

## `003-combo-boxes.js`

`dd`

## `005-settings-layout.js`

`dpcust`, `gohome`, `gsearch`, `lydp`, `lyopen`, `menu`, `menux`, `mgo`, `rpgo`, `sbgrp`, `tab`

## `006-material-calculator.js`

`cadd`, `cestclr`, `cestdel`, `cestvou`, `ctlopen`, `ctype`, `cunit`, `smode`, `sradd`, `srdel`

## `007-dashboard.js`

`dper`, `dreset`

## `008-access-control-approvals.js`

`pqx`, `pucancel`, `pusave`, `rqa`, `rqe`, `rqr`, `rqv`, `rqx`, `uadd`, `udel`, `uinv`, `ulc`, `ulk`, `unm`, `uoff`

## `011-ai-quick-check-of-a-drawing-dimensions-missing-i.js`

`dpaai`, `dpaaiv`

## `012-markup-tool-draw-circle-arrow-write-on-a-drawing.js`

`dpaaddf`, `dpaai`, `dpaaiv`, `dpaapp`, `dpacreate`, `dpadel`, `dpaf`, `dpafd`, `dpafile`, `dpafv`, `dpahist`, `dpamk`, `dpanew`, `dpaopen`, `dparesub`, `dparev`

## `014-direct-expenses-paid-on-the-spot.js`

`oec`, `oecsv`, `oect`, `oedel`, `oeedit`, `oefv`, `oem`, `oenew`, `oesave`

## `016-site-display-picture-dp.js`

`dprm`, `dpset`, `ibph`

## `017-approval-inbox-photos-in-view-ask-reply.js`

`cxecl`, `cxecsv`, `cxedel`, `cxef`, `cxefv`, `cxenew`, `cxerc`, `cxes`, `cxesave`, `cxewa`, `cxewo`, `ibask`, `ibph`, `ibrep`

## `018-purchase-orders.js`

`pcan`, `pnew`, `poaddI`, `pocancel`, `posave`, `pqa`, `pqr`, `pqv`, `pqx`, `precv`, `pview`, `pvou`, `tab`

## `019-expense-petrol-claims.js`

`cla`, `clback`, `clcsv`, `cldel`, `cldraft`, `clnew`, `clpay`, `clpayall`, `clphrm`, `clphv`, `clr`, `clresume`, `clsave`, `clx`

## `020-v105-submissions-register-claim-drafts.js`

`clsave`, `ibph`, `sbopen`

## `021-labour.js`

`lbaddo`, `lbaddrow`, `lbadv`, `lbadvdel`, `lbapp`, `lbappall`, `lbback`, `lbcan`, `lbcpay`, `lbcsv`, `lbcsv2`, `lbdel`, `lbedit`, `lbfall`, `lbnew`, `lbpay`, `lbpdel`, `lbradd`, `lbrdel`, `lbrej`, `lbrm`, `lbrsave`, `lbsave`, `lbsub`, `lbwk`

## `022-weekly-salary-contractor-wise-one-advance-for-al.js`

`lbatt`, `lbcpay`, `lbcsv3`, `lbwc`, `lbwstm`

## `024-contractors-stage-wise.js`

`ctaddline`, `ctaddstage`, `ctadj`, `ctadjdel`, `ctback`, `ctbill`, `ctclose`, `ctcsv`, `ctdel`, `ctedit`, `ctfcancel`, `ctnew`, `ctopen`, `ctpay`, `ctpdel`, `ctpreq`, `ctpreset`, `ctreq`, `ctrm`, `ctrr`, `ctrv`, `ctrx`, `ctsave`, `ctsettle`, `ctunver`, `ctver`

## `025-sites-drawings-specifications-full-site-view.js`

`astauto`, `astclose`, `astclr`, `astgo`, `astq`, `astsay`, `astsend`, `chtai`, `chtaiask`, `chtaiclr`, `chtaiext`, `chtaisend`, `chtaisum`, `chtback`, `chtdel`, `chtdm`, `chtgall`, `chtgcancel`, `chtgdel`, `chtgedit`, `chtgnew`, `chtgsave`, `chtinfo`, `chtloc`, `chtmenu`, `chtmic`, `chtmk`, `chtnew`, `chtopen`, `chtplay`, `chtprop`, `chtrep`, `chtrepx`, `chtsel`, `chtsend`, `chtsites`, `chttab`, `chttask`, `chttr`, `chtview`, `chtvs`, `chtvx`, `ckall`, `ckcsv`, `ckdate`, `ckday`, `ckgrp`, `ckopen`, `ckpdf`, `ckst`, `cksub`, `cktadd`, `cktask`, `cktaskopen`, `cktdel`, `cktedit`, `cktreset`, `cmpstart`, `cmpstop`, `cvk`, `dict`, `dprm`, `dwgback`, `dwgcreate`, `dwgdel`, `dwgdup`, `dwgdxf`, `dwgedit`, `dwgfit`, `dwggen`, `dwglay`, `dwgnew`, `dwgopen`, `dwgortho`, `dwgpdf`, `dwgpdfall`, `dwgpng`, `dwgrm`, `dwgsavenow`, `dwgtool`, `dwgtpl`, `dwgundo`, `dwgz`, `esadd`, `escsv`, `esdel`, `esfill`, `espdf`, `essave`, `essuggest`, `gcancel`, `gldel`, `gledit`, `glnext`, `glprev`, `glsave`, `glsite`, `glup`, `glview`, `gopen`, `gsave`, `hubck`, `hubopen`, `pfcancel`, `pfdel`, `pfedit`, `pfsave`, `pftxt`, `pfview`, `pgadd`, `pgall`, `pgallcsv`, `pgallx`, `pgcsv`, `pgdel`, `pgdn`, `pgdone`, `pgedit`, `pgmedit`, `pgmsave`, `pgopen`, `pgpdf`, `pgphdel`, `pgplan`, `pgsave`, `pgstart`, `pgstd`, `pgup`, `pgview`, `pkapply`, `pldate`, `plevnew`, `plics`, `plitem`, `pllay`, `plmon`, `plnnew`, `plnote`, `plrclr`, `plrdone`, `plredit`, `plrics`, `plrnew`, `plrnew2`, `plrsnz`, `pltdadd`, `pltdclr`, `pltdedit`, `pltdf`, `pltoday`, `rtmgr`, `shback`, `shcancel`, `shedit`, `shopen`, `shsave`, `shsub`, `spra`, `sprr`, `sprx`, `stocat`, `stocount`, `stocsv`, `stoedit`, `stoidel`, `stoin`, `stoitem`, `stonew`, `stoout`, `stosub`, `stotdel`, `tab`, `tkall`, `tkback`, `tkcancel`, `tkday`, `tkdel`, `tkdone`, `tkedit`, `tkevph`, `tknew`, `tkoff`, `tkopen`, `tkph`, `tkphclr`, `tkreload`, `tkreopen`, `tksave`, `tksend`, `tkstart`, `tkundo`, `tkverify`, `vlang`, `vstore`

## `026-client-daily-work-report-approval-whatsapp.js`

`dwradd`, `dwrapp`, `dwrauto`, `dwrday`, `dwrdel`, `dwrdelete`, `dwredit`, `dwrgal`, `dwropen`, `dwrpdf`, `dwrphx`, `dwrrej`, `dwrsave`, `dwrshare`, `dwrsub`, `dwrsubmit`, `dwrunap`, `glview`

## `027-dashboard-operations-all-modules.js`

`dashgo`, `hubopen`

## `028-dashboard-charts-sales-purchase-expense.js`

`chm`

## `029-my-day-daily-self-check-monthly-staff-star-ratin.js`

`mydex`, `mydm`, `mydopen`, `mydsub`, `mydwa`, `tab`

## `030-one-tap-balances-client-vendor.js`

`balc`, `balgo`, `balv`, `bpm`, `bpr`, `sbv`

## `031-daily-work-plan-v2-team-wise-plan-labour-confirm.js`

`ccopy`, `dcdel`, `dcdl`, `dcopen`, `dsub`, `shcancel`, `shcat`, `shlcedit`, `shlcsave`, `spadd`, `spcancel`, `spcopy`, `spcsv`, `spedit`, `spguide`, `sppaste`, `sprm`, `spsave`, `sptpl`, `wpa`, `wpc`, `wpd`, `wpe`, `wpf`, `wph`, `wpp`, `wps`, `wpt`

## `032-contacts.js`

`cback`, `ccopy`, `ccsv`, `cdel`, `cedit`, `cfcancel`, `cgosite`, `cgrp`, `cnew`, `copen`, `cpaste`, `csave`

## `033-accounts-ledger-all-spending-in-one-place.js`

`accsv`, `acparty`, `acpcsv`, `acpdf`, `acpick`, `acppdf`, `acsub`, `vpm`

## `034-attendance-site-check-in-gps.js`

`attcsv`, `attleave`, `attlive`, `attman`, `attsite`, `attsub`, `clphv`, `pcadv`, `pcdel`, `pcedit`, `pcret`, `pcset`, `pcsetall`, `pcspend`, `pcver`, `unm`

## `038-reminder-schedule-box.js`

`ncclr`, `ncdis`, `rbadd`, `rbamt`, `rbdel`, `rbedit`, `rbpay`, `rbskip`, `rbtog`

## `039-leave-permission-week-off.js`

`acparty`, `apadd`, `apdel`, `apedit`, `apmem`, `aprole`, `aproledel`, `aprolestd`, `apsub`, `aptest`, `aptype`, `aptypedel`, `aptypestd`, `chqadd`, `chqcsv`, `chqdel`, `chqedit`, `chqf`, `chqics`, `chqpdf`, `chqst`, `chqv`, `ibapp`, `ibask`, `ibrej`, `ibsub`, `ibview`, `lvadd`, `lvapp`, `lvcan`, `lvdel`, `lvrej`, `lvsub`, `payview`, `tab`, `vobadd`, `vobdel`, `vobedit`, `vpm`, `wqadd`, `wqapp`, `wqcan`, `wqdel`, `wqrej`, `wqsub`

## `040-voucher-list.js`

`del`, `dup`, `edit`, `pay`, `rqx`, `tab`, `view`

## `041-form.js`

`addI`, `addP`, `bscan`, `paypfx`, `paysend`, `pdf`, `rm`, `save`, `wa`

## `042-photo-pipeline-validate-compress-safe-save-retry.js`

`clretry`, `rmPh`

## `045-ledger.js`

`vpm`

## `046-reports.js`

`rpback`

## `048-v76-client-billing-vendor-due-registers-timeline.js`

`cbladd`, `cblcon`, `cbldel`, `cbledit`, `cblinv`, `cblraise`, `cblrcp`, `cblrec`, `cblstd`, `cblwa`, `cblzoho`, `cbpr`, `cbprd`, `cbstm`, `clphv`, `cprof`, `rpgo`

## `051-v246-ready-to-bill-stage-complete-bill-intimatio.js`

`cblraise`, `rdwa`, `tab`

## `052-v247-error-recovery.js`

`errfix`, `errhome`, `errretry`

## `053-v248-simple-mode-ask-bar-staff-suggestions.js`

`askgo`, `askq`, `sglist`, `sgnew`, `smptog`, `tab`

## `054-v250-routine-repeating-tasks.js`

`rtback`, `rtdel`, `rtedit`, `rtmgr`, `rtnew`, `rtpause`

## `055-v251-client-wise-project-collection-report.js`

`cbpr`, `cbprd`

## `062-ai-bill-scanner-for-the-purchase-voucher-photo-p.js`

`saiask`, `saient`

## `064-client-sales-flow-drawing-main-quotation-additio.js`

`cblraise`, `cblrec`, `sfladd`, `sfldel`, `sfledit`, `sflpdf`, `sflq`, `sflqb`, `sflqp`, `sflqs`, `sflrec`, `sflsplit`, `sflwa`, `tab`

## `066-site-estimator-package-vs-client-extras-boq-labo.js`

`addAdv`, `addArea`, `addBoq`, `addRate`, `addTile`, `aiB`, `aiL`, `aiQ`, `del`, `delGroup`, `delp`, `dup`, `exp`, `imp`, `newp`, `pdfB`, `pdfL`, `pdfQ`, `pick`, `pickClient`, `pickSite`, `resetLib`, `save`, `seg`, `tab`, `tpl`, `txtB`, `txtL`, `txtQ`

## `067-complaint-desk-client-labour-material-quality-sa.js`

`cpladd`, `cplai`, `cplasg`, `cplclose`, `cpldel`, `cplf`, `cplreopen`, `cplt`, `cplupd`, `cplview`, `cplwa`, `ibph`

## `068-client-requirements-provisions-tracker-client-as.js`

`crqdel`, `crqdone`, `crqedit`, `crqfile`, `crqnew`, `crqsub`, `crqundo`, `crqview`

## `069-ai-copilot-photo-verification-odometer-bill-admi.js`

`auddeep`, `auddis`, `audgo`, `audreset`, `audscan`, `audx`, `rgadd`, `rgcl`, `rgdel`, `rgedit`, `rgem`, `rgqp`, `rgqs`, `rgqw`, `rgrp`, `rgst`, `rgtu`, `rgwa`, `rpgo`

## `070-quotations-message-maker-templates.js`

`tab`, `xmkai`, `xmkcp`, `xmkem`, `xmkk`, `xmkre`, `xmksv`, `xmkwa`

## `071-budget-planner-day-week-month.js`

`bplm`, `bpln`, `bplp`, `bplpdf`, `bplt`, `rgadd`, `rgdel`, `rgdn`, `rgedit`

## `073-v77-indent-po-labour-attendance-photo-reminders.js`

`indadd`, `indapp`, `inddel`, `indpo`, `indq`, `indrej`, `laadd`, `ladel`, `lagps`, `lamark`, `lasave`, `rpgo`

## `074-v79-payroll-day-book-p-l-invoice-leads-warranty.js`

`pyauto`, `pyedit`, `pypaid`, `pyslip`, `rpgo`

## `075-contractor-old-balance-brought-forward-from-clos.js`

`cobadd`, `cobdel`, `cobedit`

## `077-v80-activity-log-retention-tds-company-details-p.js`

`audref`, `rpgo`

## `078-v81-vendor-bank-upi-details-upi-pay-bank-stateme.js`

`bkapply`, `bkclr`, `bkdet`, `bkpay`, `bksub`, `newmenu`, `rpgo`, `tab`

## `079-new-menu-one-place-to-start-any-entry.js`

`hubgo`, `hubopen`

## `080-v83-site-ai.js`

`saiask`, `saiaud`, `saiboq`, `saicopy`, `saient`, `saiform`, `saiind`, `saisub`, `saisum`

## `081-v84-client-variations-extra-works.js`

`cvxadd`, `cvxapp`, `cvxapplyspec`, `cvxbill`, `cvxcok`, `cvxdel`, `cvxdone`, `cvxedit`, `cvxpdf`, `cvxrej`, `cvxset`, `cvxspec`, `cvxst`, `cvxstmt`, `cvxsub`, `cvxwa`, `hubgo`, `rpgo`

## `082-vastu-panchangam.js`

`vshask`, `vshd`, `vshday`, `vshfind`, `vshm`, `vshpadd`, `vshpchk`, `vshpdf`, `vshprm`, `vshsub`, `vshwa`

## `083-construction-guide-quick-design-svg-helpers.js`

`cgdask`, `cgdsub`, `qdzfadd`, `qdzfrm`, `qdzg1`, `qdzgadd`, `qdzgrm`, `qdzpng`, `qdzprint`, `qdzsub`, `qdzwadd`, `qdzwrm`, `xmkqd`

## `084-civil-tools-calculators-site-tools.js`

`ctleaadd`, `ctlearm`, `ctlgclr`, `ctlgman`, `ctlgmark`, `ctlradd`, `ctlrrm`, `ctlsub`, `ctlton`

## `085-quick-design-estimator-stair-headroom.js`

`qdzrr`

## `086-detailed-staircase-designer-straight-l-u.js`

`qdzpng`, `qdzprint`, `xmkqd`

## `090-wardrobe-designer.js`

`qdzbadd`, `qdzbrm`, `qdzpng`, `qdzprint`, `xmkqd`

## `091-setback-filling-finishing.js`

`cp`, `csv`, `ctset`, `qdzpng`, `qdzprint`, `rpback`, `rpbud`, `rpdf`, `rpopen`, `vcred`, `xmkqd`

## `092-masters.js`

`clink`, `madd`, `mdel`, `medit`, `slink`

## `093-v158-group-meet-portal-video-link-attendance.js`

`mtdel`, `mtedit`, `mtend`, `mtj`, `mtlive`, `mtnew`, `mtwa`
