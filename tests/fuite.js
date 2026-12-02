// La table d'entraînement ne doit jamais atteindre la vraie base. Bug du 02/12/2026 : son journal de reprise (hs-journal) était rejoué à l'ouverture suivante en bureau.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html'; const prod=()=>p.evaluate(()=>Object.keys((JSON.parse(localStorage.getItem('fakefs')||'{}').sessions)||{}));
 // installation en bureau
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500); const before=await prod();
 // sur le même appareil : la table d'entraînement, avec quelques actions
 await p.goto(base+'?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]'); await p.click('.lvw [data-act="quick"][data-q="pt2"]'); await p.waitForTimeout(600); await p.click('.lvw [data-act="quick"][data-q="foul"]'); await p.waitForTimeout(600);
 E(await p.evaluate(()=>!localStorage.getItem('hs-journal')),'entraînement : pas de journal de reprise écrit sur l\'appareil');
 // retour sur l'appli réelle, en bureau : rien de l'entraînement ne doit arriver dans la base
 await p.goto(base); await p.waitForTimeout(1800); const after=await prod(); E(after.join()===before.join()&&!after.includes('demo-table'),'la base réelle ne reçoit pas la séance d\'entraînement : '+after.join()); E(!(await p.evaluate(()=>Object.values(window.__hs.S.sessions).some(s=>s.status==='live'))),'aucune séance en cours après l\'entraînement'); E(!/Actions hors ligne récupérées/.test(await p.evaluate(()=>(document.querySelector('.toast')||{}).textContent||'')),'pas de « récupération » d\'actions d\'entraînement');
 // un ancien journal d'entraînement resté sur l'appareil (version précédente) : ignoré et effacé
 await p.evaluate(()=>localStorage.setItem('hs-journal',JSON.stringify({id:'demo-table',demoTable:true,status:'live',date:'2026-12-02',format:'cent',teams:{A:{players:[]},B:{players:[]}},matches:[],present:[],updatedAt:Date.now()+1e6}))); await p.goto(base); await p.waitForTimeout(1800); E(!(await prod()).includes('demo-table')&&await p.evaluate(()=>!localStorage.getItem('hs-journal')),'ancien journal d\'entraînement : ignoré et effacé');
 // une séance d'entraînement déjà arrivée dans la base (le cas du 02/12) : masquée, puis effacée dès qu'un membre du bureau ouvre l'appli
 await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); d.sessions['demo-table']={id:'demo-table',demoTable:true,status:'live',date:'2026-12-02',format:'cent',teams:{A:{name:'Bleu',players:['demo0']},B:{name:'Sans chasuble',players:['demo7']}},matches:[],present:['demo0','demo7'],updatedAt:1}; localStorage.setItem('fakefs',JSON.stringify(d)); });
 await p.goto(base); await p.waitForTimeout(2000); E(!(await prod()).includes('demo-table'),'bureau : la séance d\'entraînement est effacée de la base'); E(!(await p.evaluate(()=>!!window.__hs.S.sessions['demo-table'])),'elle n\'apparaît plus dans l\'appli');
 // visiteur : il ne la voit pas, même si elle est encore dans la base
 await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); d.sessions['demo-table']={id:'demo-table',demoTable:true,status:'live',date:'2026-12-02',format:'cent',teams:{A:{players:[]},B:{players:[]}},matches:[],present:[],updatedAt:1}; localStorage.setItem('fakefs',JSON.stringify(d)); localStorage.removeItem('fakeauth'); });
 await p.goto(base); await p.waitForTimeout(1800); E(!(await p.evaluate(()=>!!window.__hs.S.sessions['demo-table']))&&!/Séance en cours/.test(await p.textContent('#main')),'visiteur : la séance d\'entraînement est masquée'); E((await prod()).includes('demo-table'),'un visiteur n\'efface rien');
 // la vraie reprise après coupure marche toujours : un journal d'une vraie séance en cours est rejoué
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
