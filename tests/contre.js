// Contre : si le tir contré n'a pas été saisi, l'appli demande qui a tiré (équipe adverse, joueurs sur le terrain) et le compte raté, puis propose le rebond.
const { chromium } = require('playwright'); const PORT=process.env.PORT||8099;
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
  const c=await b.newContext({viewport:{width:1366,height:800},serviceWorkers:'block'}); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(6000);
  await p.goto('http://127.0.0.1:'+PORT+'/index.html?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="tap-player"][data-bench="0"]');
  const blk=async(pid)=>{ await p.click(`.lvw [data-act="tap-player"][data-id="${pid}"]`); await p.waitForSelector('[data-ev="blk"]'); await p.waitForTimeout(500); await p.click('.sheet [data-ev="blk"]'); await p.waitForTimeout(300); };
  const ev=()=>p.evaluate(()=>{ const s=Object.values(window.__hs.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); return m.events.map(e=>({type:e.type,team:e.team,pid:e.pid,v:e.v,blocked:!!e.blocked})); });
  const st=()=>p.evaluate(()=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); const x=h.matchState(m,s); return {on:x.on,home:m.home,away:m.away}; });
  // 1. contre sans tir saisi : le bandeau demande qui a été contré, avec les joueurs adverses sur le terrain
  const btn=await p.$('.lvw [data-act="tap-player"][data-bench="0"]'); const by=await btn.getAttribute('data-id'), team=await btn.getAttribute('data-team'); const S0=await st(); const opp=team===S0.home?S0.away:S0.home;
  let n0=(await ev()).length; await blk(by);  await p.waitForSelector('#blkBar');
  const ids=await p.$$eval('#blkBar [data-act="blk-pick"]',l=>l.map(x=>x.getAttribute('data-id')).filter(Boolean)); E(JSON.stringify(ids.sort())===JSON.stringify([...S0.on[opp]].sort()),'le bandeau doit lister les joueurs adverses sur le terrain : '+JSON.stringify(ids));
  // 2. on choisit le tireur : un tir à 2 points raté est inséré juste avant le contre, puis le rebond est proposé
  const shooter=ids[0]; await p.click(`#blkBar [data-act="blk-pick"][data-id="${shooter}"]`); await p.waitForTimeout(300);
  let L=await ev(); E(L.length===n0+2,'contre + tir raté attendus : '+(L.length-n0)); const a=L[L.length-2], bk=L[L.length-1];
  E(a.type==='miss'&&a.pid===shooter&&a.team===opp&&a.v===2&&a.blocked,'tir raté du joueur contré attendu juste avant le contre : '+JSON.stringify(a)); E(bk.type==='blk'&&bk.pid===by,'le contre reste la dernière action : '+JSON.stringify(bk));
  E(await p.$('.rebbar:not(#blkBar)'),'après le contre, le rebond doit être proposé');
  const fg=await p.evaluate(sh=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); const r=h.matchState(m,s).pl[sh]; return r&&{a2:r.a2,k2:r.k2}; },shooter); E(fg&&fg.a2>=1,'le tir contré compte dans les tirs tentés du joueur : '+JSON.stringify(fg));
  await p.click('[data-act="reb-pick"]'); await p.waitForTimeout(450);
  // 3. tir à 3 points contré
  n0=(await ev()).length; await blk(by);  await p.waitForSelector('#blkBar'); await p.click('#blk3'); await p.waitForTimeout(150); await p.click('#blkBar [data-act="blk-pick"]:not([data-id=""])'); await p.waitForTimeout(300);
  L=await ev(); E(L[L.length-2].type==='miss'&&L[L.length-2].v===3,'tir à 3 points contré attendu : '+JSON.stringify(L[L.length-2])); await p.click('[data-act="reb-pick"]'); await p.waitForTimeout(450);
  // 4. « je ne sais pas » : le contre seul, rien d'autre
  n0=(await ev()).length; await blk(by); await p.waitForSelector('#blkBar'); await p.click('#blkBar [data-act="blk-pick"][data-id=""]'); await p.waitForTimeout(300); L=await ev(); E(L.length===n0+1&&L[L.length-1].type==='blk','« je ne sais pas » : le contre seul');
  // 5. tir raté d'abord, puis contre : pas de question, comme avant
  await p.waitForTimeout(450); const oppBtn=await p.$(`.lvw [data-act="quick"][data-q="miss2"][data-team="${opp}"]`); await oppBtn.click(); await p.waitForSelector('.rebbar'); n0=(await ev()).length; await blk(by);
  E(!(await p.$('#blkBar')),'tir raté déjà saisi : pas de question'); L=await ev(); E(L.length===n0+1&&L[L.length-1].type==='blk','tir raté puis contre : le contre seul'); E(await p.$('.rebbar'),'le rebond reste proposé');
  // 6. annuler efface la question
  await p.click('[data-act="reb-pick"]'); await p.waitForTimeout(750); await blk(by); await p.waitForSelector('#blkBar'); await p.keyboard.press('Backspace'); await p.waitForTimeout(500); E(!(await p.$('#blkBar')),'après « annuler », plus de question');
  console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
