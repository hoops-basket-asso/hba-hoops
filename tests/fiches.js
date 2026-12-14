// Fiches joueurs : commentaires neutres et justifiés par des seuils (défense dès 60 min, banc dès 40 min, combos, duos dès 10 matchs, pourcentage de tir dès 10 tirs), joueur sans match, bandeau « Bientôt au ladder », paliers.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{ const h=window.__hs,S=h.S; localStorage.setItem('hs-film-off','1'); const s0=Object.values(S.sessions).find(s=>s.status==='closed'); ['2026-10-11','2026-10-18','2026-10-25'].forEach((d,i)=>{ const c=JSON.parse(JSON.stringify(s0)); c.id='cp'+i; c.date=d; S.sessions[c.id]=c; });
   const played=new Set(Object.values(S.sessions).flatMap(s=>Object.keys(h.sessionStats(s).pl))); const L=h.ladderOf(h.seasonLadderSessions()); const ranked=L.list[0].r.id; const never=Object.keys(S.players).find(id=>!played.has(id)&&S.players[id].active!==false);
   const open=id=>{ S.unlocked=false; S.view='players'; S.sheet={type:'detail',pid:id,tab:'all'}; h.render(); const s=document.querySelector('.sheet'); s.querySelectorAll('details').forEach(d=>d.open=true); return s; };
   const out={}; let s=open(ranked); out.txt=s.innerText; out.pals=s.querySelectorAll('#paliers .pal').length; out.next=(s.querySelector('.palnext')||{}).innerText||''; out.toRank=!!s.querySelector('#toRank'); out.def=(s.querySelector('#defLine')||{}).innerText||''; out.tile=s.querySelector('.tiles').innerText;
   const P=h.palierData(ranked); out.palOk=P.every(x=>x.reached<=x.v&&(x.next==null||x.next>x.v)); out.palNew=h.palierNew(ranked,'2026-10-25').length;
   if(never){ s=open(never); out.never={noPlay:!!s.querySelector('#noPlay'),zero:/0 \/ 0/.test(s.innerText),pals:s.querySelectorAll('#paliers .pal').length}; }
   // un joueur présent une seule fois : hors classement, bandeau visible, pas de ligne de défense sur trop peu de minutes
   const solo='zz-solo'; S.players[solo]={id:solo,name:'Solo Test',active:true}; const one=JSON.parse(JSON.stringify(s0)); one.id='solo1'; one.date='2026-11-01'; const t=Object.keys(one.teams)[0]; const from=one.teams[t].players[0]; const sw=x=>x===from?solo:x; one.teams[t].players=one.teams[t].players.map(sw); one.present=(one.present||[]).map(sw); one.matches.forEach(m=>{ Object.keys(m.lineup||{}).forEach(k=>m.lineup[k]=m.lineup[k].map(sw)); Object.keys(m.roster||{}).forEach(k=>m.roster[k]=m.roster[k].map(sw)); m.events.forEach(e=>{ if(e.pid===from) e.pid=solo; if(e.in===from) e.in=solo; if(e.out===from) e.out=solo; }); }); one.matches=one.matches.slice(0,2); S.sessions[one.id]=one; if(S._cache){ S._cache.season=null; S._cache.badges={}; } Object.values(S.sessions).forEach(x=>{ delete x._memo; });
   s=open(solo); out.solo={toRank:(s.querySelector('#toRank')||{}).innerText||'',def:!!s.querySelector('#defLine'),duo:!!s.querySelector('#duoTiles'),txt:s.innerText};
   return out; });
 E(!/\bIl (sert|est)\b|Avec lui\b|quand il est/i.test(r.txt)&&!/\bIl (sert|est)\b|Avec lui\b/i.test(r.solo.txt),'plus de tournure au masculin dans les fiches');
 E(r.pals===5&&r.palOk&&/Prochain palier/.test(r.next),'cinq paliers cohérents et le prochain annoncé '+JSON.stringify([r.pals,r.palOk,r.next]));
 E(!r.toRank,'pas de bandeau « Bientôt au ladder » pour un joueur classé');
 E(/par dimanche/.test(r.tile)&&/par match/.test(r.tile),'tuile Points : par dimanche et par match '+r.tile);
 E(!r.def||/Moyenne des joueurs/.test(r.def),'ligne de défense avec le repère du groupe : '+r.def);
 if(r.never) E(r.never.noPlay&&!r.never.zero&&r.never.pals===0,'joueur sans match : message, pas de zéros ni de paliers '+JSON.stringify(r.never));
 E(/Bientôt au ladder/.test(r.solo.toRank)&&/Encore/.test(r.solo.toRank),'bandeau visible pour un non-classé : '+r.solo.toRank+' // '+r.solo.txt.replace(/\s+/g,' ').slice(0,300));
 E(!r.solo.def&&!r.solo.duo,'ni défense ni duo sur deux matchs '+JSON.stringify([r.solo.def,r.solo.duo]));
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })();
