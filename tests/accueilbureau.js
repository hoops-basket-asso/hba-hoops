// Accueil du bureau : un seul gros bouton pour la séance, les actions secondaires en icônes, « À traiter » juste dessous, la vieille préparation en une ligne. Rien ne change pour le joueur.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); }catch(e){} }); const fake=fs.readFileSync('tests/fake-firebase.js','utf8');
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); const E=(c,m)=>{ if(!c) errs.push(m); };
  await p.goto('http://127.0.0.1:8099/'+(process.env.APP||'index.html')); await p.waitForTimeout(800); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(150); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
  await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=true; h.S.view='home'; h.S.sheet=null; h.render(); scrollTo(0,0); }); await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{ const q=s=>document.querySelector(s); const top=s=>{ const e=q(s); return e?Math.round(e.getBoundingClientRect().top+scrollY):-1; }; const nc=q('#nextCard');
    return {main:nc.querySelectorAll('[data-act="new-session"]').length, prim:document.querySelectorAll('.btn.primary').length, ic:[...nc.querySelectorAll('.nxic>*')].map(x=>x.getAttribute('data-act')||'lien'), lab:[...nc.querySelectorAll('.nxic>*')].every(x=>x.getAttribute('aria-label')&&x.querySelector('span')&&x.getBoundingClientRect().height>=44),
      todo:top('#todoCard'), tiles:top('.btiles')>=0?top('.btiles'):top('#bureauTools'), old:!!q('#oldPrep'), oldBtns:[...document.querySelectorAll('#oldPrep [data-act]')].map(x=>x.getAttribute('data-act')), bigOld:[...document.querySelectorAll('.card .pill')].some(x=>/Ancienne préparation/.test(x.textContent)), title:(q('#todoCard h2')||{}).textContent||'', n:document.querySelectorAll('#todoCard .alert').length, vh:innerHeight}; });
  E(r.main===1,'un seul bouton de préparation dans la carte : '+r.main); E(r.prim===1,'un seul bouton orange sur l\'accueil : '+r.prim);
  E(JSON.stringify(r.ic)===JSON.stringify(['next-ics','lien','nos-regles','direct-share','next-edit']),'cinq icônes attendues : '+JSON.stringify(r.ic)); E(r.lab,'chaque icône doit avoir un libellé et une zone d\'au moins 44 px');
  E(r.todo>0&&r.todo<r.vh,'« À traiter » doit être sur le premier écran : '+r.todo); E(r.tiles>r.todo,'« À traiter » doit passer avant les chiffres et les outils : '+r.todo+' / '+r.tiles);
  E(r.old&&!r.bigOld,'la vieille préparation doit être une ligne, pas une carte : '+JSON.stringify([r.old,r.bigOld])); E(r.oldBtns.join()==='open-prep,delete-prep','la ligne garde Rouvrir et Supprimer : '+r.oldBtns);
  E(new RegExp('^À traiter\\s*'+r.n+' points?').test(r.title),'le titre doit compter les points : '+r.title+' / '+r.n);
  // les icônes font la même chose que les anciens boutons
  await p.click('.nxic [data-act="next-edit"]'); await p.waitForTimeout(400); E(await p.$('#nextCfg, .sheet'),'« Modifier » doit ouvrir le réglage de la séance'); await p.evaluate(()=>{ const h=window.__hs; h.S.sheet=null; h.S.view='home'; h.render(); }); await p.waitForTimeout(700);
  await p.click('.nxic [data-act="nos-regles"]'); await p.waitForTimeout(400); E(await p.$('#rulesSheet'),'« Règles » doit ouvrir la synthèse'); await p.evaluate(()=>{ const h=window.__hs; h.S.sheet=null; h.render(); }); await p.waitForTimeout(700);
  // supprimer la vieille préparation depuis la ligne
  await p.click('#oldPrep [data-act="delete-prep"]'); await p.waitForTimeout(700); E(!(await p.$('#oldPrep')),'la ligne doit disparaître après suppression');
  // le joueur garde ses boutons avec texte
  await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=false; h.render(); }); await p.waitForTimeout(400);
  const j=await p.evaluate(()=>({ic:document.querySelectorAll('.nxic').length,txt:(document.querySelector('#nextTools')||{}).textContent||'',todo:!!document.querySelector('#todoCard')}));
  E(j.ic===0&&/Ajouter à mon agenda/.test(j.txt)&&/Itinéraire/.test(j.txt),'le joueur garde ses boutons avec texte : '+JSON.stringify(j)); E(!j.todo,'le joueur ne voit pas « À traiter »');
  await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK accueil bureau'); })();
