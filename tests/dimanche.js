// Lot « dimanche » : « Qui es-tu ? » en haut de l'accueil le jour d'une séance et le lendemain (pastilles des joueurs du jour, lien ?moi=1, « Je regarde seulement »),
// relecture de la saisie (doublons, fautes coup sur coup, lancers d'un and-one, passe à soi-même), « C'est bon », « Corriger », coût de la saisie allégée,
// alerte chrono arrêté étendue aux tirs ratés et rebonds, rappel du niveau de saisie entre deux matchs.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async()=>{ const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return p; };
 const base='http://127.0.0.1:8099/index.html'; const p=await mk();
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForSelector('#impFile');
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // ---- la fixture telle quelle : peu de lignes signalées (pas de bruit)
 const clean=await p.evaluate(()=>{ const h=window.__hs; const r={}; let ev=0; Object.values(h.S.sessions).filter(s=>s.status==='closed').forEach(s=>{ (s.matches||[]).forEach(m=>ev+=(m.events||[]).length); h.entryChecks(s).forEach(x=>r[x.k]=(r[x.k]||0)+1); }); return {r,ev,n:Object.values(r).reduce((a,x)=>a+x,0)}; });
 E(clean.ev>50&&clean.n<=2,'fixture propre : trop de lignes signalées '+JSON.stringify(clean)); console.log('fixture',JSON.stringify(clean));
 // ---- on fabrique les erreurs connues dans la dernière séance clôturée, datée d'aujourd'hui
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed'&&x.format!=='cent').sort((a,b)=>a.date<b.date?1:-1)[0];
   const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); s.date=iso(new Date()); delete s.chkOk;
   const m=s.matches.find(x=>x.status==='done'&&(x.events||[]).some(e=>e.type==='pt')); let k=1000; for(const e of m.events){ if(!e.t) e.t=k; k=Math.max(k,e.t)+60000; }
   const pt=m.events.find(e=>e.type==='pt'); const T=pt.team, a=pt.pid, ros=(m.roster&&m.roster[T===m.home?'home':'away'])||s.teams[T].players, mate=ros.find(x=>x!==a); let t0=Math.max(...m.events.map(e=>e.t||0))+60000; const el=30000;
   m.events.push({type:'to',team:T,pid:mate,t:t0,el},{type:'to',team:T,pid:mate,t:t0+700,el:el+700}); t0+=60000;          // doublon
   m.events.push({type:'foul',team:T,pid:a,t:t0,el:el+5000},{type:'foul',team:T,pid:mate,t:t0+900,el:el+5900}); t0+=60000;  // deux fautes coup sur coup
   m.events.push({type:'ft',team:T,pid:a,made:false,t:t0,el:el+9000},{type:'ft',team:T,pid:a,made:false,t:t0+3000,el:el+9000},{type:'pt',v:2,team:T,pid:a,t:t0+8000,el:el+9000},{type:'ast',team:T,pid:a,t:t0+9000,el:el+9000}); // and-one + passe à soi-même
   // un match en complet et un en simple, pour le coût de la saisie allégée
   const done=s.matches.filter(x=>x.status==='done'); done.forEach(x=>x.lvl=0); m.lvl=2; for(let i=0;i<12;i++) m.events.push({type:i%2?'reb':'miss',v:2,team:T,pid:mate,t:t0+20000+i*5000,el:el+20000+i*5000});
   localStorage.setItem('fakefs',JSON.stringify(d)); const sc={}; for(const e of m.events){ if(e.type==='pt') sc[e.team]=(sc[e.team]||0)+e.v; if(e.type==='ft'&&e.made) sc[e.team]=(sc[e.team]||0)+1; }
   const ids=new Set(s.present||[]); Object.values(s.teams).forEach(t=>(t.players||[]).forEach(x=>ids.add(x))); return {sid:s.id,n:m.n,mate,a,nDone:done.length,day:[...ids].filter(x=>d.players[x]&&d.players[x].active!==false).length,act:Object.values(d.players).filter(x=>x.active!==false).length,sc:JSON.stringify(sc)}; });
 await p.goto(base); await p.waitForTimeout(1800);
 const kinds=()=>p.evaluate(sid=>window.__hs.entryChecks(window.__hs.S.sessions[sid]).map(x=>x.k),info.sid);
 let k=await kinds(); for(const want of ['dup','foul2','and1','ast1']) E(k.filter(x=>x===want).length===1,'contrôle « '+want+' » attendu une fois : '+k.join());
 const cost=await p.evaluate(sid=>window.__hs.simpleCost(window.__hs.S.sessions[sid]),info.sid); E(cost&&cost.n===info.nDone-1&&cost.of===info.nDone&&cost.miss>0&&cost.miss%5===0,'coût de la saisie allégée : '+JSON.stringify(cost));
 // ---- le bureau : la ligne d'alerte dans le journal, la feuille, « C'est bon », « Corriger »
 const openJ=async()=>{ await p.evaluate(sid=>{ const S=window.__hs.S; S.sheet=null; S.sid=sid; S.view='stats'; S.period='session'; window.__hs.render(); },info.sid); await p.waitForTimeout(300); await p.click('#main >> text="Équipes"').catch(()=>{}); await p.waitForTimeout(400); };
 await openJ(); const n0=k.length; E(await p.$('#chkLine'),'ligne « à vérifier » absente du journal des matchs'); E(new RegExp(n0+' lignes? à vérifier').test(await p.innerText('#chkLine').catch(()=>'')),'le compte affiché ne suit pas : '+(await p.innerText('#chkLine').catch(()=>'')));
 E(/saisie allégée/.test(await p.innerText('#simpleCost').catch(()=>'')),'phrase sur la saisie allégée absente');
 // ---- séance de plus de 14 jours : le bandeau laisse place à une ligne grise, la feuille reste accessible (28/12/2026)
 { const setD=async days=>{ await p.evaluate(([sid,days])=>{ const x=new Date(Date.now()-days*864e5); const iso=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); window.__hs.S.sessions[sid].date=iso; window.__hs.render(); },[info.sid,days]); await p.waitForTimeout(200); };
   await setD(14); E(await p.$('#chkLine')&&!(await p.$('#chkOld')),'séance de 14 jours pile : le bandeau reste');
   await setD(15); const nOld=await p.evaluate(sid=>window.__hs.entryChecks(window.__hs.S.sessions[sid]).length,info.sid); /* les contrôles du 21/12 ne portent pas sur une séance plus vieille : le compte peut baisser */ const old=await p.innerText('#chkOld').catch(()=>''); E(!(await p.$('#chkLine')),'séance de 15 jours : le bandeau orange devait disparaître'); E(nOld>0&&new RegExp('^'+nOld+' lignes? non relues?, classées? après 14 jours').test(old)&&/Les voir/.test(old),'séance de 15 jours : ligne grise attendue ('+old+')');
   E(!(await p.evaluate(sid=>(window.__hs.S.sessions[sid].chkOk||[]).length,info.sid)),'le repli ne doit rien valider tout seul');
   await p.click('#chkOld [data-act="chk-open"]'); await p.waitForTimeout(300); E((await p.$$('#chkSheet .chkr')).length===nOld,'séance ancienne : « Les voir » ouvre la feuille complète'); await p.evaluate(()=>{ window.__hs.S.sheet=null; });
   await setD(0); E(await p.$('#chkLine'),'retour à aujourd\'hui : le bandeau revient'); }
 await p.click('[data-act="chk-open"]'); await p.waitForTimeout(300); E((await p.$$('#chkSheet .chkr')).length===n0,'feuille : une ligne par alerte'); E(/Doublon/.test(await p.innerText('#chkSheet'))&&/lui-même/.test(await p.innerText('#chkSheet')),'feuille : textes en clair');
 E(await p.evaluate(()=>{ const s=document.querySelector('#chkSheet'); return s.scrollWidth<=s.clientWidth+1; }),'feuille : débordement horizontal');
 // C'est bon : sur l'and-one
 const keyA=await p.evaluate(sid=>window.__hs.entryChecks(window.__hs.S.sessions[sid]).find(x=>x.k==='and1').key,info.sid); await p.click('[data-act="chk-ok"][data-id="'+keyA+'"]'); await p.waitForTimeout(400);
 k=await kinds(); E(k.length===n0-1&&!k.includes('and1'),'« C\'est bon » retire la ligne : '+k.join()); E((await p.$$('#chkSheet .chkr')).length===n0-1,'la feuille reste ouverte et se met à jour');
 // Corriger : le doublon → fiche de la ligne → supprimer → retour à la feuille
 await p.click('#chkSheet .chkr:has-text("Doublon") [data-act="chk-fix"]'); await p.waitForTimeout(300); E(await p.evaluate(()=>window.__hs.S.sheet&&window.__hs.S.sheet.type==='editev'),'« Corriger » ouvre la ligne');
 await p.click('[data-act="ev-delete"]'); await p.waitForTimeout(500); k=await kinds(); E(!k.includes('dup')&&k.length===n0-2,'doublon supprimé : '+k.join()); E(await p.$('#chkSheet'),'après la correction, retour à la feuille de relecture');
 const after=await p.evaluate(([sid,n])=>{ const s=window.__hs.S.sessions[sid]; const m=s.matches.find(x=>x.n===n); const sc={}; for(const e of m.events){ if(e.type==='pt') sc[e.team]=(sc[e.team]||0)+e.v; if(e.type==='ft'&&e.made) sc[e.team]=(sc[e.team]||0)+1; } return {sc:JSON.stringify(sc),ok:s.chkOk}; },[info.sid,info.n]); E(after.sc===info.sc,'le score ne bouge pas'); E((after.ok||[]).includes(keyA),'« C\'est bon » gardé dans la séance');
 await p.goto(base); await p.waitForTimeout(1800); k=await kinds(); E(k.length===n0-2&&!k.includes('and1')&&!k.includes('dup'),'après rechargement : '+k.join());
 // outil du bureau : le lien
 await p.evaluate(()=>{ const S=window.__hs.S; S.view='home'; S.sheet=null; window.__hs.render(); document.querySelectorAll('#bureauTools').forEach(d=>d.open=true); }); E(await p.$('#whoLink'),'bouton du lien « Qui es-tu ? » absent des outils du bureau'); E(!(await p.$('#whoCard')),'le bureau ne voit pas « Qui es-tu ? »');
 // ---- visiteur, jour de séance
 const data=await p.evaluate(()=>localStorage.getItem('fakefs'));
 const guest=async(url,pre)=>{ const q=await mk(); await q.goto(base); await q.evaluate(([d,pre])=>{ localStorage.setItem('fakefs',d); localStorage.removeItem('fakeuser'); localStorage.removeItem('hs-me'); localStorage.removeItem('hs-who-off'); if(pre) pre.forEach(([a,b])=>localStorage.setItem(a,b)); },[data,pre||null]); await q.goto(url||base); await q.waitForTimeout(1800); return q; };
 let q=await guest(); E(await q.$('#whoCard'),'visiteur le jour d\'une séance : « Qui es-tu ? » absent'); E((await q.$$('#whoChips .wchip')).length===info.day,'une pastille par joueur du jour ('+(await q.$$('#whoChips .wchip')).length+' / '+info.day+')');
 E(!(await q.$('#guestPick')),'le choix du nom n\'est pas affiché deux fois'); E((await q.$$('#meSel')).length===1&&(await q.$$('#meSel option')).length===info.act+1,'liste complète en repli');
 E(await q.evaluate(()=>{ const c=document.querySelector('#whoCard'); const firstCard=document.querySelector('#main .card, #main .hello'); return c.getBoundingClientRect().top<=firstCard.getBoundingClientRect().top+1; }),'« Qui es-tu ? » est tout en haut');
 E(await q.evaluate(()=>[...document.querySelectorAll('.wchip')].every(x=>x.getBoundingClientRect().height>=44)&&document.documentElement.scrollWidth<=innerWidth),'pastilles : 44 px et pas de débordement');
 await q.click('.wchip[data-id="'+info.mate+'"]'); await q.waitForTimeout(600); E(await q.evaluate(id=>window.__hs.S.me===id&&localStorage.getItem('hs-me')===id,info.mate),'un tap sur la pastille identifie le joueur'); E(!(await q.$('#whoCard')),'une fois identifié, la question disparaît'); await q.context().close();
 // liste déroulante : même suite
 q=await guest(); await q.selectOption('#meSel',info.a); await q.waitForTimeout(600); E(await q.evaluate(id=>window.__hs.S.me===id,info.a),'la liste identifie aussi'); await q.context().close();
 // Je regarde seulement
 q=await guest(); await q.click('#whoOff'); await q.waitForTimeout(300); E(!(await q.$('#whoCard'))&&await q.$('#guestPick'),'« Je regarde seulement » range la carte, le choix reste plus bas'); await q.goto(base); await q.waitForTimeout(1500); E(!(await q.$('#whoCard')),'rangée pour la journée');
 await q.goto(base+'?moi=1'); await q.waitForTimeout(1500); E(await q.$('#whoCard'),'le lien ?moi=1 la rouvre'); await q.context().close();
 // déjà identifié + lien : rien
 q=await guest(base+'?moi=1',[['hs-me',info.a]]); E(!(await q.$('#whoCard')),'déjà identifié : pas de question'); await q.context().close();
 // ---- visiteur, cinq jours après : rien en haut, sauf avec le lien
 const old=await p.evaluate(sid=>{ const d=JSON.parse(localStorage.getItem('fakefs')); const x=new Date(Date.now()-5*864e5); d.sessions[sid].date=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); return JSON.stringify(d); },info.sid);
 const guestOld=async url=>{ const q=await mk(); await q.goto(base); await q.evaluate(d=>{ localStorage.setItem('fakefs',d); localStorage.removeItem('fakeuser'); },old); await q.goto(url); await q.waitForTimeout(1800); return q; };
 q=await guestOld(base); E(!(await q.$('#whoCard'))&&await q.$('#guestPick'),'en semaine : pas de carte en haut, le choix habituel reste'); await q.context().close();
 q=await guestOld(base+'?moi=1'); E(await q.$('#whoCard'),'en semaine avec le lien : la carte est là'); E(/Qui es-tu/.test(await q.innerText('#whoCard')),'titre « Qui es-tu ? »'); await q.context().close();
 // ---- table de marque (mode entraînement) : chrono arrêté et rappel du niveau
 { const t=await (await b.newContext({viewport:{width:400,height:900}})).newPage(); t.on('pageerror',e=>errs.push(e.message)); t.on('dialog',d=>d.accept());
  await t.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">'+fs.readFileSync('index.html','utf8')+'</body></html>',{waitUntil:'load'}); await t.waitForTimeout(400);
  await t.click('[data-go="players"]'); await t.click('[data-act="import-players"]'); await t.fill('#impTxt',Array.from({length:20},(_,i)=>'J'+(i+1)).join('\n')); await t.click('[data-act="import-confirm"]'); await t.waitForTimeout(200);
  await t.click('[data-go="home"]'); await t.click('[data-act="new-session"]'); await t.waitForTimeout(100); for(let i=0;i<17;i++){ await (await t.$$('[data-act="toggle-present"]'))[i].click(); }
  await t.click('[data-act="setup-step"][data-id="2"]'); await t.click('[data-act="fmt"][data-id="rotation"]'); await t.click('[data-act="auto-teams"]'); await t.click('[data-act="setup-step"][data-id="3"]'); await t.click('[data-act="start-session"]'); await t.waitForTimeout(300);
  await t.click('[data-act="five-ok"][data-run="1"]'); await t.waitForTimeout(200);
  const al=await t.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); s.rich=true; s.richReb=true; const m=h.liveMatch(s); m.lvl=2; const pid=m.lineup[m.home][0], opp=m.lineup[m.away][0]; h.addEvent(s,m,{type:'pt',v:2,pid,team:m.home}); m.running=false; m.elapsedMs=5000; m.startedAt=null; m.stoppedBy='manual';
    h.addEvent(s,m,{type:'miss',v:2,pid,team:m.home}); const t1=/Chrono arrêté/.test(document.body.innerText); h.addEvent(s,m,{type:'reb',pid:opp,team:m.away}); const t2=/Chrono arrêté/.test(document.body.innerText); h.addEvent(s,m,{type:'foul',pid:opp,team:m.away}); return {t1,t2}; });
  E(!al.t1&&al.t2,'chrono arrêté : l\'alerte vient au 2e tir raté ou rebond '+JSON.stringify(al));
  // arrêt voulu : le chrono ne repart pas tout seul ; arrêt sur un sifflet : il repart sur un tir, pas sur une faute ni une balle perdue
  const go=await t.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=h.liveMatch(s); const pid=m.lineup[m.home][0]; const r={manual:m.running}; m.running=false; m.startedAt=null; m.elapsedMs=6000; m.stoppedBy='foul'; h.addEvent(s,m,{type:'foul',pid,team:m.home}); r.foul=m.running; h.addEvent(s,m,{type:'to',pid,team:m.home}); r.to=m.running; h.addEvent(s,m,{type:'miss',v:2,pid,team:m.home}); r.miss=m.running; r.by=m.stoppedBy; r.toast=/Chrono relancé/.test(document.body.innerText); return r; });
  E(go.manual===false&&go.foul===false&&go.to===false&&go.miss===true&&go.by===null&&go.toast,'chrono qui repart seul : '+JSON.stringify(go));
  // fin du match en complet, puis quelqu'un passe en simple : rappel avant le match suivant
  const w=await t.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=h.liveMatch(s); h.endMatch(s,m,m.home); h.S.sheet=null; h.render(); const a=!!document.querySelector('#lvlWarn'); s.rich=false; s.richReb=false; h.render(); const el=document.querySelector('#lvlWarn'); return {a,b:!!el,txt:el?el.innerText:''}; });
  // relecture dès la fin du match : un doublon dans le match qui vient de finir
  { const ck=await t.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.filter(x=>x.status==='done').slice(-1)[0]; const pid=m.lineup[m.home][1]; const t0=Date.now(); m.events.push({type:'to',team:m.home,pid,t:t0,el:7000},{type:'to',team:m.home,pid,t:t0+500,el:7400}); s.rich=true; s.richReb=true; h.render(); const el=document.querySelector('#chkLast'); const ks=h.entryChecks(s).filter(x=>x.n===m.n); return {txt:el?el.innerText:'',n:m.n,k:ks.length,dup:ks.filter(x=>x.k==='dup').length}; }); E(new RegExp((ck.k)+' lignes? à vérifier').test(ck.txt)&&ck.dup===1&&new RegExp('match '+ck.n).test(ck.txt),'relecture en fin de match : '+JSON.stringify(ck)); /* depuis le 21/12, d'autres contrôles peuvent s'ajouter au doublon fabriqué ici */
    await t.click('#chkLast [data-act="chk-open"]'); await t.waitForTimeout(200); E((await t.$$('#chkSheet .chkr')).length===ck.k&&/match/.test(await t.innerText('#chkSheet h2')),'la feuille ne montre que ce match'); await t.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); h.S.sheet=null; s.rich=false; s.richReb=false; h.render(); }); }
  E(!w.a&&w.b&&/Simple/.test(w.txt)&&/Repasser en Complet/.test(w.txt),'rappel du niveau entre deux matchs : '+JSON.stringify(w));
  await t.click('[data-act="lvl-back"]'); await t.waitForTimeout(200); const lv=await t.evaluate(()=>{ const s=window.__hs.curSession(); return {rich:s.rich,reb:s.richReb,warn:!!document.querySelector('#lvlWarn')}; }); E(lv.rich&&lv.reb&&!lv.warn,'« Repasser en Complet » : '+JSON.stringify(lv));
  // clôture : la relecture est dans la liste
  const c=await t.evaluate(()=>{ const h=window.__hs; h.S.sheet={type:'close'}; h.render(); return document.querySelector('#closeCheck').innerText; }); E(/Saisie relue|à vérifier dans la saisie/.test(c),'clôture : la relecture de la saisie est dans la liste ('+c.slice(0,200)+')'); }
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
