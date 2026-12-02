// La photo proposée par le joueur : rappel sur l'accueil (2 jours au plus), envoi, validation ou refus par le bureau. Rien ne s'affiche avant l'accord du bureau.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async(opt)=>{ const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...opt}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return p; };
 const base='http://127.0.0.1:8099/index.html'; const p=await mk({viewport:{width:1280,height:800}});
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 E(!(await p.$('#phNudge'))&&!(await p.$('#phProps')),'bureau : pas de rappel, et rien à valider au départ');
 const data=await p.evaluate(()=>localStorage.getItem('fakefs')); const pid=await p.evaluate(()=>Object.values(window.__hs.S.sessions).find(s=>s.status==='closed').teams.A.players[0]); const png='tests/_ph.png';
 fs.writeFileSync(png,Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGP8z4AdMOEQHxgJAOk0AQ8r0nGdAAAAAElFTkSuQmCC','base64'));
 // ---- joueur identifié, sans photo
 const q=await mk({}); await q.goto(base); await q.evaluate(([d,id])=>{ localStorage.setItem('fakefs',d); localStorage.setItem('hs-me',id); },[data,pid]); await q.goto(base); await q.waitForTimeout(1800);
 E(/Il manque ta tête/.test(await q.textContent('#phNudge').catch(()=>'')),'joueur sans photo : premier rappel'); E(!(await q.$('#a2hsCard')),'un seul rappel à la fois');
 await q.goto(base); await q.waitForTimeout(1500); E(await q.evaluate(()=>JSON.parse(localStorage.getItem('hs-ph-nudge')).n===1),'même jour : compte pour un seul rappel');
 await q.click('[data-act="ph-later"]'); await q.waitForTimeout(400); E(!(await q.$('#phNudge')),'« Plus tard » : la carte disparaît pour la journée');
 // le lendemain : deuxième et dernier rappel
 await q.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('hs-ph-nudge')); s.d='2020-01-01'; s.off='2020-01-01'; localStorage.setItem('hs-ph-nudge',JSON.stringify(s)); }); await q.goto(base); await q.waitForTimeout(1500); E(/Dernier rappel/.test(await q.textContent('#phNudge').catch(()=>'')),'autre jour : deuxième rappel, annoncé comme le dernier');
 await q.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('hs-ph-nudge')); s.d='2020-01-02'; localStorage.setItem('hs-ph-nudge',JSON.stringify(s)); }); await q.goto(base); await q.waitForTimeout(1500); E(!(await q.$('#phNudge')),'troisième jour : plus de rappel');
 // le lien reste sur sa fiche ; les règles pas encore publiées : message clair, rien de noté
 await q.evaluate(id=>{ window.__hs.S.sheet={type:'detail',pid:id}; window.__hs.render(); },pid); await q.waitForTimeout(400); E(/Proposer ma photo/.test(await q.textContent('#phSelf').catch(()=>'')),'fiche : lien « Proposer ma photo »');
 await q.evaluate(()=>localStorage.setItem('fakedeny','photoProps')); await q.setInputFiles('#phProp',png); await q.waitForTimeout(900); E(/pas encore ouvert/.test(await q.textContent('.toast').catch(()=>''))&&await q.evaluate(()=>!localStorage.getItem('hs-ph-sent')),'règle non publiée : message clair, envoi non noté');
 await q.evaluate(()=>localStorage.removeItem('fakedeny')); E(await q.evaluate(()=>document.querySelector('#phProp').value===''),'après un échec, le champ est vidé (on peut rechoisir la même photo)'); await q.setInputFiles('#phProp',png); await q.waitForTimeout(900);
 const sent=await q.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); return {props:Object.values(d.photoProps||{}),me:localStorage.getItem('hs-ph-sent')}; }); E(sent.props.length===1&&sent.props[0].pid===pid&&/^data:image\/jpeg;base64,/.test(sent.props[0].photo)&&sent.props[0].photo.length<80000&&sent.me===pid,'envoi : une fiche, la bonne forme, moins de 80 Ko');
 E(await q.evaluate(id=>!window.__hs.S.players[id].photo,pid),'la photo n\'est PAS affichée avant validation'); E(/le bureau doit la valider/.test(await q.textContent('#phSelf').catch(()=>'')),'fiche : « envoyée, en attente »');
 const autre=await p.evaluate(()=>Object.values(window.__hs.S.sessions).find(s=>s.status==='closed').teams.A.players[1]); await q.evaluate(id=>{ window.__hs.S.sheet={type:'detail',pid:id}; window.__hs.render(); },autre); await q.waitForTimeout(300); E(!(await q.$('#phSelf')),'fiche d\'un autre joueur : pas de lien');
 // ---- bureau : refuse la première, valide la seconde
 const withProps=await q.evaluate(()=>localStorage.getItem('fakefs')); await p.evaluate(d=>{ const mine=JSON.parse(localStorage.getItem('fakefs')); mine.photoProps=JSON.parse(d).photoProps; mine.photoProps.zz={pid:'inconnu',photo:mine.photoProps[Object.keys(mine.photoProps)[0]].photo,at:1}; localStorage.setItem('fakefs',JSON.stringify(mine)); },withProps);
 await p.goto(base); await p.waitForTimeout(2000); E((await p.$$eval('#phProps img',e=>e.length))===2,'bureau : 2 photos à valider'); E((await p.$$eval('#phProps [data-act="php-ok"]',e=>e.length))===1,'joueur inconnu : on ne peut que refuser');
 await p.click('#phProps [data-act="php-no"][data-id="zz"]'); await p.waitForTimeout(700); E(await p.evaluate(()=>!JSON.parse(localStorage.getItem('fakefs')).photoProps.zz),'refus : la proposition est effacée');
 await p.click('#phProps [data-act="php-ok"]'); await p.waitForTimeout(900); const fin=await p.evaluate(id=>{ const d=JSON.parse(localStorage.getItem('fakefs')); return {photo:(d.players[id].photo||'').slice(0,22),left:Object.keys(d.photoProps||{}).length}; },pid); E(fin.photo==='data:image/jpeg;base64'&&fin.left===0,'validation : photo sur la fiche du joueur, file vidée ('+JSON.stringify(fin)+')'); E(!(await p.$('#phProps')),'bureau : plus rien à valider');
 // ---- le joueur a sa photo : plus de rappel, plus de lien
 const after=await p.evaluate(()=>localStorage.getItem('fakefs')); await q.evaluate(d=>{ localStorage.setItem('fakefs',d); localStorage.removeItem('hs-ph-nudge'); localStorage.removeItem('hs-ph-sent'); },after); await q.goto(base); await q.waitForTimeout(1600); E(!(await q.$('#phNudge')),'photo en place : plus de rappel');
 try{ fs.unlinkSync(png); }catch(e){}
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
