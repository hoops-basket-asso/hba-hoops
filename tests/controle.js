// Contrôles de saisie ajoutés le 21/12/2026 (audit de la séance du 20/12) : tir sans zone, tir raté sans rebond ni « sorti »,
// panier juste après un rebond ou une interception de l'adverse (possession oubliée), deux fautes saisies coup sur coup chrono arrêté.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const mk=date=>p.evaluate(date=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0];
   const m=s.matches.find(x=>x.status==='done'&&x.roster); const A=m.home, B=m.away; const [a1,a2,a3]=m.roster.home, [b1,b2]=m.roster.away; let t=5000; const ev=(o,el,dt)=>{ t+=(dt||3000); return {...o,t,el:el*1000}; };
   m.lvl=2; m.fiveOk=false; m.events=[
     ev({type:'pt',v:2,team:A,pid:a1,z:'r'},10), ev({type:'miss',v:2,team:B,pid:b1,z:'r'},20), ev({type:'reb',off:false,team:A,pid:a2},21),        // normal
     ev({type:'miss',v:3,team:A,pid:a3,z:'w'},40), ev({type:'pt',v:2,team:B,pid:b2,z:'r'},50),                                                       // raté sans rebond (miss0)
     ev({type:'miss',v:2,team:A,pid:a1},70), ev({type:'reb',off:false,team:B,pid:b1},72), ev({type:'pt',v:2,team:A,pid:a2,z:'r'},80),                // sans zone (zone0) + panier après rebond adverse (poss)
     ev({type:'miss',v:2,team:A,pid:a1,z:'r'},100), ev({type:'reb',off:true,team:A,pid:a1},101), ev({type:'pt',v:2,team:A,pid:a1,z:'r'},103),       // son propre rebond : rien
     ev({type:'foul',team:B,pid:b1},200), ev({type:'foul',team:B,pid:b2},200,6000)];                                                                  // deux fautes, chrono arrêté, 6 s (foul2)
   s.date=date; s.matches=[{...m,n:1}]; s.chkOk=[]; localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id}; },date);
 const run=async date=>{ const info=await mk(date); await p.goto(base); await p.waitForTimeout(1600); return p.evaluate(i=>{ const c={}; window.__hs.entryChecks(window.__hs.S.sessions[i.sid]).forEach(x=>c[x.k]=(c[x.k]||0)+1); return c; },info); };
 const c=await run('2026-12-27');
 E(c.miss0===1,'tir raté sans rebond : '+JSON.stringify(c)); E(c.zone0===1,'tir sans zone : '+JSON.stringify(c)); E(c.poss===2,'panier juste après un rebond adverse, et (depuis le 27/12) tir d\'une équipe qui vient de marquer sans que l\'autre ait rien fait : '+JSON.stringify(c)); E(c.foul2===1,'deux fautes chrono arrêté : '+JSON.stringify(c)); E(!c.reb0&&!c.dup,'pas de fausse alerte : '+JSON.stringify(c));
 const old=await run('2026-11-29'); E(!old.miss0&&!old.zone0&&!old.poss&&old.foul2===1,'séance ancienne : seuls les contrôles d\'avant (et les fautes) : '+JSON.stringify(old));
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
