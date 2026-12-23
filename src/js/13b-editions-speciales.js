// ---------- éditions spéciales : un décor d'un jour, posé par-dessus l'habillage de la saison ----------
// Peu nombreuses et datées. Elles ne touchent ni aux couleurs qui portent un sens (chasubles, hausses et baisses, podiums),
// ni aux polices, ni à la table de marque. Les images à partager reçoivent un liseré, quelques éclats et une étiquette ; l'accueil, une ligne discrète.
// Quatre éditions par saison, pas plus : la reprise, les fêtes, la mi-saison, la finale. Chacune dure au plus dix jours.
// Les fêtes ont des dates fixes ; les trois autres suivent le calendrier du club (première séance, dimanche de mi-saison, fin des trophées), de 2 jours avant à 4 jours après.
const FETES=[{k:'fetes',from:'12-24',to:'01-02',label:'Édition des fêtes',when:'du 24 décembre au 2 janvier',col:'#E9C46A',col2:'#FFF1C2',ink:'#2A1E00'},
  {k:'reprise',ev:'first',label:'Édition de la reprise',when:'autour de la première séance de la saison',col:'#4FD8FF',col2:'#D9F6FF',ink:'#002A38'},
  {k:'mi',ev:'mid',label:'Édition mi-saison',when:'autour du dimanche de mi-saison',col:'#C9D0DA',col2:'#FFFFFF',ink:'#1B2029'},
  {k:'finale',ev:'end',label:'Édition de la finale',when:'autour de la dernière séance et des trophées',col:'#F4B740',col2:'#FFE9A8',ink:'#2A1A00',motif:'confetti'}];
const FETE_BEFORE=2, FETE_AFTER=4;
function fetePreview(){ try{ return localStorage.getItem('hs-fete-preview')||''; }catch(e){ return ''; } }
// Les trois rendez-vous de la saison qui contient la date d.
function feteEvents(d){ const b=seasonBounds(d), inS=x=>!!x&&x>=b.start&&x<b.end; let first=null; Object.values(S.sessions).forEach(x=>{ if(inS(x.date)&&!x.excluded&&(!first||x.date<first)) first=x.date; }); const nx=(S.config.next||{}).date; if(inS(nx)&&(!first||nx<first)) first=nx;
  const md=S.config.midSeason==='none'?null:(S.config.midSeason||MID0[b.start]||null), en=S.config.awardsEnd==='none'?null:(S.config.awardsEnd||AWARDS_END0[b.start]||null); return {first,mid:inS(md)?md:null,end:inS(en)?en:null}; }
function feteOf(d){ const pv=fetePreview(); if(pv&&pv!=='auto') return FETES.find(f=>f.k===pv)||null; if((S.config||{}).fete===false) return null; if(!pv&&navigator.webdriver) return null; /* tests automatiques : même résultat toute l'année, sauf s'ils demandent le calendrier ('auto') */
  const iso=typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:today(), md=iso.slice(5); const fx=FETES.find(f=>f.from&&(f.from<=f.to?(md>=f.from&&md<=f.to):(md>=f.from||md<=f.to))); if(fx) return fx;
  const ev=feteEvents(iso), near=e=>{ if(!e) return false; const n=Math.round((new Date(iso+'T12:00:00')-new Date(e+'T12:00:00'))/864e5); return n>=-FETE_BEFORE&&n<=FETE_AFTER; }; return FETES.find(f=>f.ev&&near(ev[f.ev]))||null; }
// Le décor d'une image : dessiné à la fin, dans les marges, pour ne recouvrir aucun chiffre.
function feteDeco(c,d){ const f=feteOf(d); if(!f||!c||!c.getContext||c._fete) return c; c._fete=f.k; const x=c.getContext('2d'), W=c.width, H=c.height, u=W/1080; x.save();
  const star=(cx,cy,r,a,col)=>{ x.globalAlpha=a; x.fillStyle=col||f.col2; x.beginPath(); for(let i=0;i<8;i++){ const rr=i%2?r*0.2:r, an=i*Math.PI/4-Math.PI/2; x[i?'lineTo':'moveTo'](cx+Math.cos(an)*rr,cy+Math.sin(an)*rr); } x.closePath(); x.fill(); };
  // lueur dorée en haut et en bas : elle éclaire le fond sombre sans voiler les textes
  x.globalCompositeOperation='screen'; const rgb=hexRgb(f.col); let g=x.createLinearGradient(0,0,0,340*u); g.addColorStop(0,'rgba('+rgb+',.30)'); g.addColorStop(1,'rgba('+rgb+',0)'); x.fillStyle=g; x.fillRect(0,0,W,340*u);
  g=x.createLinearGradient(0,H-220*u,0,H); g.addColorStop(0,'rgba('+rgb+',0)'); g.addColorStop(1,'rgba('+rgb+',.20)'); x.fillStyle=g; x.fillRect(0,H-220*u,W,220*u); x.globalCompositeOperation='source-over';
  // éclats : tirage fixe (même image, mêmes éclats), dans les deux marges, plus serrés et plus gros en haut
  let seed=20261227; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const n=Math.round(60*H/1920)+16, CF=['#1FA24A','#E0352B','#F2B72C','#3B55A8',f.col2]; for(let i=0;i<n;i++){ const side=rnd()<0.5, t=Math.pow(rnd(),1.6), xx=(side?10*u:W-54*u)+rnd()*44*u, yy=30*u+t*(H-60*u), r=(5+rnd()*11)*u*(1.25-t*0.5), a=0.45+rnd()*0.5, pick=rnd();
    if(f.motif==='confetti'){ /* confettis aux quatre couleurs du club */ x.save(); x.translate(xx,yy); x.rotate(pick*6.28); x.globalAlpha=Math.min(1,a+0.15); x.fillStyle=CF[Math.floor(pick*CF.length)%CF.length]; x.fillRect(-r*0.75,-r*0.35,r*1.5,r*0.7); x.restore(); } else star(xx,yy,r,a,pick<0.4?f.col:f.col2); }
  // liseré doré, double
  x.globalAlpha=1; x.strokeStyle=f.col; x.lineWidth=5*u; roundRect(x,11*u,11*u,W-22*u,H-22*u,28*u); x.stroke(); x.globalAlpha=0.55; x.lineWidth=2*u; roundRect(x,22*u,22*u,W-44*u,H-44*u,20*u); x.stroke();
  // une grande étoile et deux petites dans chaque coin
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([sx,sy])=>{ const cx=sx>0?30*u:W-30*u, cy=sy>0?30*u:H-30*u; x.globalAlpha=1; x.fillStyle=IMG.BG; x.beginPath(); x.arc(cx,cy,15*u,0,7); x.fill(); star(cx,cy,19*u,1,f.col); star(cx,cy,9*u,1,f.col2); });
  // étiquette pleine, accrochée en haut au centre
  x.globalAlpha=1; const t='✦  '+f.label.toUpperCase()+'  ✦'; x.font='800 '+Math.round(22*u)+'px '+IMG.FB; x.textAlign='center'; x.textBaseline='middle'; const tw=x.measureText(t).width+56*u, th=46*u, tx=(W-tw)/2;
  const gg=x.createLinearGradient(0,0,0,th); gg.addColorStop(0,f.col2); gg.addColorStop(1,f.col); x.fillStyle=gg; roundRect(x,tx,0,tw,th,th/2); x.fill(); x.fillStyle=f.ink; x.fillText(t,W/2,th/2+1*u); x.textAlign='left'; x.textBaseline='alphabetic';
  x.restore(); return c; }
// Les images qui portent le décor, et la date qui décide : celle de la séance quand l'image en raconte une, sinon le jour où l'image est faite.
{ const wrap=(fn,dateOf)=>async function(...a){ const c=await fn.apply(this,a); try{ return feteDeco(c,dateOf?dateOf(...a):null); }catch(e){ return c; } };
  const sd=sid=>(S.sessions[sid]||{}).date||null;
  heroPoster=wrap(heroPoster,s=>s&&s.date); summaryImage=wrap(summaryImage,s=>s&&s.date); ficheImage=wrap(ficheImage,(pid,sid)=>sd(sid)); myCardImage=wrap(myCardImage,(pid,sid)=>sd(sid)); featImage=wrap(featImage,c=>c&&c.s&&c.s.date);
  ladderImage=wrap(ladderImage); wallImage=wrap(wallImage); myMonthImage=wrap(myMonthImage); midImage=wrap(midImage); shotMapImage=wrap(shotMapImage); }
// La ligne de l'accueil : une phrase, pas une carte.
function feteStrip(){ const f=feteOf(); return f?`<div id="feteStrip" class="fete-strip" style="--fc:${f.col};--fi:${f.ink}"><span aria-hidden="true">✦</span> ${esc(f.label)} <span aria-hidden="true">✦</span></div>`:''; }
