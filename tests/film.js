// Le film : « ton dimanche » s'ouvre une seule fois après un dimanche récent, dit des choses mesurées (note contre sa moyenne, place avant/après), se ferme d'un geste ; la bienvenue s'ouvre quand un joueur choisit son nom pour la première fois.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); }catch(e){} }); /* le fait du jour en plein écran a son propre test (faitdujour.js) */
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8099/index.html'); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // une vieille séance seule : pas de film
 const me=await p.evaluate(()=>{ const h=window.__hs,S=h.S; const s0=Object.values(S.sessions).find(s=>s.status==='closed'); const ss=h.sessionStats(s0); const me=Object.values(ss.pl).filter(x=>x.gp>=3).sort((a,c)=>c.pts-a.pts)[0].id; S.unlocked=false; S.me=me; S.view='home'; h.render(); return me; });
 await p.waitForTimeout(900); E(!(await p.$('#story')),'pas de film pour un dimanche ancien');
 // trois dimanches de plus, le dernier hier : le film s'ouvre tout seul
 const D=await p.evaluate((me)=>{ const h=window.__hs,S=h.S; const s0=Object.values(S.sessions).find(s=>s.status==='closed'); const d=new Date(); d.setDate(d.getDate()-1); const y=d.toISOString().slice(0,10); const a=new Date(d); a.setDate(a.getDate()-7); const c=new Date(d); c.setDate(c.getDate()-14); [c.toISOString().slice(0,10),a.toISOString().slice(0,10),y].forEach((dt,i)=>{ const x=JSON.parse(JSON.stringify(s0)); x.id='cp'+i; x.date=dt; S.sessions[x.id]=x; }); const X=h.storyData(me,'cp2'); h.render(); return {day:X.day,hab:X.hab,verdict:X.verdict,posA:X.posA,posB:X.posB,n:h.storySlides(X).length}; },me);
 E(D.n>=3&&D.day!=null&&D.hab!=null&&D.verdict==='same','données du film (mêmes dimanches copiés : dans sa moyenne) '+JSON.stringify(D));
 await p.waitForTimeout(1200); E(!!(await p.$('#story')),'le film s\'ouvre après un dimanche récent');
 const t1=await p.textContent('#story .st-body'); E(/Ton dimanche/.test(t1)&&/moyenne/.test(t1),'1er écran : la note contre sa moyenne : '+t1);
 await p.click('#story [data-st="next"]'); await p.waitForTimeout(300); const t2=await p.textContent('#story .st-body'); E(/Tes chiffres/.test(t2),'2e écran : les chiffres');
 for(let k=0;k<5&&!/Le ladder/.test(await p.textContent('#story .st-body'));k++){ if(k===1) E(/Ton duel/.test(await p.textContent('#story .st-body')),'écran du duel entre les chiffres et le ladder'); await p.click('#story [data-st="next"]'); await p.waitForTimeout(300); } const t3=await p.textContent('#story'); E(/Le ladder/.test(t3)&&/Ma fiche|Mes cartes|mes cartes/.test(t3),'3e écran : le ladder et la carte');
 E(!!(await p.$('#story [data-st="off"]')),'lien pour ne plus l\'ouvrir tout seul'); await p.click('#story [data-st="close"]'); await p.waitForTimeout(300); E(!(await p.$('#story')),'fermeture');
 await p.evaluate(()=>window.__hs.render()); await p.waitForTimeout(900); E(!(await p.$('#story')),'le film ne repasse pas tout seul');
 await p.click('[data-act="my-film"]'); await p.waitForTimeout(500); E(!!(await p.$('#story')),'« Mon film » le rejoue'); await p.click('#story .st-x'); await p.waitForTimeout(300);
 // bienvenue : au choix du nom, une seule fois
 await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.me=null; try{ localStorage.removeItem('hs-me'); }catch(e){} h.render(); }); await p.waitForTimeout(400);
 const other=await p.evaluate((me)=>{ const sel=document.querySelector('#meSel'); if(!sel) return null; const o=[...sel.options].find(x=>x.value&&x.value!==me); sel.value=o.value; sel.dispatchEvent(new Event('change',{bubbles:true})); return o.value; },me);
 await p.waitForTimeout(700); const w=await p.evaluate(()=>(document.querySelector('#story .st-body')||{}).textContent||''); E(other&&/Bienvenue/.test(w),'bienvenue à la première identification : '+JSON.stringify([other,w]));
 await p.click('#story .st-x'); await p.waitForTimeout(900); E(!(await p.$('#story')),'après la bienvenue, pas de second film dans la foulée');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })();
