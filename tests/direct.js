// 01/12 (suite) : direct côté spectateur (points et fautes par joueur, dernières actions avec le score, pas de vocabulaire de saisie), table du marqueur inchangée, trophées en volets, habitués en tête de la préparation, guide de la table.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForTimeout(2500);
 // le marqueur : rien ne change
 const sc=await p.evaluate(()=>({courts:!!document.querySelector('.courts'),quick:document.querySelectorAll('[data-act="quick"]').length,sp:!!document.querySelector('#spTeams')}));
 E(sc.courts&&sc.quick>0&&!sc.sp,'table du marqueur inchangée '+JSON.stringify(sc));
 // guide depuis « ⋯ »
 await p.click('[data-act="live-more"]'); await p.waitForTimeout(700); await p.click('[data-act="guide"]'); await p.waitForTimeout(600);
 const g=await p.evaluate(()=>({n:document.querySelectorAll('.sheet .gstep').length,t:(document.querySelector('.sheet h2')||{}).textContent})); E(g.n===4&&/table de marque/i.test(g.t),'guide en 4 étapes '+JSON.stringify(g));
 // le spectateur
 const r=await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.sheet=null; S.scorer=false; S.unlocked=false; S.canWrite=false; S.view='live'; h.render(); const m=document.querySelector('#main'); const s=S.sessions[S.sid]; const mt=s.matches.find(x=>x.status!=='done'); const st=h.matchState?h.matchState(mt,s):null;
   const rows=[...m.querySelectorAll('#spTeams .sprow:not(.sph)')]; const sum=rows.reduce((a,x)=>a+ +x.querySelector('b.num').textContent,0);
   return {last:m.querySelectorAll('#spLast .spev').length,teams:m.querySelectorAll('#spTeams .spteam').length,rows:rows.length,sum,tot:st?st.score[mt.home]+st.score[mt.away]:-1,quick:m.querySelectorAll('[data-act="quick"]').length,saisie:/Saisie du jour/.test(m.textContent),best:m.querySelectorAll('.spbest').length,run:(m.querySelector('#spLast .spev.sc b.num')||{}).textContent||'',hdr:!!document.querySelector('header .spbest, .top.spbest')}; });
 E(r.last>=1&&r.last<=3&&r.teams===2&&r.rows>=10,'direct spectateur : dernières actions et deux équipes '+JSON.stringify(r));
 E(r.quick===0&&!r.saisie,'spectateur : pas de boutons ni de vocabulaire de saisie');
 E(r.best>=1,'meilleur marqueur signalé');
 E(r.tot<0||r.sum<=r.tot,'les points des joueurs ne dépassent pas le score : '+r.sum+' / '+r.tot);
 // sur grand écran, le spectateur n'a pas la grille à trois colonnes du marqueur (elle écrasait le score et les noms)
 await p.setViewportSize({width:1366,height:800}); await p.evaluate(()=>window.__hs.render()); await p.waitForTimeout(400); const big=await p.evaluate(()=>({lvw:!!document.querySelector('.lv.lvw'),board:Math.round(document.querySelector('.board').getBoundingClientRect().width),nm:[...document.querySelectorAll('#spTeams .nm')].every(x=>x.scrollWidth<=x.clientWidth+1)})); E(!big.lvw&&big.board>=600&&big.nm,'direct spectateur sur PC : pleine largeur, noms entiers '+JSON.stringify(big));
 await ctx.close();
 // trophées en volets, habitués, avec des données
 const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await c2.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await c2.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const q=await c2.newPage(); q.setDefaultTimeout(8000); q.on('pageerror',e=>errs.push(e.message)); q.on('dialog',d=>d.accept());
 await q.goto('http://127.0.0.1:8099/index.html'); await q.waitForTimeout(1000); await q.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await q.waitForTimeout(300); await q.fill('#fbEmail','claude.test@example.org'); await q.fill('#fbPass','x'); await q.click('[data-act="fb-login"]'); await q.waitForTimeout(500);
 await q.setInputFiles('#impFile','tests/fixture-export.json'); await q.fill('#bureauEmails','claude.test@example.org'); await q.click('[data-act="fb-import"]'); await q.waitForTimeout(1500);
 await q.evaluate(()=>{ const h=window.__hs,S=h.S; const s0=Object.values(S.sessions).find(s=>s.status==='closed'); ['2026-10-11','2026-10-18','2026-10-25'].forEach((d,i)=>{ const c=JSON.parse(JSON.stringify(s0)); c.id='cp'+i; c.date=d; S.sessions[c.id]=c; }); S.unlocked=false; S.view='stats'; S.period='season'; S.statsSeg='top'; S.troTab=null; h.render(); });
 const t=await q.evaluate(()=>({tabs:document.querySelectorAll('#troTabs .chip').length,vis:[...document.querySelectorAll('[data-tro]')].filter(x=>!x.hidden).map(x=>x.dataset.tro)}));
 E(t.tabs>=2&&t.vis.length===1&&t.vis[0]==='awards','trophées : un volet à la fois '+JSON.stringify(t));
 await q.click('#troTabs [data-id="mur"]'); await q.waitForTimeout(500); const wl=await q.evaluate(async()=>{ const h=window.__hs; const d=h.wallData(); const c=await h.wallImage(); return {days:document.querySelectorAll('#wall .wday').length,n:d.length,mvp:document.querySelectorAll('#wall .wmvp').length,desc:d.every((x,i)=>i===0||x.d<d[i-1].d),img:c?c.width:0}; }); E(wl.days===wl.n&&wl.n>=3&&wl.mvp>=1&&wl.desc&&wl.img===1080,'le mur de la saison : un bloc par dimanche, du plus récent au plus ancien, et son image '+JSON.stringify(wl));
 await q.click('#troTabs [data-id="leaders"]'); await q.waitForTimeout(500); const t2=await q.evaluate(()=>[...document.querySelectorAll('[data-tro]')].filter(x=>!x.hidden).map(x=>x.dataset.tro).join()); E(t2==='leaders','volet Leaders : '+t2);
 await q.evaluate(()=>{ const h=window.__hs,S=h.S; S.unlocked=true; S.view='home'; h.render(); }); await q.waitForTimeout(300);
 const pb=await q.$('[data-act="new-session"], [data-act="open-prep"]'); if(pb){ await pb.click(); await q.waitForTimeout(900); const hb=await q.evaluate(()=>({sep:[...document.querySelectorAll('#pchips .chipsep')].map(x=>x.textContent),leg:!!document.querySelector('#chipLegend'),chips:document.querySelectorAll('#pchips [data-act="toggle-present"]').length,guide:!!document.querySelector('[data-act="guide"]')})); E(hb.leg&&hb.chips>5&&hb.guide,'préparation : légende, joueurs, guide '+JSON.stringify(hb)); E(hb.sep.length===0||hb.sep[0]==='Les habitués','habitués en tête '+JSON.stringify(hb.sep)); } else E(false,'bouton de préparation introuvable');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })();
