// La formule de la note, terme par terme et cliquable (29/12/2026), et le trophée du meilleur rebondeur.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 await p.goto(base); await p.waitForTimeout(1600);
 const pid=await p.evaluate(()=>{ const h=window.__hs; const L=h.ladderOf(h.seasonLadderSessions()); return L.list.length>=3?L.list[1].r.id:null; }); E(pid,'il faut au moins 3 joueurs classés dans le jeu d\'essai');
 await p.evaluate(id=>{ const h=window.__hs,S=h.S; S.nfOpen=null; S.sheet={type:'detail',pid:id,tab:'all'}; h.render(); },pid); await p.waitForTimeout(500);
 const f=await p.evaluate(id=>{ const h=window.__hs; const L=h.ladderOf(h.seasonLadderSessions()); const e=L.list.find(x=>x.r.id===id); const T=[...document.querySelectorAll('#noteFormula [data-act="nf-open"]')].map(b=>({k:b.dataset.id,t:b.textContent.replace(/\s+/g,' ').trim()})); const num=s=>parseFloat(s.replace(',','.')); const terms=T.map(x=>{ const m=x.t.match(/(\d+) % × ([\d,]+)/); return m?[+m[1]/100,num(m[2])]:null; }); const pen=document.querySelector('#noteFormula .nft.pen .num'); return {n:T.length,keys:T.map(x=>x.k).join(),sum:terms.every(Boolean)?terms.reduce((a,t)=>a+t[0]*t[1],0)-(pen?num(pen.textContent):0):null,w:terms.every(Boolean)?terms.reduce((a,t)=>a+t[0],0):0,note:e.note,eq:document.querySelector('#noteFormula .nft.eq b').textContent,why:!!document.querySelector('#nfWhy')}; },pid);
 E((f.n===5&&f.keys==='A,W,R,T,D')||(f.n===7&&f.keys==='A,W,R,T,D,H,C'),'cinq termes cliquables, sept avec la défense et rebond et le soin du ballon : '+f.keys);
 E(Math.abs(f.w-1)<1e-9,'les parts font 100 % : '+f.w);
 E(f.sum!=null&&Math.abs(f.sum-f.note)<0.12,'la somme écrite redonne la note : '+f.sum+' pour '+f.note);
 E(f.eq.replace(',','.')===f.note.toFixed(1)&&!f.why,'le résultat affiché est la note, rien d\'ouvert au départ : '+f.eq);
 for(const k of f.keys.split(',')){ await p.click(`#noteFormula [data-act="nf-open"][data-id="${k}"]`); await p.waitForTimeout(200); const w=await p.evaluate(()=>{ const e=document.querySelector('#nfWhy'); return e?e.textContent.replace(/\s+/g,' '):''; }); E(/= [\d,]+ points? sur les/.test(w)&&/\d/.test(w)&&!/NaN|undefined|Infinity/.test(w),'terme '+k+' : explication chiffrée : '+w.slice(0,160)); }
 await p.waitForTimeout(450); /* la garde anti double appui ignore deux appuis identiques en moins de 350 ms */ await p.click(`#noteFormula [data-act="nf-open"][data-id="${f.keys.split(',').pop()}"]`); await p.waitForTimeout(300); E(!(await p.$('#nfWhy')),'un second appui referme le terme');
 E(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#noteFormula .nft')].every(b=>b.getBoundingClientRect().right<=innerWidth)),'la ligne de calcul tient dans l\'écran');
 // la part « jeu sans ballon » : proportionnelle aux matchs suivis en complet, prise sur l'attaque et le poids dans l'équipe
 const hp=await p.evaluate(()=>{ const h=window.__hs; const mk=(id,o)=>Object.assign({id,gp:20,gpF:0,sessions:5,w:10,pts:40,ast:10,tech:0,uns:0,min:0,tGp:0,orb:0,drb:0,stl:0,blk:0,tp:400},o);
   const none=h.noteParts([mk('a',{}),mk('b',{pts:20}),mk('c',{pts:10})],5);
   const full=h.noteParts([mk('a',{gpF:20,drb:2}),mk('b',{gpF:20,drb:40,orb:10,stl:5,blk:2}),mk('c',{gpF:20,drb:10})],5);
   const half=h.noteParts([mk('a',{gpF:10,drb:2}),mk('b',{gpF:10,drb:20}),mk('c',{gpF:10,drb:5})],5);
   const same=h.noteParts([mk('a',{gpF:20,drb:30}),mk('b',{gpF:20,drb:5}),mk('c',{gpF:20,drb:5,pts:5})],5);
   return {none:[none.a.x.hW,none.a.x.kH,none.a.note],full:[full.a.x.hW,+full.a.x.kH.toFixed(4),full.b.H,full.a.H<full.c.H&&full.c.H<full.b.H],half:[+half.a.x.hW.toFixed(4),half.a.x.cov],same:same.a.note>same.b.note&&same.a.H===10}; });
 // le soin du ballon (02/01/2027) : il remplace la défense collective au prorata des matchs suivis ; celui qui perd le moins de ballons vaut 10
 const cp=await p.evaluate(()=>{ const h=window.__hs; const mk=(id,o)=>Object.assign({id,gp:20,gpF:0,sessions:5,w:10,pts:40,ast:10,tech:0,uns:0,min:0,tGp:0,orb:0,drb:0,stl:0,blk:0,tp:400},o);
   const none=h.noteParts([mk('a',{}),mk('b',{pts:20}),mk('c',{pts:10})],5);
   const full=h.noteParts([mk('a',{gpF:20,fgaF:100,astF:10,tov:5}),mk('b',{gpF:20,fgaF:100,astF:10,tov:40}),mk('c',{gpF:20,fgaF:10,astF:0,tov:3})],5);
   const half=h.noteParts([mk('a',{gpF:10,fgaF:50,tov:5}),mk('b',{gpF:10,fgaF:50,tov:20}),mk('c',{gpF:10,fgaF:50,tov:10})],5);
   const zero=h.noteParts([mk('a',{gpF:20,fgaF:50}),mk('b',{gpF:20,fgaF:50}),mk('c',{gpF:20,fgaF:50})],5);
   const x=full.a.x; return {none:[none.a.x.cW,+none.a.x.dW.toFixed(4),none.a.C],full:[+x.cW.toFixed(4),+x.dW.toFixed(4),full.a.C,full.b.C<full.c.C&&full.c.C<full.a.C,full.a.note>full.b.note],half:[+half.a.x.cW.toFixed(4),+half.a.x.dW.toFixed(4)],zero:[zero.a.C,zero.b.C],sum:+(x.kH*0.45+x.hW+x.cW+x.dW+0.25+0.20).toFixed(6)}; });
 E(cp.none[0]===0&&cp.none[1]===0.1&&cp.none[2]===10,'aucun match suivi : pas de soin du ballon, la défense collective garde ses 10 % : '+JSON.stringify(cp.none));
 E(cp.full[0]===0.1&&cp.full[1]===0&&cp.full[2]===10&&cp.full[3]&&cp.full[4],'tous les matchs suivis : 10 % au soin du ballon, 0 à la défense collective, celui qui en perd le moins vaut 10 : '+JSON.stringify(cp.full));
 E(cp.half[0]===0.05&&cp.half[1]===0.05,'la moitié des matchs suivis : 5 % chacun : '+JSON.stringify(cp.half));
 E(cp.zero[0]===10&&cp.zero[1]===10,'aucune balle perdue notée : 10 pour tout le monde : '+JSON.stringify(cp.zero));
 E(cp.sum===1,'les parts font toujours 100 % : '+cp.sum);
 E(hp.none[0]===0&&hp.none[1]===1,'aucun match suivi : la part vaut 0 et rien ne change : '+JSON.stringify(hp.none));
 E(hp.full[0]===0.15&&hp.full[1]===+(1-0.15/0.45).toFixed(4)&&hp.full[2]===10&&hp.full[3],'tous les matchs suivis : 15 %, pris sur attaque et équipe, le meilleur vaut 10 : '+JSON.stringify(hp.full));
 E(hp.half[0]===0.075&&hp.half[1]===0.5,'la moitié des matchs suivis : 7,5 % : '+JSON.stringify(hp.half));
 E(hp.same,'à points et passes égaux, celui qui prend les rebonds a la meilleure note');
 // 29/12/2026 : victoires 25 %, poids dans l'équipe 10 % ; l'adresse entre dans l'attaque ; la présence est acquise dans la note du mois
 const nv=await p.evaluate(()=>{ const h=window.__hs; const mk=(id,o)=>Object.assign({id,gp:20,gpF:0,gpR:0,sessions:4,w:10,pts:40,ast:10,tech:0,uns:0,min:0,tGp:0,orb:0,drb:0,stl:0,blk:0,tp:400,k2:0,a2:0,k3:0,a3:0},o);
   // a gagne plus, b pèse plus dans son équipe : même production
   const duel=h.noteParts([mk('a',{w:16,tp:400}),mk('b',{w:8,tp:200}),mk('c',{w:10,pts:20})],4);
   // adresse : mêmes points, a met 20 tirs sur 40, b 20 sur 80 ; tous les matchs suivis au niveau Tirs
   const adr=h.noteParts([mk('a',{gpR:20,k2:20,a2:40}),mk('b',{gpR:20,k2:20,a2:80}),mk('c',{gpR:20,k2:10,a2:30,pts:20})],4);
   const half=h.noteParts([mk('a',{gpR:10,k2:10,a2:20}),mk('b',{gpR:10,k2:10,a2:40}),mk('c',{gpR:10,k2:5,a2:15,pts:20})],4);
   const few=h.noteParts([mk('a',{gpR:20,k2:2,a2:2}),mk('b',{gpR:20,k2:30,a2:60}),mk('c',{gpR:20,k2:10,a2:40,pts:20})],4);
   const none=h.noteParts([mk('a',{}),mk('b',{}),mk('c',{pts:20})],4);
   const day=h.noteParts([mk('a',{gpR:5,gp:5,k2:20,a2:40}),mk('b',{gpR:5,gp:5,k2:20,a2:80}),mk('c',{gpR:5,gp:5,pts:20})],1);
   // présence : a vient 3 dimanches sur 4
   const rows=[mk('a',{sessions:3}),mk('b',{}),mk('c',{pts:20})]; const cnt=h.noteParts(rows,4), acq=h.noteParts(rows,4,{regFull:true});
   return {duel:[duel.a.note>duel.b.note,duel.a.T<duel.b.T,duel.a.W>duel.b.W],adr:[adr.a.x.aW,adr.a.Ad,adr.a.Ad>adr.b.Ad,adr.a.note>adr.b.note,+adr.a.x.adr.toFixed(4)],half:half.a.x.aW,few:[few.a.Ad<10,few.b.Ad===10,+few.a.x.adr.toFixed(3)],none:[none.a.x.aW,none.a.Ad],day:[day.a.x.aW,day.a.note===day.b.note],reg:[cnt.a.R,acq.a.R,+(acq.a.note-cnt.a.note).toFixed(3),acq.b.note===cnt.b.note]}; });
 E(nv.duel.every(Boolean),'à production égale, celui qui gagne plus passe devant celui qui pèse plus dans son équipe : '+JSON.stringify(nv.duel));
 E(nv.adr[0]===0.1&&nv.adr[1]===10&&nv.adr[2]&&nv.adr[3],'tous les matchs avec tirs notés : l\'adresse pèse 10 % et départage deux joueurs aux mêmes points : '+JSON.stringify(nv.adr));
 E(nv.adr[4]===+((40+30*(100/150))/(40+30)).toFixed(4),'adresse prudente : 30 tirs fictifs à la moyenne du groupe : '+nv.adr[4]);
 E(nv.half===0.05,'la moitié des matchs avec tirs notés : 5 % : '+nv.half);
 E(nv.few[0]&&nv.few[1],'deux tirs réussis sur deux ne valent pas 10 : le chiffre est ramené vers la moyenne : '+JSON.stringify(nv.few));
 E(nv.none[0]===0&&nv.none[1]===10,'aucun tir noté : la part vaut 0 : '+JSON.stringify(nv.none));
 E(nv.day[0]===0&&nv.day[1],'note du jour : pas d\'adresse : '+JSON.stringify(nv.day));
 E(nv.reg[0]===7.5&&nv.reg[1]===10&&nv.reg[2]===0.5&&nv.reg[3],'note du mois : la présence est acquise, une absence ne retire plus 0,5 : '+JSON.stringify(nv.reg));
 const mo=await p.evaluate(()=>{ const h=window.__hs,S=h.S; const ms=h.monthAwards(); const m=ms.find(x=>x.win&&!x.locked&&x.n>=2); if(!m) return null; const ss=Object.values(S.sessions).filter(x=>x.status==='closed'&&!x.excluded&&x.date.slice(0,7)===m.k); const rows=h.aggregate(ss).pl.filter(r=>r.gp>0&&r.sessions>=m.minS&&r.gp>=m.minG); const N=h.noteParts(rows,m.n,{regFull:true}); return {v:m.win.v,exp:N[m.win.r.id].note,R:rows.every(r=>N[r.id].R===10)}; });
 E(!mo||(Math.abs(mo.v-mo.exp)<1e-9&&mo.R),'joueur du mois : note calculée présence acquise : '+JSON.stringify(mo));
 // le trophée du rebondeur
 const aw=await p.evaluate(()=>{ const h=window.__hs; const ss=h.seasonLadderSessions(); const a=h.seasonAwardsRaw(ss,ss.length); const L=a.list||a; const g=k=>L.find(q=>q.k===k)||{}; return {keys:L.map(q=>q.k).join(),titres:L.filter(q=>!q.mention).map(q=>q.name).join(' | '),mentions:L.filter(q=>q.mention).map(q=>q.k).join(),wash:g('wash').w&&g('wash').w.value,washDesc:g('wash').desc,defDesc:g('def').desc}; });
 E(aw.keys==='mvp,def,wash,assidu,fairplay,scorer,passer,three,reb,captain','cinq titres puis les mentions : '+aw.keys);
 E(aw.titres==='MVP de la saison | Meilleur défenseur | La machine à laver | Le plus assidu | Fair-play','noms des cinq titres : '+aw.titres);
 E(aw.mentions==='scorer,passer,three,reb,captain','marqueur, passeur, artilleur, rebondeur et capitaine sont des mentions : '+aw.mentions);
 E(/meilleur bilan de la saison : le plus haut pourcentage de victoires/.test(aw.washDesc)&&/deux dimanches sur trois/.test(aw.washDesc)&&/chacun compte pour 1/.test(aw.defDesc)&&/par 10 minutes jouées/.test(aw.defDesc),'descriptions de la machine à laver et du défenseur');
 E(!aw.wash||/^\d+ % de victoires \(\d+ sur \d+ matchs\)$/.test(aw.wash),'machine à laver : pourcentage et bilan écrits : '+aw.wash);
 console.log(errs.length?'ECHECS:\n- '+errs.join('\n- '):'OK formule de la note : cinq termes cliquables, somme = note, explications chiffrées, défense et rebond, soin du ballon ; cinq titres et mentions');
 await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
