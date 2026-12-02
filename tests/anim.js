// Mouvements légers : sens du glissement entre onglets, portrait qui vole vers la fiche, classement qui bouge, score qui réagit, photo qui respire. Et rien de tout ça si le téléphone demande moins d'animations.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async(opt)=>{ const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...opt}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); }catch(e){} });
  await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); return p; };
 const base='http://127.0.0.1:8099/index.html'; const p=await mk({});
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 // un dimanche de plus, avec des scores inversés, pour que le classement bouge
 const data=await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('fakefs')); const src=Object.values(d.sessions).find(s=>s.status==='closed'&&(s.matches||[]).length); const c=JSON.parse(JSON.stringify(src)); c.id='s-next'; c.date='2026-10-11'; (c.matches||[]).forEach(m=>{ (m.events||[]).forEach(e=>{ if(e.team) e.team=e.team===m.home?m.away:m.home; }); }); d.sessions['s-next']=c; localStorage.setItem('fakefs',JSON.stringify(d)); localStorage.removeItem('fakeauth'); return localStorage.getItem('fakefs'); });
 // ---- visiteur : la photo qui respire
 await p.goto(base); await p.waitForSelector('#guestHero'); await p.waitForTimeout(600);
 E(await p.evaluate(()=>getComputedStyle(document.querySelector('#guestHero .gph i')).animationName==='kburns'),'accueil visiteur : zoom lent sur la photo');
 E(await p.evaluate(()=>{ const g=document.querySelector('#guestHero .gph'); return getComputedStyle(g).overflow==='hidden'&&document.documentElement.scrollWidth<=innerWidth+1; }),'le zoom reste dans son cadre, pas de débordement');
 // ---- onglets : le sens du glissement
 await p.click('#tabs [data-go="stats"]'); E(await p.evaluate(()=>{ const m=document.querySelector('#main'); return m.classList.contains('enter')&&m.classList.contains('fw')&&!m.classList.contains('bk'); }),'vers la droite : glissement « avant »'); await p.waitForTimeout(500); await p.click('[data-period="season"]'); await p.waitForTimeout(300);
 // ---- classement qui bouge, une seule fois
 const g1=await p.evaluate(()=>({k:document.querySelector('#ladList').dataset.glide,seen:localStorage.getItem('hs-lad-seen'),n:window.__hs.S._ladGlideN,moved:[...document.querySelectorAll('#ladList [data-rk]')].filter(e=>e.dataset.prev&&e.dataset.prev!==e.dataset.rk).length}));
 E(g1.k==='s-next'&&g1.seen==='s-next','classement : animation notée comme vue pour la dernière séance ('+JSON.stringify(g1)+')'); E(g1.moved===0||g1.n>0,'classement : des lignes ont glissé ('+JSON.stringify(g1)+')'); E(g1.n<=11,'classement : 10 lignes au plus, et « moi »');
 await p.click('#tabs [data-go="home"]'); E(await p.evaluate(()=>document.querySelector('#main').classList.contains('bk')),'retour : glissement « arrière »'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ window.__hs.S._ladGlideN=-1; }); await p.click('#tabs [data-go="stats"]'); await p.waitForTimeout(500); E(await p.evaluate(()=>window.__hs.S._ladGlideN===-1),'classement : pas rejoué à la deuxième visite');
 // ---- portrait qui vole vers la fiche, graphiques qui se dessinent
 await p.click('#ladList .lrow'); const fly=await p.evaluate(()=>[...document.body.children].filter(e=>e.classList.contains('pav')&&e.style.position==='fixed').length); E(fly===1,'fiche : un portrait en vol ('+fly+')'); E(await p.evaluate(()=>document.querySelector('.sheet').classList.contains('an')),'fiche : graphiques animés à l\'ouverture');
 await p.waitForTimeout(700); E(await p.evaluate(()=>![...document.body.children].some(e=>e.classList.contains('pav'))&&document.querySelector('.sheet .phero .pav').style.visibility!=='hidden'),'fiche : la copie disparaît, le vrai portrait est visible');
 await p.evaluate(()=>window.__hs.render()); E(await p.evaluate(()=>!document.querySelector('.sheet').classList.contains('an')),'fiche : pas rejoué quand l\'écran se rafraîchit');
 // ---- score qui réagit (spectateur)
 const pop=await p.evaluate(()=>{ const h=window.__hs; const d=document.createElement('div'); d.className='lvspect'; d.innerHTML='<div class="board"><div class="tm"><div class="n">A</div><div class="sc num">4</div></div><div class="tm"><div class="n">B</div><div class="sc num">6</div></div></div>'; document.body.appendChild(d); h.S._scPrev=null; h.scorePop(); const s=d.querySelectorAll('.sc'); const first=s[0].className+s[1].className; s[0].textContent='6'; s[1].textContent='9'; h.scorePop(); const r={first,a:s[0].className,b:s[1].className,d:s[1].dataset.d}; d.remove(); return r; });
 E(!/pop/.test(pop.first),'score : rien au premier affichage'); E(/\bpop\b/.test(pop.a)&&/pop3/.test(pop.b)&&pop.d==='+3','score : +2 saute, +3 saute plus fort ('+JSON.stringify(pop)+')');
 E(await p.evaluate(()=>!document.querySelector('.lvw .sc.pop')),'aucun effet à la table de marque');
 // ---- téléphone réglé sur « moins d'animations » : rien ne bouge
 const q=await mk({reducedMotion:'reduce'}); await q.goto(base); await q.evaluate(d=>localStorage.setItem('fakefs',d),data); await q.goto(base); await q.waitForSelector('#guestHero'); await q.waitForTimeout(500);
 E(await q.evaluate(()=>getComputedStyle(document.querySelector('#guestHero .gph i')).animationName==='none'),'moins d\'animations : pas de zoom'); await q.click('#tabs [data-go="stats"]'); await q.waitForTimeout(400); await q.click('[data-period="season"]'); await q.waitForTimeout(300); E(await q.evaluate(()=>localStorage.getItem('hs-lad-seen')==='s-next'),'moins d\'animations : séance quand même notée comme vue'); E(await q.evaluate(()=>!window.__hs.S._ladGlideN),'moins d\'animations : classement immobile');
 await q.click('#ladList .lrow'); E(await q.evaluate(()=>![...document.body.children].some(e=>e.classList.contains('pav'))),'moins d\'animations : pas de portrait en vol');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
