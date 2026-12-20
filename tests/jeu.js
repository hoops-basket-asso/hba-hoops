// Le jeu à partir de la saisie : qui fait marquer qui (réseau des passes décisives), comment on marque (sur passe, sans passe,
// sur rebond offensif, lancers), réussite selon l'origine du tir et points par possession. Un match fabriqué dont on connaît tous les chiffres.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0];
   const m=s.matches.find(x=>x.status==='done'&&x.roster); const A=m.home, B=m.away; const [a1,a2,a3,a4,a5]=m.roster.home, [b1,b2,b3]=m.roster.away; let t=1000; const ev=(o,el)=>({...o,t:t++,el:el*1000});
   m.lvl=2; m.fiveOk=false; m.events=[ev({type:'pt',v:2,team:A,pid:a1},10),ev({type:'ast',team:A,pid:a2},11),ev({type:'miss',v:2,team:B,pid:b1},30),ev({type:'reb',off:false,team:A,pid:a3},31),ev({type:'pt',v:3,team:A,pid:a1},50),ev({type:'ast',team:A,pid:a2},51),
     ev({type:'miss',v:2,team:A,pid:a3},70),ev({type:'reb',off:true,team:A,pid:a3},72),ev({type:'pt',v:2,team:A,pid:a3},74),ev({type:'stl',team:B,pid:b2},90),ev({type:'to',team:A,pid:a4},91),ev({type:'pt',v:2,team:B,pid:b2},100),ev({type:'ft',made:true,team:A,pid:a5},120),ev({type:'ft',made:false,team:A,pid:a5},121),ev({type:'to',team:B,pid:b3},140)];
   m.winner=A; s.matches=[{...m,n:1}]; localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id,A,B,a1,a2,a3,a5,b2}; });
 await p.goto(base); await p.waitForTimeout(1800);
 const D=await p.evaluate(i=>{ const h=window.__hs; const s=h.S.sessions[i.sid]; const D=h.playData([s]); const T=k=>{ const v=D.T[i.sid+'|'+k]; return {pts:v.pts,fgm:v.fgm,astd:v.astd,fga:v.fga,orb:v.orb,tov:v.tov,fta:v.fta,o:v.o,poss:+h.playPoss(v).toFixed(2)}; }; const P=id=>D.P[id]; return {A:T(i.A),B:T(i.B),a1:P(i.a1),a2:P(i.a2),a3:P(i.a3),a5:P(i.a5),b2:P(i.b2),links:D.links.length}; },info);
 E(JSON.stringify(D.A)===JSON.stringify({pts:8,fgm:3,astd:2,fga:4,orb:1,tov:1,fta:2,o:{pb:[1,1],st:[0,0],ot:[2,3]},poss:4.88}),'équipe A : '+JSON.stringify(D.A));
 E(JSON.stringify(D.B)===JSON.stringify({pts:2,fgm:1,astd:0,fga:2,orb:0,tov:1,fta:0,o:{pb:[0,0],st:[1,1],ot:[0,1]},poss:3}),'équipe B (interception → panier, la balle perdue jumelle ignorée) : '+JSON.stringify(D.B));
 E(D.a1.pts===5&&D.a1.servi===5&&D.a1.kServi===2&&D.a1.k===2&&D.a1.a===2&&D.a1.k3===1&&D.a1.recv[info.a2].n===2&&D.a1.recv[info.a2].pts===5,'a1 : 5 pts, tous sur passe de a2 : '+JSON.stringify(D.a1));
 E(D.a2.give[info.a1].n===2&&D.a2.pts===0,'a2 a fait marquer a1 deux fois'); E(D.a3.reb===2&&D.a3.k===1&&D.a3.a===2,'a3 : panier sur rebond offensif, 1/2'); E(D.a5.lf===1&&D.a5.pts===1,'a5 : 1 lancer'); E(D.b2.seul===2,'b2 : panier sans passe'); E(D.links===2,'deux liens passeur → marqueur');
 // la page de la séance
 await p.evaluate(i=>{ const h=window.__hs,S=h.S; S.sid=i.sid; S.sheet=null; S.view='stats'; S.period='session'; h.render(); },info); await p.waitForTimeout(300); await p.click('#main >> text="Équipes"'); await p.waitForTimeout(500);
 const U=await p.evaluate(()=>({net:!!document.querySelector('#playNet svg.pnet'),nodes:document.querySelectorAll('#playNet [data-pnode]').length,txt:(document.querySelector('#playNet')||{}).textContent||'',num:(document.querySelector('#playNum')||{}).textContent||''}));
 E(U.net&&U.nodes===2,'réseau : 2 joueurs ('+U.nodes+')'); E(/Le duo du jour/.test(U.txt)&&/2 paniers, 5 points/.test(U.txt),'duo du jour ('+U.txt.slice(0,200)+')'); E(/2\/3 · 67 %/.test(U.txt)&&/0\/1 · 0 %/.test(U.txt),'part des paniers sur passe');
 E(/1,64/.test(U.num)&&/0,67/.test(U.num),'points par possession (8/4,88 et 2/3) : '+U.num.slice(0,200)); E(/Après un rebond offensif1\/1 · 100 %/.test(U.num.replace(/\s+/g,' ').replace(/offensif /,'offensif'))||/1\/1 · 100 %/.test(U.num),'réussite après rebond offensif'); E(/Après une interception/.test(U.num)&&/Tous les autres tirs/.test(U.num),'les trois origines');
 // la fiche du joueur, onglet « Son jeu »
 await p.evaluate(i=>{ const S=window.__hs.S; S.sheet={type:'detail',pid:i.a1,tab:'game'}; window.__hs.render(); },info); await p.waitForTimeout(400);
 const F=await p.evaluate(i=>({txt:(document.querySelector('#playFiche')||{}).textContent||'',seg:document.querySelectorAll('#playFiche .pstack i').length,a2:window.__hs.S.players[i.a2].name}),info);
 E(/Ses points/.test(F.txt)&&/Ses passeurs/.test(F.txt)&&F.txt.includes(F.a2)&&F.seg>=1,'fiche : carte « Ses points » avec ses passeurs ('+F.txt.slice(0,160)+')');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
