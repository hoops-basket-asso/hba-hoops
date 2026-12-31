// Lot du 31 déc. 2026 : quatrième statut, « Invité » (invité de l'association, séances gratuites). Il sort des règlements à encaisser comme l'étudiant,
// a son choix dans la fiche (quatre boutons visibles sur un téléphone), son filtre côté bureau, son signe dans la préparation de séance.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-inst-seen','1'); localStorage.setItem('hs-tour','1'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/'+(process.env.APP||'index.html');
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // un participant présent à une séance close : il doit payer tant qu'il est « Participant »
 const info=await p.evaluate(()=>{ const h=window.__hs, S=h.S; const s=Object.values(S.sessions).filter(x=>x.status==='closed').sort((a,b)=>b.date<a.date?-1:1)[0]; const pay=h.feePayers(s); const pid=pay.find(id=>S.players[id]&&!S.players[id].member&&!S.players[id].student); return {sid:s.id,pid,n:pay.length,name:pid&&S.players[pid].name}; });
 E(info.pid,'le jeu d\'essai a un participant payant à la dernière séance');
 // ---- la fiche : quatre statuts, tous visibles sur un téléphone
 await p.evaluate(id=>{ const S=window.__hs.S; S.view='players'; S.sheet={type:'pedit',pid:id}; window.__hs.render(); },info.pid); await p.waitForTimeout(400);
 const btn=await p.$$eval('[data-pstatus]',e=>e.map(x=>{ const r=x.getBoundingClientRect(); return {k:x.dataset.pstatus,on:x.classList.contains('on'),l:r.left,r:r.right,t:x.textContent}; }));
 E(btn.map(x=>x.k).join()==='member,guest,student,invite','fiche : quatre statuts ('+btn.map(x=>x.k).join()+')');
 E(btn.every(x=>x.l>=0&&x.r<=390),'fiche : les quatre boutons tiennent dans l\'écran du téléphone ('+btn.map(x=>Math.round(x.r)).join()+')');
 E(btn.find(x=>x.on).k==='guest','fiche : le participant est bien sur « Participant »'); E(/Invité/.test(btn[3].t)&&/gratuit/.test(btn[3].t),'fiche : le bouton dit « Invité · gratuit » ('+btn[3].t+')');
 E(/Invité : séances gratuites, sur invitation du bureau/.test(await p.textContent('.sheet')),'fiche : la ligne d\'explication parle de l\'invité');
 await p.click('[data-pstatus="invite"]'); await p.waitForTimeout(450); E(await p.$eval('#pestatus',e=>e.value)==='invite','fiche : le choix « Invité » est retenu'); await p.click('[data-act="save-player"]'); await p.waitForTimeout(600);
 const after=await p.evaluate(([sid,pid])=>{ const h=window.__hs, S=h.S; const pl=S.players[pid]; const st=JSON.parse(localStorage.getItem('fakefs')).players[pid]; return {invite:pl.invite,student:pl.student,member:pl.member,stored:st&&st.invite,n:h.feePayers(S.sessions[sid]).length,in:h.feePayers(S.sessions[sid]).includes(pid)}; },[info.sid,info.pid]);
 E(after.invite===true&&!after.student&&!after.member,'enregistrement : invité, ni étudiant ni adhérent ('+JSON.stringify(after)+')'); E(after.stored===true,'enregistrement : le statut est écrit dans la base');
 // ---- la caisse : l'invité ne doit rien
 E(!after.in&&after.n===info.n-1,'caisse : l\'invité sort des règlements attendus ('+info.n+' → '+after.n+')');
 // ---- liste des joueurs : filtre « Invités », et il sort des « Participants »
 await p.evaluate(()=>{ const S=window.__hs.S; S.sheet=null; S.view='players'; S.pFilter='invite'; window.__hs.render(); }); await p.waitForTimeout(400);
 const fl=await p.$$eval('[data-pfilter]',e=>e.map(x=>x.dataset.pfilter+(x.classList.contains('on')?'*':'')+':'+x.textContent.replace(/\D/g,''))); E(fl.some(x=>x==='invite*:1'),'liste : le filtre « Invités » compte 1 ('+fl.join(' ')+')');
 const rows=await p.$$eval('#plist .lead',e=>e.map(x=>x.querySelector('.who').textContent)); E(rows.length===1&&rows[0].includes(info.name)&&/sur invitation/.test(rows[0]),'liste : une seule ligne, marquée « sur invitation » ('+rows.join('|')+')');
 await p.evaluate(()=>{ const S=window.__hs.S; S.pFilter='guest'; window.__hs.render(); }); await p.waitForTimeout(300); E(!(await p.$$eval('#plist .lead',e=>e.map(x=>x.dataset.id))).includes(info.pid),'liste : l\'invité n\'est plus compté dans les participants');
 // ---- un adhérent ne peut pas être invité en même temps ; l'invité l'emporte sur l'étudiant
 const nz=await p.evaluate(()=>{ const n=window.__hs.normPlayer; const a=n({id:'x',name:'A',member:true,invite:true,student:true}); const c=n({id:'y',name:'B',invite:true,student:true}); const d=n({id:'z',name:'C'}); return [a.member,a.invite,a.student,c.invite,c.student,d.invite]; });
 E(nz.join()==='true,false,false,true,false,false','lecture : un seul statut à la fois ('+nz.join()+')');
 // ---- le joueur (non bureau) ne voit que deux filtres
 E(errs.length===0,'aucune erreur de page');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
