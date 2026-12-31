// Lot du 31 déc. 2026 : les 4 affiches d'après-séance (MVP, équipe du jour, course au MVP, trophées), partagées en un envoi depuis le Débrief du bureau.
// Et la règle du registre de l'équipe du jour : machine à laver, devant, d'un cheveu, égalité.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ ['hs-fact-off','hs-film-off','hs-a2hs','hs-inst-seen','hs-tour'].forEach(k=>localStorage.setItem(k,'1')); }catch(e){} window.__sh=[]; Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true}); Object.defineProperty(navigator,'share',{configurable:true,value:d=>{ window.__sh.push({n:(d.files||[]).length,t:d.text||'',names:(d.files||[]).map(f=>f.name)}); return Promise.resolve(); }}); });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(15000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/'+(process.env.APP||'index.html')); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // ---- le registre de l'équipe du jour
 const v=await p.evaluate(()=>{ const f=window.__hs.dpVerdict; const T=(a,b,c)=>[['A',a],['B',b],['C',c]].map(([k,x])=>[k,{w:x[0],l:x[1],pf:x[2],pa:x[3]}]); return {
   lavo:f(T([6,1,98,61],[3,4,70,74],[1,5,40,73])).k, peu:f(T([3,1,40,30],[1,3,30,35],[1,3,30,35])).k, negatif:f(T([5,1,50,52],[2,4,40,38],[1,5,30,40])).k,
   net:f(T([4,2,60,50],[3,3,55,53],[2,4,40,52])).k, cheveu:f(T([4,3,59,61],[4,4,63,53],[3,4,41,49])).k, ecart:f(T([4,3,60,46],[4,3,60,55],[2,4,40,59])).k,
   egal:f(T([3,3,60,60],[3,3,60,60],[3,3,60,60])).k, approx:f(T([6,1,98,61],[3,4,70,74],[1,5,40,73]),true).k, zero:f(T([0,0,0,0],[0,0,0,0],[0,0,0,0])).k }; });
 E(v.lavo==='lavo','6-1 devant 3-4 avec +37 : la machine à laver ('+v.lavo+')'); E(v.peu==='net','moins de 5 matchs : pas de machine à laver ('+v.peu+')'); E(v.negatif==='net','écart de points négatif : pas de machine à laver ('+v.negatif+')');
 E(v.net==='net','4-2 devant 3-3 : devant ('+v.net+')'); E(v.cheveu==='hair','27/12, 4-3 devant 4-4 : d\'un cheveu ('+v.cheveu+')'); E(v.ecart==='hair','même bilan, départagés aux points : d\'un cheveu ('+v.ecart+')');
 E(v.egal==='tie'&&v.zero==='tie','égalité parfaite ou aucun match : pas d\'équipe du jour ('+v.egal+','+v.zero+')'); E(v.approx==='tie','équipes approximatives : pas d\'équipe du jour ('+v.approx+')');
 // ---- les affiches : format, deux thèmes, cas particuliers
 const im=await p.evaluate(async()=>{ const h=window.__hs,S=h.S; const s=Object.values(S.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0]; const o={date:s.date}; const sz=c=>c?[c.width,c.height]:null;
   const n=await h.debriefPosters(s,{theme:'nuit'}); const j=await h.debriefPosters(s,{theme:'jour'}); o.nuit=n.map(sz); o.jour=j.map(sz); o.diff=n.length&&j.length&&n[0].toDataURL().length!==j[0].toDataURL().length;
   const ks=Object.keys(s.teams).filter(k=>(s.teams[k].players||[]).length); const R=(a,b,c)=>ks.slice(0,3).map((k,i)=>[k,[a,b,c][i]]).filter(e=>e[1]);
   o.lavo=sz(await h.dpTeam(s,{theme:'nuit',rank:R({w:6,l:1,pf:98,pa:61},{w:3,l:4,pf:70,pa:74},{w:1,l:5,pf:40,pa:73})})); o.tie=sz(await h.dpTeam(s,{theme:'jour',rank:R({w:3,l:3,pf:60,pa:60},{w:3,l:3,pf:60,pa:60},{w:3,l:3,pf:60,pa:60})})); o.cap=h.dpCaption(s); return o; });
 E(im.nuit.length>=3&&im.nuit.length<=4&&im.nuit.every(z=>z&&z[0]===1080&&z[1]===1350),'affiches nuit : 3 ou 4, en 1080 x 1350 ('+JSON.stringify(im.nuit)+')'); E(im.jour.length===im.nuit.length,'affiches jour : autant que la nuit'); E(im.diff,'la version jour diffère de la version nuit');
 E(im.lavo&&im.lavo[0]===1080,'affiche « machine à laver » dessinée'); E(im.tie&&im.tie[0]===1080,'affiche « pas de patron » dessinée'); E(/Le débrief du/.test(im.cap)&&/hoops-basket-asso\.github\.io\/hba-hoops/.test(im.cap),'message : le titre et le lien ('+im.cap.slice(0,80)+')');
 // ---- la carte du Débrief, côté bureau : quatre images en mosaïque, un seul partage
 await p.evaluate(()=>{ const S=window.__hs.S; S.sheet=null; S.view='share'; window.__hs.render(); }); await p.waitForTimeout(400); E(await p.$('#dpCard'),'bureau : la carte « Les 4 affiches du dimanche » dans le Débrief');
 await p.click('[data-act="debrief-posters"]'); await p.waitForSelector('#dpOut .dpgrid img',{timeout:20000}); await p.waitForTimeout(300); const n=(await p.$$('#dpOut .dpgrid img')).length; E(n===im.nuit.length,'la mosaïque montre les '+im.nuit.length+' affiches ('+n+')');
 const over=await p.evaluate(()=>{ const g=document.querySelector('#dpOut .dpgrid').getBoundingClientRect(); return g.right>innerWidth+1||g.left<-1; }); E(!over,'la mosaïque tient dans l\'écran');
 await p.click('#dpOut [data-sb="share"]'); await p.waitForTimeout(800); const sh=await p.evaluate(()=>window.__sh); E(sh.length===1&&sh[0].n===n,'un seul partage, avec les '+n+' images ('+JSON.stringify(sh).slice(0,160)+')'); E(sh[0]&&/Le débrief du/.test(sh[0].t),'le partage porte le message');
 // ---- un joueur ne voit pas la carte
 await p.evaluate(()=>{ const S=window.__hs.S; S.unlocked=false; S.view='share'; window.__hs.render(); }); await p.waitForTimeout(300); E(!(await p.$('#dpCard')),'joueur : pas de carte des affiches');
 // ---- une fiche disparue ne doit pas de participation
 const fp=await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.unlocked=true; const s=Object.values(S.sessions).find(x=>x.status==='closed'); const before=h.feePayers(s).length; const c={...s,present:[...(s.present&&s.present.length?s.present:Object.values(s.teams).flatMap(t=>t.players||[])),'fantome-xyz']}; return [before,h.feePayers(c).length,h.feePayers(c).includes('fantome-xyz')]; });
 E(fp[0]===fp[1]&&!fp[2],'une fiche disparue n\'est pas comptée parmi les payants ('+fp.join()+')');
 console.log(errs.length?'errors '+JSON.stringify(errs,null,1):'OK affiches du dimanche : registre de l\'équipe du jour, 4 affiches nuit et jour, mosaïque, un seul partage, fiche disparue'); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
