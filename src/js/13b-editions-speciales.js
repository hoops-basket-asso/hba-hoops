// ---------- éditions spéciales : un décor d'un jour, posé par-dessus l'habillage de la saison ----------
// Peu nombreuses et datées. Elles ne touchent ni aux couleurs qui portent un sens (chasubles, hausses et baisses, podiums),
// ni aux polices, ni à la table de marque. Les images à partager reçoivent un liseré, quelques éclats et une étiquette ; l'accueil, une ligne discrète.
const FETES=[{k:'fetes',from:'12-24',to:'01-02',label:'Édition des fêtes',col:'#E9C46A',col2:'#FFF1C2'}];
function fetePreview(){ try{ return localStorage.getItem('hs-fete-preview')||''; }catch(e){ return ''; } }
function feteOf(d){ const pv=fetePreview(); if(pv&&pv!=='auto') return FETES.find(f=>f.k===pv)||null; if((S.config||{}).fete===false) return null; if(!pv&&navigator.webdriver) return null; /* tests automatiques : même résultat toute l'année, sauf s'ils demandent le calendrier ('auto') */
  const n=new Date(), md=(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')).slice(5);
  return FETES.find(f=>f.from<=f.to?(md>=f.from&&md<=f.to):(md>=f.from||md<=f.to))||null; }
// Le décor d'une image : dessiné à la fin, dans les marges, pour ne recouvrir aucun chiffre.
function feteDeco(c,d){ const f=feteOf(d); if(!f||!c||!c.getContext||c._fete) return c; c._fete=f.k; const x=c.getContext('2d'), W=c.width, H=c.height, u=W/1080; x.save();
  const star=(cx,cy,r,a,col)=>{ x.globalAlpha=a; x.fillStyle=col||f.col2; x.beginPath(); for(let i=0;i<8;i++){ const rr=i%2?r*0.2:r, an=i*Math.PI/4-Math.PI/2; x[i?'lineTo':'moveTo'](cx+Math.cos(an)*rr,cy+Math.sin(an)*rr); } x.closePath(); x.fill(); };
  // lueur dorée en haut et en bas : elle éclaire le fond sombre sans voiler les textes
  x.globalCompositeOperation='screen'; const rgb=hexRgb(f.col); let g=x.createLinearGradient(0,0,0,340*u); g.addColorStop(0,'rgba('+rgb+',.30)'); g.addColorStop(1,'rgba('+rgb+',0)'); x.fillStyle=g; x.fillRect(0,0,W,340*u);
  g=x.createLinearGradient(0,H-220*u,0,H); g.addColorStop(0,'rgba('+rgb+',0)'); g.addColorStop(1,'rgba('+rgb+',.20)'); x.fillStyle=g; x.fillRect(0,H-220*u,W,220*u); x.globalCompositeOperation='source-over';
  // éclats : tirage fixe (même image, mêmes éclats), dans les deux marges, plus serrés et plus gros en haut
  let seed=20261227; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const n=Math.round(60*H/1920)+16; for(let i=0;i<n;i++){ const side=rnd()<0.5, t=Math.pow(rnd(),1.6), xx=(side?10*u:W-54*u)+rnd()*44*u; star(xx,30*u+t*(H-60*u),(5+rnd()*11)*u*(1.25-t*0.5),0.45+rnd()*0.5,rnd()<0.4?f.col:f.col2); }
  // liseré doré, double
  x.globalAlpha=1; x.strokeStyle=f.col; x.lineWidth=5*u; roundRect(x,11*u,11*u,W-22*u,H-22*u,28*u); x.stroke(); x.globalAlpha=0.55; x.lineWidth=2*u; roundRect(x,22*u,22*u,W-44*u,H-44*u,20*u); x.stroke();
  // une grande étoile et deux petites dans chaque coin
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([sx,sy])=>{ const cx=sx>0?30*u:W-30*u, cy=sy>0?30*u:H-30*u; x.globalAlpha=1; x.fillStyle=IMG.BG; x.beginPath(); x.arc(cx,cy,15*u,0,7); x.fill(); star(cx,cy,19*u,1,f.col); star(cx,cy,9*u,1,f.col2); });
  // étiquette pleine, accrochée en haut au centre
  x.globalAlpha=1; const t='✦  '+f.label.toUpperCase()+'  ✦'; x.font='800 '+Math.round(22*u)+'px '+IMG.FB; x.textAlign='center'; x.textBaseline='middle'; const tw=x.measureText(t).width+56*u, th=46*u, tx=(W-tw)/2;
  const gg=x.createLinearGradient(0,0,0,th); gg.addColorStop(0,f.col2); gg.addColorStop(1,f.col); x.fillStyle=gg; roundRect(x,tx,0,tw,th,th/2); x.fill(); x.fillStyle='#2A1E00'; x.fillText(t,W/2,th/2+1*u); x.textAlign='left'; x.textBaseline='alphabetic';
  x.restore(); return c; }
// Les images qui portent le décor, et la date qui décide : celle de la séance quand l'image en raconte une, sinon le jour où l'image est faite.
{ const wrap=(fn,dateOf)=>async function(...a){ const c=await fn.apply(this,a); try{ return feteDeco(c,dateOf?dateOf(...a):null); }catch(e){ return c; } };
  const sd=sid=>(S.sessions[sid]||{}).date||null;
  heroPoster=wrap(heroPoster,s=>s&&s.date); summaryImage=wrap(summaryImage,s=>s&&s.date); ficheImage=wrap(ficheImage,(pid,sid)=>sd(sid)); myCardImage=wrap(myCardImage,(pid,sid)=>sd(sid)); featImage=wrap(featImage,c=>c&&c.s&&c.s.date);
  ladderImage=wrap(ladderImage); wallImage=wrap(wallImage); myMonthImage=wrap(myMonthImage); midImage=wrap(midImage); shotMapImage=wrap(shotMapImage); }
// La ligne de l'accueil : une phrase, pas une carte.
function feteStrip(){ const f=feteOf(); return f?`<div id="feteStrip" class="fete-strip" style="--fc:${f.col}"><span aria-hidden="true">✦</span> ${esc(f.label)} <span aria-hidden="true">✦</span></div>`:''; }
