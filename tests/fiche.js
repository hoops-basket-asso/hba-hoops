// La fiche joueur en image : 1080 × 1920, générée par le joueur pour lui-même ou par le bureau pour n'importe qui ; elle remplace l'ancienne carte du dimanche.
// Précision : les chiffres de la fiche sont ceux de la séance ; une stat non saisie n'est pas affichée.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async(opt)=>{ const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...opt}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return p; };
 const base='http://127.0.0.1:8099/index.html'; const p=await mk({viewport:{width:1280,height:800}});
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{ const h=window.__hs,S=h.S; const s=Object.values(S.sessions).filter(x=>x.status==='closed'&&!x.excluded).sort((a,b)=>a.date<b.date?1:-1)[0]; const ids=Object.values(h.sessionStats(s).pl).filter(r=>r.gp>0).map(r=>r.id); return {sid:s.id,ids,data:localStorage.getItem('fakefs')}; });
 // ---- toutes les fiches de la séance se dessinent, au bon format, et les chiffres collent à la séance
 const chk=await p.evaluate(async ([sid,ids])=>{ const h=window.__hs; const bad=[]; for(const id of ids){ const f=h.ficheData(id,sid); const r=h.sessionStats(h.S.sessions[sid]).pl[id]; if(!f){ bad.push('pas de données '+id); continue; } if(f.r.pts!==r.pts||f.r.w!==r.w||f.r.gp!==r.gp) bad.push('chiffres '+id); if(f.ms.length!==r.gp) bad.push('matchs '+id+' '+f.ms.length+'/'+r.gp); if(f.ms.filter(m=>m.w).length!==r.w) bad.push('victoires '+id); if(f.ms.some(m=>m.ok!==(m.w?m.a>m.b:m.a<m.b))) bad.push('score de match mal contrôlé '+id); if(f.fga<f.fgm) bad.push('tirs '+id); const c=await h.ficheImage(id,sid); if(!c||c.width!==1080||c.height!==1920) bad.push('image '+id); } return bad; },[info.sid,info.ids]);
 E(!chk.length,'fiches de la séance : '+chk.slice(0,6).join(' ; '));
 // un joueur sans dimanche joué : pas de fiche
 E(await p.evaluate(()=>{ const h=window.__hs; const id=Object.keys(h.S.players).find(k=>!Object.values(h.S.sessions).some(s=>(h.sessionStats(s).pl[k]||{}).gp)); return !id||h.ficheData(id,Object.keys(h.S.sessions)[0])===null; }),'pas de fiche sans match joué');
 // ---- bureau : le bouton est sur la fiche de n'importe quel joueur, l'image s'affiche dans la fiche
 await p.evaluate(id=>{ const S=window.__hs.S; S.view='stats'; S.sheet={type:'detail',pid:id}; window.__hs.render(); },info.ids[0]); await p.waitForTimeout(300);
 E(await p.$('.sheet [data-act="fiche-img"]'),'bureau : bouton « Fiche en image » sur la fiche d\'un joueur'); E(/Partager le lien/.test(await p.textContent('.sheet')),'le lien reste proposé à côté');
 await p.click('.sheet [data-act="fiche-img"]'); await p.waitForSelector('#ficheOut img',{timeout:8000}).catch(()=>{}); E(await p.$('#ficheOut img'),'bureau : la fiche s\'affiche en image');
 // ---- joueur : sa fiche oui, celle des autres non ; « Ma fiche à partager » donne la même image
 const q=await mk({}); await q.goto(base); await q.evaluate(([d,id])=>{ localStorage.setItem('fakefs',d); localStorage.setItem('hs-me',id); },[info.data,info.ids[0]]); await q.goto(base); await q.waitForTimeout(1800);
 await q.evaluate(id=>{ const S=window.__hs.S; S.sheet={type:'detail',pid:id}; window.__hs.render(); },info.ids[0]); await q.waitForTimeout(300); E(await q.$('.sheet [data-act="fiche-img"]'),'joueur : bouton sur sa propre fiche');
 await q.evaluate(id=>{ const S=window.__hs.S; S.sheet={type:'detail',pid:id}; window.__hs.render(); },info.ids[1]); await q.waitForTimeout(300); E(!(await q.$('.sheet [data-act="fiche-img"]')),'joueur : pas de bouton sur la fiche d\'un autre');
 await q.evaluate(()=>{ const S=window.__hs.S; S.sheet=null; window.__hs.render(); }); await q.waitForTimeout(300); E(/Ma fiche/.test(await q.textContent('#myLast').catch(()=>'')),'accueil : « Ma fiche à partager »');
 await q.click('#myLast [data-act="my-card"]'); await q.waitForSelector('#myCardOut img',{timeout:8000}).catch(()=>{}); const dim=await q.evaluate(()=>new Promise(r=>{ const im=document.querySelector('#myCardOut img'); if(!im) return r(null); if(im.complete) r([im.naturalWidth,im.naturalHeight]); else im.onload=()=>r([im.naturalWidth,im.naturalHeight]); })); E(dim&&dim[0]===1080&&dim[1]===1920,'« Ma fiche » : image 1080 × 1920 ('+dim+')');
 E(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'téléphone : pas de débordement');
 console.log('errors',errs.filter(Boolean)); await b.close(); process.exit(errs.filter(Boolean).length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
