// Tri par l'IA : les cartes que l'IA relève aussi sont « confirmées », les autres passent dans « non confirmé ». On ajoute les confirmées d'un geste, on écarte les autres d'un geste.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:1200,height:750},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-vx-auto','1'); }catch(e){}
   window.__srLive=null; class F{ start(){ window.__srLive=this; setTimeout(()=>this.onstart&&this.onstart(),5); } abort(){ if(window.__srLive===this) window.__srLive=null; this.onend&&this.onend(); } stop(){ this.abort(); } } window.SpeechRecognition=F;
   window.__say=(...alts)=>{ const r=window.__srLive; if(!r) return false; const R=alts.map(t=>({transcript:t})); R.isFinal=true; r.onresult({resultIndex:0,results:[R]}); return true; }; });
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/'+(process.env.APP||'index.html')+'?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 const g=await p.evaluate(()=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); m.events=[]; delete m._memo;
   window.FB=new Proxy({idToken:async()=>'jeton-test',role:'bureau',canWrite:()=>true,saveVoice:async()=>{},loadVoice:async()=>null},{get:(t,k)=>k in t?t[k]:(async()=>{})}); h.S.unlocked=true; h.render(); return {A:s.teams[m.home].players.slice(0,5),B:s.teams[m.away].players.slice(0,5)}; });
 const ev=()=>p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.n===1); return m.events.map(e=>({type:e.type,v:e.v,pid:e.pid})); });
 let sent=0; await ctx.route(/hoops-voix\.w-simbnag\.workers\.dev/, r=>{ if(r.request().method()==='OPTIONS') return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}}); sent++; r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify({jetons:{input_tokens:900,output_tokens:100},ecarts:[
   {genre:'ajouter',t:1,type:'pt',v:3,pid:g.A[0],phrase:'trois points de Alex',raison:'pas saisi'},
   {genre:'ajouter',t:1,type:'foul',pid:g.A[1],phrase:'faute de Bruno',raison:'pas saisi'},
   {genre:'ajouter',t:1,type:'to',pid:g.B[1],phrase:'il la perd',raison:'balle perdue dite sans prénom'} ]})}); });
 // quatre actions dites, rien de saisi
 await p.click('#vxBtn'); await p.waitForSelector('#vxSheet'); await p.click('#vxToggle'); await p.waitForTimeout(250);
 for(const t of ['trois points de Alex','faute de Bruno','rebond de Cyril','interception de Hugo']){ await p.evaluate(t=>window.__say(t),t); await p.waitForTimeout(120); }
 await p.waitForTimeout(300); E((await p.$$('.vxg')).length===4,'1 quatre cartes attendues : '+(await p.$$('.vxg')).length); E(!(await p.$('#vxOk')),'1 pas de tri avant d\'avoir demandé'); E(/Trier/.test(await p.textContent('#vxAskBtn')),'1 bouton « Trier »');
 // le tri
 await p.click('#vxAskBtn'); await p.waitForSelector('#vxOk'); E(sent===1,'2 une demande au relais');
 E((await p.$$('.ai-ok .vxg')).length===2,'2 deux cartes confirmées : '+(await p.$$('.ai-ok .vxg')).length); E((await p.$$('#vxDoubt .vxg')).length===2,'2 deux cartes non confirmées : '+(await p.$$('#vxDoubt .vxg')).length); E((await p.$$('.vxa')).length===1,'2 un relevé propre à l\'IA (pas de doublon avec les cartes) : '+(await p.$$('.vxa')).length);
 E(!(await p.evaluate(()=>document.querySelector('#vxDoubt').open)),'2 les doutes sont repliés'); E(/Ajouter les 2/.test(await p.textContent('#vxAll')),'2 bouton « Ajouter les 2 » : '+(await p.textContent('#vxAll')));
 // ajouter les confirmées : deux appuis, deux actions, pas une de plus
 await p.click('#vxAll'); await p.waitForTimeout(750); await p.click('#vxAll'); await p.waitForTimeout(300); let e=await ev();
 E(e.length===2&&e.some(x=>x.type==='pt'&&x.v===3&&x.pid===g.A[0])&&e.some(x=>x.type==='foul'&&x.pid===g.A[1]),'3 seules les deux actions confirmées sont ajoutées : '+JSON.stringify(e)); E((await p.$$('.ai-ok .vxg')).length===0&&(await p.$$('#vxDoubt .vxg')).length===2,'3 les doutes restent à part'); E((await p.$$('.vxa')).length===1,'3 le relevé de l\'IA reste proposé');
 // une faute redite ne se confirme pas une seconde fois avec le même relevé
 await p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.n===1); const j=JSON.parse(localStorage.getItem('hs-vx:'+s.id+':1')); const l=j.lines.find(x=>/faute/.test(x.txt)); j.lines.push(Object.assign({},l,{w:l.w+60000,w2:(l.w2||l.w)+60000,el:(l.el||0)+60000,el2:(l.el2||l.el||0)+60000})); localStorage.setItem('hs-vx:'+s.id+':1',JSON.stringify(j)); h.S._vxJ={}; h.render(); }); await p.waitForTimeout(300);
 E((await p.$$('.ai-ok .vxg')).length===0,'4 une faute redite une minute après n\'est pas confirmée par un relevé déjà utilisé : '+(await p.$$('.ai-ok .vxg')).length);
 // écarter les doutes : deux appuis
 await p.click('#vxDoubt summary'); await p.waitForTimeout(750); E(await p.evaluate(()=>document.querySelector('#vxDoubt').open),'5 le volet des doutes doit s\'ouvrir'); const nd=(await p.$$('#vxDoubt .vxg')).length;
 await p.click('#vxIgnAll'); await p.waitForTimeout(750); E(/Confirmer/.test(await p.textContent('#vxIgnAll')),'5 confirmation demandée'); await p.click('#vxIgnAll'); await p.waitForTimeout(300); E(!(await p.$('.vxg')),'5 plus aucune carte : '+nd+' écartées'); E((await ev()).length===2,'5 écarter n\'ajoute rien');
 // fin du match : à l'ouverture de la relecture, l'IA trie toute seule
 await p.click('#vxSheet button[data-act="sheet-close"]'); await p.waitForTimeout(200);
 await p.evaluate(()=>{ const h=window.__hs; h.S._vxAI={}; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); if(h.S.vx) h.S.vx.on=false; m.status='done'; m.winner=m.home; m.running=false; h.render(); }); await p.waitForTimeout(400);
 const s0=sent; await p.click('#vxLast [data-act="vx-open"]'); await p.waitForSelector('#vxOk'); E(sent===s0+1,'6 le tri doit partir seul à l\'ouverture de la relecture : '+(sent-s0)); await p.click('#vxSheet button[data-act="sheet-close"]'); await p.waitForTimeout(700); await p.click('#vxLast [data-act="vx-open"]'); await p.waitForTimeout(500); E(sent===s0+1,'6 pas de second appel tant que rien n\'a changé : '+(sent-s0));
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK tri par l\'IA'); })();
