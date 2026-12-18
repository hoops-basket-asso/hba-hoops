// Relecture unique : saisie douteuse et écarts de la voix dans la même fenêtre ; correction puis retour à la fenêtre
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1200,height:750}});
 await ctx.addInitScript(()=>{ class SR{ constructor(){ window.__sr=this; } start(){ window.__srLive=true; setTimeout(()=>this.onstart&&this.onstart(),0); } stop(){ window.__srLive=false; setTimeout(()=>this.onend&&this.onend(),0); } abort(){ this.stop(); } } window.SpeechRecognition=SR; window.webkitSpeechRecognition=SR; window.__say=(...a)=>{ const r=a.map(t=>({transcript:t,confidence:.9})); r.isFinal=true; window.__sr.onresult({resultIndex:0,results:[r]}); }; });
 const p=await ctx.newPage(); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); }; p.on('pageerror',e=>errs.push('JS '+e.message));
 await p.goto('http://localhost:8099/'+(process.env.APP||'index.html')+'?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 // l'écoute tourne, une phrase non saisie, puis un doublon dans la saisie
 await p.click('#vxBtn'); await p.waitForSelector('#vxSheet'); E(await p.$('#vxIntro'),'1 le texte d\'explication doit s\'afficher tant que rien n\'est entendu'); E((await p.$$('#vxSub button')).length===3,'1 trois onglets attendus');
 await p.click('#vxToggle'); await p.waitForTimeout(300); await p.evaluate(()=>window.__say('rebond offensif de Bruno')); await p.waitForTimeout(300);
 E(!(await p.$('#vxIntro')),'2 le texte d\'explication doit disparaître dès qu\'une phrase est entendue');
 // onglets pendant le match
 await p.waitForTimeout(700); await p.click('#vxSub [data-id="journal"]'); await p.waitForTimeout(300); E(await p.$('#vxJournal')&&!(await p.$('.vxg')),'3 l\'onglet Journal ne montre que le journal'); E((await p.$$('#vxSheet [data-act^="vx-copy"], #vxSheet [data-act="vx-dl"]')).length===2,'3 deux exports seulement');
 await p.waitForTimeout(700); await p.click('#vxSub [data-id="names"]'); await p.waitForTimeout(300); E(/Tous les prénoms/.test(await p.textContent('#vxSheet')),'3 onglet Prénoms vide');
 await p.click('#vxSheet button[data-act="sheet-close"]'); await p.waitForTimeout(200);
 // fin du match avec un doublon dans la saisie (la relecture de saisie ne porte que sur les matchs terminés ; la table d'entraînement est au format « cent », sans relecture : on passe au format habituel)
 await p.evaluate(()=>{ const h=window.__hs; const s=h.curSession(); const m=s.matches.find(x=>x.status==='live'); s.format='duel'; s.rich=true; s.richReb=true; const pid=m.lineup[m.home][1]; const t0=Date.now(); m.events.push({type:'to',team:m.home,pid,t:t0,el:7000},{type:'to',team:m.home,pid,t:t0+500,el:7400}); m.status='done'; m.winner=m.home; m.running=false; h.S.vx&&(h.S.vx.on=false); h.render(); }); await p.waitForTimeout(400);
 const one=await p.evaluate(()=>({vx:!!document.querySelector('#vxLast'),chk:!!document.querySelector('#chkLast'),txt:(document.querySelector('#vxLast')||{}).innerText||''}));
 E(one.vx&&!one.chk,'4 une seule ligne de relecture entre deux matchs : '+JSON.stringify(one)); E(/2 points à relire/.test(one.txt)&&/1 saisie douteuse/.test(one.txt)&&/1 écart/.test(one.txt),'4 la ligne doit additionner : '+one.txt);
 await p.click('#vxLast [data-act="vx-open"]'); await p.waitForSelector('#vxSheet'); E((await p.$$('.vxc.k-chk')).length===1&&(await p.$$('.vxg')).length===1,'4 la relecture d\'après match montre les deux : '+(await p.$$('.vxc.k-chk')).length+' / '+(await p.$$('.vxg')).length);
 E(/À relire\s*2/.test(await p.textContent('#vxSub')),'4 le compteur de l\'onglet doit additionner les deux : '+(await p.textContent('#vxSub')));
 // corriger : on ouvre la ligne, on ferme, on revient à la fenêtre de la voix
 await p.waitForTimeout(700); await p.click('.vxc.k-chk [data-act="chk-fix"]'); await p.waitForTimeout(300); const ty=await p.evaluate(()=>window.__hs.S.sheet&&window.__hs.S.sheet.type); E(ty==='editev','5 fenêtre de correction attendue : '+ty);
 await p.waitForTimeout(700); await p.click('.sheet [data-act="sheet-close"]'); await p.waitForTimeout(300); E(await p.$('#vxSheet'),'5 après la correction, retour à la fenêtre de la voix'); E(!(await p.$('#chkSheet')),'5 l\'ancienne relecture ne doit pas s\'ouvrir');
 await p.waitForTimeout(700); await p.click('.vxc.k-chk [data-act="chk-fix"]'); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(400); E(await p.$('#vxSheet'),'6 le bouton Retour doit ramener à la fenêtre de la voix');
 await p.waitForTimeout(700); await p.click('.vxc.k-chk [data-act="chk-ok"]'); await p.waitForTimeout(300); E((await p.$$('.vxc.k-chk')).length===0,'7 « C\'est bon » doit retirer la carte'); E(await p.$('#vxSheet'),'7 la fenêtre doit rester ouverte');
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK relecture unique'); })();
