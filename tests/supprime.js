// Une séance supprimée sur un appareil ne doit pas revenir par le journal de reprise d'un autre. Bug du 18/12/2026 : supprimée sur le téléphone, elle était renvoyée dans la base à l'ouverture du PC.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/'+(process.env.APP||'index.html'); const prod=()=>p.evaluate(()=>Object.keys((JSON.parse(localStorage.getItem('fakefs')||'{}').sessions)||{}));
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // un journal de reprise comme en laisse la table de marque : une séance en cours, absente de la base
 const journal=id=>p.evaluate(id=>{ const d=JSON.parse(localStorage.getItem('fakefs')); const src=Object.values(d.sessions).find(x=>x.status==='closed'); const s=JSON.parse(JSON.stringify(src)); s.id=id; s.status='live'; s.date=new Date().toISOString().slice(0,10); s.matches=[]; delete s.closedAt; s.updatedAt=Date.now(); localStorage.setItem('hs-journal',JSON.stringify(s)); },id);
 // 1. sans trace de suppression : la reprise hors ligne marche toujours
 await journal('essai-y'); await p.reload(); await p.waitForTimeout(2000); E((await prod()).includes('essai-y'),'1 une séance saisie hors ligne doit toujours être renvoyée dans la base');
 // 2. suppression depuis le menu de la table : la séance part, la trace est écrite, le journal local est vidé
 await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=true; h.S.sid='essai-y'; h.S.view='live'; h.S.sheet={type:'livemore'}; h.render(); }); await p.waitForTimeout(400); await p.click('[data-act="session-delete"]'); await p.waitForTimeout(1500);
 const a=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); return {ses:!!(d.sessions||{})['essai-y'],del:!!(((d.config||{}).main||{}).delS||{})['essai-y'],jr:localStorage.getItem('hs-journal')}; });
 E(!a.ses,'2 la séance doit quitter la base'); E(a.del,'2 la suppression doit laisser une trace partagée'); E(!a.jr,'2 le journal de reprise de cet appareil doit être vidé');
 // 3. « l'autre appareil » : il a encore la séance dans son journal de reprise. À l'ouverture, il ne la renvoie pas.
 await journal('essai-y'); await p.reload(); await p.waitForTimeout(2500);
 E(!(await prod()).includes('essai-y'),'3 une séance supprimée ailleurs ne doit pas revenir dans la base'); E(!(await p.evaluate(()=>localStorage.getItem('hs-journal'))),'3 le journal de la séance supprimée doit être abandonné'); E(await p.evaluate(()=>!window.__hs.S.sessions['essai-y']),'3 la séance ne doit plus être affichée');
 // 4. un appareil resté ouvert sur la séance : quand la suppression arrive, il la lâche
 await journal('essai-z'); await p.reload(); await p.waitForTimeout(2000); E((await prod()).includes('essai-z'),'4 mise en place');
 await p.evaluate(()=>{ const h=window.__hs; h.S.sid='essai-z'; }); await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); delete d.sessions['essai-z']; d.config.main.delS=Object.assign({},d.config.main.delS,{'essai-z':Date.now()}); localStorage.setItem('fakefs',JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage',{key:'fakefs'})); }); await p.waitForTimeout(1500);
 E(await p.evaluate(()=>!window.__hs.S.sessions['essai-z']&&window.__hs.S.sid!=='essai-z'),'4 l\'appareil resté ouvert doit lâcher la séance supprimée'); await p.waitForTimeout(1500); E(!(await prod()).includes('essai-z'),'4 et ne pas la renvoyer dans la base');
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK suppression de séance'); })();
