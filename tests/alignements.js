// Alignements : ce qui doit tomber juste à l'écran. Médailles dans leur marche, textes au même bord dans les listes à icône,
// scores à la même hauteur même avec un nom d'équipe long, lignes du ladder jamais coupées, tuiles d'une rangée sur les mêmes lignes.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})}); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 for(const W of [360,412]){ const ctx=await b.newContext({viewport:{width:W,height:800},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); }catch(e){} });
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(W+' '+e.message)); p.on('dialog',d=>d.accept());
  // la table : « Sans chasuble » tient sur deux lignes, les deux scores restent à la même hauteur
  await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForTimeout(1200);
  const sc=await p.$$eval('.teams .tm .sc',e=>e.map(x=>Math.round(x.getBoundingClientRect().top))); E(sc.length===2&&Math.abs(sc[0]-sc[1])<=1,W+' : les deux scores ne sont pas à la même hauteur '+JSON.stringify(sc));
  // l'accueil et les stats, sur la saison de démonstration
  await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=1'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.sheet=null; S.view='home'; h.render(); }); await p.waitForTimeout(400);
  const pod=await p.$$eval('.hpod .step',e=>e.map(s=>{ const r=s.getBoundingClientRect(), i=s.firstElementChild?s.firstElementChild.getBoundingClientRect():r; return [Math.round(i.top-r.top),Math.round(r.bottom-i.bottom)]; }));
  if(pod.length) E(pod.every(x=>x[0]>=2&&x[1]>=2),W+' : une médaille du podium sort de sa marche '+JSON.stringify(pod));
  await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.view='stats'; S.period='season'; h.render(); }); await p.waitForTimeout(500);
  const cut=await p.$$eval('#ladList .sub, #ladList .sub2',e=>e.filter(x=>x.offsetParent&&x.scrollWidth>x.clientWidth+1).map(x=>x.textContent.trim().slice(0,40))); E(!cut.length,W+' : des lignes du ladder sont coupées '+JSON.stringify(cut.slice(0,3)));
  const tro=await p.$('#main >> text="Trophées"'); if(tro){ await tro.click(); await p.waitForTimeout(400); const xs=await p.$$eval('#main .card .lead',e=>{ const g={}; e.filter(x=>x.offsetParent&&x.querySelector(':scope>.ico')).forEach(x=>{ const k=x.parentElement.id||x.parentElement.className; (g[k]=g[k]||[]).push(Math.round(x.querySelector(':scope>.ico+div').getBoundingClientRect().left)); }); return Object.values(g); }); E(xs.length&&xs.every(a=>Math.max(...a)-Math.min(...a)<=1),W+' : dans une liste à icône, les textes ne partent pas du même bord '+JSON.stringify(xs)); }
  const tl=await p.evaluate(()=>[...document.querySelectorAll('.tiles')].filter(t=>t.offsetParent).map(t=>{ const rows={}; [...t.children].forEach(c=>{ const v=c.querySelector('.v'); if(!v) return; const k=Math.round(c.getBoundingClientRect().top); (rows[k]=rows[k]||[]).push(Math.round(v.getBoundingClientRect().top)); }); return Object.values(rows).map(a=>Math.max(...a)-Math.min(...a)); }).flat()); E(tl.every(d=>d<=1),W+' : dans une rangée de tuiles, les chiffres ne sont pas à la même hauteur '+JSON.stringify(tl));
  E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),W+' : défilement horizontal'); await ctx.close(); }
 await b.close(); if(errs.length){ console.log('ECHECS:\n- '+errs.join('\n- ')); process.exit(1); } console.log('OK alignements : podium, listes à icône, scores, ladder, tuiles, à 360 et 412 px');
})();
