// En-tête photo des pages : présent sur Stats, Joueurs et Bureau ; absent de l'accueil (qui a sa bannière), du Débrief et de la table de marque.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 for(const [w,h] of [[390,844],[1366,900]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(800); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(150); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
  await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{ const h=window.__hs, S=h.S, out={}; S.unlocked=true;
   for(const v of ['home','stats','players','share','treasury','discipline','settings']){ S.view=v; S.sheet=null; h.render(); const bd=document.querySelector('#main>.pgband'); out[v]=bd?{t:bd.querySelector('b').textContent,first:document.querySelector('#main').firstElementChild===bd,bg:getComputedStyle(bd).backgroundImage.includes('terrain'),span:getComputedStyle(bd).columnSpan,next:bd.nextElementSibling?getComputedStyle(bd.nextElementSibling).columnSpan:''}:null; }
   S.view='players'; h.render(); out.h2=!!document.querySelector('#main h2.grow'); out.add=!!document.querySelector('[data-act="add-player"]');
   return out; });
  E(!r.home&&!r.share,'pas d\'en-tête sur l\'accueil ni le Débrief : '+JSON.stringify([r.home,r.share]));
  for(const v of ['stats','players','treasury','discipline','settings']) E(r[v]&&r[v].first&&r[v].bg,'en-tête photo attendu sur '+v+' : '+JSON.stringify(r[v]));
  E(r.stats&&r.stats.t==='Les stats'&&r.players.t==='L\'effectif'&&r.treasury.t==='Le bureau','titres des en-têtes : '+JSON.stringify([r.stats,r.players,r.treasury]));
  E(!r.h2&&r.add,'Joueurs : plus de titre en double, le bouton Ajouter reste');
  if(w>1000) E(r.stats.span==='all'&&r.stats.next==='all'&&r.treasury.span==='all','sur PC l\'en-tête prend toute la largeur et le choix de séance aussi : '+JSON.stringify([r.stats,r.treasury]));
  await ctx.close(); }
 // table de marque : jamais d'en-tête
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push('table '+e.message));
 await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForTimeout(1500);
 E(!(await p.$('.pgband')),'pas d\'en-tête sur la table de marque');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })();
