// Lot du 8 déc. 2026 : accueil joueur sans carte « Table de marque » (lien discret en bas), bilan de l'équipe distingué de celui du joueur,
// filtres de statut réservés au bureau dans la liste des joueurs, bouton « Ma photo » permanent, photo proposée validée depuis les outils repliés.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async(vp)=>{ const ctx=await b.newContext({viewport:vp||{width:390,height:844},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return p; };
 const base='http://127.0.0.1:8099/index.html'; const p=await mk({width:1280,height:800});
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // bureau : les six filtres, les outils repliés
 await p.evaluate(()=>{ const S=window.__hs.S; S.view='players'; window.__hs.render(); }); await p.waitForTimeout(300); E((await p.$$('[data-pfilter]')).length===7,'bureau : les sept filtres de la liste des joueurs');
 // un joueur dont le bilan diffère de celui de son équipe (il n'a pas joué tous les matchs)
 const info=await p.evaluate(()=>{ const h=window.__hs, S=h.S; const d=JSON.parse(localStorage.getItem('fakefs')); for(const k of Object.keys(d.sessions)) if(d.sessions[k].status!=='closed') delete d.sessions[k]; localStorage.setItem('fakefs',JSON.stringify(d)); const s=Object.values(S.sessions).find(x=>x.status==='closed'); const ss=h.sessionStats(s); const rows=Object.values(ss.pl).filter(r=>r.gp>0); const tv=t=>{ let w=0,l=0; s.matches.forEach(m=>{ if(m.status!=='done'||!m.winner) return; if(m.home===t||m.away===t){ if(m.winner===t) w++; else l++; } }); return {w,l}; };
   const tOf=id=>Object.keys(s.teams).find(t=>(s.teams[t].players||[]).includes(id)); const diff=rows.find(r=>{ const t=tOf(r.id); if(!t) return false; const v=tv(t); return r.gp!==v.w+v.l; }); const same=rows.find(r=>{ const t=tOf(r.id); if(!t) return false; const v=tv(t); return r.gp===v.w+v.l&&r.w===v.w; }); return {diff:diff&&diff.id,same:same&&same.id,data:localStorage.getItem('fakefs')}; });
 const as=async(pid)=>{ const q=await mk(); await q.goto(base); await q.evaluate(([d,id])=>{ localStorage.setItem('fakefs',d); if(id) localStorage.setItem('hs-me',id); localStorage.removeItem('fakeuser'); },[info.data,pid]); await q.goto(base); await q.waitForTimeout(1800); return q; };
 const q=await as(info.diff||info.same);
 // ---- accueil joueur : pas de carte « Table de marque », un lien discret
 E(await q.evaluate(()=>!window.__hs.S.unlocked),'le joueur n\'est pas connecté au bureau');
 E(await q.evaluate(()=>![...document.querySelectorAll('#main h2')].some(h=>/Table de marque/.test(h.textContent))),'accueil joueur : plus de carte « Table de marque »');
 E(await q.$('[data-act="show-login"]'),'accueil joueur : le lien « Accès bureau » reste, en bas');
 await q.click('[data-act="show-login"]'); await q.waitForTimeout(300); E(await q.$('#fbEmail'),'le lien ouvre bien la connexion du bureau'); await q.goto(base); await q.waitForTimeout(1500);
 // ---- bilan de l'équipe ≠ bilan du joueur : c'est dit
 if(info.diff){ const t=await q.evaluate(()=>{ const e=document.querySelector('#myVsTeam'); return e?e.textContent:''; }); E(/Bilan de ton équipe/.test(t)&&/Toi : \d+ victoire/.test(t),'bilans différents : la carte précise équipe / joueur ('+t+')'); }
 if(info.same&&info.diff){ const r=await as(info.same); E(!(await r.$('#myVsTeam')),'bilans identiques : pas de phrase en plus'); await r.close(); }
 // ---- bouton photo permanent (rappels épuisés)
 E(await q.$('#phChip'),'joueur sans photo : bouton « Ma photo » sur l\'accueil'); E(!(await q.$('#phNudge')),'les rappels sont épuisés');
 { const [fc]=await Promise.all([q.waitForEvent('filechooser'),q.click('#phChip')]); const png='tests/_ph2.png'; fs.writeFileSync(png,Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGP8z4AdMOEQHxgJAOk0AQ8r0nGdAAAAAElFTkSuQmCC','base64')); await fc.setFiles(png); await q.waitForSelector('#phPrev img'); fs.unlinkSync(png); E(/Le bureau la valide/.test(await q.textContent('#phPrev')),'aperçu : la photo et l\'accord, dans l\'appli'); await q.click('#phPrevOk'); await q.waitForTimeout(900); E(await q.evaluate(()=>!!localStorage.getItem('hs-ph-sent')),'photo envoyée depuis le bouton de l\'accueil'); E(!(await q.$('#phChip')),'une fois envoyée, le bouton disparaît'); }
 // ---- liste des joueurs : deux filtres pour le joueur
 await q.evaluate(()=>{ const S=window.__hs.S; S.view='players'; S.pFilter='member'; window.__hs.render(); }); await q.waitForTimeout(300); const f=await q.$$eval('[data-pfilter]',e=>e.map(x=>x.dataset.pfilter+(x.classList.contains('on')?'*':''))); E(f.join()==='played*,all','joueur : deux filtres, et un ancien choix « Adhérents » retombe sur « Ont joué » ('+f.join()+')');
 await q.click('[data-pfilter="all"]'); await q.waitForTimeout(300); E((await q.$$eval('[data-pfilter]',e=>e.find(x=>x.classList.contains('on')).dataset.pfilter))==='all','joueur : « Tous » fonctionne'); E(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'téléphone : pas de débordement');
 // ---- bureau : la photo reçue ouvre les outils, l'alerte y mène
 const sent=await q.evaluate(()=>localStorage.getItem('fakefs')); await p.evaluate(d=>{ const cur=JSON.parse(localStorage.getItem('fakefs')); cur.photoProps=JSON.parse(d).photoProps; localStorage.setItem('fakefs',JSON.stringify(cur)); },sent); await p.goto(base); await p.waitForTimeout(2200);
 E(await p.evaluate(()=>{ const d=document.querySelector('#bureauTools'); return d&&d.open&&!!document.querySelector('#phProps [data-act="php-ok"]'); }),'bureau : une photo à valider ouvre les outils du bureau');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
