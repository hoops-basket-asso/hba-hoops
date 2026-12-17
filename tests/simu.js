// Match simulé (simu.html) : la page anime un match, la table d'entraînement écoute dans un cadre caché, et le bilan compare ce qui s'est passé à ce que l'appli a compris.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:1100,height:900},serviceWorkers:'block'});
 await ctx.addInitScript(()=>{ window.__srLive=null; class F{ start(){ window.__srLive=this; setTimeout(()=>this.onstart&&this.onstart(),5); } abort(){ if(window.__srLive===this) window.__srLive=null; this.onend&&this.onend(); } stop(){ this.abort(); } } window.SpeechRecognition=F;
   window.__say=(...alts)=>{ const r=window.__srLive; if(!r) return false; const R=alts.map(t=>({transcript:t})); R.isFinal=true; r.onresult({resultIndex:0,results:[R]}); return true; }; });
 const p=await ctx.newPage(); p.setDefaultTimeout(20000); p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://127.0.0.1:8099/simu.html?v=10'); const fr=p.frameLocator('#table'); await fr.locator('.lvw [data-act="quick"]').first().waitFor();
 await p.click('#start'); await p.waitForTimeout(400);
 const frame=p.frames().find(f=>/index\.html/.test(f.url())); E(await frame.evaluate(()=>!!(window.__hs.S.vx&&window.__hs.S.vx.on&&window.__srLive)),'l\'écoute ne s\'active pas dans la table cachée'); E((await p.$$('#players .pl')).length===14,'les 14 joueurs doivent être dessinés');
 // le « commentateur » : à chaque action du match, il dit une phrase simple dans le micro de la table
 let said=0; const first=n=>n.split(' ')[0];
 for(let k=0;k<400;k++){ const st=await p.evaluate(()=>({done:window.__simu.done,truth:window.__simu.truth.map(x=>({type:x.type,v:x.v,made:x.made,pid:x.pid,cancel:!!x.cancel,corr:!!x.corr,opt:!!x.opt}))}));
   const nm=await frame.evaluate(()=>{ const o={}; for(const q of Object.values(window.__hs.S.players)) o[q.id]=q.name; return o; });
   for(;said<st.truth.length;said++){ const x=st.truth[said], n=first(nm[x.pid]); if(x.opt||x.type==='sub') continue;
     const txt=x.type==='pt'?'panier à '+(x.v===3?'trois':'deux')+' points de '+n:x.type==='miss'?(x.v===3?'tir à trois points raté de '+n:'tir raté de '+n):x.type==='reb'?'rebond de '+n:x.type==='ast'?'sur une passe de '+n:x.type==='stl'?'interception de '+n:x.type==='to'?'balle perdue de '+n:x.type==='blk'?'contre de '+n:x.type==='foul'?'faute de '+n:'lancer franc '+(x.made?'réussi':'raté')+' de '+n;
     await frame.evaluate(t=>window.__say(t),txt); }
   if(st.done) break; await p.waitForTimeout(120); }
 // corrections dites à voix haute après coup : la faute réattribuée
 const tr=await p.evaluate(()=>window.__simu.truth.map(x=>({type:x.type,pid:x.pid,cancel:!!x.cancel,fix:x.fix||'',v:x.v}))); E(tr.length>=28,'le match doit contenir au moins 28 actions, vu '+tr.length); E(tr.filter(x=>x.cancel).length===3,'trois actions annulées par l\'arbitre attendues'); E(tr.some(x=>x.type==='sub'),'un remplacement attendu'); E(tr.some(x=>x.fix==='3 → 2'&&x.v===2),'la correction 3 → 2 points attendue');
 await p.waitForSelector('#res tr',{timeout:8000}); const sum=await p.textContent('#sum'); const m=/(\d+) actions comprises sur (\d+)/.exec(sum)||[]; E(+m[2]>=22,'bilan : nombre d\'actions notées, vu « '+sum+' »'); E(+m[1]>=+m[2]-1,'bilan : un commentaire simple et complet doit être compris presque en entier, vu « '+sum+' »'); E(/· 0 action en trop/.test(sum)||/· [0-3] actions? en trop/.test(sum),'bilan : trop d\'actions en trop, vu « '+sum+' »');
 E((await p.$$('#res tr')).length>tr.length,'le tableau doit lister chaque action');
 const txt=await p.evaluate(()=>window.__simu.reportText()); E(/VRAI/.test(txt)&&/ENTENDU/.test(txt)&&/Remplacement/.test(txt),'rapport à copier incomplet');
 console.log(sum); const miss=txt.split('\n').filter(l=>/VRAI/.test(l)&&/\| (no|val)$/.test(l)); if(miss.length) console.log(miss.join('\n'));
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK match simulé'); })();
