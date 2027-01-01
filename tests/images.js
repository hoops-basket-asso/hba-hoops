// Championnat (2 pts V / 1 pt D) et duos, sur la vraie base du 08/11 si présente, sinon la fixture.
const { chromium } = require('playwright'); const fs=require('fs');
const SRC=process.argv[2]||'tests/fixture-export.json';
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});
  const fake=fs.readFileSync('tests/fake-firebase.js','utf8');
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'}));
  await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  await ctx.route(/fonts\.googleapis|fonts\.gstatic/, r=>r.fulfill({contentType:'text/css',body:''}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); const E=(c,m)=>{ if(!c) errs.push(m); };
  await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(800);
  await p.click('[data-act="show-login"]').catch(()=>{}); await p.waitForTimeout(150); await p.fill('#fbEmail','w.simbnag@gmail.com'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
  await p.setInputFiles('#impFile',SRC); await p.fill('#bureauEmails','w.simbnag@gmail.com'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(2500);
  // Images à partager : ladder de la semaine + résumé de séance, et impact « terrain / banc »
  await p.click('[data-go="stats"]'); await p.waitForTimeout(300); await p.click('[data-period="season"]').catch(()=>{}); await p.waitForTimeout(300);
  /* l'image du ladder se fait depuis le Débrief (nettoyage du 01/01/2027) */ await p.evaluate(`(()=>{ const h=window.__hs; h.S.sheet=null; h.S.view='share'; h.render(); document.querySelectorAll('details.cfold').forEach(d=>d.open=true); })()`); await p.waitForTimeout(300); await p.click('[data-act="ladder-img"]'); await p.waitForTimeout(1500);
  E(await p.evaluate(()=>{ const i=document.querySelector('#imgOut img'); return !!(i&&i.naturalWidth===1080&&i.naturalHeight>1200&&i.naturalHeight<1900); }),'image ladder absente ou mal dimensionnée');
 await p.evaluate(()=>{ const h=window.__hs; h.S.view='stats'; h.render(); }); await p.waitForTimeout(300);  const sum=await p.evaluate(async()=>{ const h=window.__hs; const s=Object.values(h.S.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0]; const c=await h.summaryImage(s); return [c.width,c.height]; });
  E(sum[0]===1080&&sum[1]>900&&sum[1]<3200,'image résumé mal dimensionnée '+sum);
  const lad=await p.evaluate(()=>{ const h=window.__hs; const L=h.ladderOf(h.seasonLadderSessions()); return {n:L.list.length,sorted:L.list.every((e,i,a)=>!i||a[i-1].note>=e.note),bounded:L.list.every(e=>e.note>=0&&e.note<=10.0001)}; });
  E(lad.sorted&&lad.bounded,'ladder non trié ou note hors bornes '+JSON.stringify(lad));
  // impact : écart terrain/banc par 10 min, jamais affiché sur une seule séance, ≈ sous 60 min de chaque côté
  const imp=await p.evaluate(()=>{ const h=window.__hs; const ag=h.aggregate(h.seasonLadderSessions()); const r=ag.pl.find(x=>x.onT>0&&x.offT>0); if(!r) return {skip:true};
    const v=h.impPerMatch(r); const exp=600000*(r.onPm/r.onT-r.offPm/r.offT); return {ok:Math.abs(v-exp)<1e-9,label:h.impLabel(r),reliable:h.impOk(r)}; });
  E(imp.skip||(imp.ok&&(imp.reliable||/≈/.test(imp.label))),'impact mal calculé '+JSON.stringify(imp));
  await p.click('[data-period="session"]'); await p.waitForTimeout(300); await p.click('[data-stats-seg="top"]').catch(()=>{}); await p.waitForTimeout(300);
  E(!/Impact/.test(await p.evaluate(()=>document.querySelector('#main').innerText)),'impact affiché sur une seule séance');
  // défense : points encaissés par l'équipe pour 10 min sur le terrain ; cohérence avec les scores, et présence dans la note
  const df=await p.evaluate(()=>{ const h=window.__hs; const ses=h.seasonLadderSessions(); let bad=[]; for(const s of ses) for(const m of s.matches){ if(m.status!=='done') continue; const st=h.matchState(m,s); for(const t of [m.home,m.away]){ const o=t===m.home?m.away:m.home; for(const [pid,x] of Object.entries(st.pl)){ if((x.onAg||0)>st.score[o]+st.score[t]||(x.onFor||0)<0) bad.push(pid); } const five=(m.lineup&&m.lineup[t])||[]; if(five.length&&!st.subsBy[t]) five.forEach(pid=>{ const x=st.pl[pid]; if(x&&x.onAg!==st.score[o]) bad.push('five '+pid); }); } }
    const L=h.ladderOf(ses); const withD=L.list.every(e=>e.parts.D>0&&e.parts.D<=10.0001); const r=L.rows.find(x=>x.min>0); return {bad:bad.length,withD,rate:r?h.defRate(r):null,exp:r?r.onAg/(r.min/600000):null}; });
  E(df.bad===0&&df.withD&&(df.rate==null||Math.abs(df.rate-df.exp)<1e-9),'défense incohérente '+JSON.stringify(df));
  // Monsieur Dimanche : nombre de fois dans l'équipe du jour, jamais plus que le nombre de dimanches joués
  const td=await p.evaluate(()=>{ const h=window.__hs; const ses=h.seasonLadderSessions(); const c=h.todCounts(ses); const rows=h.aggregate(ses).pl; const over=Object.entries(c).filter(([id,n])=>{ const r=rows.find(x=>x.id===id); return !r||n>r.sessions; }).length; const days=ses.filter(s=>h.teamOfDay(s)).length; return {over,max:Math.max(0,...Object.values(c)),days}; });
  E(td.over===0&&td.max<=td.days,'Monsieur Dimanche incohérent '+JSON.stringify(td));
  // joueur du mois figé : un mois annoncé ne change plus, et les mois terminés sont figés à l'ouverture par le bureau
  const mo=await p.evaluate(async()=>{ const h=window.__hs; const m=h.monthAwards().filter(x=>x.done&&x.win); if(!m.length) return {skip:true}; const k=m[0].k, other=m[0].runner?m[0].runner.r.id:null; await new Promise(r=>setTimeout(r,300)); const saved=(h.S.config.monthLocks||{})[k]||null; if(!other) return {saved,first:m[0].win.r.id,k,noRunner:true};
    h.S.config={...h.S.config,monthLocks:{...(h.S.config.monthLocks||{}),[k]:other}}; const m2=h.monthAwards().find(x=>x.k===k); return {k,first:m[0].win.r.id,saved,other,after:m2.win.r.id,locked:m2.locked}; });
  E(mo.skip||mo.noRunner||(mo.after===mo.other&&mo.locked),'verrou du joueur du mois non respecté '+JSON.stringify(mo)); E(mo.skip||mo.k==='2026-10'||mo.saved===mo.first,'mois terminé non figé automatiquement '+JSON.stringify(mo));
  console.log('ladder',lad,'résumé',sum,'impact',imp); console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{ console.error(String(e).slice(0,600)); process.exit(1); });
