// L'écran d'installation « ?installer » (29/12/2026) : un bouton sur Android, trois images sur iPhone, rien si l'appli est déjà installée.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const mk=async ua=>{ const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce',...(ua?{userAgent:ua}:{})}); await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake})); const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); return p; };
 const base='http://127.0.0.1:8099/index.html'; const txt=p=>p.evaluate(()=>{ const e=document.getElementById('install'); return e?e.innerText.replace(/\s+/g,' '):null; });
 const AND='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', INSTA=IOS+' Instagram 300.0';
 // sans le paramètre : rien
 { const p=await mk(AND); await p.goto(base); await p.waitForTimeout(900); E((await txt(p))===null,'sans « ?installer », pas d\'écran d\'installation'); await p.context().close(); }
 // Android : le bouton apparaît quand le navigateur propose l'installation, un appui lance la demande
 { const p=await mk(AND); await p.goto(base+'?installer'); await p.waitForTimeout(900); const t0=await txt(p); E(t0&&/Installe Hoops Stats/.test(t0)&&/Préparation/.test(t0),'Android : écran affiché, bouton en attente : '+t0);
   await p.evaluate(()=>{ const ev=new Event('beforeinstallprompt'); ev.prompt=()=>{ window.__prompted=(window.__prompted||0)+1; }; ev.userChoice=Promise.resolve({outcome:'accepted'}); window.dispatchEvent(ev); }); await p.waitForTimeout(300);
   const t1=await txt(p); E(/Installer/.test(t1)&&!/Préparation/.test(t1)&&!!(await p.$('#install [data-inst="go"]'))&&!!(await p.$('#install .ins-home img')),'Android : un seul bouton « Installer » : '+t1);
   E(await p.evaluate(()=>{ const r=document.querySelector('#install [data-inst="go"]').getBoundingClientRect(); return r.height>=56&&r.width>=300; }),'le bouton est gros');
   await p.click('#install [data-inst="go"]'); await p.waitForTimeout(400); const t2=await txt(p); E(await p.evaluate(()=>window.__prompted===1)&&/C'est installé/.test(t2)&&/écran d'accueil/.test(t2),'après l\'accord : « C\'est installé » : '+t2);
   await p.click('#install [data-inst="later"]'); await p.waitForTimeout(300); E((await txt(p))===null&&!/installer/.test(await p.evaluate(()=>location.search)),'« Continuer ici » ferme l\'écran et retire le paramètre'); await p.context().close(); }
 // Android sans proposition du navigateur : le chemin par le menu, après quelques secondes
 { const p=await mk(AND); await p.goto(base+'?installer'); await p.waitForTimeout(4300); const t=await txt(p); E(/Touche ⋮/.test(t)&&/Installer l'application/.test(t)&&/Chrome/.test(t),'Android sans proposition : le chemin par le menu : '+t); await p.context().close(); }
 // iPhone : trois gestes illustrés, la flèche vers Partager, pas de bouton d'installation
 { const p=await mk(IOS); await p.goto(base+'?installer'); await p.waitForTimeout(900); const t=await txt(p); const n=await p.evaluate(()=>({steps:document.querySelectorAll('#install .ins-step').length,go:!!document.querySelector('#install [data-inst="go"]'),arrow:!!document.querySelector('#install .ins-arrow'),hot:document.querySelectorAll('#install .hot').length,logo:(document.querySelector('#install .ins-logo')||{}).naturalWidth>0,ovf:document.documentElement.scrollWidth>innerWidth+1}));
   E(/Partager/.test(t)&&/Sur l'écran d'accueil/.test(t)&&/Ajouter/.test(t)&&n.steps===3&&!n.go&&n.arrow&&n.hot===3&&n.logo&&!n.ovf,'iPhone : trois gestes, une zone orange par image, la flèche, le logo : '+JSON.stringify(n)+' '+t);
   await p.click('#install [data-inst="later"]'); await p.waitForTimeout(300); E((await txt(p))===null,'« Plus tard » ferme l\'écran'); await p.context().close(); }
 // navigateur intégré d'une autre appli : on dit d'ouvrir dans Safari
 { const p=await mk(INSTA); await p.goto(base+'?installer'); await p.waitForTimeout(900); const t=await txt(p); E(/Ouvre ce lien dans Safari/.test(t)&&/Copier le lien/.test(t)&&!/Partager/.test(t),'navigateur intégré : ouvrir dans Safari : '+t); await p.context().close(); }
 // appli déjà installée : pas d'écran
 { const p=await mk(AND); await p.addInitScript(()=>{ const mm=window.matchMedia.bind(window); window.matchMedia=q=>/display-mode: standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:mm(q); }); await p.goto(base+'?installer'); await p.waitForTimeout(900); E((await txt(p))===null,'appli déjà installée : pas d\'écran d\'installation'); await p.context().close(); }
 console.log(errs.length?'ECHECS:\n- '+errs.join('\n- '):'OK écran d\'installation : bouton sur Android, repli par le menu, trois gestes sur iPhone, navigateur intégré, appli déjà installée');
 await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
