// Voix témoin : deux vrais commentaires dictés au casque (table d'entraînement, puis match simulé), avec leurs déformations.
// Chaque phrase doit donner exactement les actions attendues : prénoms collés (« Dylan » = d'Ilan), sujet avant le verbe (« Ilan tire »),
// passes de jeu gardées à part, tir annoncé puis conclu, phrases de correction qui ne créent aucune action.
const { chromium } = require('playwright');
const EXP=["passe déc. Hugo J. ; panier 2 Ilan K.", "passe Jules L. → Kévin M. ; raté 3 Loïc N. @w ; rebond Eddy F.", "passe déc. David E. ; panier 3 Cyril D. @t", "passe Jules L. → Ilan K. ; passe déc. Jules L. ; panier 3 ?(go) @cD ; passe Alex B. → Bruno C. ; faute Ilan K.", "passe déc. Ilan K. ; panier 2 Kévin M. @r", "passe David E. → Eddy F.", "interception Jules L. ; passe Jules L. → Ilan K. ; balle perdue Ilan K. ; passe Alex B. → Bruno C. ; passe Bruno C. → Cyril D. ; raté 3 Cyril D. @w ; rebond David E. ; panier 2 David E.", "panier 2 David E. @r", "passe déc. Kévin M.", "raté 2 Loïc N.", "panier 2 Loïc N.", "panier 2 Kévin M.", "panier 2 Jules L.", "panier 2 David E. @m", "passe déc. Bruno C.", "raté 3 Jules L.", "rebond déf Eddy F."];
const EXP2=["passe Alex B. → Bruno C. ; passe déc. Bruno C. ; panier 2 Cyril D. @r", "passe Hugo J. ; raté 3 ?() ; rebond Cyril D. ; passe Cyril D. → David E. ; passe Alex B. → David E. ; passe Alex B. → Loïc N. ; raté 3 Loïc N. @c", "panier 2 Loïc N. ; raté 2 Hugo J. ; rebond Cyril D. ; interception Jules L. ; panier 2 Jules L. @r ; passe Alex B.", "LF réussi Bruno C. ; LF raté Bruno C. ; rebond Jules L.", "passe Jules L. → Hugo J. ; passe déc. Hugo J. ; panier 3 Ilan K. @w", "raté 2 Cyril D. @r ; contre Loïc N.", "", "passe Alex B.", "balle perdue Loïc N. ; passe Hugo J. → Kévin M. ; faute David E.", "", "passe déc. Hugo J. ; panier 3 Loïc N. @c", "ANNULE panier 3 Loïc N. ; passe déc. Alex B. [drive] ; panier 2 David E. @r [drive]", "passe Hugo J. → Jules L. ; passe Jules L. → Ilan K. ; raté 3 Ilan K. @w ; rebond Cyril D.", ""];
const L4=["Jules passe sa balle à Hugo Hugo remonte le terrain Hugo s'arrête à trois points passe le ballon à Ilan à 45 degrés à trois points shoot de Ilan à trois points panier marqué", "David passe la balle à Loïc Loïc shut à 3 points dans l'axe raté au bon français de Cyril Cyril remonte marque le panier à deux points", "remise en jeu de Alex Alex pour Bruno il repasse à Cyril Cyril passe sur Loïc pour David à 0 degré dans le corner à droite sert à trois points panier marqué", "faute de Kévin ah non non pas faute de Kévin ce n'est pas une faute de Kévin c'est une faute d'Hugo faute d'Hugo", "remise en jeu de Cyril Cyril pour Loïc passe à Alex à 45 degrés panier marqué", "Kévin passe la balle à Ilan passe la balle à Hugo à 45 degrés shoot marqué passe de Ilan", "Jules ressort la balle à Bruno dans le corner à trois points Bruno ressort sur Eddy", "tir de Kévin à trois points panier raté rebond francift d'Hugo Hugo remonte panier à deux points"];
const EXP4=["passe Jules L. → Hugo J. ; passe déc. Hugo J. ; panier 3 Ilan K. @w", "passe David E. → Loïc N. ; raté 3 Loïc N. @t ; rebond off Cyril D. ; panier 2 Cyril D.", "passe Alex B. → Bruno C. ; passe Cyril D. → Loïc N. ; passe déc. Loïc N. ; panier 3 David E. @cD", "faute Hugo J.", "passe Cyril D. → Loïc N. ; passe déc. Loïc N. ; panier 3 Alex B. @w", "passe Kévin M. → Ilan K. ; passe déc. Ilan K. ; panier 3 Hugo J. @w", "passe Jules L. → Bruno C. ; passe Bruno C. → Eddy F.", "raté 3 Kévin M. ; rebond off Hugo J. ; panier 2 Hugo J."];
const L=[
"passe de Hugo à Ilan shot Dylan à deux points qui a marqué",
"remise en jeu de de Jules place de Jules à Kevin remontée de balle de Kevin je suis à 3 points de Loïc à 45 degrés tu es raté rebond dédie",
"passe des dis à David parce David à Cyril chute de Cyril à trois pendant l'axe 3 points marqués",
"remise en jeu de Jul passe de Jul Island passe de Jules avec eux dans le corner droit chute 2 à 3 points de GO 3 points marqués remise en jeu de Alex place d'Alex à Bruno faute Dylan",
"remise en jeu de Jul passe Dylan pour Kevin deux points de Kevin dans la raquette",
"remise en jeu de David place de David à Eddy",
"face dédié à Cyril interception de Jules place de Jul à illan Val perdu Dylan amusant jeu d'Alex passe d'Alex à Bruno passe de Bruno à Cyril chute de Cyril à 45 degrés à 3 points chauds ratés rebond de David deux points de David dans la raq",
"panier à deux points du coup dans la raquette",
"passe de Kevin",
"tiens dans Loïc",
"deux points marqués",
"tire de Kevin deux points marqués",
"pierre de Jules deux pour marquer",
"tu as mis distance tu as mis distance de David marqué",
"sur une passe de Bruno",
"tire à 3 points de Jules manqué",
"rebond défensif dédié"];
const L3=["Loïc monte la balle, passe de Alex pour Bruno qui pose 2 dribbles, qui pose un dribble qui passe qui fait un kick out, une passe kick out pour Cyril dans le corner à 0 degré à gauche et qui shoot à 3 points, qui rate, rebond offensif, rebond de David qui remonte, panier avec la faute", "Alex drive et finit au layup ça rentre", "Hugo intercepte et part en contre-attaque dunk de Hugo", "step back de Jules à trois points ficelle", "backdoor de Kévin caviar de Loïc lay-up marqué", "Ilan perd la balle steal de Bruno", "pick and roll entre Alex et Cyril Alex trouve Cyril au poste bas floater ça sort rebond de Hugo", "faute Ilan panier de Kévin", "Eddy air ball rebond de Jules", "tir primé de David brique", "Cyril bâche Hugo", "Jules pour Kévin alley-oop"];
const EXP3=["passe Alex B. → Bruno C. ; passe Bruno C. → Cyril D. [kickout] dribbles:2 ; raté 3 Cyril D. @cG [kickout] ; rebond off David E. ; panier 2 David E. [andone]", "panier 2 Alex B. @r [drive,layup]", "interception Hugo J. [transition] ; panier 2 Hugo J. @r [dunk]", "panier 3 Jules L. [stepback]", "passe déc. Loïc N. [backdoor] ; panier 2 Kévin M. @r [layup]", "balle perdue Ilan K. ; interception Bruno C.", "passe Alex B. → Cyril D. [pickroll] ; raté 2 Cyril D. @r [floater] ; rebond Hugo J.", "faute Ilan K. ; panier 2 Kévin M.", "raté 2 Eddy F. ; rebond Jules L.", "raté 3 David E.", "contre Cyril D.", "passe déc. Jules L. ; panier 2 Kévin M. @r [alleyoop,dunk]"];
const L2=[
"passe Alex à Bruno passe de Bruno à Cyril qui a dans la raquette deux points",
"remise en jeu remontée de balle du groupe page Hugo à Hélène passe tir à trois points ratés robot de Cyril passe à David remonter le bal d'Alex Alex passe la balle David Alex passe la donne à Loïc Loïc tu iras 3 pendant le corner trois poin",
"deux points marqués augmenter de baljugo passe du Gold dans le corner Hugo remonte à deux points tire raté rebond de Cyril interception de Jules Jules tir à deux points dans la raquette deux points marqués remonter d'Alex Alex passe là-bas",
"lancer franc de Bruno il marque le premier dans le deuxième lancer franc de Bruno il rate le second rebond de Jules",
"Jules passe la balle à Hugo qui remonte la balle Hugo transmet la balle à Ilan Ilan tire à 3 points 45 degrés trois points marqués",
"à correction de l'arbitre le pied était sur la ligne donc c'est pas en 3 points c'est plutôt deux points remonter de balle d'Alex à l'expans là-bas la raquette Cyril seat tirer les contré par Loïc",
"remplacement et d'histoire Fabien entre",
"Bala Alex transmet là-bas avec le corner",
"à gauche bal perdu de Loïc la balle remonte Hugo passe là-bas la Kévin faute de David sur Kevin",
"à la faute n'est pas sur Kevin la faute est plutôt pour Cyril pas pour David",
"passe de Hugo à Loïc dans le corner un corps au monde à dans l'axe tir à 3 points trois points valider",
"faut annuler panier annuler la photo offensive de Loïc se sentir à 3 points Alex remonte passe la balade à vie dans le corner David Drive et tire à deux points dans la raquette deux points validés pour David",
"passe d'Hugo pour Julio poste je le ressort sur Ilan il entier à 45 degrés trois points ratés rebond de Cyril",
"Cyril"];
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const c=await b.newContext({viewport:{width:1200,height:750},serviceWorkers:'block'}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 const run=L=>p.evaluate(L=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); const ro=h.vxRoster(s,m); const nm=id=>h.S.players[id].name; let prev=null; const res=[], takes=[]; const lab={pass:'passe',pt:'panier',miss:'raté',reb:'rebond',ast:'passe déc.',stl:'interception',to:'balle perdue',blk:'contre',foul:'faute',ft:'LF'};
   for(const x of L){ const acts=h.vxParse(x,ro,prev); takes.push(!!(prev&&acts[0]&&acts[0].takes)); res.push(acts.map(a=>(a.undo?'ANNULE ':'')+lab[a.type]+(a.v?' '+a.v:'')+(a.type==='ft'?(a.made?' réussi':' raté'):'')+(a.off===true?' off':a.off===false?' déf':'')+' '+(a.pid?nm(a.pid):'?('+a.left+')')+(a.type==='pass'&&a.recv?' → '+nm(a.recv.pid):'')+(a.z?' @'+a.z+(a.side||''):'')+(a.tags?' ['+a.tags.join(',')+']':'')+(a.drib?' dribbles:'+a.drib:'')).join(' ; ')); prev=L.solo?null:{acts,hold:acts.hold}; } return {res,takes}; },L);
 let bad=0; const check=(name,L,E,out)=>out.res.forEach((o,i)=>{ if(process.env.SHOW) console.log(JSON.stringify(o)+','); if(o!==E[i]){ bad++; console.log('KO '+name+' phrase '+(i+1)+' : « '+L[i]+' »\n   attendu : '+E[i]+'\n   obtenu  : '+o); } });
 const o1=await run(L); check('table',L,EXP,o1); if(!o1.takes[10]||o1.takes.filter(Boolean).length!==1){ bad++; console.log('KO : « deux points marqués » devait conclure le tir annoncé à la phrase d\'avant, et seulement celui-là'); }
 const o2=await run(L2); check('match simulé',L2,EXP2,o2);
 // le lexique du commentaire : anglicismes, synonymes, zones, étiquettes de jeu (chaque phrase est lue seule)
 const o3=await p.evaluate(L=>{ window.__solo=true; return 0; },0).then(()=>run(L3)); check('lexique',L3,EXP3,o3);
 // séance d'essai du 18 décembre, prénoms transposés : un endroit n'est pas un tir, « X pour Y » est une passe, la passe décisive va au dernier passeur, une négation retire la faute, une répétition ne compte qu'une fois
 const o4=await run(L4); check('essai du 18',L4,EXP4,o4);
 // garde-fous : une correction ou un commentaire d'arbitre ne crée jamais d'action
 const g=await run(["c'est pas 3 points c'est plutôt deux points","la faute n'est pas sur Kevin la faute est plutôt pour Cyril pas pour David","correction de l'arbitre le panier de Hugo"]); g.res.forEach((o,i)=>{ if(o!==''){ bad++; console.log('KO garde-fou '+(i+1)+' : une phrase de correction a créé « '+o+' »'); } });
 await b.close(); if(bad||errs.length){ console.log(errs.join('\n')); process.exit(1); } console.log('OK voix réelle ('+(L.length+L2.length)+' phrases)'); })();
