// Feuille de stats complète (27/12/2026) : points, passes, rebonds, interceptions, contres, balles perdues, pour chaque joueur et pour tout le groupe.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0];
   const ms=s.matches.filter(x=>x.status==='done'&&x.roster&&x.home==='A'&&x.away==='C').slice(0,2); const [a1,a2,a3]=ms[0].roster.home, [c1,c2,c3]=ms[0].roster.away; let t=900000; const ev=o=>({...o,t:(t+=4000),el:t-900000});
   for(const m of ms){ m.lvl=2; delete m.lineup; m.fiveOk=false; m.events=(m.events||[]).filter(e=>['pt','ast','foul'].includes(e.type)); }
   ms[0].events.push(ev({type:'reb',off:false,team:'A',pid:a1}),ev({type:'reb',off:false,team:'A',pid:a1}),ev({type:'reb',off:true,team:'A',pid:a1}),ev({type:'reb',off:false,team:'C',pid:c1}),ev({type:'stl',team:'A',pid:a2}),ev({type:'to',team:'C',pid:c1,stl:true}),ev({type:'blk',team:'A',pid:a3}),ev({type:'to',team:'A',pid:a1}));
   ms[1].events.push(ev({type:'reb',off:false,team:'A',pid:a1}),ev({type:'to',team:'A',pid:a1}),ev({type:'to',team:'C',pid:c1}),ev({type:'to',team:'C',pid:c2}),ev({type:'ast',team:'A',pid:a2}));
   const out=s.teams.B.players.find(id=>!ms.some(m=>[...m.roster.home,...m.roster.away].includes(id))); localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id,a1,a2,a3,c1,c2,out}; });
 await p.goto(base); await p.waitForTimeout(1600);
 const asMe=async id=>{ await p.evaluate(id=>{ const h=window.__hs,S=h.S; S.sheet=null; S.me=id; S.unlocked=false; S.view='home'; h.render(); },id); await p.waitForTimeout(450); const tb=await p.$$('#meSeg button'); if(tb[0]&&!(await p.isVisible('#myLast'))){ await tb[0].click(); await p.waitForTimeout(350); } };
 const tiles=sel=>p.evaluate(sel=>Object.fromEntries([...document.querySelectorAll(sel+' .tile')].map(t=>[t.dataset.k,{v:t.querySelector('.v').textContent.trim(),s:t.querySelector('.s').textContent.trim(),z:t.querySelector('.v').classList.contains('z'),acc:t.classList.contains('acc')}])),sel);
 // 1. la feuille du joueur : six cases, dans l'ordre, sur l'accueil
 await asMe(info.a1); let T=await tiles('#myStat');
 E(Object.keys(T).join()==='pts,ast,reb,stl,blk,tov','six cases dans l\'ordre : '+Object.keys(T).join());
 E(T.reb.v==='4'&&/3 déf\. · 1 off\./.test(T.reb.s)&&T.reb.acc,'rebonds : total, détail défensifs et offensifs, mis en avant pour le meilleur du jour : '+JSON.stringify(T.reb));
 E(T.tov.v==='2'&&T.stl.v==='0'&&T.stl.z&&T.blk.z&&!T.tov.acc,'un zéro reste affiché en gris, les balles perdues ne sont jamais mises en avant : '+JSON.stringify(T));
 E(/sur 2 matchs suivis en complet/.test(await p.textContent('#myLast .ssnote')),'le nombre de matchs suivis est écrit');
 E(await p.$('#myNote')&&(await p.$$('#myLast>.tiles .tile.acc')).length<=6&&!/Note du jour<\/div>/.test(await p.innerHTML('#myLast')),'la note du jour passe en tête de carte, plus en tuile');
 await asMe(info.a3); T=await tiles('#myStat'); E(T.blk.v==='1'&&T.blk.acc&&!T.blk.z,'un contre ressort : '+JSON.stringify(T.blk));
 // joueur sans match suivi : un tiret, jamais un zéro
 await asMe(info.out); T=await tiles('#myStat'); E(['reb','stl','blk','tov'].every(k=>T[k].v==='–'&&T[k].s==='non suivi')&&/^\d+$/.test(T.pts.v),'sans match suivi : tiret et « non suivi », points et passes gardés : '+JSON.stringify(T));
 E(/Aucun ici/.test(await p.textContent('#myLast .ssnote')),'la note dit qu\'aucun match n\'a été suivi');
 // la saison : mêmes six cases
 await asMe(info.a1); { const tb=await p.$$('#meSeg button'); if(tb[1]&&!(await p.isVisible('#mySeason'))){ await tb[1].click(); await p.waitForTimeout(350); } }
 if(await p.$('#mySeasonStat')){ T=await tiles('#mySeasonStat'); E(Object.keys(T).length===6&&T.reb.v==='4'&&/par match/.test(T.reb.s),'saison : six cases, rebonds par match suivi : '+JSON.stringify(T.reb)); E(await p.$('#mySeasonNote'),'saison : la note en tête de carte'); } else E(false,'carte de la saison : feuille de stats absente');
 E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de défilement horizontal sur l\'accueil');
 // 2. la ligne des classements du jour
 const L=await p.evaluate(i=>{ const h=window.__hs; const s=h.S.sessions[i.sid]; const r=h.sessionStats(s).pl; return [h.statLine(r[i.a1],2),h.statLine(r[i.a3],2),h.statLine(r[i.a1],0)].map(x=>x.replace(/<[^>]+>/g,'')); },info);
 E(L[0]===' · 4 reb. · 2 bp'&&L[1]===' · 1 ctr.'&&L[2]==='','la ligne n\'écrit que ce que le joueur a fait : '+JSON.stringify(L));
 // 3. la vue de tout le groupe
 await p.evaluate(i=>{ const h=window.__hs,S=h.S; S.sid=i.sid; S.period='session'; S.statsSeg='top'; S.view='stats'; h.render(); },info); await p.waitForTimeout(700);
 const first=()=>p.evaluate(()=>{ const r=document.querySelector('#boxTable tr[data-id]'); return r?r.dataset.id:null; });
 E(await p.$('#boxAll[open]'),'le tableau de tous les joueurs est ouvert'); E(await first()===info.a1,'tri de départ aux rebonds');
 await p.click('#boxTable th[data-id="blk"]'); await p.waitForTimeout(350); E(await first()===info.a3,'un appui sur Ctr trie aux contres');
 await p.click('#boxTable th[data-id="tov"]'); await p.waitForTimeout(350); E([info.a1,info.c1].includes(await first())&&await p.$('#boxTable th.on[data-id="tov"]'),'un appui sur BP trie aux balles perdues');
 const care=await p.evaluate(()=>[...document.querySelectorAll('#careList .carer')].map(e=>e.dataset.care));
 E(care.length>=3&&care.indexOf(info.a2)<care.indexOf(info.a1)&&care.indexOf(info.a2)>=0,'soin du ballon : visible de tous, sans balle perdue avant ceux qui en perdent : '+care.length);
 E(/Par équipe/i.test(await p.textContent('#careCard')),'soin du ballon : par équipe d\'abord');
 E(!care.includes(info.out),'soin du ballon : pas de joueur sans match suivi');
 E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de défilement horizontal dans les stats');
 // la fiche d'un joueur porte la même feuille
 await p.click(`#careList .carer[data-care="${info.a1}"]`); await p.waitForTimeout(600); T=await tiles('#pdStat'); E(Object.keys(T).length===6&&T.reb.v==='4','fiche du joueur : sa feuille de stats : '+JSON.stringify(T.reb||null));
 // la fiche image : elle se dessine avec la feuille complète (joueur suivi, joueur non suivi)
 const fi=await p.evaluate(async i=>{ const h=window.__hs; const o=[]; for(const id of [i.a1,i.a3,i.out]){ const f=h.ficheData(id,i.sid); const c=await h.ficheImage(id,i.sid); o.push([f.l2,f.c.reb,f.c.blk,c.width,c.height]); } return o; },info);
 E(fi[0][0]===2&&fi[0][1]===4&&fi[1][2]===1&&fi[2][0]===0&&fi.every(q=>q[3]===1080&&q[4]===1920),'fiche image : feuille complète dessinée : '+JSON.stringify(fi));
 console.log(errs.length?'ECHECS:\n- '+errs.join('\n- '):'OK feuille de stats : six cases (jour, saison, fiche), tiret sans match suivi, ligne des classements, tableau triable, soin du ballon');
 await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
