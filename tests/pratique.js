// Le lot « pratique » : trace lancement/clôture, outils du bureau, agenda + itinéraire, Nos règles, rappel d'installation.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async(opt)=>{ const ctx=await b.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',acceptDownloads:true,...opt}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return {ctx,p}; };
 const base='http://127.0.0.1:8099/index.html'; const {ctx,p}=await mk({});
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // une vieille séance (plus de 3 mois) pour que « pas venus depuis 3 mois » ait du recul
 await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); const src=Object.values(d.sessions)[0]; const c=JSON.parse(JSON.stringify(src)); c.id='old1'; c.date='2026-08-02'; d.sessions.old1=c; localStorage.setItem('fakefs',JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage',{key:'fakefs'})); });
 await p.goto(base); await p.waitForTimeout(1800);
 // ---- outils du bureau ----
 E(await p.$('#bureauTools'),'bureau : carte « Outils du bureau » sur l\'accueil'); E(await p.evaluate(()=>!document.querySelector('#bureauTools').open),'outils du bureau repliés par défaut'); await p.click('#bureauTools>summary'); await p.waitForTimeout(300); E(await p.evaluate(()=>document.querySelector('#bureauTools').open&&JSON.parse(localStorage.getItem('hs-fold')).includes('btools')),'outils ouverts : le choix est gardé');
 const href=await p.getAttribute('#trainBtn','href'); E(/mode=test/.test(href)&&/demo=table/.test(href),'bouton table d\'entraînement : lien en mode test ('+href+')');
 const nPh=await p.$$eval('#toolPhotos [data-act="edit-player"]',e=>e.length); const seen=await p.evaluate(()=>{ const S=window.__hs.S; const ids=new Set(); Object.values(S.sessions).filter(s=>s.date>='2026-09-01').forEach(s=>Object.values(s.teams||{}).forEach(t=>(t.players||[]).forEach(i=>ids.add(i)))); return ids.size; });
 E(nPh>0&&nPh<=seen,'sans photo : seulement des joueurs vus cette saison ('+nPh+' / '+seen+')');
 const nSl=await p.$$eval('#toolSleep [data-act="sleep-player"]',e=>e.length); E(nSl>0,'pas venus depuis 3 mois : liste non vide ('+nSl+')');
 const sid=await p.getAttribute('#toolSleep [data-act="sleep-player"]','data-id'); E(await p.evaluate(id=>{ const S=window.__hs.S; return !Object.values(S.sessions).some(s=>s.date>='2026-09-04'&&Object.values(s.teams||{}).some(t=>(t.players||[]).includes(id))); },sid),'le joueur proposé au sommeil n\'a pas joué récemment');
 await p.evaluate(()=>document.querySelector('#toolSleep').open=true); await p.click('#toolSleep [data-act="sleep-player"]'); await p.waitForTimeout(700);
 E(await p.evaluate(id=>window.__hs.S.players[id].active===false&&JSON.parse(localStorage.getItem('fakefs')).players[id].active===false,sid),'mettre en sommeil : joueur désactivé et enregistré'); E((await p.$$eval('#toolSleep [data-act="sleep-player"]',e=>e.length))===nSl-1,'il sort de la liste');
 const reg=await p.$$eval('#toolReg .row',e=>e.map(x=>x.textContent)); E(reg.length>0&&reg.length<=15,'réguliers hors adhérents : liste ('+reg.length+')'); E(await p.evaluate(()=>{ const S=window.__hs.S; return [...document.querySelectorAll('#toolReg .row')].every(r=>{ const n=r.textContent.replace(/^\d+\.\s*/,''); const pl=Object.values(S.players).find(q=>n.startsWith(q.name)); return pl&&!pl.member; }); }),'aucun adhérent dans la liste des réguliers');
 // ---- prochaine séance : agenda + itinéraire ----
 E(await p.$('#nextCard [data-act="next-ics"]'),'prochaine séance : bouton agenda'); const maps=await p.getAttribute('#nextTools a','href'); E(/google\.com\/maps\/search/.test(maps)&&/query=.+/.test(maps),'itinéraire : lien vers la carte ('+maps+')');
 const ics=await p.evaluate(()=>window.__hs.nextIcs({date:'2026-12-06',time:'10h30 – 12h30',place:'Gymnase, 3 rue X; Paris'})); E(/DTSTART;TZID=Europe\/Paris:20261206T103000/.test(ics)&&/DTEND;TZID=Europe\/Paris:20261206T123000/.test(ics)&&ics.includes('LOCATION:Gymnase\\, 3 rue X\\; Paris'),'agenda : bonnes heures et lieu\n'+ics);
 const ics2=await p.evaluate(()=>window.__hs.nextIcs({date:'2026-12-13',time:'11h – 13h',place:''})); E(/T110000/.test(ics2)&&/T130000/.test(ics2),'agenda : horaire « 11h – 13h »');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#nextCard [data-act="next-ics"]')]); E(/\.ics$/.test(dl.suggestedFilename()),'agenda : fichier .ics téléchargé');
 // ---- Nos règles : brouillon pour le bureau ----
 E(/brouillon/.test(await p.textContent('#rulesBtn')),'bureau : bouton « Nos règles (brouillon) »'); await p.waitForTimeout(500); await p.click('#rulesBtn'); await p.waitForTimeout(500); const rt=await p.textContent('#rulesSheet');
 E(/Brouillon/.test(rt)&&/mardi à 13 h/.test(rt)&&/liste des 21/.test(rt)&&/une carafe ou 45 €/.test(rt)&&/12 points/.test(rt)&&/mort subite/.test(rt)&&/20 secondes/.test(rt)&&/Seul le capitaine/.test(rt)&&/collectiveestannoncéeàla5e/.test(rt.replace(/\s/g,''))&&/partirdela6e:2lancers/.test(rt.replace(/\s/g,'')),'règles : les points clés y sont'); E((await p.$$eval('#rulesSheet .rsec',e=>e.length))===6,'règles : 6 rubriques');
 await p.click('#rulesSheet [data-act="sheet-close"]'); await p.waitForTimeout(500);
 // ---- incident ouvert : l'échéance des 7 jours ----
 await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); const sx=Object.values(d.sessions).find(x=>x.date==='2026-10-04'); const pid=sx.teams.A.players[0]; sx.incidents=[{id:'inc1',pid,kind:'blocage',note:'',matchN:2,t:1,status:'open'}]; sx.updatedAt=Date.now(); localStorage.setItem('fakefs',JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage',{key:'fakefs'})); }); await p.waitForTimeout(700);
 await p.evaluate(()=>{ window.__hs.S.view='discipline'; window.__hs.render(); }); await p.waitForTimeout(300); { const t=await p.textContent('.incdl').catch(()=>''); E(/Délai de 7 jours dépassé de \d+ jours/.test(t),'incident ancien : délai dépassé affiché ('+t+')'); }
 await p.evaluate(()=>{ window.__hs.S.view='home'; window.__hs.render(); }); await p.waitForTimeout(300);
 // ---- trace : qui a lancé, qui a clôturé ----
 const tr=await p.evaluate(()=>{ const S=window.__hs.S; return Object.values(S.sessions).length; }); E(tr>0,'séances chargées');
 // visiteur identifié sur téléphone : pas de règles tant que non publiées, rappel d'installation
 const {p:q}=await mk({viewport:{width:390,height:800},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1'});
 const fsData=await p.evaluate(()=>localStorage.getItem('fakefs')); const pid=await p.evaluate(()=>Object.values(window.__hs.S.sessions).find(s=>s.date>='2026-09-01').teams.A.players[0]);
 await q.goto(base); await q.evaluate(([d,id])=>{ localStorage.setItem('fakefs',d); localStorage.setItem('hs-me',id); localStorage.setItem('hs-ph-sent',id); },[fsData,pid]); await q.goto(base); await q.waitForTimeout(1800);
 E(!(await q.$('#bureauTools')),'joueur : pas d\'outils du bureau'); E(!(await q.$('#rulesBtn')),'joueur : pas de règles tant que le bureau ne les affiche pas'); E(await q.$('#nextCard [data-act="next-ics"]'),'joueur : bouton agenda');
 E(/Partager/.test(await q.textContent('#a2hsCard').catch(()=>'')),'iPhone : rappel d\'installation avec le mode d\'emploi Safari'); await q.click('[data-act="a2hs-no"]'); await q.waitForTimeout(500); E(!(await q.$('#a2hsCard')),'rappel fermé'); await q.goto(base); await q.waitForTimeout(1500); E(!(await q.$('#a2hsCard')),'rappel : ne revient pas');
 // le bureau publie les règles → le joueur les voit, sans la mention brouillon
 await q.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); d.config.main.rulesOn=true; localStorage.setItem('fakefs',JSON.stringify(d)); }); await q.goto(base); await q.waitForTimeout(1800);
 const hasBtn=await q.$('#rulesBtn'); E(hasBtn,'règles publiées : le joueur voit le bouton'); if(hasBtn){ E(!/brouillon/.test(await q.textContent('#rulesBtn')),'plus de mention brouillon'); await q.click('#rulesBtn'); await q.waitForTimeout(500); E(!/Brouillon/.test(await q.textContent('#rulesSheet')),'feuille sans bandeau brouillon'); E(await q.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'téléphone : pas de débordement'); }
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
