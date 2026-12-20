// Équipes en cours de séance : une équipe complète (8) n'est plus sautée en silence (cas du 20/12/2026 : Maël passé « sans équipe »
// parce que Noir comptait 8 joueurs, dont un absent). L'appli le dit et propose de retirer d'abord un joueur.
const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage({viewport:{width:400,height:900}}); p.setDefaultTimeout(5000);
  let html=require('fs').readFileSync(process.env.APP||'src/app.html','utf8'); html='<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">'+html+'</body></html>';
  const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); }; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.setContent(html,{waitUntil:'load'}); await p.waitForTimeout(400);
  await p.click('[data-go="players"]'); await p.click('[data-act="import-players"]'); await p.fill('#impTxt',Array.from({length:24},(_,i)=>'J'+(i+1)).join('\n')); await p.click('[data-act="import-confirm"]'); await p.waitForTimeout(200);
  await p.click('[data-go="home"]'); await p.click('[data-act="new-session"]'); await p.waitForTimeout(100);
  for(let i=0;i<24;i++){ await (await p.$$('[data-act="toggle-present"]'))[i].click(); }
  await p.click('[data-act="setup-step"][data-id="2"]'); await p.click('[data-act="fmt"][data-id="rotation"]').catch(()=>{}); await p.click('[data-act="auto-teams"]'); await p.click('[data-act="setup-step"][data-id="3"]'); await p.click('[data-act="start-session"]'); await p.waitForTimeout(350); await p.click('[data-act="five-ok"][data-run="1"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300);
  await p.click('[data-act="end-match"]'); await p.waitForTimeout(150); await (await p.$$('[data-win]'))[0].click(); await p.waitForTimeout(250);
  await p.click('[data-act="edit-teams"]'); await p.waitForTimeout(200);
  const st=()=>p.evaluate(()=>{ const s=window.__hs.S.setup; return Object.fromEntries(['A','B','C'].map(t=>[t,s.teams[t].players.slice()])); });
  let t0=await st(); E(t0.A.length===8&&t0.B.length===8&&t0.C.length===8,'trois équipes de 8 ('+[t0.A.length,t0.B.length,t0.C.length]+')');
  const capOf=await p.evaluate(()=>{ const s=window.__hs.S.setup; return ['A','B','C'].map(t=>s.teams[t].captain); });
  const mover=t0.B.find(id=>!capOf.includes(id)), out=t0.C.find(id=>!capOf.includes(id));
  // B → C complète : message clair, le joueur passe sans équipe
  await p.click(`[data-act="cycle-team"][data-id="${mover}"]`); await p.waitForTimeout(150); let toast=await p.evaluate(()=>(document.querySelector('.toast')||{}).textContent||'');
  E(/est complète \(8 joueurs\)/.test(toast)&&/sans équipe/.test(toast)&&/Retire d'abord un joueur/.test(toast),'message « équipe complète » attendu ('+toast+')'); let t1=await st(); E(!t1.C.includes(mover)&&!t1.B.includes(mover)&&!t1.A.includes(mover),'le joueur est sans équipe');
  // on libère une place chez C (un absent), puis le joueur peut y aller
  await p.waitForTimeout(400); await p.click(`[data-act="cycle-team"][data-id="${out}"]`); await p.waitForTimeout(150); t1=await st(); E(!t1.C.includes(out),'un joueur sort de C');
  for(let k=0;k<3&&!(await st()).C.includes(mover);k++){ await p.waitForTimeout(400); await p.click(`[data-act="cycle-team"][data-id="${mover}"]`); await p.waitForTimeout(150); }
  E((await st()).C.includes(mover),'une fois la place libérée, le joueur rejoint C');
  console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
