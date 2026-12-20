// Séance clôturée : le bureau retrouve le journal de la voix (sauvegardé en ligne) dans le Journal des matchs et peut le télécharger.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce',acceptDownloads:true}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0]; const m=s.matches.filter(x=>x.status==='done')[0];
   d.voice=d.voice||{}; d.voice[String(s.id).replace(/[^A-Za-z0-9_-]/g,'_')+'_'+m.n]={lines:[{w:1000,el:5000,txt:'phrase témoin numéro un'},{w:9000,el:12000,txt:'phrase témoin numéro deux'}],ign:[]};
   localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id,n:m.n,date:s.date}; });
 await p.goto(base); await p.waitForTimeout(1800);
 await p.evaluate(()=>{ const S=window.__hs.S; S.sheet=null; S.view='stats'; S.period='session'; window.__hs.render(); }); await p.waitForTimeout(300); await p.click('#main >> text="Équipes"'); await p.waitForTimeout(1200);
 const line=await p.$('#vxClosed'); E(!!line,'ligne « Journal de la voix » attendue dans le Journal des matchs');
 if(line){ E(/2 phrases sur 1 match/.test(await line.textContent()),'compte des phrases ('+(await line.textContent())+')');
   const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#vxClosed [data-act="vx-dl"]')]); const f=await dl.path(); const txt=fs.readFileSync(f,'utf8');
   E(dl.suggestedFilename()==='voix-'+info.date+'.txt','nom du fichier ('+dl.suggestedFilename()+')'); E(/phrase témoin numéro un/.test(txt)&&/phrase témoin numéro deux/.test(txt)&&new RegExp('MATCH '+info.n).test(txt)&&/Saisi :/.test(txt),'le fichier contient la voix et la saisie'); }
 // bug du 20/12 : séance affichée par défaut (aucune choisie dans la liste) → « Ajouter une action oubliée » et ✎ doivent s'ouvrir quand même
 E(await p.evaluate(()=>!window.__hs.S.sid),'départ sans séance choisie');
 await p.click('#jaddBtn'); await p.waitForTimeout(300); E(!!(await p.$('#addEv')),'« Ajouter une action oubliée » s\'ouvre sans séance choisie'); await p.evaluate(()=>{ window.__hs.S.sheet=null; window.__hs.S.sid=null; window.__hs.render(); }); await p.waitForTimeout(200);
 await p.click('.log [data-act="edit-ev"]'); await p.waitForTimeout(300); E(await p.evaluate(()=>!!window.__hs.S.sheet&&/Corriger/.test(document.querySelector('#overlay').textContent)),'✎ sur une ligne du journal s\'ouvre sans séance choisie'); await p.evaluate(()=>{ window.__hs.S.sheet=null; window.__hs.render(); });
 // hors bureau : pas de ligne
 await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=false; h.render(); }); await p.waitForTimeout(200); E(!(await p.$('#vxClosed')),'hors bureau : pas de journal de la voix');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
