// Fin de match (idée d'Audrey, 20/12/2026) : le score désigne le vainqueur. Un gros bouton pour l'équipe qui mène,
// l'autre équipe demande un deuxième appui (pas de double appui accidentel), deux boutons égaux en cas d'égalité.
const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage({viewport:{width:400,height:900}}); p.setDefaultTimeout(5000);
  let html=require('fs').readFileSync(process.env.APP||'src/app.html','utf8');
  html='<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">'+html+'</body></html>';
  const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); }; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.setContent(html,{waitUntil:'load'}); await p.waitForTimeout(400);
  await p.click('[data-go="players"]'); await p.click('[data-act="import-players"]'); await p.fill('#impTxt',Array.from({length:18},(_,i)=>'J'+(i+1)).join('\n')); await p.click('[data-act="import-confirm"]'); await p.waitForTimeout(200);
  await p.click('[data-go="home"]'); await p.click('[data-act="new-session"]'); await p.waitForTimeout(100);
  for(let i=0;i<18;i++){ await (await p.$$('[data-act="toggle-present"]'))[i].click(); }
  await p.click('[data-act="setup-step"][data-id="2"]'); await p.click('[data-act="fmt"][data-id="rotation"]').catch(()=>{}); await p.click('[data-act="auto-teams"]'); await p.click('[data-act="setup-step"][data-id="3"]'); await p.click('[data-act="start-session"]'); await p.waitForTimeout(350); await p.click('[data-act="five-ok"][data-run="1"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(400);
  const lm=()=>p.evaluate(()=>{ const s=window.__hs.curSession(); const m=window.__hs.liveMatch(s); return m?{n:m.n,home:m.home,away:m.away}:null; });
  const last=()=>p.evaluate(()=>{ const s=window.__hs.curSession(); const d=s.matches.filter(m=>m.status==='done'); const m=d[d.length-1]; return m?{n:m.n,winner:m.winner}:null; });
  const score=async()=>{ const q=await p.$$('.prow:not(.bench) [data-q="pt2"]'); await q[q.length-1].click(); await p.waitForTimeout(400); await p.click('[data-act="ast-pick"][data-id=""]',{timeout:600}).catch(()=>{}); await p.waitForTimeout(150);
    return p.evaluate(()=>{ const s=window.__hs.curSession(); const m=window.__hs.liveMatch(s); const st=window.__hs.matchState(m,s); return st.score[m.home]>st.score[m.away]?m.home:st.score[m.away]>st.score[m.home]?m.away:null; }); };
  const startNext=async()=>{ await p.click('[data-act="start-match"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.click('[data-act="five-ok"][data-run="1"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); };
  // ---- match 1 : celui qui mène est désigné ; l'autre demande un deuxième appui
  let m=await lm(); const lead=await score(); E(lead,'un panier donne un meneur');
  await p.click('[data-act="end-match"]'); await p.waitForTimeout(250);
  const v=await p.evaluate(()=>({lead:(document.querySelector('#winLead')||{}).dataset,n:document.querySelectorAll('.sheet [data-win]').length,other:(document.querySelector('#winOther')||{}).dataset,sb:!!document.querySelector('.winsb'),txt:document.querySelector('.sheet').textContent}));
  E(v.lead&&v.lead.win===lead,'gros bouton = équipe qui mène'); E(v.n===1,'un seul bouton vainqueur direct ('+v.n+')'); E(v.other&&v.other.act==='win-other'&&/quand même/.test(v.txt),'l\'autre équipe passe par « quand même ? »'); E(v.sb&&/Le score donne/.test(v.txt),'score en grand et phrase d\'aide');
  const O=lead===m.home?m.away:m.home;
  await p.click('#winOther'); await p.waitForTimeout(80); E(!!(await p.$('#winWarn')),'avertissement rouge après le premier appui');
  await p.click('#winOther'); await p.waitForTimeout(150); E(!(await last()),'double appui rapide : rien n\'est validé');
  await p.waitForTimeout(700); await p.click('#winOther'); await p.waitForTimeout(300); let l=await last(); E(l&&l.n===m.n&&l.winner===O,'deuxième appui posé : l\'autre équipe est validée ('+JSON.stringify(l)+')');
  // ---- match 2 : le gros bouton valide le meneur
  await startNext(); m=await lm(); E(m&&m.n===2,'match 2 lancé'); const lead2=await score(); await p.click('[data-act="end-match"]'); await p.waitForTimeout(250); await p.click('#winLead'); await p.waitForTimeout(300); l=await last(); E(l&&l.n===2&&l.winner===lead2,'gros bouton : le meneur gagne');
  // ---- match 3 : égalité, deux boutons au choix
  await startNext(); m=await lm(); await p.click('[data-act="end-match"]'); await p.waitForTimeout(250);
  const t=await p.evaluate(()=>({n:document.querySelectorAll('.sheet [data-win]').length,lead:!!document.querySelector('#winLead'),txt:document.querySelector('.sheet').textContent}));
  E(t.n===2&&!t.lead&&/Égalité/.test(t.txt),'égalité : deux boutons au choix ('+t.n+')');
  console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
