// Notes du bureau et incidents de séance : réservés au bureau. Les anciennes notes et les anciens incidents posés sur les fiches publiques
// sont déplacés dès qu'un membre du bureau ouvre l'appli ; ensuite plus rien de privé ne s'écrit sur une fiche joueur ou une séance.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0]; const pid=s.present[0], p2=s.present[1];
   d.players[pid].note='note privée du bureau'; s.incidents=[{id:'inc1',pid,kind:'contestation',note:'conteste une faute',matchN:1,t:1000,status:'open'}]; localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id,pid,p2}; });
 await p.goto(base); await p.waitForTimeout(2500);
 const fsNow=()=>p.evaluate(i=>{ const d=JSON.parse(localStorage.getItem('fakefs')); return {pNote:d.players[i.pid].note,pName:!!d.players[i.pid].name,sInc:d.sessions[i.sid].incidents,sMatches:(d.sessions[i.sid].matches||[]).length,notes:d.playerNotes||{},incs:d.incidents||{},p2:d.players[i.p2].note}; },info);
 let f=await fsNow();
 E(f.pNote===undefined&&f.pName,'la fiche publique du joueur n\'a plus de note : '+JSON.stringify(f.pNote)); E((f.notes[info.pid]||{}).note==='note privée du bureau','la note est dans playerNotes : '+JSON.stringify(f.notes));
 E(f.sInc===undefined&&f.sMatches>0,'la séance publique n\'a plus d\'incidents (et garde ses matchs) : '+JSON.stringify(f.sInc)+' '+f.sMatches); E(f.incs.inc1&&f.incs.inc1.sid===info.sid&&f.incs.inc1.status==='open','l\'incident est dans incidents : '+JSON.stringify(f.incs));
 // le bureau voit toujours tout
 const mem=await p.evaluate(i=>({note:window.__hs.S.players[i.pid].note,inc:(window.__hs.S.sessions[i.sid].incidents||[]).map(x=>x.id+':'+x.status).join()}),info); E(mem.note==='note privée du bureau'&&mem.inc==='inc1:open','le bureau voit la note et l\'incident : '+JSON.stringify(mem));
 // classer l'incident, changer une note, en poser une nouvelle
 await p.evaluate(i=>{ const h=window.__hs; const f=h.findIncident('inc1'); f.i.status='dismissed'; h.incPut(f.s,f.i); h.savePlayer({...h.S.players[i.pid],note:'note corrigée'}); h.savePlayer({...h.S.players[i.p2],note:'nouvelle note'}); },info); await p.waitForTimeout(900); f=await fsNow();
 E(f.incs.inc1.status==='dismissed'&&f.sInc===undefined,'incident classé dans sa collection, rien sur la séance'); E(f.notes[info.pid].note==='note corrigée'&&f.notes[info.p2].note==='nouvelle note'&&f.pNote===undefined&&f.p2===undefined,'notes écrites à part, jamais sur la fiche : '+JSON.stringify([f.notes,f.pNote,f.p2]));
 // un enregistrement de séance ne repose pas les incidents sur la fiche publique
 await p.evaluate(i=>{ const h=window.__hs; h.saveSession(h.S.sessions[i.sid]); h.saveSession(h.S.sessions[i.sid],['matches']); },info); await p.waitForTimeout(700); f=await fsNow(); E(f.sInc===undefined,'enregistrer la séance ne remet pas les incidents');
 await p.goto(base); await p.waitForTimeout(2200); const again=await p.evaluate(i=>({note:window.__hs.S.players[i.pid].note,inc:(window.__hs.S.sessions[i.sid].incidents||[]).map(x=>x.id+':'+x.status).join()}),info); E(again.note==='note corrigée'&&again.inc==='inc1:dismissed','après rechargement, le bureau retrouve tout : '+JSON.stringify(again));
 // règles pas encore publiées (les deux collections sont refusées) : l'appli garde l'ancien rangement, rien n'est perdu
 await p.evaluate(i=>{ const h=window.__hs; h.S._privReady=false; h.savePlayer({...h.S.players[i.p2],note:'note de repli'}); },info); await p.waitForTimeout(700); f=await fsNow();
 E(f.p2==='note de repli'&&f.notes[info.p2].note==='nouvelle note','sans les nouvelles règles, la note reste sur la fiche : '+JSON.stringify([f.p2,f.notes[info.p2]]));
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
