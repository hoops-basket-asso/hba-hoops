// Distinctions de la saison : adresse (globale, 3 points, raquette, mi-distance) et rebond. Sans trophée.
// Chacune a un volume minimum et ne s'ouvre que lorsque 5 joueurs réguliers l'atteignent. Fermée, elle dit combien il en manque.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForTimeout(1200);
 // une saison fabriquée : 2 dimanches, 10 joueurs, 6 matchs suivis en complet par dimanche. Les cinq joueurs de l'équipe A tirent à 3 points, quatre seulement dans la raquette.
 const r=await p.evaluate(()=>{ const h=window.__hs,S=h.S; const ids=Object.keys(S.players).slice(0,10); const A=ids.slice(0,5), B=ids.slice(5,10); let t=Date.now()-40*864e5; const iso=n=>{ const d=new Date(); d.setDate(d.getDate()-n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
   const mk=(sid,day)=>({id:sid,date:iso(day),status:'closed',format:'duel',rich:true,richReb:true,zones:true,teams:{A:{name:'Noir',color:'noir',players:A},B:{name:'Blanc',color:'blanc',players:B}},present:[...A,...B],matches:[1,2,3,4,5,6].map(n=>{ const ev=[]; let el=0; const add=e=>ev.push({...e,t:(t+=4000),el:(el+=4000)});
     A.forEach((id,i)=>{ /* à 3 points : i paniers sur 3 tirs par match pour les joueurs 0 à 5 (0 à 2 réussis) */ for(let k=0;k<3;k++) add({type:k<Math.min(2,i%3)?'pt':'miss',v:3,z:'w',pid:id,team:'A'}); if(i<4){ for(let k=0;k<2;k++) add({type:k<(i%2)+1?'pt':'miss',v:2,z:'r',pid:id,team:'A'}); } add({type:'reb',pid:id,team:'A',off:false}); if(i===4) add({type:'reb',pid:id,team:'A',off:true}); });
     B.forEach(id=>{ add({type:'pt',v:2,z:'m',pid:id,team:'B'}); });
     return {n,id:sid+'m'+n,home:'A',away:'B',lineup:{A,B},roster:{A,B},events:ev,status:'done',elapsedMs:420000,lvl:2,winner:'A'}; }),updatedAt:Date.now()});
   Object.keys(S.sessions).forEach(k=>delete S.sessions[k]); [['d1',14],['d2',7]].forEach(([k,d])=>S.sessions[k]=mk(k,d)); S._prof=null; S._hon=null; S._cache.badges={}; S._cache.season=null;
   const H=h.seasonHonors(); return {n:H.n,minPres:H.minPres,list:H.list.map(x=>({k:x.k,n:x.n,open:x.open,min:x.min,top:x.top.map(t=>[ids.indexOf(t.pid),t.value])})),A:A.length}; });
 const L=Object.fromEntries(r.list.map(x=>[x.k,x]));
 E(r.list.length===5&&r.n===2&&r.minPres===1,'cinq distinctions, sur 2 dimanches : '+JSON.stringify([r.list.length,r.n,r.minPres]));
 // 3 points : 36 tirs chacun pour 5 joueurs → ouverte ; le premier est le joueur à 2 paniers sur 3 (24 sur 36, 67 %)
 E(L.adr3.open&&L.adr3.n===5&&/^67 % · 24 sur 36$/.test(L.adr3.top[0][1])&&L.adr3.top[0][0]===2,'3 points ouverte, 5 qualifiés, premier à 67 % : '+JSON.stringify(L.adr3));
 // raquette : 24 tirs chacun, mais 4 joueurs seulement → fermée, et elle le dit
 E(!L.paint.open&&L.paint.n===4,'raquette fermée : 4 qualifiés sur 5 nécessaires '+JSON.stringify(L.paint)); E(!L.mid.open&&L.mid.n===0,'mi-distance fermée : 12 tirs chacun, sous le minimum de 15 '+JSON.stringify(L.mid));
 E(L.adr.open&&L.adr.n===5,'adresse globale ouverte '+JSON.stringify(L.adr)); E(L.reb.open&&L.reb.top[0][0]===4&&/24 en 12 matchs/.test(L.reb.top[0][1]),'rebond : le joueur aux 2 rebonds par match est premier '+JSON.stringify(L.reb));
 await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.sheet=null; S.view='stats'; S.period='season'; h.render(); }); await p.waitForTimeout(400); await p.click('#main >> text="Trophées"'); await p.waitForTimeout(500);
 const card=await p.evaluate(()=>{ const c=document.getElementById('honorsCard'); return c?{rows:[...c.querySelectorAll('[data-hon]')].map(x=>[x.dataset.hon,!!x.dataset.wait,x.textContent.replace(/\s+/g,' ').trim()]),txt:c.textContent}:null; });
 E(card&&card.rows.length===5,'la carte liste les cinq distinctions'); if(card){ const w=card.rows.find(x=>x[0]==='paint'); E(w&&w[1]&&/il faut 5 joueurs avec au moins 15 tirs dans la raquette \(4 pour l'instant\)/.test(w[2]),'distinction fermée : elle dit ce qu\'il manque : '+(w&&w[2])); E(/Sans trophée ni médaille/.test(card.txt),'la carte précise qu\'il n\'y a pas de trophée'); E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de défilement horizontal'); }
 const main=await p.textContent('#main'); E(/Le plus de points au total/.test(main)&&/Le plus de passes au total/.test(main)||!/🔥/.test(main),'sur la saison, les totaux ne s\'appellent plus « Meilleur marqueur » ni « Meilleur passeur »');
 await b.close(); if(errs.length){ console.log('ECHECS:\n- '+errs.join('\n- ')); process.exit(1); } console.log('OK distinctions : seuils, ouverture à 5 qualifiés, carte, libellés des totaux');
})();
