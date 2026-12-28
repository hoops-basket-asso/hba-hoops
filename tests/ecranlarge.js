// Écran large (28/12/2026) : menu dans le bandeau du haut, Échap ferme la fenêtre, page Joueurs lue de gauche à droite et triable. Le téléphone garde son menu en bas.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const base='http://127.0.0.1:8099/index.html';
 const open=async(w,h)=>{ const ctx=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); }catch(e){} });
   await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
   const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('dialog',d=>d.accept());
   await p.goto(base); await p.waitForTimeout(700); await p.click('[data-act="show-login"]').catch(()=>{}); await p.waitForTimeout(150); await p.fill('#fbEmail','bureau@test.fr'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(400);
   await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','bureau@test.fr'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(2500); await p.goto(base); await p.waitForTimeout(1600); return {ctx,p}; };
 // --- PC
 { const {ctx,p}=await open(1440,900);
   const nav=await p.evaluate(()=>{ const t=document.querySelector('#tabs'), top=document.querySelector('.top'); const r=t.getBoundingClientRect(), tr=top.getBoundingClientRect(); return {inTop:t.parentNode===top,wide:document.documentElement.classList.contains('wide'),y:r.top,bottom:r.bottom,topBottom:tr.bottom,n:t.querySelectorAll('[data-go]').length,pos:getComputedStyle(t).position}; });
   E(nav.inTop&&nav.wide&&nav.pos==='static'&&nav.bottom<=nav.topBottom+1&&nav.n>=4,'PC : le menu est dans le bandeau du haut : '+JSON.stringify(nav));
   await p.click('#tabs [data-go="players"]'); await p.waitForTimeout(500); E(await p.evaluate(()=>window.__hs.S.view==='players'),'PC : le menu du haut change de page');
   const g=await p.evaluate(()=>{ const L=[...document.querySelectorAll('#plist .lead')].slice(0,4).map(e=>{ const r=e.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),e.querySelector('.who').textContent.trim()]; }); return {L,letters:[...document.querySelectorAll('#plist .letter')].filter(e=>e.offsetParent).length,disp:getComputedStyle(document.querySelector('#plist')).display}; });
   E(g.disp==='grid'&&g.L.length>=4&&g.L[0][1]===g.L[1][1]&&g.L[1][1]===g.L[2][1]&&g.L[0][0]<g.L[1][0]&&g.L[1][0]<g.L[2][0]&&g.L[3][1]>g.L[0][1]&&g.L[3][0]===g.L[0][0],'PC : les joueurs se lisent de gauche à droite puis à la ligne : '+JSON.stringify(g.L));
   E(g.letters===0,'PC : pas d\'intercalaires de lettres : '+g.letters);
   E(g.L[0][2].localeCompare(g.L[1][2],'fr')<=0&&g.L[1][2].localeCompare(g.L[2][2],'fr')<=0,'tri de départ par nom');
   await p.click('[data-act="p-sort"][data-id="note"]'); await p.waitForTimeout(400);
   const notes=await p.evaluate(()=>[...document.querySelectorAll('#plist .lead')].slice(0,6).map(e=>{ const n=e.querySelector('.pnote span'); return n?parseFloat(n.textContent.replace(',','.')):-1; }));
   E(notes[0]>0&&notes.every((v,i)=>!i||v<=notes[i-1]),'tri par note décroissante : '+notes.join(' '));
   await p.click('[data-act="p-sort"][data-id="dim"]'); await p.waitForTimeout(400);
   const dims=await p.evaluate(()=>[...document.querySelectorAll('#plist .lead .what')].slice(0,6).map(e=>parseInt(e.textContent)||0)); E(dims[0]>0&&dims.every((v,i)=>!i||v<=dims[i-1]),'tri par présence décroissante : '+dims.join(' '));
   E(/pts · [\d,]+ pas\./.test(await p.textContent('#plist .lead .what')),'la ligne du joueur donne points et passes par match');
   // la fiche s'ouvre au centre, Échap la ferme
   await p.click('#plist .lead'); await p.waitForSelector('#overlay .sheet'); await p.waitForTimeout(350);
   const sh=await p.evaluate(()=>{ const r=document.querySelector('#overlay .sheet').getBoundingClientRect(); return {top:r.top,bottom:innerHeight-r.bottom,cx:Math.round(r.left+r.width/2-innerWidth/2)}; });
   E(sh.bottom>=20&&Math.abs(sh.cx)<=2,'PC : la fenêtre est centrée, pas collée en bas : '+JSON.stringify(sh));
   await p.keyboard.press('Escape'); await p.waitForTimeout(300); E(!(await p.$('#overlay .sheet')),'Échap ferme la fenêtre');
   for(const v of ['home','stats','players','share','bureau']){ await p.evaluate(v=>{ const h=window.__hs; h.S.view=v; h.render(); },v); await p.waitForTimeout(300); E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'PC : défilement horizontal sur '+v); }
   // repasser en fenêtre étroite remet le menu en bas
   await p.setViewportSize({width:412,height:900}); await p.waitForTimeout(400); const back=await p.evaluate(()=>({app:document.querySelector('#tabs').parentNode.id,pos:getComputedStyle(document.querySelector('#tabs')).position,wide:document.documentElement.classList.contains('wide')})); E(back.app==='app'&&back.pos==='fixed'&&!back.wide,'fenêtre rétrécie : le menu revient en bas : '+JSON.stringify(back));
   await ctx.close(); }
 // --- téléphone : rien ne change
 { const {ctx,p}=await open(412,915); const m=await p.evaluate(()=>{ const t=document.querySelector('#tabs'); return {app:t.parentNode.id,pos:getComputedStyle(t).position,gap:Math.round(innerHeight-t.getBoundingClientRect().bottom)}; }); E(m.app==='app'&&m.pos==='fixed'&&m.gap===0,'téléphone : menu en bas : '+JSON.stringify(m));
   await p.click('#tabs [data-go="players"]'); await p.waitForTimeout(500); const one=await p.evaluate(()=>{ const L=[...document.querySelectorAll('#plist .lead')].slice(0,2).map(e=>Math.round(e.getBoundingClientRect().left)); return L[0]===L[1]&&document.querySelectorAll('#plist .letter').length>0; }); E(one,'téléphone : une colonne, avec les lettres');
   E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'téléphone : pas de défilement horizontal'); await ctx.close(); }
 console.log(errs.length?'ECHECS:\n- '+errs.join('\n- '):'OK écran large : menu en haut, grille des joueurs, tris, fenêtre centrée, Échap, retour au téléphone');
 await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
