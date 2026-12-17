// Voix témoin : un vrai commentaire dicté sur la table d'entraînement (casque, musique en fond), avec ses déformations.
// Chaque phrase doit donner exactement les actions attendues : prénoms collés (« Dylan » = d'Ilan), « tiens » = tir, passes de jeu gardées à part (jamais comptées comme décisives), tir annoncé puis conclu.
const { chromium } = require('playwright');
const EXP=["passe déc. Hugo J. ; panier 2 Ilan K.", "passe Jules L. → Kévin M. ; raté 3 Loïc N. ; rebond Eddy F.", "passe déc. David E. ; panier 3 Cyril D.", "passe Jules L. ; passe déc. Jules L. ; panier 3 ?(go) ; passe Alex B. → Bruno C. ; faute Ilan K.", "passe déc. Ilan K. ; panier 2 Kévin M.", "passe David E. → Eddy F.", "interception Jules L. ; passe Jules L. → Ilan K. ; balle perdue Ilan K. ; passe Alex B. → Bruno C. ; passe Bruno C. → Cyril D. ; raté 3 Cyril D. ; rebond David E. ; panier 2 David E.", "panier 2 ?()", "passe Kévin M.", "raté 2 Loïc N.", "panier 2 Loïc N.", "panier 2 Kévin M.", "panier 2 Jules L.", "panier 2 David E.", "passe déc. Bruno C.", "raté 3 Jules L.", "rebond déf Eddy F."];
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
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const c=await b.newContext({viewport:{width:1200,height:750},serviceWorkers:'block'}); const p=await c.newPage(); p.on('pageerror',e=>console.log('PAGE',e.message));
 await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 const out=await p.evaluate(L=>{ const h=window.__hs; const s=Object.values(h.S.sessions).find(x=>x.status==='live'); const m=s.matches.find(x=>x.status==='live'); const ro=h.vxRoster(s,m); const nm=id=>h.S.players[id].name; let prev=null; const res=[], takes=[]; const lab={pass:'passe',pt:'panier',miss:'raté',reb:'rebond',ast:'passe déc.',stl:'interception',to:'balle perdue',blk:'contre',foul:'faute',ft:'LF'};
   for(const x of L){ const acts=h.vxParse(x,ro,prev); takes.push(!!(prev&&acts[0]&&acts[0].takes)); res.push(acts.map(a=>lab[a.type]+(a.v?' '+a.v:'')+(a.off===true?' off':a.off===false?' déf':'')+' '+(a.pid?nm(a.pid):'?('+a.left+')')+(a.type==='pass'&&a.recv?' → '+nm(a.recv.pid):'')).join(' ; ')); prev={acts}; } return {res,takes}; },L);
 let bad=0; out.res.forEach((o,i)=>{ if(process.env.SHOW) console.log(JSON.stringify(o)+','); if(o!==EXP[i]){ bad++; console.log('KO phrase '+(i+1)+' : « '+L[i]+' »\n   attendu : '+EXP[i]+'\n   obtenu  : '+o); } });
 if(!out.takes[10]||out.takes.filter(Boolean).length!==1){ bad++; console.log('KO : « deux points marqués » devait conclure le tir annoncé à la phrase d\'avant, et seulement celui-là'); }
 await b.close(); if(bad) process.exit(1); console.log('OK voix réelle ('+L.length+' phrases)'); })();
