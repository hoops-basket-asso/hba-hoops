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
 const keys=await p.textContent('#profKeys'); E(/Adresse réelle/.test(keys)&&/Points pour 10 min/.test(keys)&&/Paniers sur passe/.test(keys)&&/Je me sers moi-même/.test(keys),'2 quatre chiffres clés');
 E(/Point fort : la marque/.test(await p.textContent('#profileTab, .sheet')),'2 point fort : la marque');
 await p.click('.prlab[data-id="ad"]'); await p.waitForTimeout(400); E(/Adresse · \d+/.test(await p.textContent('#profAx')),'3 toucher un axe montre ses chiffres : '+(await p.textContent('#profAx')));
 E(await p.$('#profZones'),'3 la carte des zones est là (plus de 8 tirs placés)');
 { const z=await p.evaluate(()=>[...document.querySelectorAll('#profZones .przr')].map(r=>({t:r.querySelector('i u').style.width,m:r.querySelector('i s').style.width,v:r.querySelector('b').textContent.trim()})));
   // A[0] : par match 2 paniers et 1 raté dans la raquette, 1 panier en corner ; sur 8 matchs, 32 tirs placés
   const r=z[0], c=z[2]; E(r.v.startsWith('16/24')&&Math.abs(parseFloat(r.t)-75)<0.2&&Math.abs(parseFloat(r.m)-50)<0.2,'3 raquette : barre = 75 % de ses tirs, orange = 50 % (16 paniers sur 32 tirs) : '+JSON.stringify(r)); E(c.v==='8/8'&&parseFloat(c.t)===parseFloat(c.m),'3 corners : tout réussi, la barre est entièrement orange : '+JSON.stringify(c)); } E(await p.$('#profGloss'),'3 le glossaire est là');
 // « Je me sers moi-même » : A[3] prend un rebond offensif sur son propre tir raté à chaque match
 await p.evaluate(id=>{ const h=window.__hs; h.S.sheet={type:'detail',pid:id,tab:'profile'}; h.render(); },g.A[3]); await p.waitForTimeout(300);
 E(/^8/.test((await p.textContent('#profKeys .fun b')).trim()),'4 « Je me sers moi-même » = 8 : '+(await p.textContent('#profKeys .fun b')));
 // pas classé : un joueur sans match complet
 const other=await p.evaluate(()=>{ const h=window.__hs; return Object.keys(h.S.players).find(id=>!h.profAll().R[id]); });
 await p.evaluate(id=>{ const h=window.__hs; h.S.sheet={type:'detail',pid:id,tab:'profile'}; h.render(); },other); await p.waitForTimeout(300);
 E(await p.$('#profLock')&&/0 sur 6/.test(await p.textContent('#profLock')),'5 un joueur non classé voit sa progression');
 await b.close(); if(errs.length){ console.log('ECHEC\n'+errs.join('\n')); process.exit(1); } console.log('OK profil'); })();
