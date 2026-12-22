// Fichier de corrections, opérations « de feuille » : swap (tout un match d'un joueur passe à un autre : actions, cinq de départ,
// remplacements, feuille du match), absent (présent noté à tort) et team (composition de la séance). Cas réel du 20/12/2026 :
// Maël saisi sous le nom de Vernon (absent), Hervé sous celui de Michel, Yannick sous celui de Gauss.
const { chromium } = require('playwright'); const fs=require('fs'); const os=require('os'); const path=require('path');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // un match suivi (cinq de départ + remplacements) : FROM a des actions, TO (autre équipe de la séance) n'a pas joué ce match, GHOST est noté présent sans jouer
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; const s=Object.values(d.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0];
   const m=s.matches.find(x=>x.status==='done'&&x.roster&&x.events.some(e=>e.type==='pt'&&e.team===x.home)); const t=m.home, o=m.away; m.events=m.events.filter(e=>e.type!=='sub');
   const act=id=>m.events.filter(e=>e.pid===id&&e.team===t).length; const R=m.roster.home.slice().sort((a,c)=>act(c)-act(a)); const from=R[0];
   const used=new Set(); s.matches.forEach(x=>x.events.forEach(e=>used.add(e.pid))); const third=Object.keys(s.teams).find(k=>k!==t&&k!==o&&s.teams[k].players.length);
   const to=(third?s.teams[third].players:Object.keys(d.players)).find(id=>!m.roster.home.includes(id)&&!m.roster.away.includes(id)&&!m.events.some(e=>e.pid===id));
   const ghost=Object.keys(d.players).find(id=>!used.has(id)&&!(s.present||[]).includes(id)&&id!==to); const opp=m.events.find(e=>e.team===o&&e.pid).pid;
   const five=[from,...R.filter(id=>id!==from).slice(0,4)]; const bench=R.find(id=>!five.includes(id)); m.fiveOk=true; m.lineup={[t]:five,[o]:m.roster.away.slice(0,5)};
   const t0=Math.max(...m.events.map(e=>e.t||0))+10; m.events.push({type:'sub',team:t,in:to,out:from,t:t0,el:60000}); if(bench) m.events.push({type:'sub',team:t,in:bench,out:from,t:t0+1,el:120000});
   s.present=[...new Set([...(s.present||[]),to,ghost])]; s.teams[t].players.push(ghost); s.matches.forEach(x=>{ if(x.roster&&x.home===t) x.roster.home.push(ghost); });
   localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id,n:m.n,t,o,from,to,ghost,opp,bench:!!bench,nFrom:act(from)}; });
 await p.goto(base); await p.waitForTimeout(1800);
 const snap=()=>p.evaluate(i=>{ const h=window.__hs; const s=h.S.sessions[i.sid]; const m=s.matches.find(x=>x.n===i.n); const x=h.matchState(m,s); const st=h.sessionStats(s);
   return {sc:x.score[m.home]+'-'+x.score[m.away],win:m.winner,from:m.events.filter(e=>e.pid===i.from).length,to:m.events.filter(e=>e.pid===i.to&&e.type!=='sub').length,subs:m.events.filter(e=>e.type==='sub').map(e=>e.in+'>'+e.out).join(','),
     five:m.lineup[i.t].join(','),rh:m.roster.home.join(','),present:s.present.includes(i.ghost),inTeam:Object.values(s.teams).some(v=>v.players.includes(i.ghost)),inRoster:s.matches.some(y=>y.roster&&['home','away'].some(k=>(y.roster[k]||[]).includes(i.ghost))),
     teamOfFrom:Object.keys(s.teams).find(k=>s.teams[k].players.includes(i.from)),gpTo:(st.pl[i.to]||{}).gp||0,log:(s.corrections||[]).map(c=>c.what),chg:(s.changes||[]).length}; },info);
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'corrsw-')); const file=obj=>{ const f=path.join(tmp,'c'+Math.random().toString(36).slice(2)+'.json'); fs.writeFileSync(f,JSON.stringify(obj)); return f; };
 const open=async()=>{ await p.evaluate(()=>{ const S=window.__hs.S; S.sheet=null; S.view='stats'; S.period='session'; window.__hs.render(); }); await p.waitForTimeout(300); await p.click('#main >> text="Équipes"'); await p.waitForTimeout(400); };
 const load=async f=>{ await open(); const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#corrBtn')]); await fc.setFiles(f); await p.waitForSelector('#corrSheet'); await p.waitForTimeout(250); return {txt:await p.textContent('#corrSheet'),btn:!!(await p.$('[data-act="corr-apply"]')),rows:await p.$$eval('#corrRows > div',d=>d.map(x=>x.className))}; };
 const hd={hbaCorrections:1,session:info.sid,label:'test'}; const other=info.t===info.o?'A':(['A','B','C','D'].find(k=>k!==info.t&&k!==info.o));
 const good={...hd,ops:[{op:'swap',match:info.n,team:info.t,from:info.from,to:info.to},{op:'team',pid:info.from,to:info.o,afterMatch:info.n},{op:'absent',pid:info.ghost}]};
 const before=await snap();
 // ---- refus : rien ne bouge
 const cases=[['équipe absente du match',{...hd,ops:[{op:'swap',match:info.n,team:other,from:info.from,to:info.to}]},/ne joue pas ce match/],
  ['joueur adverse',{...hd,ops:[{op:'swap',match:info.n,team:info.t,from:info.from,to:info.opp}]},/a joué pour l'autre équipe/],
  ['joueur inconnu',{...hd,ops:[{op:'swap',match:info.n,team:info.t,from:info.from,to:'zzz'}]},/joueur inconnu/],
  ['pas sur la feuille',{...hd,ops:[{op:'swap',match:info.n,team:info.t,from:info.ghost+'x',to:info.to}]},/joueur inconnu/],
  ['absent qui a joué',{...hd,ops:[{op:'absent',pid:info.from}]},/a encore des actions/],
  ['absent avant le swap',{...hd,ops:[{op:'absent',pid:info.from},good.ops[0]]},/a encore des actions/],
  ['équipe inconnue',{...hd,ops:[{op:'team',pid:info.from,to:'Z'}]},/équipe inconnue/]];
 for(const [name,obj,re] of cases){ const r=await load(file(obj)); E(re.test(r.txt),name+' : message attendu ('+r.txt.slice(0,180)+')'); E(!r.btn,name+' : pas de bouton Appliquer'); }
 // remplacements devenus impossibles : TO entre pour un autre pendant que FROM est encore sur le terrain
 const bad=await p.evaluate(([i,g])=>{ const h=window.__hs; const m=h.S.sessions[i.sid].matches.find(x=>x.n===i.n); const keep=m.events.slice(); const y=m.lineup[i.t].find(id=>id!==i.from); m.events=m.events.filter(e=>e.type!=='sub'); m.events.push({type:'sub',team:i.t,in:i.to,out:y,t:1,el:30000}); const r=h.corrCheck(g); m.events=keep; return r.rows.map(x=>x.txt).join(' | '); },[info,{...hd,ops:[good.ops[0]]}]);
 E(/ne tiendraient plus debout/.test(bad),'remplacements incohérents refusés ('+bad+')');
 E(JSON.stringify(await snap())===JSON.stringify(before),'après les fichiers refusés, la séance est intacte');
 // ---- l'ordre compte : swap puis absent passe
 let r=await load(file(good)); E(r.btn&&r.rows.length===3&&r.rows.every(c=>c==='small corr-ok'),'bon fichier : trois lignes prêtes ('+r.rows.join()+')'); E(/tout ce qui est au nom de/.test(r.txt)&&/absent, retiré/.test(r.txt)&&/dans la composition/.test(r.txt),'aperçu lisible ('+r.txt.slice(0,260)+')');
 await p.click('[data-act="corr-apply"]'); await p.waitForTimeout(700); await p.goto(base); await p.waitForTimeout(1800); const after=await snap();
 E(after.sc===before.sc&&after.win===before.win,'score et vainqueur inchangés ('+before.sc+' → '+after.sc+')');
 E(after.from===0&&after.to===info.nFrom,'toutes les actions passent au bon joueur ('+info.nFrom+' → '+after.to+')');
 E(after.five.split(',').includes(info.to)&&!after.five.split(',').includes(info.from),'cinq de départ corrigé'); E(after.rh.split(',').includes(info.to)&&!after.rh.split(',').includes(info.from),'feuille du match corrigée');
 E(!after.subs.includes(info.to+'>'+info.to)&&!after.subs.includes(info.from),'remplacement devenu sans objet retiré, les autres suivent ('+after.subs+')'); E(after.gpTo>=1,'le joueur corrigé a bien un match joué');
 E(!after.present&&!after.inTeam&&!after.inRoster,'absent : retiré des présents, des équipes et des feuilles'); E(after.teamOfFrom===info.o&&after.chg===before.chg+1,'changement d\'équipe fait et noté dans les mouvements');
 E(after.log.some(x=>/^Fichier de corrections : 3 lignes/.test(x)),'tracé dans le journal de la séance');
 r=await load(file(good)); E(!r.btn&&r.rows.every(c=>c==='small corr-skip'),'deuxième passage : rien à appliquer ('+r.rows.join()+')');
 // retirer une ligne des « Mouvements du jour » : seule la liste change, pas les équipes
 { const mv=await p.evaluate(sid=>{ const s=window.__hs.S.sessions[sid]; const c=s.changes[s.changes.length-1]; return {pid:c.pid,t:c.t,n:s.changes.length,team:JSON.stringify(s.teams)}; },info.sid);
   r=await load(file({...hd,ops:[{op:'unmove',pid:mv.pid,t:mv.t},{op:'unmove',pid:mv.pid,t:1}]})); E(r.btn&&r.rows.includes('small corr-skip'),'unmove : une ligne à retirer, une déjà absente ('+r.rows.join()+')'); await p.click('[data-act="corr-apply"]'); await p.waitForTimeout(500);
   const av=await p.evaluate(sid=>{ const s=window.__hs.S.sessions[sid]; return {n:s.changes.length,team:JSON.stringify(s.teams)}; },info.sid); E(av.n===mv.n-1&&av.team===mv.team,'unmove : la ligne a disparu, les équipes n\'ont pas bougé '+av.n+'/'+mv.n); }
 // corriger le moment d'un mouvement : seul « après le match N » change
 { const mv=await p.evaluate(sid=>{ const s=window.__hs.S.sessions[sid]; const c=s.changes[0]; return c?{pid:c.pid,t:c.t,am:c.afterMatch,n:s.changes.length,team:JSON.stringify(s.teams)}:null; },info.sid);
   if(mv){ const want=mv.am===1?2:1; r=await load(file({...hd,ops:[{op:'movefix',pid:mv.pid,t:mv.t,afterMatch:want}]})); E(r.btn,'movefix : proposé'); await p.click('[data-act="corr-apply"]'); await p.waitForTimeout(500);
     const av=await p.evaluate(([sid,t])=>{ const s=window.__hs.S.sessions[sid]; const c=s.changes.find(x=>x.t===t); return {am:c&&c.afterMatch,n:s.changes.length,team:JSON.stringify(s.teams)}; },[info.sid,mv.t]); E(av.am===want&&av.n===mv.n&&av.team===mv.team,'movefix : moment corrigé, rien d\'autre ne bouge '+JSON.stringify([av.am,av.n]));
     r=await load(file({...hd,ops:[{op:'movefix',pid:mv.pid,t:mv.t,afterMatch:want}]})); E(!r.btn&&r.rows.every(c=>c==='small corr-skip'),'movefix : deuxième passage sans effet'); await p.evaluate(()=>{ window.__hs.S.sheet=null; window.__hs.render(); });
     r=await load(file({...hd,ops:[{op:'movefix',pid:mv.pid,t:5,afterMatch:1}]})); E(!r.btn&&/introuvable/.test(r.txt),'movefix : mouvement introuvable refusé'); await p.evaluate(()=>{ window.__hs.S.sheet=null; window.__hs.render(); }); } else errs.push('movefix : aucun mouvement à corriger dans le test'); }
 fs.rmSync(tmp,{recursive:true,force:true}); console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
