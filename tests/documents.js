// Guides et documents, la table en 6 gestes, la visite guidée (30/12/2026).
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 await p.goto(base); await p.waitForTimeout(2600);
 E(!(await p.$('#tour')),'la visite ne part pas seule quand un test pilote le navigateur');
 await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=false; h.S.me=null; h.S.view='home'; h.S.sheet=null; h.render(); }); await p.waitForTimeout(300);
 // les documents
 await p.click('[data-act="docs"]'); await p.waitForTimeout(400);
 const d=await p.evaluate(()=>({n:document.querySelectorAll('#docsSheet .docc').length,pdf:[...document.querySelectorAll('#docsSheet a[href$=".pdf"]')].map(a=>a.getAttribute('href')+(a.hasAttribute('download')?' dl':'')),t:document.querySelector('#docsSheet').innerText.replace(/\s+/g,' '),ovf:document.documentElement.scrollWidth>innerWidth+1}));
 E(d.n===5&&d.pdf.length===6&&d.pdf.every(h=>/^https:\/\/hoops-basket-asso\.github\.io\/hba-hoops\/guides\/[a-z-]+\.pdf/.test(h))&&d.pdf.filter(h=>/ dl$/.test(h)).length===3&&!d.ovf,'cinq documents, trois PDF à ouvrir ou télécharger, à l\'adresse de l\'appli en ligne : '+JSON.stringify(d.pdf));
 E(/La table en 6 gestes/i.test(d.t)&&/saisie simple/i.test(d.t)&&/saisie complète/i.test(d.t)&&/Règlement intérieur/i.test(d.t)&&/Comment c'est calculé/i.test(d.t),'les titres des documents : '+d.t.slice(0,200));
 for(const f of [...new Set(d.pdf.map(h=>h.replace(/ dl$/,'').replace(/^.*\/guides\//,'guides/')))]){ let ok=false; try{ ok=fs.statSync(f).size>100000&&fs.readFileSync(f).slice(0,5).toString()==='%PDF-'; }catch(e){} E(ok,'le fichier existe dans le dépôt et c\'est un PDF : '+f); }
 // la table en 6 gestes, en tête du guide ; le guide complet replié dessous
 await p.waitForTimeout(450); await p.click('#docsSheet [data-doc="memo"] [data-act="guide"]'); await p.waitForTimeout(400);
 const g=await p.evaluate(()=>({h:(document.querySelector('.sheet h2')||{}).textContent,rows:document.querySelectorAll('#tableMemo .mm').length,keys:[...document.querySelectorAll('#tableMemo .mk')].map(k=>k.textContent).join(' '),steps:document.querySelectorAll('.sheet .gmore .gstep').length,open:document.querySelector('.sheet .gmore').open,first:document.querySelector('.sheet .gmore').getBoundingClientRect().top>document.querySelector('#tableMemo').getBoundingClientRect().bottom-1,pdf:document.querySelectorAll('.sheet a[href$=".pdf"]').length}));
 E(/table de marque/i.test(g.h)&&g.rows===6&&g.keys==='▶ +2 +3 F Nom ↶ Fin'&&g.steps===4&&!g.open&&g.first&&g.pdf===2,'le guide s\'ouvre sur six gestes avec les vraies touches ; le détail est replié dessous : '+JSON.stringify(g));
 E(await p.evaluate(()=>document.querySelector('#tableMemo').innerText.split(/\s+/).length<=95),'six gestes en moins de cent mots');
 await p.click('.sheet .gmore summary'); await p.waitForTimeout(200); E(await p.evaluate(()=>document.querySelector('.sheet .gmore').open&&/Avant le premier match/i.test(document.querySelector('.sheet').innerText)),'le guide complet se déplie');
 // la visite guidée, relancée depuis les documents
 await p.evaluate(()=>{ const h=window.__hs; h.S.sheet={type:'docs'}; h.render(); }); await p.waitForTimeout(450); await p.click('[data-act="tour-start"]'); await p.waitForTimeout(700);
 const seen=[]; for(let i=0;i<6;i++){ const s=await p.evaluate(()=>{ const el=document.getElementById('tour'); if(!el) return null; const on=document.querySelector('#tabs button.on'); const h=el.querySelector('.tr-hole').getBoundingClientRect(), t=on.getBoundingClientRect(), bb=el.querySelector('.tr-bub').getBoundingClientRect(); return {title:el.querySelector('.tr-bub h3').textContent,tab:on.dataset.go,cover:h.left<=t.left+1&&h.right>=t.right-1&&h.top<=t.top+1&&h.bottom>=t.bottom-1,none:el.querySelector('.tr-hole').classList.contains('none'),in:bb.left>=0&&bb.right<=innerWidth&&bb.top>=0&&bb.bottom<=innerHeight,clear:bb.bottom<=t.top||bb.top>=t.bottom,sheet:!!document.querySelector('.sheet-bg'),end:!!el.querySelector('[data-tr="docs"]')}; }); if(!s) break; seen.push(s); if(s.end) break; await p.click('#tour [data-tr="next"]'); await p.waitForTimeout(650); }
 E(seen.length===5&&seen.map(s=>s.tab).join()==='home,stats,players,share,home'&&seen.slice(0,4).map(s=>s.title).join()==='Accueil,Stats,Joueurs,Débrief'&&seen.slice(0,4).every(s=>s.cover&&s.in&&s.clear&&!s.sheet)&&seen[4].end&&seen[4].none&&seen[4].in,'la visite : quatre onglets, chacun ouvert et éclairé, la bulle ne le cache pas, puis la fin : '+JSON.stringify(seen));
 await p.click('#tour [data-tr="docs"]'); await p.waitForTimeout(400); E(!(await p.$('#tour'))&&!!(await p.$('#docsSheet'))&&await p.evaluate(()=>localStorage.getItem('hs-tour')==='1'),'« Voir les guides » ferme la visite, la note comme vue et ouvre les documents');
 // un joueur identifié : le quatrième onglet s'appelle « Moi » ; « Passer » ramène à l'accueil
 const pid=await p.evaluate(()=>Object.keys(window.__hs.S.players)[0]); await p.evaluate(id=>{ const h=window.__hs; h.S.sheet=null; h.S.me=id; h.render(); h.tourStart(true); },pid); await p.waitForTimeout(500);
 for(let i=0;i<3;i++){ await p.click('#tour .tr-hole'); await p.waitForTimeout(600); } const t4=await p.evaluate(()=>document.querySelector('#tour .tr-bub h3').textContent); E(t4==='Moi','joueur identifié : toucher la zone éclairée avance aussi, et le quatrième onglet est « Moi » : '+t4);
 await p.click('#tour [data-tr="end"]'); await p.waitForTimeout(400); E(!(await p.$('#tour'))&&await p.evaluate(()=>window.__hs.S.view==='home'),'« Passer » ferme la visite et ramène à l\'accueil');
 // « ?visite » la lance d'office
 await p.evaluate(()=>localStorage.removeItem('hs-tour')); await p.goto(base+'?visite'); await p.waitForTimeout(3600); E(!!(await p.$('#tour .tr-bub')),'« ?visite » lance la visite à l\'ouverture');
 console.log(errs.length?'ECHECS:\n- '+errs.join('\n- '):'OK guides et documents (trois PDF dans le dépôt), la table en 6 gestes, la visite guidée des onglets');
 await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
