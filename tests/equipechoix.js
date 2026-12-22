// Équipes en cours de séance (22/12/2026) : on tape un joueur puis on choisit son équipe (plus de défilement) ; une équipe complète le dit ;
// un retardataire ajouté par son nom se voit demander tout de suite son équipe, motif « Retardataire » ; au cinq de départ, à partir du
// 3e match d'une équipe, un joueur qui n'a encore rien fait de la séance est signalé.
const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage({viewport:{width:400,height:900}}); p.setDefaultTimeout(5000);
  let html=require('fs').readFileSync(process.env.APP||'src/app.html','utf8'); html='<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">'+html+'</body></html>';
  const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); }; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.setContent(html,{waitUntil:'load'}); await p.waitForTimeout(400);
  await p.click('[data-go="players"]'); await p.click('[data-act="import-players"]'); await p.fill('#impTxt',Array.from({length:25},(_,i)=>'J'+(i+1)).join('\n')); await p.click('[data-act="import-confirm"]'); await p.waitForTimeout(200);
  await p.click('[data-go="home"]'); await p.click('[data-act="new-session"]'); await p.waitForTimeout(100);
  for(let i=0;i<24;i++){ await (await p.$$('[data-act="toggle-present"]'))[i].click(); }
  await p.click('[data-act="setup-step"][data-id="2"]'); await p.click('[data-act="fmt"][data-id="rotation"]').catch(()=>{}); await p.click('[data-act="auto-teams"]'); await p.click('[data-act="setup-step"][data-id="3"]'); await p.click('[data-act="start-session"]'); await p.waitForTimeout(350);
  const play=async()=>{ await p.click('[data-act="five-ok"][data-run="1"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(250); const q=await p.$$('.prow:not(.bench) [data-q="pt2"]'); if(q.length){ await q[0].click(); await p.waitForTimeout(350); await p.click('[data-act="ast-pick"][data-id=""]',{timeout:600}).catch(()=>{}); } await p.click('[data-act="end-match"]'); await p.waitForTimeout(200); await (await p.$$('[data-win]'))[0].click(); await p.waitForTimeout(250); };
  await play();
  await p.click('[data-act="edit-teams"]'); await p.waitForTimeout(200);
  const st=()=>p.evaluate(()=>{ const s=window.__hs.S.setup; return {t:Object.fromEntries(['A','B','C'].map(t=>[t,s.teams[t].players.slice()])),cap:['A','B','C'].map(t=>s.teams[t].captain),pick:s.pick||null}; });
  let t0=await st(); const mover=t0.t.B.find(id=>!t0.cap.includes(id)), out=t0.t.C.find(id=>!t0.cap.includes(id));
  // un tap ne change plus rien : il ouvre le choix
  await p.click(`[data-act="cycle-team"][data-id="${mover}"]`); await p.waitForTimeout(150); let t1=await st(); E(t1.pick===mover&&t1.t.B.includes(mover),'un tap ouvre le choix sans déplacer');
  const pk=await p.evaluate(()=>[...document.querySelectorAll('#teamPick [data-act="team-put"]')].map(e=>e.dataset.id+':'+(e.dataset.full?'complet':'')+':'+e.textContent.replace(/\s+/g,' ').trim())); E(pk.length===4&&pk.some(x=>/^C:complet:/.test(x))&&pk.some(x=>/^:.*Sans équipe/.test(x)),'choix : 3 équipes + sans équipe, C complète : '+JSON.stringify(pk));
  // équipe complète : refus expliqué, rien ne bouge
  await p.click('#teamPick [data-act="team-put"][data-id="C"]'); await p.waitForTimeout(150); const toast=await p.evaluate(()=>(document.querySelector('.toast')||{}).textContent||''); t1=await st();
  E(/est complète \(8 joueurs\)/.test(toast)&&/Retire d'abord un joueur/.test(toast)&&t1.t.B.includes(mover)&&t1.pick===mover,'équipe complète : message, le joueur reste où il est ('+toast+')');
  // on sort un joueur de C, puis le déplacement passe
  await p.click(`[data-act="cycle-team"][data-id="${out}"]`); await p.waitForTimeout(120); await p.click('#teamPick [data-act="team-put"][data-id=""]'); await p.waitForTimeout(120);
  await p.click(`[data-act="cycle-team"][data-id="${mover}"]`); await p.waitForTimeout(120); await p.click('#teamPick [data-act="team-put"][data-id="C"]'); await p.waitForTimeout(150); t1=await st();
  E(t1.t.C.includes(mover)&&!t1.t.B.includes(mover)&&!t1.t.C.includes(out)&&t1.pick===null,'place libérée puis déplacement direct');
  // retardataire : ajouté par son nom, son équipe est demandée aussitôt, motif prérempli
  const lateName=await p.evaluate(()=>{ const S=window.__hs.S; return Object.values(S.players).find(x=>!S.setup.present.includes(x.id)).name; }); await p.fill('#lateName',lateName); await p.click('[data-act="late-add"]'); await p.waitForTimeout(200); const late=await p.evaluate(()=>({pick:window.__hs.S.setup.pick,name:(document.querySelector('#teamPick b')||{}).textContent,reason:document.querySelector('#chgReason').value}));
  E(late.name===lateName&&late.reason==='retardataire','retardataire : choix ouvert et motif prérempli : '+JSON.stringify(late));
  await p.click('#teamPick [data-act="team-put"][data-id="B"]'); await p.waitForTimeout(120); await p.click('[data-act="editteams-save"]'); await p.waitForTimeout(300);
  const saved=await p.evaluate(([mv,lt])=>{ const s=window.__hs.curSession(); return {mv:Object.keys(s.teams).find(t=>s.teams[t].players.includes(mv)),lt:Object.keys(s.teams).find(t=>s.teams[t].players.includes(lt)),chg:(s.changes||[]).filter(c=>c.pid===lt).map(c=>c.reason+':'+c.to).join()}; },[mover,late.pick]);
  E(saved.mv==='C'&&saved.lt==='B'&&saved.chg==='retardataire:B','enregistré, mouvement consigné : '+JSON.stringify(saved));
  // cinq de départ : au 3e match d'une équipe, le nouveau venu est signalé
  let warned=null; for(let k=0;k<6&&!warned;k++){ await p.click('[data-act="start-match"]').catch(()=>{}); await p.waitForTimeout(300);
    const w=await p.evaluate(([mv,lt])=>{ const h=window.__hs; const s=h.curSession(); const m=h.liveMatch(s); if(!m||!document.querySelector('.sheet h2')||!/Cinq de départ/.test(document.querySelector('.sheet h2').textContent)) return null; const out={n:m.n,txt:[...document.querySelectorAll('.five-new')].map(e=>e.dataset.team+':'+e.textContent).join(' | ')};
      for(const [t,id] of [['C',mv],['B',lt]]){ if((m.home===t||m.away===t)&&!(m.lineup[t]||[]).includes(id)){ const prior=s.matches.filter(x=>x.status==='done'&&(x.home===t||x.away===t)).length; if(prior>=2){ m.lineup[t]=[id,...m.lineup[t].slice(0,4)]; h.render(); out.forced=t; out.txt=[...document.querySelectorAll('.five-new')].map(e=>e.dataset.team+':'+e.textContent).join(' | '); } } } return out; },[mover,late.pick]);
    if(w&&/première apparition/.test(w.txt)) warned=w; if(w&&w.n<=2) E(!/première apparition/.test(w.txt)||!!w.forced,'pas de signalement avant le 3e match d\'une équipe (match '+w.n+')'); await play(); }
  E(warned&&/C'est bien lui/.test(warned.txt),'cinq de départ : première apparition signalée : '+JSON.stringify(warned));
  console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
