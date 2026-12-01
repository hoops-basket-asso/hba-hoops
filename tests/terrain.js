// Saisie au terrain (essai) : on touche la zone du tir, puis le tireur (réussi ou raté). La zone donne la valeur et se note sur le tir.
// Option à cocher, seulement en Complet sur écran large. Sans l'option, la table ne change pas.
const { chromium } = require('playwright'); const PORT=process.env.PORT||8099;
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
  const c=await b.newContext({viewport:{width:1200,height:750},serviceWorkers:'block'}); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(6000);
  await p.goto('http://127.0.0.1:'+PORT+'/index.html?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
  const st=()=>p.evaluate(()=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); const ms=h.matchState(m,s); return {ev:m.events.map(e=>({type:e.type,v:e.v,z:e.z||null,team:e.team,pid:e.pid})),score:ms.score,home:m.home,away:m.away,court:!!s.court}; });
  const zone=(z,t)=>p.dispatchEvent(`#crtSvg path[data-id="${z}"][data-team="${t}"]`,'click');
  // sans l'option : pas de terrain, les boutons +2 / +3 sont là
  E(!(await p.$('#crtSvg')),'option décochée : pas de terrain'); E(await p.$('.lvw .qb[data-q="pt2"]'),'option décochée : les boutons +2 restent');
  // on coche l'option dans le menu ⋯
  await p.click('[data-act="live-more"]'); await p.waitForSelector('#courtBtn'); await p.click('#courtBtn'); await p.waitForSelector('#crtSvg'); let S0=await st(); E(S0.court,'le bouton « Saisie au terrain » doit activer l\'option');
  E(!(await p.$('.courts .qb[data-q="pt2"]'))&&!(await p.$('.courts .qb[data-q="miss3"]')),'au terrain : plus de boutons de tir à côté des noms'); E(await p.$('.courts .qb[data-q="ft1"]')&&await p.$('.courts .qb[data-q="foul"]'),'au terrain : lancers et fautes restent à côté des noms');
  E((await p.$$('#crtSvg path.cz')).length===14,'14 zones attendues (7 par moitié)'); E(!(await p.$('#crtPick')),'aucun tireur proposé tant qu\'aucune zone n\'est touchée');
  // tout tient à l'écran : le terrain ne passe pas sous la barre du bas
  const fit=await p.evaluate(()=>{ const r=document.querySelector('#crtSvg').getBoundingClientRect(); return {b:r.bottom,h:innerHeight,y:scrollY}; }); E(fit.y===0&&fit.b<=fit.h-72,'le terrain doit tenir au-dessus de la barre du bas : '+JSON.stringify(fit));
  const H=S0.home, A=S0.away; const n0=S0.ev.length, sc0=S0.score[H];
  // corner + réussi : +3 avec la zone, puis la question de la passe
  await zone('c',H); await p.waitForSelector('#crtPick.live'); E((await p.$$('#crtPick .crtp')).length===5,'5 tireurs proposés'); E(/Tir à 3 · Corner/.test(await p.textContent('#crtPick')),'titre du bandeau : '+await p.textContent('#crtPick .crth'));
  await p.click('#crtPick .crtp .y'); await p.waitForSelector('[data-act="ast-pick"]'); let S1=await st(); let L=S1.ev[S1.ev.length-1]; E(S1.ev.length===n0+1&&L.type==='pt'&&L.v===3&&L.z==='c'&&L.team===H,'corner réussi = +3 zone c : '+JSON.stringify(L)); E(S1.score[H]===sc0+3,'score +3 attendu'); E(await p.$('.crtflash.ok'),'confirmation « +3 » sur le terrain'); E(!(await p.$('#crtPick')),'le bandeau du tireur se ferme après le tir');
  E(/1\/1/.test(await p.textContent('#crtSvg')),'le terrain affiche 1/1 dans la zone');
  // toucher une zone ferme la question de la passe ; raquette + raté : tir à 2 raté, puis le rebond
  await p.waitForTimeout(450); await zone('r',A); await p.waitForSelector('#crtPick.live'); E(!(await p.$('[data-act="ast-pick"]')),'toucher une zone ferme la question de la passe'); E(/Tir à 2 · Raquette/.test(await p.textContent('#crtPick')),'titre raquette');
  await p.click('#crtPick .crtp:nth-child(2) .n'); await p.waitForSelector('[data-act="reb-pick"]'); let S2=await st(); L=S2.ev[S2.ev.length-1]; E(L.type==='miss'&&L.v===2&&L.z==='r'&&L.team===A,'raquette ratée = tir à 2 raté zone r : '+JSON.stringify(L)); E(S2.score[A]===S1.score[A],'un tir raté ne change pas le score'); E(await p.$('.crtflash.ko'),'confirmation « raté » sur le terrain');
  await p.click('[data-act="reb-pick"]'); await p.waitForTimeout(450); let S3=await st(); E(S3.ev[S3.ev.length-1].type==='reb','le rebond s\'enregistre comme avant');
  // mi-distance = 2, 45° et axe = 3
  for(const [z,v] of [['m',2],['w',3],['t',3]]){ await zone(z,H); await p.waitForSelector('#crtPick.live'); await p.click('#crtPick .crtp:nth-child(3) .y'); await p.waitForSelector('[data-act="ast-pick"]'); const X=await st(); const l=X.ev[X.ev.length-1]; E(l.type==='pt'&&l.v===v&&l.z===z,'zone '+z+' = '+v+' points : '+JSON.stringify(l)); await p.click('[data-act="ast-pick"][data-id=""]'); await p.waitForTimeout(450); }
  // retoucher la même zone la désélectionne ; ✕ annule ; rien n'est écrit
  const n1=(await st()).ev.length; await zone('t',A); await p.waitForSelector('#crtPick.live'); await p.waitForTimeout(600); await zone('t',A); await p.waitForTimeout(200); E(!(await p.$('#crtPick')),'retoucher la zone la désélectionne'); await zone('c',A); await p.waitForSelector('#crtPick.live'); await p.click('[data-act="crt-cancel"]'); await p.waitForTimeout(200); E(!(await p.$('#crtPick'))&&(await st()).ev.length===n1,'✕ annule sans rien écrire');
  // annuler la dernière action retire le tir et son décompte
  const s4=await st(); await p.waitForTimeout(750); await p.click('[data-act="undo"]'); await p.waitForTimeout(500); const s5=await st(); E(s5.ev.length===s4.ev.length-1&&s5.score[H]===s4.score[H]-3,'annuler retire le dernier panier : '+s4.score[H]+' → '+s5.score[H]);
  // inverser les côtés : l'équipe de droite passe à gauche, et le réglage est gardé sur l'appareil
  const side=()=>p.evaluate(()=>{ const q=document.querySelector('#crtSvg g:last-of-type path'); return q.dataset.team; }); const r0=await side(); await p.click('[data-act="crt-flip"]'); await p.waitForTimeout(200); const r1=await side(); E(r0===H&&r1===A,'par défaut l\'équipe de gauche attaque à droite, « Inverser » échange : '+r0+' → '+r1); E(await p.evaluate(()=>localStorage.getItem('hs-crt-flip')==='1'),'le côté est gardé sur l\'appareil');
  // corriger la valeur d'un panier dans le journal retire une zone devenue fausse
  const fix=await p.evaluate(()=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); const i=m.events.findIndex(e=>e.type==='pt'&&e.z==='c'); h.S.sheet={type:'editev',i,mi:null}; h.render(); return i; }); await p.waitForTimeout(500); await p.click('[data-act="ev-val"][data-id="2"]'); await p.waitForTimeout(300); const s6=await st(); E(s6.ev[fix].v===2&&s6.ev[fix].z===null,'corner corrigé en +2 : la zone à 3 points est retirée : '+JSON.stringify(s6.ev[fix]));
  // les zones saisies alimentent les statistiques existantes
  const zs=await p.evaluate(()=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); return h.zoneStats([s]); }); E(zs.n>=3&&zs.z.r[1]===1&&zs.z.r[0]===0&&zs.z.m[0]===1,'zoneStats lit les zones du terrain : '+JSON.stringify(zs.z));
  // on décoche : retour à la table habituelle
  await p.click('[data-act="live-more"]'); await p.waitForSelector('#courtBtn'); await p.waitForTimeout(450); await p.click('#courtBtn'); await p.waitForTimeout(450); E(!(await p.$('#crtSvg'))&&await p.$('.lvw .qb[data-q="pt2"]'),'option décochée : la table habituelle revient');
  await c.close();
  // téléphone : même avec l'option, la table habituelle (pas la place pour un terrain)
  { const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); const p2=await c2.newPage(); p2.on('pageerror',e=>errs.push('tél. '+e.message)); await p2.goto('http://127.0.0.1:'+PORT+'/index.html?mode=test&demo=table&niveau=complet'); await p2.waitForSelector('[data-act="quick"]'); await p2.evaluate(()=>{ const h=window.__hs; Object.values(h.S.sessions).find(x=>x.status==='live').court=true; h.render(); }); await p2.waitForTimeout(300); E(!(await p2.$('#crtSvg'))&&await p2.$('.qb[data-q="pt2"]'),'téléphone : pas de terrain, les boutons +2 restent'); await c2.close(); }
  // niveau « Tirs » (sans rebonds) : pas de terrain non plus
  { const c3=await b.newContext({viewport:{width:1366,height:800},serviceWorkers:'block'}); const p3=await c3.newPage(); p3.on('pageerror',e=>errs.push('tirs '+e.message)); await p3.goto('http://127.0.0.1:'+PORT+'/index.html?mode=test&demo=table'); await p3.waitForSelector('.lvw [data-act="quick"]'); await p3.evaluate(()=>{ const h=window.__hs; Object.values(h.S.sessions).find(x=>x.status==='live').court=true; h.render(); }); await p3.waitForTimeout(300); E(!(await p3.$('#crtSvg')),'hors niveau Complet : pas de terrain'); await c3.close(); }
  console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
