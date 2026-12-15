// Capitaine de la saison : bilan des équipes de chaque capitaine, seuil de 4 dimanches, départage, présence dans la course aux trophées.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForSelector('#impFile');
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // 5 dimanches copiés d'une même séance : X capitaine de l'équipe gagnante 4 fois, Y capitaine de la dernière 4 fois, Z capitaine de la gagnante 1 fois seulement
 const g=await p.evaluate(()=>{ const h=window.__hs; const d=JSON.parse(localStorage.getItem('fakefs')); const src=Object.values(d.sessions).filter(x=>x.status==='closed'&&x.format!=='cent'&&(x.matches||[]).filter(m=>m.status==='done').length>=3).sort((a,b)=>a.date<b.date?1:-1)[0]; const tr=h.teamRank(h.sessionStats(h.S.sessions[src.id])); const top=tr[0][0], low=tr[tr.length-1][0]; const X=src.teams[top].players[0], Z=src.teams[top].players[1], Y=src.teams[low].players[0];
   const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); d.sessions={}; d.config.seasonStart=iso(new Date(Date.now()-200*864e5)); d.config.awardsEnd=iso(new Date(Date.now()+60*864e5));
   for(let i=0;i<5;i++){ const s=JSON.parse(JSON.stringify(src)); s.id='cap'+i; s.date=iso(new Date(Date.now()-7*864e5*(5-i))); delete s.excluded; delete s.teamsApprox; Object.values(s.teams).forEach(t=>delete t.captain); s.teams[top].captain=i<4?X:Z; if(i<4) s.teams[low].captain=Y; s.updatedAt=Date.now()+i; d.sessions[s.id]=s; }
   localStorage.setItem('fakefs',JSON.stringify(d)); return {X,Y,Z,w:tr[0][1].w,l:tr[0][1].l,lw:tr[tr.length-1][1].w,ll:tr[tr.length-1][1].l}; });
 await p.goto(base); await p.waitForTimeout(1800);
 const r=await p.evaluate(()=>{ const h=window.__hs; const a=h.seasonAwards(); const st=h.captainStats(a.sess); const aw=a.list.find(x=>x.k==='captain'); return {st,aw,n:a.n}; });
 const by=id=>r.st.find(c=>c.pid===id);
 E(r.n===5,'5 dimanches dans la course : '+r.n); E(by(g.X)&&by(g.X).n===4&&by(g.X).w===4*g.w&&by(g.X).l===4*g.l&&by(g.X).first===4,'bilan du capitaine X : '+JSON.stringify(by(g.X))+' attendu '+4*g.w+'-'+4*g.l);
 E(by(g.Y)&&by(g.Y).n===4&&by(g.Y).w===4*g.lw&&by(g.Y).first===0,'bilan du capitaine Y : '+JSON.stringify(by(g.Y))); E(by(g.Z)&&by(g.Z).n===1,'Z : un seul capitanat');
 E(r.aw&&r.aw.w&&r.aw.w.pid===g.X&&/en 4 dimanches comme capitaine/.test(r.aw.w.value)&&/% de victoires/.test(r.aw.w.value),'lauréat : le meilleur bilan parmi ceux qui ont 4 capitanats : '+JSON.stringify(r.aw&&r.aw.w));
 E(r.aw.w.top.length===2&&r.aw.w.top.every(t=>t.pid!==g.Z)&&r.aw.w.runner.pid===g.Y,'Z (1 capitanat) n\'est pas classé malgré son 100 %');
 E(/Capitaine de la saison/.test(r.aw.name),'le trophée a son nom');
 // sous le seuil : personne
 const none=await p.evaluate(()=>{ const h=window.__hs; const a=h.seasonAwards(); return h.captainAward(a.sess.slice(0,3)); }); E(none===null,'3 dimanches : aucun capitaine classé');
 // la course aux trophées l'affiche
 await p.evaluate(()=>{ const S=window.__hs.S; S.view='stats'; S.period='season'; S.sheet=null; window.__hs.render(); }); await p.waitForTimeout(400); await p.click('#main >> text="Trophées"').catch(()=>{}); await p.waitForTimeout(400); const txt=await p.evaluate(()=>(document.querySelector('#awardsCard')||{}).textContent||''); E(/Capitaine de la saison/.test(txt),'Stats de la saison : le trophée apparaît dans la course : '+txt.slice(0,300)+' || '+(await p.evaluate(()=>document.querySelector('#main').innerText.slice(0,300))));
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
