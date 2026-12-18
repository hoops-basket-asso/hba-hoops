// Apprendre ma voix : on dit chaque prénom, l'appli retient ce que le micro entend quand ce n'est pas déjà compris. Et la chasuble d'une équipe se change en cours de séance.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:1200,height:900},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); }catch(e){}
   /* comme un vrai navigateur : un seul micro à la fois, et il met un instant à se libérer. En ouvrir un second trop tôt le fait échouer. */
   window.__srLive=null; window.__busy=0; window.__refus=0; class F{ start(){ if(window.__srLive||Date.now()<window.__busy){ window.__refus++; setTimeout(()=>{ this.onerror&&this.onerror({error:'aborted'}); this.onend&&this.onend(); },5); return; } window.__srLive=this; setTimeout(()=>this.onstart&&this.onstart(),5); } abort(){ if(window.__srLive===this){ window.__srLive=null; window.__busy=Date.now()+300; } this.onend&&this.onend(); } stop(){ this.abort(); } } window.SpeechRecognition=F;
   window.__say=(...alts)=>{ const r=window.__srLive; if(!r) return false; const R=alts.map(t=>({transcript:t})); R.isFinal=true; r.onresult({resultIndex:0,results:[R]}); r.abort(); return true; }; });
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/'+(process.env.APP||'index.html')+'?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 const g=await p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); const A=s.teams[m.home].players, B=s.teams[m.away].players; h.S.players[A[0]].name='Blériot T.'; h.S.players[A[1]].name='Claude N.'; h.S.players[B[0]].name='Claude T.'; h.render(); return {A,B,home:m.home,away:m.away}; });
 // accès par l'onglet Prénoms, pendant que l'écoute du match tourne
 await p.click('#vxBtn'); await p.waitForSelector('#vxSheet'); await p.click('#vxToggle'); await p.waitForTimeout(400); E(await p.evaluate(()=>!!window.__srLive&&window.__srLive.continuous===true),'0 l\'écoute du match doit tourner'); await p.waitForTimeout(400); await p.click('#vxSub [data-id="names"]'); await p.waitForTimeout(300); await p.click('#vxTrainBtn'); await p.waitForSelector('#vxNames');
 const n=(await p.$$('.vxtr')).length; E(n>=10,'1 tous les joueurs du jour sont listés : '+n); E(new RegExp('0 sur '+n).test(await p.textContent('#vxTrN')),'1 compteur à zéro');
 const row=pid=>`.vxtr[data-pid="${pid}"]`; const say=async(pid,...alts)=>{ await p.waitForTimeout(700); await p.click(row(pid)+' [data-act="vx-train"]'); await p.waitForTimeout(1200); E(await p.evaluate(()=>!!window.__srLive&&window.__srLive.continuous===false),'le micro des prénoms doit être ouvert'); E(/écoute/.test(await p.textContent(row(pid)+' [data-act="vx-train"]')),'le bouton doit dire qu\'il écoute'); await p.evaluate(a=>window.__say(...a),alts); await p.waitForTimeout(250); return p.textContent(row(pid)); };
 // déjà compris : rien n'est retenu
 let t=await say(g.A[2],'rebond de Cyril'); E(/déjà compris/.test(t)&&!/sons appris/.test(t),'2 un prénom bien entendu ne crée pas de son : '+t);
 // mal entendu : le son est retenu, et la phrase suivante est comprise
 t=await say(g.A[0],'rebond de Florio'); E(/son retenu/.test(t)&&/sons appris : florio/.test(t),'3 le son mal entendu doit être retenu : '+t);
 const ok=await p.evaluate(a=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); const r=h.vxParse('trois points de Florio',h.vxRoster(s,m)); return r.length===1&&r[0].pid===a; },g.A[0]); E(ok,'3 « Florio » doit maintenant désigner Blériot');
 // un son qui est le prénom d'un autre : refusé
 t=await say(g.A[1],'rebond de Cyril'); E(/se confond avec Cyril/.test(t)&&!/sons appris/.test(t),'4 un son déjà porté par un autre joueur est refusé : '+t);
 // aucun prénom dans la phrase
 t=await say(g.A[3],'le rebond'); E(/pas de prénom/.test(t),'5 phrase sans prénom : '+t);
 E(new RegExp('2 sur '+n).test(await p.textContent('#vxTrN')),'5 deux prénoms vérifiés : '+(await p.textContent('#vxTrN')));
 // oublier
 await p.waitForTimeout(700); await p.click(row(g.A[0])+' [data-act="vx-forget"]'); await p.waitForTimeout(250); E(!/sons appris/.test(await p.textContent(row(g.A[0]))),'6 « Oublier » retire le son');
 // fermer ramène à la fenêtre de la voix, onglet Prénoms, et l'écoute du match reprend seule
 await p.waitForTimeout(700); await p.click('#vxNames [data-act="sheet-close"]'); await p.waitForTimeout(2500); E(await p.evaluate(()=>!!window.__srLive&&window.__srLive.continuous===true),'7 l\'écoute du match doit reprendre après les prénoms'); E(await p.$('#vxSheet')&&await p.$('#vxTrainBtn'),'7 retour à la fenêtre de la voix');
 await p.waitForTimeout(700); await p.click('#vxSheet button[data-act="sheet-close"]'); await p.waitForTimeout(300);
 // chasuble : changer la couleur d'une équipe en cours de séance, sans rien perdre
 const before=await p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); return {ev:m.events.length,col:s.teams[m.home].color,ocol:s.teams[m.away].color,pl:s.teams[m.home].players.length}; });
 await p.click('[data-act="live-more"]'); await p.waitForTimeout(700); await p.click('.sheet [data-act="edit-teams"]'); await p.waitForSelector(`select[data-team-color="${g.home}"]`);
 await p.selectOption(`select[data-team-color="${g.home}"]`,'violet'); await p.waitForTimeout(300); await p.click('[data-act="editteams-save"]'); await p.waitForTimeout(400);
 let a=await p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); return {ev:m.events.length,col:s.teams[m.home].color,name:s.teams[m.home].name,pl:s.teams[m.home].players.length,txt:document.body.innerText}; });
 E(a.col==='violet'&&a.name==='Violet','8 la chasuble doit changer : '+a.col+' / '+a.name); E(a.ev===before.ev&&a.pl===before.pl,'8 ni les actions ni les joueurs ne bougent'); E(/VIOLET|Violet/.test(a.txt),'8 le nouveau nom s\'affiche sur la table');
 // prendre la couleur de l'autre équipe : échange
 await p.waitForTimeout(700); await p.click('[data-act="live-more"]'); await p.waitForTimeout(700); await p.click('.sheet [data-act="edit-teams"]'); await p.waitForSelector(`select[data-team-color="${g.home}"]`); await p.selectOption(`select[data-team-color="${g.home}"]`,before.ocol); await p.waitForTimeout(300); await p.click('[data-act="editteams-save"]'); await p.waitForTimeout(400);
 a=await p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); return [s.teams[m.home].color,s.teams[m.away].color]; }); E(a[0]===before.ocol&&a[1]==='violet','9 deux équipes ne portent jamais la même couleur : échange attendu, vu '+a);
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK prénoms et chasubles'); })();
