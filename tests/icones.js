// Icônes au trait : les émojis de l'appli deviennent des icônes, ceux des joueurs (surnoms) restent tels quels, et rien d'invisible ne se glisse dans les champs.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8');
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); const E=(c,m)=>{ if(!c) errs.push(m); };
  await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(800); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(150); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
  await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
  // un joueur a un émoji dans son surnom
  const r=await p.evaluate(()=>{ const h=window.__hs, S=h.S; const id=Object.keys(S.players)[0]; S.players[id].nick='La piqûre 🎯'; S.me=id; S.unlocked=false; S.view='home'; h.render(); return {}; });
  await p.waitForTimeout(450); await p.click('.hchip[data-act="player-detail"]'); await p.waitForTimeout(600);
  r.nick=await p.evaluate(()=>[...document.querySelectorAll('h2 .pill')].map(x=>x.textContent).join('|'));
  E(r.nick.includes('🎯'),'le surnom du joueur garde son émoji : '+JSON.stringify(r.nick));
  // les trophées de l'appli passent en icônes
  const t=await p.evaluate(()=>{ const h=window.__hs; h.S.view='stats'; h.S.period='season'; h.S.statsSeg='top'; h.render(); const m=document.querySelector('#main'); return {svg:m.querySelectorAll('.ei svg').length,crown:/👑/.test(m.textContent),txt:m.textContent.includes('⁠')}; });
  E(t.svg>=5&&!t.crown,'les émojis des trophées doivent devenir des icônes : '+JSON.stringify(t));
  // aucun champ ne garde le marqueur invisible
  const f=await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=true; h.S.view='players'; h.render(); const bad=[...document.querySelectorAll('input,textarea')].filter(x=>x.value.includes('⁠')).length; const s=document.createElement('div'); s.innerHTML='<input id="tst" value="'+'La piqûre 🎯⁠'+'">'; document.body.appendChild(s); h.render(); return {bad,after:document.querySelector('#tst').value.includes('⁠')}; });
  E(f.bad===0&&!f.after,'aucun champ ne doit contenir le marqueur invisible : '+JSON.stringify(f));
  // la bascule « émojis » (HS_EMOJI) désactive tout
  const k=await p.evaluate(()=>{ const h=window.__hs; window.HS_EMOJI=true; h.S.view='stats'; h.render(); const n=document.querySelectorAll('#main .ei').length; window.HS_EMOJI=false; return n; }); E(k===0,'avec HS_EMOJI, pas d\'icônes : '+k);
  console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
