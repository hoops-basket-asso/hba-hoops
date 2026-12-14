// Zones de tir et stats avancées : gauche/droite séparés quand tous les tirs sont placés, prix du jour (rebond, interceptions, contres),
// carte des tirs ouverte sur la fiche joueur, compte rendu par match dans la chronologie, pas de balles perdues sur la fiche en image.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async(vp)=>{ const ctx=await b.newContext({viewport:vp||{width:390,height:844},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return p; };
 const base='http://127.0.0.1:8099/index.html'; const p=await mk({width:1280,height:800});
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // on passe la séance en saisie complète : chaque tir placé (corners et 45° des deux côtés), et un joueur prend 2 rebonds par match
 const info=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); const s=Object.values(d.sessions).find(x=>x.status==='closed'); const spots=[['c',280,250],['c',20,250],['w',250,120],['w',50,120],['r',150,230],['m',150,170],['t',150,60]]; let i=0, reb=null, ms=0;
   for(const m of s.matches){ m.lvl=2; const ev=[]; for(const e of (m.events||[])){ if(e.type==='pt'&&e.v!==1){ const sp=spots[i++%spots.length]; e.z=sp[0]; e.x=sp[1]; e.y=sp[2]; if(e.z==='t'||e.z==='w'||e.z==='c') e.v=3; else e.v=2; } ev.push(e); }
     const pl=m.roster.home[0]; if(!reb) reb=pl; if(m.roster.home.includes(reb)||m.roster.away.includes(reb)){ ms++; const t0=(m.events[0]||{}).t||1; ev.push({type:'miss',team:'A',pid:m.roster.home[1],v:2,z:'r',x:150,y:230,t:t0+1,el:1},{type:'reb',team:m.roster.home.includes(reb)?'A':(m.home===m.away?'A':'B'),pid:reb,t:t0+2,el:2},{type:'reb',team:m.roster.home.includes(reb)?'A':'B',pid:reb,off:true,t:t0+3,el:3}); }
     m.events=ev; }
   for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; localStorage.setItem('fakefs',JSON.stringify(d)); return {sid:s.id,reb,ms,data:localStorage.getItem('fakefs')}; });
 E(info.ms>=2,'le rebondeur joue au moins 2 matchs ('+info.ms+')');
 const q=await mk(); await q.goto(base); await q.evaluate(([d,id])=>{ localStorage.setItem('fakefs',d); localStorage.setItem('hs-me',id); },[info.data,info.reb]); await q.goto(base); await q.waitForTimeout(1800);
 // ---- gauche / droite séparés
 const z=await q.evaluate(sid=>{ const h=window.__hs; const zs=h.zoneStats([h.S.sessions[sid]]); const html=h.zoneCourt(zs); return {split:zs.split,side:zs.side,txt:html.replace(/<[^>]+>/g,' ')}; },info.sid);
 E(z.split&&z.split.c&&z.split.w,'corners et 45° séparés quand tous les tirs sont placés ('+JSON.stringify(z.split)+')');
 E(z.side&&z.side.c.L[1]>0&&z.side.c.R[1]>0&&z.side.w.L[1]>0&&z.side.w.R[1]>0,'chaque côté a ses tirs ('+JSON.stringify(z.side)+')');
 E(/gauche et droite/.test(z.txt),'la légende explique la séparation gauche / droite');
 // un seul tir non placé dans les corners : les deux corners se regroupent
 const z2=await q.evaluate(sid=>{ const h=window.__hs; const s=JSON.parse(JSON.stringify(h.S.sessions[sid])); for(const m of s.matches) for(const e of m.events||[]) if(e.z==='c'){ delete e.x; delete e.y; break; } return h.zoneStats([s]).split; },info.sid);
 E(z2&&!z2.c&&z2.w,'un corner sans position : les corners restent réunis, les 45° séparés ('+JSON.stringify(z2)+')');
 // ---- prix du jour
 const pz=await q.evaluate(sid=>window.__hs.dayPrizes(window.__hs.S.sessions[sid]).map(x=>({k:x.k,pid:x.pid,txt:x.txt})),info.sid);
 const rb=pz.find(x=>x.k==='reb'); E(rb&&rb.pid===info.reb&&/dont \d+ off\./.test(rb.txt),'Roi du rebond au bon joueur ('+JSON.stringify(pz)+')');
 E(!pz.some(x=>x.k==='stl'||x.k==='blk')||pz.every(x=>x.pid),'pas de prix interception / contre sous le seuil');
 const simple=await q.evaluate(sid=>{ const h=window.__hs; const s=JSON.parse(JSON.stringify(h.S.sessions[sid])); s.matches.forEach(m=>m.lvl=0); return h.dayPrizes(s).length; },info.sid); E(simple===0,'aucun prix si la séance est en saisie simple');
 // dans « Mon dimanche » et dans le film
 await q.evaluate(()=>{ const S=window.__hs.S; S.view='home'; S.meTab='day'; S.homeMore=true; window.__hs.render(); }); await q.waitForTimeout(400);
 const ml=await q.evaluate(()=>{ const e=document.querySelector('#myLast'); return e?e.textContent:'ABSENT unlocked='+window.__hs.S.unlocked+' more='+window.__hs.S.homeMore+' '+document.querySelector('#main').textContent.slice(0,200); }); E(/Roi du rebond du jour/.test(ml),'« Mon dimanche » montre le prix ('+ml.slice(0,120)+')');
 const fm=await q.evaluate(sid=>{ const h=window.__hs; const sl=h.storySlides(h.storyData(h.S.me,sid)); const c=sl.find(x=>x.k==='chiffres'); return c?/Roi du rebond du jour/.test(c.h):'pas de page'; },info.sid); E(fm===true,'le film montre le prix ('+fm+')');
 // ---- compte rendu par match
 const mb=await q.evaluate(sid=>{ const h=window.__hs; const s=h.S.sessions[sid]; const m=s.matches[0]; return h.matchBox(m,s); },info.sid);
 E(/Tirs/.test(mb)&&/Rebonds/.test(mb)&&/<svg/.test(mb),'compte rendu du match : tirs, rebonds et mini-carte');
 const mb0=await q.evaluate(sid=>{ const h=window.__hs; const s=JSON.parse(JSON.stringify(h.S.sessions[sid])); const m=s.matches[0]; m.lvl=0; return h.matchBox(m,s); },info.sid); E(!mb0,'pas de compte rendu sur un match en saisie simple');
 await q.evaluate(()=>{ const S=window.__hs.S; S.view='stats'; S.period='session'; window.__hs.render(); }); await q.waitForTimeout(400); await q.click('text="Équipes"').catch(()=>{}); await q.waitForTimeout(600);
 E(await q.$('.mboxes .mbox'),'la chronologie affiche le compte rendu des matchs'); E(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'téléphone : pas de débordement');
 // ---- fiche joueur : carte des tirs ouverte par défaut
 await q.evaluate(id=>{ const S=window.__hs.S; S.sheet={type:'detail',pid:id,tab:'all'}; window.__hs.render(); },info.reb); await q.waitForTimeout(500);
 const det=await q.evaluate(()=>{ const d=document.querySelector('.sheet #shotsBlock'); return d?{open:!!d.offsetParent,txt:d.textContent}:null; }); E(det&&det.open,'le bloc « Ses tirs » est visible sans rien déplier'); E(det&&/tirs placés/.test(det.txt),'la carte des tirs de la saison est sur la fiche');
 E(await q.evaluate(()=>/Ses paliers/.test(document.querySelector('.sheet').textContent)),'le bloc des paliers reste sur la fiche');
 // ---- fiche en image : sans balles perdues
 const fd=await q.evaluate(sid=>JSON.stringify(window.__hs.ficheData(window.__hs.S.me,sid)),info.sid); E(!/Balles perdues/i.test(fd),'la fiche en image ne parle pas des balles perdues');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
