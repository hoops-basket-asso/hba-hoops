// Habillages de saison (kits) : chaque kit, en clair et en sombre, redéfinit les couleurs, les polices et la texture ; contrastes vérifiés,
// aperçu sur ce téléphone seulement (pastille « Arrêter »), choix du bureau enregistré dans les réglages, automatique selon la saison.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ /* les blocs repliés (réglages, sanctions, autres images) sont ouverts pour ce test */ try{ localStorage.setItem('hs-fold-all','1'); }catch(e){} try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 await p.goto(base); await p.waitForTimeout(1500);
 const lum=h=>{ const m=String(h).trim().match(/^#?([0-9a-f]{6})$/i); if(!m) return null; const c=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; };
 const cr=(a,b)=>{ const x=lum(a), y=lum(b); if(x==null||y==null) return 0; return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
 const shots=[]; const EXP={bleu:'"Kit Bebas"',jaune:'"Kit Anton"',vert:'"Big Shoulders Display"'};
 for(const kit of ['bleu','jaune','vert']) for(const th of ['dark','light']){
   await p.evaluate(([k,t])=>{ localStorage.setItem('hs-kit-preview',k); localStorage.setItem('hs-theme',t); },[kit,th]); await p.goto(base); await p.waitForTimeout(1300);
   const v=await p.evaluate(()=>{ const cs=getComputedStyle(document.documentElement); const g=n=>cs.getPropertyValue(n).trim(); return {kit:document.documentElement.dataset.kit,theme:document.documentElement.dataset.theme,fg:g('--fg'),panel:g('--panel'),bg:g('--bg'),muted:g('--muted'),ink:g('--accent-ink'),afg:g('--accent-fg'),afill:g('--accent-fill'),season:g('--season'),accent:g('--accent'),display:g('--display'),bodyBg:getComputedStyle(document.body).backgroundImage.slice(0,60),pill:(document.getElementById('kitPrev')||{}).textContent||''}; });
   E(v.kit===kit&&v.theme===th,kit+'/'+th+' : appliqué '+JSON.stringify([v.kit,v.theme]));
   for(const [a,b,lim,n] of [[v.fg,v.panel,7,'texte'],[v.muted,v.panel,4.5,'texte doux'],[v.muted,v.bg,4.5,'texte doux sur fond'],[v.ink,v.panel,4.5,'accent en texte'],[v.afg,v.afill,4.5,'texte sur bouton']]){ const r=cr(a,b); E(r>=lim,`${kit}/${th} contraste ${n} ${r.toFixed(2)} < ${lim} (${a} sur ${b})`); }
   E(v.display.startsWith(EXP[kit]),kit+' : police des titres '+v.display); E(v.season===v.accent,kit+' : la couleur de saison suit le kit'); E(v.bodyBg.includes('gradient'),kit+' : texture de fond'); E(/Aperçu : .* · Arrêter/.test(v.pill),kit+' : pastille d\'aperçu');
   const fonts=await p.evaluate(async d=>{ await document.fonts.ready; const fam=d.split(',')[0]; const ok=await document.fonts.load('800 24px '+fam).then(x=>x.length>0).catch(()=>false); return ok; },v.display); E(fonts,kit+' : police des titres chargée depuis l\'appli');
   if(process.env.SHOT){ await p.evaluate(()=>{ const h=window.__hs,S=h.S; S.sheet=null; S.view='home'; h.render(); window.scrollTo(0,0); }); await p.waitForTimeout(600); await p.screenshot({path:`/tmp/w/kit-${kit}-${th}-home.png`}); await p.evaluate(()=>{ const h=window.__hs,S=h.S; const s=Object.values(S.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1)[0]; S.sid=s.id; S.view='stats'; S.period='session'; h.render(); window.scrollTo(0,0); }); await p.waitForTimeout(600); await p.screenshot({path:`/tmp/w/kit-${kit}-${th}-stats.png`}); }
 }
 // arrêt de l'aperçu : retour à l'automatique (saison 2026-2027 : orange, pas de kit)
 await p.click('#kitPrev'); await p.waitForTimeout(400); const off=await p.evaluate(()=>({kit:document.documentElement.dataset.kit||'',pill:!!document.getElementById('kitPrev'),pv:localStorage.getItem('hs-kit-preview')}));
 E(!off.kit&&!off.pill&&!off.pv,'arrêt de l\'aperçu : '+JSON.stringify(off));
 // automatique selon la saison
 const au=await p.evaluate(()=>[2026,2027,2028,2029,2030].map(y=>{ const S=window.__hs.S; const keep=S.config.seasonStart; S.config.seasonStart=y+'-09-01'; const k=window.__hs.kitAutoFor(y); S.config.seasonStart=keep; return k; }));
 E(JSON.stringify(au)==='["orange","bleu","jaune","vert","bleu"]','rotation automatique : '+JSON.stringify(au));
 // choix du bureau dans les réglages : enregistré pour tout le monde
 await p.evaluate(()=>{ const h=window.__hs; h.S.sheet=null; h.go('settings'); }); await p.waitForTimeout(500);
 E(await p.$$eval('#cfKits input[name=cfKit]',x=>x.length)===5,'5 choix d\'habillage dans les réglages');
 await p.check('#cfKits input[value="vert"]'); await p.click('[data-act="config-save"]'); await p.waitForTimeout(600);
 const saved=await p.evaluate(()=>({cfg:window.__hs.S.config.kit,kit:document.documentElement.dataset.kit,fs:JSON.parse(localStorage.getItem('fakefs')).config.main.kit}));
 E(saved.cfg==='vert'&&saved.kit==='vert'&&saved.fs==='vert','choix du bureau enregistré et appliqué : '+JSON.stringify(saved));
 await p.check('#cfKits input[value="auto"]'); await p.click('[data-act="config-save"]'); await p.waitForTimeout(600);
 E(await p.evaluate(()=>!window.__hs.S.config.kit&&!document.documentElement.dataset.kit),'retour à l\'automatique');
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
