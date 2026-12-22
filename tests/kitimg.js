// Les images à partager et le film suivent l'habillage de la saison : couleurs et polices du kit dans les images (affiche, détail, ladder, fiche),
// plus aucune trace de l'orange d'origine quand un autre kit est actif, et l'habillage orange reste identique à avant.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const fake=fs.readFileSync('tests/fake-firebase.js','utf8'); const errs=[]; const E=(c,m)=>{ if(!c) errs.push(m); };
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}); await ctx.addInitScript(()=>{ try{ localStorage.setItem('hs-fact-off','1'); localStorage.setItem('hs-film-off','1'); localStorage.setItem('hs-a2hs','1'); localStorage.setItem('hs-ph-nudge','{"n":2,"d":"2020-01-01"}'); }catch(e){} });
 await ctx.route(/gstatic\.com\/firebasejs\//, r=>r.fulfill({contentType:'application/javascript',body:'/* noop */'})); await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r=>r.fulfill({contentType:'application/javascript',body:fake}));
 const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 const base='http://127.0.0.1:8099/index.html';
 await p.goto(base); await p.waitForTimeout(1000); await p.click('[data-act="show-login"]',{timeout:1500}).catch(()=>{}); await p.waitForTimeout(300); await p.fill('#fbEmail','claude.test@example.org'); await p.fill('#fbPass','x'); await p.click('[data-act="fb-login"]'); await p.waitForTimeout(500);
 await p.setInputFiles('#impFile','tests/fixture-export.json'); await p.fill('#bureauEmails','claude.test@example.org'); await p.click('[data-act="fb-import"]'); await p.waitForTimeout(1500);
 const EXP={orange:['#E4692B','"Barlow Condensed"','#FF8A4C'],bleu:['#6E8BFF','"Kit Bebas"','#8FA4FF'],jaune:['#FABF25','"Kit Anton"','#FFD45C'],vert:['#22C46B','"Big Shoulders Display"','#4ED98A']};
 for(const kit of ['orange','bleu','jaune','vert']){
   await p.evaluate(k=>{ if(k==='orange') localStorage.removeItem('hs-kit-preview'); else localStorage.setItem('hs-kit-preview',k); localStorage.setItem('hs-theme','dark'); },kit); await p.goto(base); await p.waitForTimeout(1500);
   const r=await p.evaluate(async()=>{ const h=window.__hs,S=h.S; await h.imgFonts(); const I=h.imgSync(); const rgb=x=>{ const n=parseInt(x.slice(1),16); return [n>>16,(n>>8)&255,n&255]; };
     const near=(d,i,c,t)=>Math.abs(d[i]-c[0])<=t&&Math.abs(d[i+1]-c[1])<=t&&Math.abs(d[i+2]-c[2])<=t;
     // la signature « Hoops Stats » en bas à droite est écrite dans la couleur d'accent : on y compte les pixels de l'accent du kit et ceux de l'orange d'origine
     const foot=c=>{ const x=c.getContext('2d'); const d=x.getImageData(c.width-260,c.height-60,200,44).data; let a=0,o=0; for(let i=0;i<d.length;i+=4){ if(near(d,i,rgb(I.OR),14)) a++; if(near(d,i,[228,105,43],14)) o++; } return [a,o]; };
     const ses=Object.values(S.sessions).filter(x=>x.status==='closed').sort((a,b)=>a.date<b.date?1:-1); const s=ses[0]; const out={OR:I.OR,OR2:I.OR2,FD:I.FD,FS:I.FS,BG:I.BG,img:{}};
     const lad=await h.ladderImage(); if(lad) out.img.ladder=[lad.width,lad.height,...foot(lad)];
     const det=await h.summaryImage(s,'detail'); if(det) out.img.detail=[det.width,det.height,...foot(det)];
     const pos=await h.summaryImage(s,'poster'); if(pos) out.img.affiche=[pos.width,pos.height];
     let fi=null; for(const pid of Object.keys(S.players)){ if(h.ficheData(pid,s.id)){ fi=await h.ficheImage(pid,s.id); break; } } if(fi) out.img.fiche=[fi.width,fi.height];
     const x=document.createElement('canvas').getContext('2d'); out.font=document.fonts.check('800 40px '+I.FD.split(',')[0]);
     const cs=getComputedStyle(document.documentElement); out.hi=cs.getPropertyValue('--accent-hi').trim(); out.acc=cs.getPropertyValue('--accent').trim();
     const k=document.createElement('p'); k.className='st-k'; document.body.appendChild(k); out.kick=getComputedStyle(k).color; k.remove(); return out; });
   const [acc,fd,hi]=EXP[kit]; const hex=c=>{ const m=/(\d+)\D+(\d+)\D+(\d+)/.exec(c); return m?'#'+[1,2,3].map(i=>(+m[i]).toString(16).padStart(2,'0')).join('').toUpperCase():c; };
   E(r.OR===acc&&r.OR2===hi,kit+' : accent des images '+r.OR+' / '+r.OR2); E(r.FD.startsWith(fd)&&r.font,kit+' : police des images '+r.FD+' chargée='+r.font);
   E(r.hi.toUpperCase()===hi&&hex(r.kick)===hi,kit+' : ton clair de l\'accent dans le film '+r.hi+' / '+r.kick);
   for(const n of ['ladder','detail']){ const v=r.img[n]; E(v&&v[0]===1080,kit+' : image '+n+' absente'); if(!v) continue; E(v[2]>20,kit+' : '+n+', signature pas dans l\'accent du kit ('+v[2]+' px)'); if(kit!=='orange') E(v[3]===0,kit+' : '+n+', il reste de l\'orange d\'origine ('+v[3]+' px)'); }
   E(r.img.affiche&&r.img.affiche[0]===1080&&r.img.affiche[1]===1920,kit+' : affiche '+JSON.stringify(r.img.affiche)); E(r.img.fiche&&r.img.fiche[1]===1920,kit+' : fiche '+JSON.stringify(r.img.fiche));
   if(kit==='orange') E(r.BG==='#0D1015'&&r.FS===1,'orange : palette d\'origine inchangée '+r.BG+' '+r.FS);
 }
 await b.close(); if(errs.length){ console.log('ECHECS:\n- '+errs.join('\n- ')); process.exit(1); } console.log('OK kitimg : images et film aux couleurs du kit (4 habillages)');
})();
