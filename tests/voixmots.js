// Voix : déformations relevées sur le commentaire du 20/12/2026 (« robot » = rebond, « pirate » = tir raté, « au bon Dieu » = rebond de,
// « mal perdu » = balle perdue, « faut de » = faute de) et prénoms mal entendus (« car » = Karl, « blaireau » = Blériot, « clotter » = Claude…).
// Joueurs fictifs, créés en mémoire pour le test.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p=await b.newPage({viewport:{width:1200,height:750}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); const E=(c,m)=>{ if(!c) errs.push(m); };
 await p.goto('http://127.0.0.1:8099/index.html?mode=test&demo=table&niveau=complet'); await p.waitForSelector('.lvw [data-act="quick"]');
 const out=await p.evaluate(()=>{ const h=window.__hs,S=h.S; const P={k1:'Karl Test',b1:'Blériot Test',c1:'Claude Test',a1:'Aymeric Test',m1:'Maël Test',l1:'Léo Test',x1:'Ugo Test',y1:'Noé Test'}; for(const [id,name] of Object.entries(P)) S.players[id]={id,name,active:true};
   const s={teams:{A:{players:['k1','b1','c1','a1']},B:{players:['m1','l1','x1','y1']}}}, m={home:'A',away:'B'}; const ro=h.vxRoster(s,m); const nm=id=>id?S.players[id].name.split(' ')[0]:'?';
   const say=x=>(h.vxParse(x,ro,null)||[]).map(a=>a.type+(a.off===true?'+':'')+':'+nm(a.pid)+(a.type==='pass'&&a.recv?'>'+nm(a.recv.pid):'')).join(' ; ');
   return ['tir de Ugo pirate rebond de car','tir raté au bon Dieu Americ','mal perdu de Noé interception de blaireau','faut de clotter','passe de Maëlle pour Leon','Ugo tire raté robot de Karl'].map(x=>[x,say(x)]); });
 const exp={ 'tir de Ugo pirate rebond de car':/miss:Ugo.*reb:Karl/, 'tir raté au bon Dieu Americ':/reb:Aymeric/, 'mal perdu de Noé interception de blaireau':/to:Noé.*stl:Blériot/, 'faut de clotter':/foul:Claude/, 'passe de Maëlle pour Leon':/pass:Maël>Léo/, 'Ugo tire raté robot de Karl':/reb:Karl/ };
 for(const [x,r] of out){ if(process.env.SHOW) console.log(x,'=>',r); E(exp[x].test(r),`« ${x} » → ${r}`); }
 console.log('errors',errs); await b.close(); process.exit(errs.length?1:0); })().catch(e=>{console.error(e);process.exit(1);});
