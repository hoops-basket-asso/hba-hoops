// Page d'essai de saisie vocale (voix.html) : compréhension des phrases, y compris déformées, et parcours d'un essai avec un faux micro.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const ctx=await b.newContext({viewport:{width:820,height:1180}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.addInitScript(()=>{ window.__say=null; class F{ start(){ const me=this; setTimeout(()=>{ const alts=window.__say||[]; if(alts.length){ const r=alts.map(t=>({transcript:t})); r.isFinal=true; me.onresult({results:[r]}); } me.onend&&me.onend(); },30); } stop(){} } window.SpeechRecognition=F; });
 await p.goto('http://127.0.0.1:8099/voix.html'); const names=['Daddo','Franck','Hervé','Gilles','Jean-Emmanuel','Nicolas','Michel','Stéphane','Claude','Wilfried']; const inputs=await p.$$('input[type=text]'); for(let i=0;i<10;i++) await inputs[i].fill(names[i]);
 const cases=[ // [propositions du navigateur, joueur attendu ou null, texte attendu dans le libellé]
  [['panier raquette de Daddo'],'Daddo','Panier à 2 points · raquette'],
  [['panier raquette de dado'],'Daddo','raquette'],
  [['3 points à 45 droite de Jean Emmanuel'],'Jean-Emmanuel','Panier à 3 points · 45° droite'],
  [['trois points corner gauche de jean-emmanuel'],'Jean-Emmanuel','corner gauche'],
  [['lancer franc réussi de Nicolas'],'Nicolas','Lancer franc réussi'],
  [['lancer franc raté de Franck'],'Franck','Lancer franc raté'],
  [['lancer franc réussi'],null,'Lancer franc'],
  [['rebond offensif de frank'],'Franck','Rebond offensif'],
  [['rebond défensif de Jill'],'Gilles','Rebond défensif'],
  [['interception de Stéphane'],'Stéphane','Interception'],
  [['balle perdue de Michelle'],'Michel','Balle perdue'],
  [['contre de claude'],'Claude','Contre'],
  [['faute de Wilfrid'],'Wilfried','Faute'],
  [['tir de Nicolas'],'Nicolas','Tir raté'],
  [['tir raté à 3 points de Hervé'],'Hervé','Tir raté à 3 points'],
  [['tir à 45 degrés à droite de Michel'],'Michel','Tir raté à 3 points · 45° droite'],
  [['passe de Erwan'],null,'Passe'],
  [['bonjour tout le monde'],null,'—'],
  [['panier de la quête de dadaux','panier raquette de Daddo'],'Daddo','raquette'], // la 2e proposition rattrape la 1re
  [['passe décisive de Nicola'],'Nicolas','Passe'],
 ]; let bad=0;
 await p.click('#segMode [data-v="libre"]');
 for(const [alts,who,txt] of cases){ const r=await p.evaluate(a=>{ const u=best(a,players()); return {p:u.p?u.p.name:null,l:label(u),why:u.why}; },alts); const ok=(r.p===who)&&r.l.includes(txt); if(!ok){ bad++; console.log('KO',JSON.stringify(alts),'->',JSON.stringify(r),'attendu',who,txt); } }
 console.log(cases.length-bad+'/'+cases.length+' phrases comprises comme attendu');
 // parcours : phrase imposée, juste puis faux, tableau des résultats
 await p.click('#segMode [data-v="impose"]'); const say=(await p.textContent('#say')).replace(/[«»]/g,'').trim(); await p.evaluate(s=>{ window.__say=[s]; },say);
 const mic=await p.$('#mic'); const bx=await mic.boundingBox(); await p.mouse.move(bx.x+50,bx.y+20); await p.mouse.down(); await p.waitForTimeout(500); await p.mouse.up(); await p.waitForTimeout(200);
 const v1=await p.textContent('#verdict'); if(!/^Juste/.test(v1)){ bad++; console.log('KO verdict juste :',say,'->',v1); }
 await p.click('#next'); await p.evaluate(()=>{ window.__say=['faute de personne']; }); { const b2=await mic.boundingBox(); await p.mouse.move(b2.x+50,b2.y+20); } await p.mouse.down(); await p.waitForTimeout(500); await p.mouse.up(); await p.waitForTimeout(200);
 const v2=await p.textContent('#verdict'); if(!/^(Hésite|Faux)/.test(v2)){ bad++; console.log('KO verdict 2 :',v2); }
 // une touche de clavier (pédale ou télécommande Bluetooth) déclenche le micro sans toucher l'écran
 await p.click('#next'); const say3=(await p.textContent('#say')).replace(/[«»]/g,'').trim(); await p.evaluate(s=>{ window.__say=[s]; document.activeElement&&document.activeElement.blur(); },say3); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250); const v3=await p.textContent('#verdict'); if(!/^Juste/.test(v3)){ bad++; console.log('KO touche :',say3,'->',v3); }
 const res=await p.textContent('#res'); if(!/Au calme, tablette/.test(res)||!/67 %/.test(res)){ bad++; console.log('KO tableau',res); }
 console.log(errs.join('\n')); await b.close(); process.exit(bad||errs.length?1:0); })();
