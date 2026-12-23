// Onglet « Profil » de la fiche joueur : radar en percentiles sur les matchs complets, seuil de classement, chiffres clés, zones, glossaire.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:1200,height:750},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); }catch(e){} });
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/'+(process.env.APP||'index.html')+'?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 // une saison fictive : 8 matchs complets terminés, deux équipes de 5 + 1 remplaçant chacune
 const g=await p.evaluate(()=>{ const h=window.__hs, S=h.S; const s0=h.curSession(); const live=s0.matches.find(x=>x.status==='live'); const A=s0.teams[live.home].players.slice(0,6), B=s0.teams[live.away].players.slice(0,6);
   const mk=(n,d)=>{ const ev=[]; let t=1000, el=0; const add=o=>{ t+=4000; el+=4000; ev.push(Object.assign({t,el},o)); };
     // A[0] marque beaucoup, sert peu ; A[1] passe ; B[0] rebond et contre ; A[5] entre à mi-match à la place de A[4]
     add({type:'pt',team:'A',pid:A[0],v:2,z:'r'}); add({type:'ast',team:'A',pid:A[1]});
     add({type:'miss',team:'B',pid:B[1],v:3,z:'w'}); add({type:'reb',team:'A',pid:A[2],off:false});
     add({type:'pt',team:'A',pid:A[0],v:3,z:'c'}); add({type:'ast',team:'A',pid:A[1]});
     add({type:'miss',team:'A',pid:A[3],v:2,z:'m'}); add({type:'reb',team:'A',pid:A[3],off:true}); add({type:'pt',team:'A',pid:A[3],v:2,z:'r'});
     add({type:'miss',team:'A',pid:A[0],v:2,z:'r'}); add({type:'blk',team:'B',pid:B[0]}); add({type:'reb',team:'B',pid:B[0],off:false});
     el+=200000; add({type:'sub',team:'A',in:A[5],out:A[4]});
     add({type:'pt',team:'B',pid:B[2],v:2,z:'r'}); add({type:'stl',team:'A',pid:A[1]}); add({type:'pt',team:'A',pid:A[0],v:2,z:'r'}); add({type:'ft',team:'A',pid:A[0],made:true});
     add({type:'pt',team:'B',pid:B[2],v:3,z:'t'}); add({type:'pt',team:'B',pid:B[3],v:2,z:'m'});
     return {n,id:'pm'+n,home:'A',away:'B',lineup:{A:A.slice(0,5),B:B.slice(0,5)},roster:{A,B},events:ev,status:'done',elapsedMs:540000,lvl:2,winner:'A'}; };
   const sess={id:'prof-sess',date:new Date().toISOString().slice(0,10),status:'closed',format:'duel',rich:true,richReb:true,teams:{A:{name:'Noir',color:'noir',players:A},B:{name:'Blanc',color:'blanc',players:B}},present:[...A,...B],matches:[1,2,3,4,5,6,7,8].map(n=>mk(n)),updatedAt:Date.now()};
   S.sessions[sess.id]=sess; h.S._prof=null; S.unlocked=false; return {A,B}; });
 await p.setViewportSize({width:390,height:844});
 const P=await p.evaluate(()=>{ const A=window.__hs.profAll(); return {n:A.n,ax:A.ax}; });
 E(P.n===11,'1 onze joueurs classés (le remplaçant de B, entré nulle part, ne compte pas) : '+P.n);
 E(P.ax[g.A[0]].sc===100,'1 le meilleur marqueur est à 100 en Marque : '+JSON.stringify(P.ax[g.A[0]]));
 E(P.ax[g.A[1]].pa===100,'1 le passeur est à 100 en Passe : '+JSON.stringify(P.ax[g.A[1]]));
 E(P.ax[g.B[0]].dfG>=90&&P.ax[g.B[0]].dfG===P.ax[g.A[1]].dfG,'1 le contreur et l\'intercepteur sont en tête des gestes défensifs : '+P.ax[g.B[0]].dfG+' / '+P.ax[g.A[1]].dfG);
 E(P.ax[g.A[4]].dfT!=null&&P.ax[g.A[5]].dfT!=null&&P.ax[g.A[0]].dfT==null,'1 la défense quand il joue ne compte que pour ceux qui ont passé assez de temps sur le banc');
 // fiche d'A[0]
 await p.evaluate(id=>{ const h=window.__hs; h.S.sheet={type:'detail',pid:id}; h.render(); },g.A[0]); await p.waitForTimeout(400);
 await p.click('#ficheTabs [data-id="profile"]'); await p.waitForTimeout(400);
 E(await p.$('#profOk'),'2 le joueur est classé'); E((await p.$$('.prlab')).length===6,'2 six axes au radar');
 const keys=await p.textContent('#profKeys'); E(/Points par tir/.test(keys)&&!/Adresse réelle/.test(keys)&&/Points pour 10 min/.test(keys)&&/Paniers sur passe/.test(keys)&&!/Je me sers moi-même/.test(keys)&&(await p.$$('#profKeys>div')).length===4,'2 quatre chiffres clés, sans « Je me sers moi-même »'); { const ad=(await p.textContent('#profAdr')).replace(/\s+/g,' '); /* A[0] : 16 paniers à 2 points sur 24 tentés, 8 à 3 points sur 8 */ E(/^\s*75 %Adresse24 tirs réussis sur 32/.test(ad)&&/2 pts 16\/24 · 67 %/.test(ad)&&/3 pts 8\/8$/.test(ad.trim()),'2 tuile Adresse : pourcentage simple, décompte, 2 et 3 points, pas de pourcentage sous 10 tirs : '+ad); }
 { const v=await p.textContent('#profVerdict'); E(/Point fort : la marque/.test(v)&&!/volume/.test(v),'2 point fort : la marque, et jamais le volume : '+v); const k=await p.textContent('#profKeys'); E(/groupe : \d,\d\d/.test(k)&&/groupe : \d+,\d/.test(k)&&!/pts sur le groupe/.test(k),'2 chaque chiffre clé donne la valeur du groupe : '+k.replace(/\s+/g,' ')); E(/de ses \d+ paniers|pas encore de panier|son seul panier/.test(k),'2 paniers sur passe : le décompte est écrit'); }
 await p.click('.prlab[data-id="ad"]'); await p.waitForTimeout(400); E(/Rendement · \d+/.test(await p.textContent('#profAx'))&&/par tir \(groupe : \d,\d\d\)/.test(await p.textContent('#profAx'))&&/tirs réussis sur \d+, soit \d+ %/.test(await p.textContent('#profAx')),'3 toucher un axe montre ses chiffres : '+(await p.textContent('#profAx')));
 E(await p.$('#profZones'),'3 la carte des zones est là (plus de 8 tirs placés)');
 { const z=await p.evaluate(()=>[...document.querySelectorAll('#profZones .przr')].map(r=>({t:r.querySelector('i u').style.width,m:r.querySelector('i s').style.width,v:r.querySelector('b').textContent.trim()})));
   // A[0] : par match 2 paniers et 1 raté dans la raquette, 1 panier en corner ; sur 8 matchs, 32 tirs placés
   // les barres se lisent par rapport à la distance la plus tentée (ici la raquette, 24 tirs) ; lignes : raquette, mi-distance, 3 points, puis corners / 45° / axe
   const r=z[0], t3=z[2], c=z[3]; E(z.length===6,'3 six lignes : trois distances, puis corners, 45° et axe sous les 3 points ('+z.length+')'); E(r.v.startsWith('16/24')&&parseFloat(r.t)===100&&Math.abs(parseFloat(r.m)-66.7)<0.2,'3 raquette : barre pleine, deux tiers colorés (16 paniers sur 24) : '+JSON.stringify(r)); E(t3.v==='8/8'&&c.v==='8/8'&&parseFloat(c.t)===parseFloat(c.m),'3 trois points et corners : tout réussi, barre entièrement colorée : '+JSON.stringify([t3,c]));
   { const v=await p.evaluate(()=>{ const f=window.__hs.zonePps; return [f('w',4,12),f('r',6,12),f('c',3,12),f('m',4,12),f('t',2,12)]; }); E(v[0]===1&&v[1]===1&&v[2]===0.75&&Math.abs(v[3]-2/3)<1e-9&&v[4]===0.5,'3 la couleur d\'une zone juge les points par tir : 33 % à 3 points valent 50 % à 2 points '+JSON.stringify(v)); }
   const zl=await p.textContent('#zoneLine'); E(/^Surtout dans la raquette : 75 % de ses tirs\.$/.test(zl.trim()),'3 phrase des zones : '+zl); E(/32 tirs/.test(await p.textContent('#profZones')),'3 la carte dit sur combien de tirs elle porte');
   // la phrase compare trois distances, jamais cinq zones : trois zones à 3 points qui se partagent les tirs ne laissent pas gagner la mi-distance
   const L=await p.evaluate(()=>{ const f=window.__hs.zoneLine, Z=(r,m,c,w,t)=>({z:{r:[0,r],m:[0,m],c:[0,c],w:[0,w],t:[0,t]}}); return [f(Z(3,4,4,4,3)),f(Z(6,0,2,3,0)),f(Z(9,10,3,4,2)),f(Z(10,1,1,0,0))]; });
   E(/^Surtout à 3 points : 61 % de ses tirs \(corners 4, 45° 4, axe 3\)\.$/.test(L[0]),'3 trois zones à 3 points : '+L[0]); E(/^Ses tirs se partagent entre raquette \(55 %\) et 3 points \(45 %\)\.$/.test(L[1]),'3 deux distances proches : '+L[1]); E(/^Des tirs de partout/.test(L[2]),'3 trois distances proches : '+L[2]); E(/^Surtout dans la raquette : 83 %/.test(L[3]),'3 une distance nette : '+L[3]);
 } E(await p.$('#profGloss'),'3 le glossaire est là');
 // « Je me sers moi-même » : A[3] prend un rebond offensif sur son propre tir raté à chaque match
 await p.evaluate(id=>{ const h=window.__hs; h.S.sheet={type:'detail',pid:id,tab:'profile'}; h.render(); },g.A[3]); await p.waitForTimeout(300);
 await p.click('.prlab[data-id="rb"]'); await p.waitForTimeout(300); { const t=await p.textContent('#profAx'); E(/Je me sers moi-même » : 8 rebonds pris sur son propre tir raté/.test(t),'4 « Je me sers moi-même » = 8, à lire sous l\'axe Rebond : '+t); }
 // pas classé : un joueur sans match complet
 const other=await p.evaluate(()=>{ const h=window.__hs; return Object.keys(h.S.players).find(id=>!h.profAll().R[id]); });
 await p.evaluate(id=>{ const h=window.__hs; h.S.sheet={type:'detail',pid:id,tab:'profile'}; h.render(); },other); await p.waitForTimeout(300);
 E(await p.$('#profLock')&&/0 sur 6/.test(await p.textContent('#profLock')),'5 un joueur non classé voit sa progression');
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK profil'); })();
