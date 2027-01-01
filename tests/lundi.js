// 01/12 : accueil en onglets, carte de bienvenue, pastilles qui se remplissent, récap du mois, liens directs (?carte, ?vue), message WhatsApp, point du lundi, images faites notées, compteur anonyme d'usage.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']}); await ctx.addInitScript(()=>{ /* les blocs repliés (réglages, sanctions, autres images) sont ouverts pour ce test */ try{ localStorage.setItem('hs-fold-all','1'); }catch(e){} /* un 1er du mois, « ton mois » s'ouvre avant le reste : ce test le tient pour déjà vu */ { const g=Storage.prototype.getItem; Storage.prototype.getItem=function(k){ return /^hs-mois-/.test(k)?'1':g.call(this,k); }; } try{ localStorage.setItem('hs-fact-off','1'); }catch(e){} }); /* le fait du jour en plein écran a son propre test (faitdujour.js) */
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // trois dimanches de plus (le dernier hier, pour le point du lundi), copiés du premier
 const ids=await p.evaluate(()=>{ const h=window.__hs, S=h.S; const s0=Object.values(S.sessions).find(s=>s.status==='closed'); const d=new Date(); d.setDate(d.getDate()-1); const y=d.toISOString().slice(0,10); [y.slice(0,8)+'01'<y?y.slice(0,8)+'01':'2026-10-11','2026-10-18',y].forEach((dt,i)=>{ const c=JSON.parse(JSON.stringify(s0)); c.id='cp'+i; c.date=dt; delete c.mvp; delete c.imgAt; S.sessions[c.id]=c; h.saveSession?h.saveSession(c):0; });
   const L=h.ladderOf(h.seasonLadderSessions()); const me=L.list.length?L.list[0].r.id:Object.keys(S.players)[0]; /* le film du dimanche a son propre test : ici on le marque comme déjà vu */ Object.keys(S.players).forEach(id=>['cp0','cp1','cp2'].concat(Object.keys(S.sessions)).forEach(sid=>localStorage.setItem('hs-film-'+id+'-'+sid,'1'))); const played=new Set(Object.values(S.sessions).flatMap(s=>Object.keys(h.sessionStats(s).pl))); const nw=Object.keys(S.players).find(id=>!played.has(id)&&S.players[id].active!==false); return {me,nw,last:'cp2'}; });
 const r=await p.evaluate(async(ids)=>{ const h=window.__hs, S=h.S, o={}; S.unlocked=false; S.me=ids.me; S.view='home'; S.meTab=null; h.render();
   o.seg=!!document.querySelector('#meSeg'); o.dayVis=!document.querySelector('#myLast').hidden; o.seaHid=document.querySelector('#mySeason').hidden;
   document.querySelector('[data-act="me-tab"][data-id="season"]').click(); await new Promise(r=>setTimeout(r,500)); o.seaVis=!document.querySelector('#mySeason').hidden;
   o.primary=document.querySelectorAll('#main .btn.primary').length;
   const d=document.createElement('div'); d.innerHTML=h.lvWord(9)+h.lvWord(3); document.body.appendChild(d); const fs=[...d.querySelectorAll('.lvd')].map(x=>getComputedStyle(x).getPropertyValue('--f').trim()); d.remove(); o.fill=fs;
   const ym=h.monthOf(ids.me); o.ym=ym; const R=h.monthRecap(ids.me,ym); o.recap=R&&R.n>0; const c=await h.myMonthImage(ids.me,ym); o.mimg=c?[c.width,c.height]:null;
   S.me=ids.nw; try{ localStorage.removeItem('hs-welcome-'+ids.nw); }catch(e){} h.render(); o.welcome=!!document.querySelector('#welcomeCard'); o.wdbg=[!!S.players[ids.nw], S.view, document.querySelector('#main').textContent.slice(0,200)]; const wo=document.querySelector('[data-act="welcome-off"]'); if(wo) wo.click(); await new Promise(r=>setTimeout(r,500)); o.welcomeGone=!document.querySelector('#welcomeCard');
   S.me=ids.me; S.unlocked=true; S.view='home'; h.render(); const mc=document.querySelector('#mondayCard'); o.monday=mc?mc.querySelectorAll('.mrow').length:0; o.mondayTodo=mc?mc.querySelectorAll('.mrow:not(.ok)').length:0;
   S.sid=ids.last; S.view='share'; h.render(); o.wa=!!document.querySelector('[data-act="wa-msg"]');
   return o; },ids);
 E(r.seg&&r.dayVis&&r.seaHid&&r.seaVis,'accueil en deux onglets '+JSON.stringify(r));
 E(r.primary<=1,'un seul bouton orange plein sur l\'accueil joueur : '+r.primary);
 E(r.fill[0]==='100%'&&r.fill[1]==='0%','pastilles qui se remplissent '+JSON.stringify(r.fill));
 E(r.recap&&r.mimg&&r.mimg[0]===1080,'récap du mois '+JSON.stringify([r.ym,r.recap,r.mimg]));
 E(r.welcome&&r.welcomeGone,'carte de bienvenue puis fermée '+JSON.stringify([r.welcome,r.welcomeGone,r.wdbg]));
 E(r.monday>=4&&r.mondayTodo>=2,'point du lundi '+JSON.stringify([r.monday,r.mondayTodo]));
 E(r.wa,'bouton du message WhatsApp au Débrief');
 // message WhatsApp et images faites
 await p.click('[data-act="wa-msg"]'); await p.waitForTimeout(400); const clip=await p.evaluate(async()=>{ try{ return await navigator.clipboard.readText(); }catch(e){ return (document.querySelector('#waBox')||{}).value||''; } });
 E(/\?carte=1/.test(clip)&&/\?vue=ladder/.test(clip),'message WhatsApp avec les deux liens : '+clip);
 await p.click('[data-act="make-img"]'); await p.waitForTimeout(2500); const imgAt=await p.evaluate(()=>!!window.__hs.S.sessions.cp2.imgAt); E(imgAt,'image du Débrief notée sur la séance');
 // carte perso et compteur
 await p.evaluate(()=>{ const h=window.__hs; h.S.unlocked=false; h.S.view='home'; h.S.meTab='day'; h.render(); }); await p.waitForTimeout(300); await p.click('#myLast [data-act="my-card"]'); await p.waitForTimeout(2500);
 await p.evaluate(()=>window.__hs.render()); await p.waitForTimeout(300); const kept=await p.evaluate(()=>!!document.querySelector('#myCardOut img')); E(kept,'la carte reste affichée après un nouveau rendu');
 const vis=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')||'{}'); return Object.values(d.visits||{}).reduce((a,v)=>a+(v.cards||0),0); }); E(vis>=1,'compteur de cartes : '+vis);
 // liens directs
 await p.goto('http://127.0.0.1:8099/index.html?vue=ladder'); await p.waitForTimeout(2500); const lad=await p.evaluate(()=>{ const S=window.__hs.S; return S.view+'/'+S.period; }); E(lad==='stats/season','?vue=ladder ouvre le ladder : '+lad);
 await p.evaluate(me=>localStorage.setItem('hs-me',me),ids.me); await p.goto('http://127.0.0.1:8099/index.html?carte=1'); await p.waitForTimeout(4000); const card=await p.evaluate(()=>!!document.querySelector('#myCardOut img,#debCardOut img')); E(card,'?carte=1 ouvre la carte du dimanche');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })();
