// Édition des fêtes : du 24 décembre au 2 janvier, les images partagées portent un liseré doré et une étiquette, l'accueil une ligne.
// Une image de séance suit la date de la séance. Le bureau peut couper l'édition. Hors période, rien ne change.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ /* les blocs repliés (réglages, sanctions, autres images) sont ouverts pour ce test */ try{ localStorage.setItem('hs-fold-all','1'); }catch(e){} try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); if(!localStorage.getItem('hs-fete-preview')) localStorage.setItem('hs-fete-preview','auto'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500); await p.goto(base); await p.waitForTimeout(1500);
 // le calendrier
 const cal=await p.evaluate(()=>{ const f=window.__hs.feteOf; return ['2026-12-23','2026-12-24','2026-12-27','2026-12-31','2027-01-02','2027-01-03','2027-06-15'].map(d=>(f(d)||{}).k||''); });
 E(JSON.stringify(cal)===JSON.stringify(['','fetes','fetes','fetes','fetes','','']),'calendrier du 24/12 au 02/01 : '+JSON.stringify(cal));
 // les trois autres éditions suivent le calendrier du club : de 2 jours avant à 4 jours après le rendez-vous
 const ev=await p.evaluate(()=>{ const h=window.__hs,S=h.S,f=d=>(h.feteOf(d)||{}).k||''; const add=(iso,n)=>{ const t=new Date(iso+'T12:00:00'); t.setDate(t.getDate()+n); return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); };
   const keep={mid:S.config.midSeason,end:S.config.awardsEnd,ses:S.sessions}; S.config.midSeason='2027-02-21'; S.config.awardsEnd='2027-07-04'; S.sessions={a:{id:'a',date:'2026-09-13',status:'closed',matches:[]},b:{id:'b',date:'2026-09-20',status:'closed',matches:[]}};
   const out={mid:[-3,-2,0,4,5].map(n=>f(add('2027-02-21',n))),end:[-3,-2,0,4,5].map(n=>f(add('2027-07-04',n))),first:[-3,-2,0,4,5,7].map(n=>f(add('2026-09-13',n)))};
   S.config.midSeason='none'; out.none=f('2027-02-21'); S.config.fete=false; S.config.midSeason='2027-02-21'; out.off=f('2027-02-21'); delete S.config.fete; S.config.midSeason=keep.mid; S.config.awardsEnd=keep.end; if(keep.mid===undefined) delete S.config.midSeason; if(keep.end===undefined) delete S.config.awardsEnd; S.sessions=keep.ses; return out; });
 E(JSON.stringify(ev.mid)===JSON.stringify(['','mi','mi','mi','']),'mi-saison : '+JSON.stringify(ev.mid)); E(JSON.stringify(ev.end)===JSON.stringify(['','finale','finale','finale','']),'finale : '+JSON.stringify(ev.end));
 E(JSON.stringify(ev.first)===JSON.stringify(['','reprise','reprise','reprise','','']),'reprise (première séance, pas la deuxième) : '+JSON.stringify(ev.first)); E(ev.none===''&&ev.off==='','pas de mi-saison prévue ou éditions coupées : rien '+JSON.stringify([ev.none,ev.off]));
 // les images : celle d'une séance suit la date de la séance
 const img=await p.evaluate(async()=>{ const h=window.__hs,S=h.S; const s=Object.values(S.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0]; const d0=s.date;
   const gold=c=>{ const x=c.getContext('2d'); let n=0; const d=x.getImageData(8,Math.round(c.height/2)-40,8,80).data; for(let i=0;i<d.length;i+=4) if(Math.abs(d[i]-233)<26&&Math.abs(d[i+1]-196)<26&&Math.abs(d[i+2]-106)<40) n++; return n; };
   const out={}; s.date='2026-12-27'; let c=await h.summaryImage(s,'detail'); out.in=[c._fete||'',gold(c),c.width]; c=await h.summaryImage(s,'poster'); out.poster=[c._fete||'',gold(c)];
   s.date='2026-12-20'; c=await h.summaryImage(s,'detail'); out.out=[c._fete||'',gold(c)];
   S.config=S.config||{}; S.config.fete=false; s.date='2026-12-27'; c=await h.summaryImage(s,'detail'); out.off=[c._fete||'',gold(c)]; delete S.config.fete; s.date=d0; return out; });
 E(img.in[0]==='fetes'&&img.in[1]>40&&img.in[2]===1080,'séance du 27/12 : détail décoré '+JSON.stringify(img.in)); E(img.poster[0]==='fetes'&&img.poster[1]>40,'séance du 27/12 : affiche décorée '+JSON.stringify(img.poster));
 E(img.out[0]===''&&img.out[1]===0,'séance du 20/12 : aucune trace du décor '+JSON.stringify(img.out)); E(img.off[0]===''&&img.off[1]===0,'édition coupée par le bureau : aucune trace '+JSON.stringify(img.off));
 // l'accueil : une ligne en aperçu, rien sinon ; le réglage et son bouton d'essai
 const strip=async()=>p.evaluate(()=>{ const h=window.__hs; h.S.sheet=null; h.S.view='home'; h.render(); const e=document.getElementById('feteStrip'); return e?e.textContent.replace(/\s+/g,' ').trim():''; });
 await p.evaluate(()=>localStorage.setItem('hs-fete-preview','off')); E(await strip()==='','hors édition : pas de ligne sur l\'accueil');
 await p.evaluate(()=>{ const h=window.__hs; h.S.view='settings'; h.render(); }); await p.waitForTimeout(300); E(await p.$('#cfFeteOn')&&await p.isChecked('#cfFeteOn'),'réglage présent et actif par défaut'); E((await p.$$('[data-act="fete-try"]')).length===4,'quatre éditions listées dans les réglages');
 await p.evaluate(()=>localStorage.removeItem('hs-fete-preview')); await p.click('[data-act="fete-try"][data-id="fetes"]'); await p.waitForTimeout(300); E(/Édition des fêtes/.test(await strip()),'« Essayer ici » : la ligne apparaît sur l\'accueil'); E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de défilement horizontal');
 await p.evaluate(()=>{ const h=window.__hs; h.S.view='settings'; h.render(); }); await p.waitForTimeout(300); await p.click('[data-act="fete-try"][data-id="fetes"]'); await p.waitForTimeout(300); E(await p.evaluate(()=>!localStorage.getItem('hs-fete-preview')),'second appui : aperçu arrêté');
 await b.close(); if(errs.length){ console.log('ECHECS:\n- '+errs.join('\n- ')); process.exit(1); } console.log('OK fetes : quatre éditions, calendrier, images de la séance, réglage du bureau, bandeau de l\'accueil');
})();
