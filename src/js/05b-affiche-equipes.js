// ---------- L'affiche des équipes du jour (30/12/2026, demande de Wilfried) ----------
// Une affiche de combat, à poster dans le groupe dès que les équipes sont faites : un panneau en biais par équipe, à la couleur de sa chasuble,
// le capitaine en grand, l'effectif dessous, un éclat « VS » entre les panneaux. 1080 x 1350, le format portrait de WhatsApp.
// Dessin original : trames de points, lignes de vitesse, éclats. Aucun logo ni personnage emprunté. Le logo de l'association est posé entier, non recadré.
function tpHex(k){ const c=CHASUBLES.find(x=>x[0]===k); return c?c[2]:'#E97F4B'; }
function tpMix(h,t,a){ const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)); const A=p(h),B=p(t); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*a).toString(16).padStart(2,'0')).join(''); }
function tpLum(h){ const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255); return 0.2126*r+0.7152*g+0.0722*b; }
function tpTeams(sess){ return Object.entries(sess.teams||{}).map(([k,t])=>({k,name:t.name||k,color:t.color,captain:t.captain,players:(t.players||[]).filter(id=>S.players[id])})).filter(t=>t.players.length).slice(0,4); }
function tpBurst(x,cx,cy,r1,r2,n,rot){ x.beginPath(); for(let i=0;i<n*2;i++){ const a=rot+i*Math.PI/n, r=i%2?r2:r1; x[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r); } x.closePath(); }
function tpFit(x,txt,max,size,font){ let s=size; do{ x.font=font(s); if(x.measureText(txt).width<=max) break; s-=2; }while(s>14); return s; }
async function teamsPoster(sess){ await imgFonts(); const T=tpTeams(sess); if(T.length<2) return null; const W=1080,H=1350; const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); const FD='"Barlow Condensed", "Arial Narrow", Impact, sans-serif', FB='Barlow, system-ui, sans-serif'; const fd=(w,s)=>`italic ${w} ${s}px ${FD}`;
  const n=T.length, top=412, bot=H-150, lean=70; const RC=n>=4?74:n===3?92:112; const pw=W/n;
  x.fillStyle='#07090C'; x.fillRect(0,0,W,H);
  // les panneaux en biais, un par équipe
  const edge=i=>i*pw; const poly=i=>{ x.beginPath(); x.moveTo(edge(i)+lean*(i>0)-(i===0?40:0),top-60); x.lineTo(edge(i+1)+lean*(i<n-1)+(i===n-1?40:0),top-60); x.lineTo(edge(i+1)-lean*(i<n-1)+(i===n-1?40:0),bot+40); x.lineTo(edge(i)-lean*(i>0)-(i===0?40:0),bot+40); x.closePath(); };
  T.forEach((t,i)=>{ const col=tpHex(t.color), lum=tpLum(col); t.col=col; t.hot=lum<0.2?'#9AA3AF':col; t.ink=lum>0.6?'#0B0D10':'#FFFFFF';
    x.save(); poly(i); x.clip(); const g=x.createLinearGradient(0,top-60,0,bot+40); const base=lum<0.2?'#3A404B':col; g.addColorStop(0,tpMix(base,'#000000',0.18)); g.addColorStop(0.55,tpMix(base,'#000000',0.55)); g.addColorStop(1,tpMix(base,'#000000',0.86)); x.fillStyle=g; x.fillRect(edge(i)-120,top-60,pw+240,bot-top+120);
    // trame de points, plus dense vers le haut
    x.fillStyle=lum>0.6?'rgba(0,0,0,.10)':'rgba(255,255,255,.10)'; for(let yy=top-50;yy<top+470;yy+=22){ const r=Math.max(0,7*(1-(yy-top+50)/520)); for(let xx=edge(i)-100+((yy/22|0)%2)*11;xx<edge(i+1)+100;xx+=22){ x.beginPath(); x.arc(xx,yy,r,0,6.3); x.fill(); } }
    // lignes de vitesse
    x.strokeStyle=lum>0.6?'rgba(0,0,0,.10)':'rgba(255,255,255,.07)'; x.lineWidth=3; for(let k=0;k<9;k++){ const yy=top+120+k*118; x.beginPath(); x.moveTo(edge(i)-80,yy+40); x.lineTo(edge(i+1)+80,yy-40); x.stroke(); }
    x.restore(); });
  // les arêtes blanches entre panneaux
  for(let i=1;i<n;i++){ x.save(); x.beginPath(); x.moveTo(edge(i)+lean-7,top-60); x.lineTo(edge(i)+lean+7,top-60); x.lineTo(edge(i)-lean+7,bot+40); x.lineTo(edge(i)-lean-7,bot+40); x.closePath(); x.fillStyle='#F7F4EE'; x.shadowColor='rgba(255,255,255,.75)'; x.shadowBlur=26; x.fill(); x.restore(); }
  // l'en-tête
  const gh=x.createLinearGradient(0,0,0,top-40); gh.addColorStop(0,'#07090C'); gh.addColorStop(1,'#12151B'); x.fillStyle=gh; x.fillRect(0,0,W,top-60);
  x.save(); x.globalAlpha=.5; x.strokeStyle='#E97F4B'; x.lineWidth=2; for(let k=0;k<26;k++){ const a=-Math.PI/2+(k-12.5)*0.075; x.beginPath(); x.moveTo(W/2+Math.cos(a)*120,340+Math.sin(a)*120); x.lineTo(W/2+Math.cos(a)*900,340+Math.sin(a)*900); x.globalAlpha=.05+.05*(k%3); x.stroke(); } x.restore();
  const logo=await featImg('img/logo-hba.webp'); if(logo){ const lh=112, lw=lh*logo.width/logo.height; x.drawImage(logo,54,30,lw,lh); }
  x.textAlign='right'; x.textBaseline='alphabetic'; x.fillStyle='#E97F4B'; x.font=`800 26px ${FD}`; try{ x.letterSpacing='5px'; }catch(e){} x.fillText('HOOPS BASKET ASSOCIATION',W-54,66);
  const d=new Date(sess.date+'T12:00:00'); const dl=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).toUpperCase(); x.fillStyle='#C9D0DA'; x.font=`700 30px ${FD}`; try{ x.letterSpacing='3px'; }catch(e){} x.fillText(dl,W-54,104); x.fillStyle='#8B94A3'; x.font=`600 24px ${FD}`; x.fillText('HOOPS FACTORY · AUBERVILLIERS',W-54,136); try{ x.letterSpacing='0px'; }catch(e){}
  x.textAlign='center'; const title=n===2?'LE DUEL':'LE CHOC'; x.save(); x.translate(W/2,292); x.transform(1,0,-0.12,1,0,0); x.font=fd(800,150); x.lineJoin='round'; x.lineWidth=18; x.strokeStyle='#07090C'; x.strokeText(title,0,0); const gt=x.createLinearGradient(0,-120,0,10); gt.addColorStop(0,'#FFFFFF'); gt.addColorStop(1,'#FFD2AE'); x.fillStyle=gt; x.shadowColor='rgba(232,121,43,.85)'; x.shadowBlur=40; x.fillText(title,0,0); x.restore();
  x.fillStyle='#F7F4EE'; x.font=`800 34px ${FD}`; try{ x.letterSpacing='8px'; }catch(e){} x.fillText(`${n} ÉQUIPES · 1 TERRAIN · LE VAINQUEUR RESTE`,W/2,336); try{ x.letterSpacing='0px'; }catch(e){}
  // chaque équipe : nom, capitaine, effectif
  const photos=await Promise.all(T.map(t=>Promise.all(t.players.map(id=>S.players[id].photo?featImg(S.players[id].photo):null))));
  const face=(im,id,cx,cy,r,ring,rw)=>{ x.save(); x.beginPath(); x.arc(cx,cy,r+rw,0,6.3); x.fillStyle=ring; x.shadowColor='rgba(0,0,0,.55)'; x.shadowBlur=22; x.shadowOffsetY=8; x.fill(); x.restore(); x.save(); x.beginPath(); x.arc(cx,cy,r,0,6.3); x.clip(); if(im){ const s=Math.max(2*r/im.width,2*r/im.height); x.drawImage(im,cx-im.width*s/2,cy-im.height*s/2,im.width*s,im.height*s); } else { x.fillStyle='#1B1F26'; x.fillRect(cx-r,cy-r,2*r,2*r); x.fillStyle='#F4F1EA'; x.font=`800 ${Math.round(r*.8)}px ${FD}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(pname(id)||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),cx,cy+2); x.textBaseline='alphabetic'; } x.restore(); };
  T.forEach((t,i)=>{ const cx=edge(i)+pw/2, colW=pw-70; const cap=t.captain&&t.players.includes(t.captain)?t.captain:t.players[0]; const rest=t.players.filter(id=>id!==cap); const R=RC;
    // nom de l'équipe
    x.save(); x.translate(cx,top+34); x.transform(1,0,-0.12,1,0,0); x.textAlign='center'; const nm=String(t.name).toUpperCase(); const s=tpFit(x,nm,colW,n>=4?72:96,z=>fd(800,z)); x.font=fd(800,s); x.lineWidth=12; x.lineJoin='round'; x.strokeStyle='rgba(0,0,0,.55)'; x.strokeText(nm,0,0); x.fillStyle=t.ink==='#0B0D10'?'#0B0D10':'#FFFFFF'; x.fillText(nm,0,0); x.restore();
    // capitaine
    const cy=top+70+R+18; x.save(); x.globalAlpha=.9; tpBurst(x,cx,cy,R+44,R+20,14,i*0.3); x.fillStyle=tpMix(t.hot,'#FFFFFF',0.35); x.fill(); x.restore(); face(photos[i][t.players.indexOf(cap)],cap,cx,cy,R,'#F7F4EE',7);
    x.save(); x.translate(cx,cy+R+8); x.rotate(-0.05); const tg='CAPITAINE'; x.font=`800 ${n>=4?20:24}px ${FD}`; try{ x.letterSpacing='3px'; }catch(e){} const tw=x.measureText(tg).width+34; x.fillStyle='#07090C'; x.beginPath(); x.roundRect(-tw/2,-22,tw,40,8); x.fill(); x.fillStyle='#FFD23F'; x.textAlign='center'; x.fillText(tg,1,6); try{ x.letterSpacing='0px'; }catch(e){} x.restore();
    x.textAlign='center'; const cn=String(pname(cap)).toUpperCase(); const cs=tpFit(x,cn,colW,n>=4?44:56,z=>fd(800,z)); x.font=fd(800,cs); x.lineWidth=8; x.lineJoin='round'; x.strokeStyle='rgba(0,0,0,.6)'; x.strokeText(cn,cx,cy+R+82); x.fillStyle='#FFFFFF'; x.fillText(cn,cx,cy+R+82);
    // effectif
    const y0=cy+R+118, avail=bot-18-y0, rh=Math.min(n>=4?64:76,avail/Math.max(1,rest.length)), ar=Math.min(27,rh/2-5);
    rest.forEach((id,j)=>{ const yy=y0+j*rh+rh/2; const shift=-((yy-(top+bot)/2)/(bot-top))*lean*0.9; const lx=cx-colW/2+shift+8; x.fillStyle='rgba(0,0,0,.38)'; x.beginPath(); x.roundRect(lx,yy-rh/2+4,colW-16,rh-8,12); x.fill(); x.fillStyle=t.hot; x.fillRect(lx,yy-rh/2+4,6,rh-8);
      face(photos[i][t.players.indexOf(id)],id,lx+22+ar,yy,ar,t.hot,3); x.textAlign='left'; const nm2=String(pname(id)).toUpperCase(); const ms=tpFit(x,nm2,colW-16-(40+2*ar)-14,n>=4?28:34,z=>`700 ${z}px ${FD}`); x.font=`700 ${ms}px ${FD}`; x.fillStyle='#F7F4EE'; x.textBaseline='middle'; x.fillText(nm2,lx+34+2*ar,yy+2); x.textBaseline='alphabetic'; }); });
  // les éclats « VS »
  for(let i=1;i<n;i++){ const cx=edge(i)+lean*0.25, cy=top+70+RC+18; x.save(); x.translate(cx,cy); x.rotate(-0.12); x.shadowColor='rgba(0,0,0,.6)'; x.shadowBlur=24; x.shadowOffsetY=8; tpBurst(x,0,0,n>=4?62:78,n>=4?40:50,12,0.2); x.fillStyle='#07090C'; x.fill(); x.shadowColor='transparent'; tpBurst(x,0,0,n>=4?52:66,n>=4?34:43,12,0.2); x.fillStyle='#FFD23F'; x.fill(); x.fillStyle='#07090C'; x.textAlign='center'; x.textBaseline='middle'; x.font=fd(800,n>=4?46:58); x.fillText('VS',-2,4); x.restore(); }
  // le pied : le direct
  const gf=x.createLinearGradient(0,bot,0,H); gf.addColorStop(0,'#0B0D10'); gf.addColorStop(1,'#07090C'); x.fillStyle=gf; x.fillRect(0,bot+36,W,H-bot-36); x.fillStyle='#E97F4B'; x.fillRect(0,bot+36,W,6);
  x.textBaseline='alphabetic'; x.textAlign='left'; x.fillStyle='#F0535B'; x.beginPath(); x.arc(70,bot+92,11,0,6.3); x.fill(); x.fillStyle='#F7F4EE'; x.font=`800 44px ${FD}`; try{ x.letterSpacing='3px'; }catch(e){} x.fillText('SUIS LE DIRECT',96,bot+108); try{ x.letterSpacing='0px'; }catch(e){}
  x.textAlign='right'; x.fillStyle='#FFD2AE'; x.font=`700 30px ${FB}`; x.fillText('hoops-basket-asso.github.io/hba-hoops',W-54,bot+92); x.fillStyle='#8B94A3'; x.font=`500 22px ${FB}`; x.fillText('Scores et stats en temps réel · le lien est dans le message',W-54,bot+126);
  // grain léger
  x.save(); x.globalAlpha=.05; for(let k=0;k<2600;k++){ x.fillStyle=k%2?'#FFFFFF':'#000000'; x.fillRect((k*7919)%W,(k*104729)%H,2,2); } x.restore();
  return c; }
