// ---------- éditions spéciales : un décor d'un jour, posé par-dessus l'habillage de la saison ----------
// Peu nombreuses et datées. Elles ne touchent ni aux couleurs qui portent un sens (chasubles, hausses et baisses, podiums),
// ni aux polices, ni à la table de marque. Les images à partager reçoivent un liseré, quelques éclats et une étiquette ; l'accueil, une ligne discrète.
const FETES=[{k:'fetes',from:'12-24',to:'01-02',label:'Édition des fêtes',col:'#E9C46A',col2:'#FFF1C2'}];
function fetePreview(){ try{ return localStorage.getItem('hs-fete-preview')||''; }catch(e){ return ''; } }
function feteOf(d){ const pv=fetePreview(); if(pv) return FETES.find(f=>f.k===pv)||null; if((S.config||{}).fete===false) return null;
  const n=new Date(), md=(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')).slice(5);
  return FETES.find(f=>f.from<=f.to?(md>=f.from&&md<=f.to):(md>=f.from||md<=f.to))||null; }
// Le décor d'une image : dessiné à la fin, dans les marges, pour ne recouvrir aucun chiffre.
function feteDeco(c,d){ const f=feteOf(d); if(!f||!c||!c.getContext||c._fete) return c; c._fete=f.k; const x=c.getContext('2d'), W=c.width, H=c.height, u=W/1080; x.save();
  const star=(cx,cy,r,a)=>{ x.globalAlpha=a; x.fillStyle=f.col2; x.beginPath(); for(let i=0;i<8;i++){ const rr=i%2?r*0.22:r, an=i*Math.PI/4-Math.PI/2; x[i?'lineTo':'moveTo'](cx+Math.cos(an)*rr,cy+Math.sin(an)*rr); } x.closePath(); x.fill(); };
  // éclats : tirage fixe (même image, mêmes éclats), dans les deux marges et plus serrés en haut
  let seed=20261227; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const n=Math.round(26*H/1920)+10; for(let i=0;i<n;i++){ const side=rnd()<0.5, y=H*Math.pow(rnd(),1.7), xx=(side?8:W-50*u)+rnd()*42*u; star(xx,26*u+y*0.97,(4+rnd()*9)*u,0.28+rnd()*0.5); }
  // liseré doré
  x.globalAlpha=0.9; x.strokeStyle=f.col; x.lineWidth=3*u; roundRect(x,12*u,12*u,W-24*u,H-24*u,26*u); x.stroke(); x.globalAlpha=0.35; x.lineWidth=1.5*u; roundRect(x,20*u,20*u,W-40*u,H-40*u,20*u); x.stroke();
  // étiquette accrochée en haut, au centre
  x.globalAlpha=1; const t='✦  '+f.label.toUpperCase()+'  ✦'; x.font='700 '+Math.round(19*u)+'px '+IMG.FB; x.textAlign='center'; x.textBaseline='middle'; const tw=x.measureText(t).width+44*u, th=36*u, tx=(W-tw)/2;
  x.fillStyle=IMG.BG; roundRect(x,tx,2*u,tw,th,th/2); x.fill(); x.strokeStyle=f.col; x.lineWidth=2*u; x.stroke(); x.fillStyle=f.col; x.fillText(t,W/2,2*u+th/2+1*u); x.textAlign='left'; x.textBaseline='alphabetic';
  x.restore(); return c; }
// Les images qui portent le décor, et la date qui décide : celle de la séance quand l'image en raconte une, sinon le jour où l'image est faite.
{ const wrap=(fn,dateOf)=>async function(...a){ const c=await fn.apply(this,a); try{ return feteDeco(c,dateOf?dateOf(...a):null); }catch(e){ return c; } };
  const sd=sid=>(S.sessions[sid]||{}).date||null;
  heroPoster=wrap(heroPoster,s=>s&&s.date); summaryImage=wrap(summaryImage,s=>s&&s.date); ficheImage=wrap(ficheImage,(pid,sid)=>sd(sid)); myCardImage=wrap(myCardImage,(pid,sid)=>sd(sid)); featImage=wrap(featImage,c=>c&&c.s&&c.s.date);
  ladderImage=wrap(ladderImage); wallImage=wrap(wallImage); myMonthImage=wrap(myMonthImage); midImage=wrap(midImage); shotMapImage=wrap(shotMapImage); }
// La ligne de l'accueil : une phrase, pas une carte.
function feteStrip(){ const f=feteOf(); return f?`<div id="feteStrip" class="fete-strip" style="--fc:${f.col}"><span aria-hidden="true">✦</span> ${esc(f.label)} <span aria-hidden="true">✦</span></div>`:''; }
