// La formule de la note, terme par terme et cliquable (29/12/2026), et le trophée du meilleur rebondeur.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 await p.goto(base); await p.waitForTimeout(1600);
 const pid=await p.evaluate(()=>{ const h=window.__hs; const L=h.ladderOf(h.seasonLadderSessions()); return L.list.length>=3?L.list[1].r.id:null; }); E(pid,'il faut au moins 3 joueurs classés dans le jeu d\'essai');
 await p.evaluate(id=>{ const h=window.__hs,S=h.S; S.nfOpen=null; S.sheet={type:'detail',pid:id,tab:'all'}; h.render(); },pid); await p.waitForTimeout(500);
 const f=await p.evaluate(id=>{ const h=window.__hs; const L=h.ladderOf(h.seasonLadderSessions()); const e=L.list.find(x=>x.r.id===id); const T=[...document.querySelectorAll('#noteFormula [data-act="nf-open"]')].map(b=>({k:b.dataset.id,t:b.textContent.replace(/\s+/g,' ').trim()})); const num=s=>parseFloat(s.replace(',','.')); const terms=T.map(x=>{ const m=x.t.match(/(\d+) % × ([\d,]+)/); return m?[+m[1]/100,num(m[2])]:null; }); const pen=document.querySelector('#noteFormula .nft.pen .num'); return {n:T.length,keys:T.map(x=>x.k).join(),sum:terms.every(Boolean)?terms.reduce((a,t)=>a+t[0]*t[1],0)-(pen?num(pen.textContent):0):null,w:terms.every(Boolean)?terms.reduce((a,t)=>a+t[0],0):0,note:e.note,eq:document.querySelector('#noteFormula .nft.eq b').textContent,why:!!document.querySelector('#nfWhy')}; },pid);
 E(f.n===5&&f.keys==='A,T,R,W,D','cinq termes cliquables, dans l\'ordre des poids : '+f.keys);
 E(Math.abs(f.w-1)<1e-9,'les parts font 100 % : '+f.w);
 E(f.sum!=null&&Math.abs(f.sum-f.note)<0.08,'la somme écrite redonne la note : '+f.sum+' pour '+f.note);
 E(f.eq.replace(',','.')===f.note.toFixed(1)&&!f.why,'le résultat affiché est la note, rien d\'ouvert au départ : '+f.eq);
 for(const k of ['A','T','R','W','D']){ await p.click(`#noteFormula [data-act="nf-open"][data-id="${k}"]`); await p.waitForTimeout(200); const w=await p.evaluate(()=>{ const e=document.querySelector('#nfWhy'); return e?e.textContent.replace(/\s+/g,' '):''; }); E(/= [\d,]+ points? sur les/.test(w)&&/\d/.test(w)&&!/NaN|undefined|Infinity/.test(w),'terme '+k+' : explication chiffrée : '+w.slice(0,160)); }
 await p.waitForTimeout(450); /* la garde anti double appui ignore deux appuis identiques en moins de 350 ms */ await p.click('#noteFormula [data-act="nf-open"][data-id="D"]'); await p.waitForTimeout(300); E(!(await p.$('#nfWhy')),'un second appui referme le terme');
 E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#noteFormula .nft')].every(b=>b.getBoundingClientRect().right<=innerWidth)),'la ligne de calcul tient dans l\'écran');
 // le trophée du rebondeur
 const aw=await p.evaluate(()=>{ const h=window.__hs; const ss=h.seasonLadderSessions(); const a=h.seasonAwardsRaw(ss,ss.length); const L=a.list||a; const x=L.find(q=>q.k==='reb'); return {keys:L.map(q=>q.k).join(),name:x&&x.name,desc:x&&x.desc}; });
 E(/three,reb,assidu/.test(aw.keys)&&aw.name==='Meilleur rebondeur'&&/10 matchs suivis/.test(aw.desc),'trophée « Meilleur rebondeur » après l\'artilleur : '+JSON.stringify(aw));
 console.log(errs.length?'ECHECS:\n- '+errs.join('\n- '):'OK formule de la note : cinq termes cliquables, somme = note, explications chiffrées ; trophée du rebondeur');
 await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
