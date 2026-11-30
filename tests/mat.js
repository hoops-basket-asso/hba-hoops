// Charte mate : boutons et cartes en aplat (pas de dégradé ni de halo), tuiles mises en avant en teinte légère avec un texte lisible.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 for(const theme of ['dark','light']){
  const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',colorScheme:theme});
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
  await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{ const h=window.__hs, S=h.S; S.unlocked=true; S.view='treasury'; h.render();
   const lum=c=>{ const m=c.match(/[\d.]+/g).map(Number); const f=x=>{x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)}; return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]); }; const cr=(a,b)=>{ const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
   const t=document.querySelector('.tile.acc'), tv=t&&t.querySelector('.v'); const btn=document.querySelector('.btn.primary');
   const out={tileBg:t?getComputedStyle(t).backgroundImage:'?',btnBg:btn?getComputedStyle(btn).backgroundImage:'?',btnCol:btn?getComputedStyle(btn).backgroundColor:'',btnFg:btn?getComputedStyle(btn).color:''};
   out.tileCr=t&&tv?cr(getComputedStyle(tv).color,getComputedStyle(t).backgroundColor):0; out.btnCr=btn?cr(out.btnFg,out.btnCol):0;
   S.view='stats'; S.period='season'; S.statsSeg='rank'; h.render(); const hero=document.querySelector('.hero'); out.heroBg=hero?getComputedStyle(hero).backgroundImage:'?';
   return out; });
  E(r.tileBg==='none'&&r.btnBg==='none'&&r.heroBg==='none','plus de dégradé ('+theme+') : '+JSON.stringify(r));
  E(r.tileCr>=4.5,'chiffre de la tuile lisible ('+theme+') : '+r.tileCr.toFixed(2));
  E(r.btnCr>=4.3,'texte du bouton principal lisible ('+theme+') : '+r.btnCr.toFixed(2));
  await ctx.close(); }
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })();
