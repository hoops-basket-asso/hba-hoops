// ---------- match engine (events are the source of truth) ----------
function matchKey(m){ let k=m.events.length+'|'+(m.winner||'')+'|'+(m.status||'')+'|'+(S.config.teamFoulLimit||6)+'|'+(m.foulRule||''); let acc=0; for(const e of m.events){ acc+=(e.t||0)+(e.edited||0)+(e.v||0)+(e.made?1:0); if(e.pid) acc+=e.pid.length; } return k+'|'+acc+'|'+JSON.stringify(m.lineup||{}); }
function matchState(m, sess){
  const mk=matchKey(m); if(m._memo&&m._memo.k===mk) return m._memo.st; const st=matchStateRaw(m,sess); m._memo={k:mk,st}; return st; }
function matchStateRaw(m, sess){
  const st={score:{},fouls:{},teamFouls:{},on:{},pm:{},pl:{},time:{},hasSubs:false,subsBy:{}};
  const since={}; for(const t of [m.home,m.away]){ st.score[t]=0; st.fouls[t]=0; st.teamFouls[t]=0; st.on[t]=[...(m.lineup[t]||[])]; st.on[t].forEach(x=>{ since[x]=0; }); }
  const lv=m.lvl!=null?m.lvl:richLvl(sess); const rich=lv>0, full=lv===2; const P = pid => st.pl[pid] || (st.pl[pid]={pts:0,fg2:0,fg3:0,fta:0,ftm:0,pf:0,tech:0,uns:0,pm:0,ast:0,onFor:0,onAg:0,a2:0,a3:0,k2:0,k3:0,orb:0,drb:0,stl:0,tov:0,blk:0});
  const other = t => t===m.home? m.away : m.home;
  for(const e of m.events){
    if(st.bonusFt){ Object.keys(st.bonusFt).forEach(bt=>{ const b=st.bonusFt[bt]; if(e.type==='pt'&&e.team!==bt&&b.got===0&&b.need===2&&Math.abs((e.t||0)-b.at)<=6000) b.need=1; else if((e.type==='pt'&&!(b.got===0&&Math.abs((e.t||0)-b.at)<=6000))||e.type==='out'){ st.bonus[bt]=false; delete st.bonusFt[bt]; } }); }
    if(e.type==='pt'){ st.score[e.team]+=e.v; const p=P(e.pid); p.pts+=e.v; if(e.v===3)p.fg3++; else p.fg2++; if(rich){ if(e.v===3){ p.a3++; p.k3++; } else { p.a2++; p.k2++; } } st.on[e.team].forEach(x=>{ const q=P(x); q.pm+=e.v; q.onFor+=e.v; }); st.on[other(e.team)].forEach(x=>{ const q=P(x); q.pm-=e.v; q.onAg+=e.v; }); }
    else if(e.type==='ft'){ const p=P(e.pid); p.fta++; if(e.made){ p.ftm++; p.pts++; st.score[e.team]++; st.on[e.team].forEach(x=>{ const q=P(x); q.pm+=1; q.onFor+=1; }); st.on[other(e.team)].forEach(x=>{ const q=P(x); q.pm-=1; q.onAg+=1; });} const ft=other(e.team); if(m.foulRule!=='continuous'&&st.bonus&&st.bonus[ft]&&st.bonusFt&&st.bonusFt[ft]){ const b=st.bonusFt[ft]; b.got++; if(b.got>=b.need){ st.bonus[ft]=false; delete st.bonusFt[ft]; } } }
    else if(e.type==='foul'){ P(e.pid).pf++; st.fouls[e.team]++; st.teamFouls[e.team]++; st.bonus=st.bonus||{}; const lim=(S.config.teamFoulLimit||6); if(m.foulRule==='continuous'){ st.bonus[e.team]=st.teamFouls[e.team]>=lim; } else { st.bonus[e.team]=false; if(st.teamFouls[e.team]>=lim){ st.teamFouls[e.team]=0; st.bonus[e.team]=true; let pi=m.events.indexOf(e)-1; while(pi>=0&&m.events[pi].type==='ast') pi--; const prev=m.events[pi]; const and1=prev&&prev.type==='pt'&&prev.team!==e.team&&Math.abs((e.t||0)-(prev.t||0))<=6000; st.bonusFt=st.bonusFt||{}; st.bonusFt[e.team]={need:and1?1:2,got:0,at:e.t||0}; } } }
    else if(e.type==='ast'){ P(e.pid).ast++; }
    else if(e.type==='miss'){ if(rich){ const p=P(e.pid); if(e.v===3) p.a3++; else p.a2++; } }
    else if(e.type==='reb'){ if(full){ const p=P(e.pid); if(e.off) p.orb++; else p.drb++; } }
    else if(e.type==='stl'){ if(full) P(e.pid).stl++; }
    else if(e.type==='blk'){ if(full) P(e.pid).blk++; }
    else if(e.type==='to'){ if(full) P(e.pid).tov++; }
    else if(e.type==='tech'){ P(e.pid).tech++; }
    else if(e.type==='uns'){ P(e.pid).uns++; }
    else if(e.type==='sub'){ const arr=st.on[e.team]; const i=arr.indexOf(e.out); if(i>=0) arr[i]=e.in; else arr.push(e.in); st.hasSubs=true; st.subsBy[e.team]=(st.subsBy[e.team]||0)+1; const el=e.el||0; if(since[e.out]!=null){ st.time[e.out]=(st.time[e.out]||0)+Math.max(0,el-since[e.out]); delete since[e.out]; } since[e.in]=el; }
  }
  st.dur=Math.max(1,m.status==='done'?(m.elapsedMs||0):elapsed(m)); for(const [pid,el0] of Object.entries(since)){ st.time[pid]=(st.time[pid]||0)+Math.max(0,st.dur-el0); }
  return st;
}
function elapsed(m){ return (m.elapsedMs||0) + (m.running&&m.startedAt? Date.now()-m.startedAt : 0); }
function remaining(m){ return Math.max(0, (S.config.minutes||10)*60000 - elapsed(m)); }
function mmss(ms){ const s=Math.ceil(ms/1000); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }

// ---------- aggregation ----------
S._cache={stats:{},badges:{}};
function sigOf(s){ let n=0; for(const m of s.matches) n+=m.events.length; return (s.updatedAt||0)+'|'+s.matches.length+'|'+n+'|'+s.status; }
function sessionStats(sess){ const c=S._cache.stats[sess.id]; const sig=sigOf(sess); if(c&&c.sig===sig) return c.v; const v=sessionStatsRaw(sess); S._cache.stats[sess.id]={sig,v}; return v; }
function sessionStatsRaw(sess){
  const teams={}; TEAMS.forEach(t=>{ if(sess.teams&&sess.teams[t]&&sess.teams[t].players.length) teams[t]={w:0,l:0,pf:0,pa:0}; });
  const pl={};
  const P = id => pl[id] || (pl[id]={id,gp:0,gpApprox:0,w:0,pts:0,fg2:0,fg3:0,fta:0,ftm:0,pf:0,tech:0,uns:0,pm:0,ast:0,imp:0,nImp:0,min:0,chp:0,tp:0,onPm:0,onT:0,offPm:0,offT:0,tPts:0,tAst:0,tGp:0,gMin:0,wMin:0,onFor:0,onAg:0,offAg:0,gpF:0,gpR:0});
  let done=0;
  for(const m of sess.matches){
    if(m.status!=='done') continue; done++;
    const st=matchState(m,sess);
    for(const t of [m.home,m.away]){ const o=t===m.home?m.away:m.home; if(!teams[t]) continue; teams[t].pf+=st.score[t]; teams[t].pa+=st.score[o]; if(m.winner===t) teams[t].w++; else teams[t].l++;
      const roster=(m.roster&&m.roster[t===m.home?'home':'away'])||sess.teams[t].players||[]; const tracked=!!st.subsBy[t]||!!m.fiveOk; for(const pid of roster){ if(tracked&&!(st.time[pid]>0)) continue; const p=P(pid); p.gp++; { const lv0=matchLvl(m,sess); if(lv0===2) p.gpF++; /* match joué et suivi en saisie complète */ if(lv0>=1) p.gpR++; /* match joué où les tirs sont notés */ } if(m.winner===t)p.w++; if(!tracked) p.gpApprox=(p.gpApprox||0)+1; const share=tracked&&st.dur?Math.min(1,(st.time[pid]||0)/st.dur):1; if(tracked){ p.min+=(st.time[pid]||0); const sp=st.pl[pid]||{}; p.tPts+=sp.pts||0; p.tAst+=sp.ast||0; p.onFor+=sp.onFor||0; p.onAg+=sp.onAg||0; p.tGp++; p.gMin+=share; if(m.winner===t) p.wMin+=share; p.t3=(p.t3||0)+(sp.fg3||0); } /* minutes jouées en saisie complète (trophées défenseur et rebondeur) ; match complet non chronométré : sa durée entière */ if(matchLvl(m,sess)===2){ p.minF=(p.minF||0)+(tracked?(st.time[pid]||0):(st.dur||0)); /* ses ballons joués en saisie complète, pour le soin du ballon */ const q=st.pl[pid]||{}; p.astF=(p.astF||0)+(q.ast||0); p.fgaF=(p.fgaF||0)+(q.a2||0)+(q.a3||0); p.ftaF=(p.ftaF||0)+(q.fta||0); } p.chp+=(m.winner===t?2:1)*share; p.tp+=st.score[t]; }
      if(tracked&&st.dur>0){ const margin=st.score[t]-st.score[o]; for(const pid of roster){ const tm0=st.time[pid]||0; const sp0=st.pl[pid]||{}; const pm0=tm0>0?(sp0.pm||0):0, ag0=tm0>0?(sp0.onAg||0):0; const p0=P(pid); p0.onPm+=pm0; p0.onT+=tm0; p0.offPm+=margin-pm0; p0.offT+=Math.max(0,st.dur-tm0); p0.offAg+=st.score[o]-ag0; } }
      if(st.hasSubs){ const margin=st.score[t]-st.score[o];
        for(const pid of roster){ const tm=st.time[pid]||0; if(tm<15000||tm>st.dur-15000) continue; const x=st.pl[pid]||{pm:0}; const p=P(pid); p.imp=(p.imp||0)+((x.pm||0)-margin*tm/st.dur); p.nImp=(p.nImp||0)+1; } } }
    for(const [pid,x] of Object.entries(st.pl)){ const p=P(pid); for(const k of ['pts','fg2','fg3','fta','ftm','pf','tech','uns','pm','ast','a2','a3','k2','k3','orb','drb','stl','tov','blk']) p[k]=(p[k]||0)+(x[k]||0); }
  }
  return {teams,pl,done,players:(sess.present&&sess.present.length)||Object.keys(pl).length};
}
const POS=[['M','Meneur'],['A','Arrière'],['AI','Ailier'],['AF','Ailier fort'],['P','Pivot'],['poly','Polyvalent']]; const posLabel=k=>(POS.find(x=>x[0]===k)||[])[1]||'';
const MVP_W={ast:1.5,w:1,imp:0.5,pf:1,tech:3};
// Impact « sur le terrain / sur le banc » : écart de points de l'équipe par 10 min quand il joue, moins le même écart quand il est assis.
// Mesurable seulement s'il a assez de minutes des deux côtés : en dessous, un seul panier fait basculer le chiffre.
const IMP_MIN={on:60,off:60}, IMP_AWARD={on:150,off:90};
function impPerMatch(r){ if(!r||!(r.onT>0)||!(r.offT>0)) return null; return 600000*(r.onPm/r.onT-r.offPm/r.offT); }
function impOk(r,t=IMP_MIN){ return !!r&&(r.onT||0)>=t.on*60000&&(r.offT||0)>=t.off*60000; }
function impLabel(r){ const v=impPerMatch(r); if(v==null) return '–'; return (v>0?'+':'')+(Math.round(v*10)/10).toLocaleString('fr-FR')+(impOk(r)?'':' ≈'); }
function mvpScore(r){ return (r.pts||0)+MVP_W.ast*(r.ast||0)+MVP_W.w*(r.w||0)+MVP_W.imp*(r.imp||0)-MVP_W.pf*(r.pf||0)-MVP_W.tech*((r.tech||0)+(r.uns||0)); }
const MIN_DAY=3;
function seasonMin(rows){ const mx=Math.max(0,...rows.map(r=>r.gp||0)); return Math.min(10,Math.max(3,Math.round(mx/2))); }
function perM(r,k){ return r.gp?(r[k]||0)/r.gp:0; }
function fmt1(v){ return (Math.round(v*10)/10).toLocaleString('fr-FR'); }
function fmtN(v){ return (Math.round(v*10)/10).toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1}); } // une note s'écrit toujours avec une décimale (8,0)
// Note sur 10, la même partout. 4 composantes, chacune ramenée au meilleur de la période (= 10) :
// 35 % attaque (points + 1,5 × passes, par 10 minutes jouées ; par match si moins de 30 min chronométrées) · 25 % poids dans son équipe (points produits = points + 1,5 × passes, rapportés aux points de l'équipe, séance par séance)
// 15 % victoires (% de matchs gagnés) · 25 % régularité (dimanches présents) · − 2 × (techniques + antisportives) / matchs joués
// Sur une séance : totaux du jour (points, passes, victoires) ; sur un mois ou la saison : moyennes par match.
const NOTE_W={att:0.35,team:0.25,win:0.15,reg:0.25,tech:2};
// Sur la saison ou un mois, l'attaque pèse 40 % et mêle deux choses : le volume (total de points + 1,5 × passes, 25 %) et l'efficacité (la même chose pour 10 minutes jouées, 15 %).
// 29/12/2026 (décision de Wilfried) : le poids dans l'équipe passe de 20 % à 10 % et les victoires de 15 % à 25 % (jour : 25 % -> 15 % et 15 % -> 25 %).
// Le poids dans l'équipe départage deux joueurs qui produisent autant ; il ne doit plus passer devant celui qui fait gagner son équipe.
const NOTE_S={vol:0.20,eff:0.15,team:0.10,def:0.10,win:0.25,reg:0.20};
const NOTE_D={att:0.35,team:0.15,def:0.10,win:0.25,reg:0.15}; // une séance : la régularité vaut 10 pour tout le monde, la défense prend 10 % sur elle
function shareOf(r){ return r.nShare?r.shareSum/r.nShare:(r.tp?((r.pts||0)+1.5*(r.ast||0))/r.tp:0); }
// Défense = points encaissés par son équipe pour 10 minutes pendant qu'il est sur le terrain (matchs chronométrés). Plus c'est bas, mieux c'est.
// Dans la note, le chiffre est « prudent » : on le rapproche de la moyenne tant que le joueur a peu de minutes (DEF_K minutes fictives à la moyenne),
// pour qu'un bon dimanche isolé ne pèse pas autant que dix.
const DEF_K={day:20,season:120}, DEF_MIN=60;
function defRate(r){ return (r.min||0)>0?(r.onAg||0)/(r.min/600000):null; }
function defOff(r){ return (r.offT||0)>0?(r.offAg||0)/(r.offT/600000):null; }
function defOk(r,min=DEF_MIN){ return (r.min||0)>=min*60000; }
function defLabel(r,min){ const v=defRate(r); return v==null?'–':fmtN(v)+(defOk(r,min)?'':' ≈'); }
// Jeu sans ballon (29/12/2026) : rebonds + interceptions + contres par match suivi en saisie complète. Demande des intérieurs, qui ont moins le ballon.
// Sa part vaut NOTE_H quand tous les matchs de la période sont suivis en complet, et elle est proportionnelle à la part de matchs suivis sinon
// (38 % de matchs suivis = 5,7 %). Elle est prise sur l'attaque et le poids dans l'équipe, au prorata. Sans match suivi, rien ne change.
// Chiffre prudent, comme la défense : ramené vers la moyenne tant que le joueur a peu de matchs suivis (HUSTLE_K matchs fictifs à la moyenne).
// Les balles perdues n'entrent pas dans la note.
// Adresse (29/12/2026, décision de Wilfried) : points marqués par tir tenté, sur les matchs où les tirs sont notés (niveau Tirs ou Complet).
// Elle fait partie de l'attaque : NOTE_AD de la note quand tous les matchs sont suivis, au prorata sinon, pris sur le total de points et passes.
// Chiffre prudent : ADR_K tirs fictifs à la moyenne du groupe, pour qu'un mois à 25 tirs ne se joue pas sur un panier.
// Jamais dans la note du jour : dix tirs ne disent rien.
const NOTE_AD=0.10, ADR_K=30;
function adrPts(r){ return 2*(r.k2||0)+3*(r.k3||0); }
function adrAtt(r){ return (r.a2||0)+(r.a3||0); }
const NOTE_H=0.15, HUSTLE_K={day:3,season:10};
function hustle(r){ return (r.orb||0)+(r.drb||0)+(r.stl||0)+(r.blk||0); }
const NOTE_MIN=30;
// Soin du ballon (02/01/2027, décision de Wilfried : « il faut récompenser les joueurs qui prennent soin du ballon »).
// Mesure : ses balles perdues rapportées à tous les ballons qu'il joue en saisie complète (tirs + 0,44 × lancers + passes décisives + balles perdues). Celui qui joue beaucoup et perd peu est bien noté ;
// celui qui touche peu le ballon n'est ni puni ni récompensé (chiffre prudent : CARE_K ballons fictifs à la moyenne du groupe). Le n°1 est celui qui en perd le moins.
// Sa part remplace, match suivi par match suivi, la défense collective (points encaissés par l'équipe), le chiffre le moins fiable de la note : il mesure cinq joueurs, pas un.
// À saison entièrement suivie : victoires 25 %, attaque 23 %, régularité 20 %, défense et rebond 15 % (l'ancien « jeu sans ballon »), soin du ballon 10 %, poids dans l'équipe 7 %.
// Simulé au 27/12/2026 : aucun des six premiers ne change de place, aucune note ne bouge de plus de 0,2 point.
const CARE_K={day:8,season:20};
const careUse=r=>(r.fgaF||0)+0.44*(r.ftaF||0)+(r.astF||0)+(r.tov||0); // minutes chronométrées minimum pour noter l'attaque à la minute ; en dessous, on revient au calcul par match
function att10(r,avgMin){ return (r.min||0)>=NOTE_MIN*60000?((r.tPts||0)+1.5*(r.tAst||0))/(r.min/600000):((r.pts||0)+1.5*(r.ast||0))/Math.max(1,r.gp)*10/avgMin; }
function winMin(r){ return (r.gMin||0)>=2?r.wMin/r.gMin:(r.w||0)/Math.max(1,r.gp); }
// o.regFull : la présence est acquise (note du mois : il faut déjà 60 % des dimanches pour concourir, une absence ne retire plus rien).
function noteParts(rows,nSess,o){ const ok=rows.filter(r=>r.gp>0); const day=nSess<=1; const tg=ok.reduce((a,r)=>a+(r.tGp||0),0), tm=ok.reduce((a,r)=>a+(r.min||0),0); const avgMin=tg&&tm?tm/tg/60000:7;
  const att=r=>day?((r.pts||0)+1.5*(r.ast||0)):att10(r,avgMin), win=r=>day?(r.w||0):winMin(r), regFull=!!(o&&o.regFull), reg=r=>nSess>1&&!regFull?Math.min(1,(r.sessions||1)/nSess):1;
  const vol=r=>(r.pts||0)+1.5*(r.ast||0); const mx=f=>Math.max(1e-9,...ok.map(f)); const mA=mx(att), mV=mx(vol), mT=mx(shareOf), mW=mx(win); const out={}; const wA=NOTE_S.vol+NOTE_S.eff;
  // défense prudente : moyenne de la période, puis chaque joueur ramené vers elle selon ses minutes ; le meilleur vaut 10
  const tAg=ok.reduce((a,r)=>a+(r.onAg||0),0), tMin=ok.reduce((a,r)=>a+(r.min||0),0)/600000; const dAvg=tMin>0?tAg/tMin:0; const K=(day?DEF_K.day:DEF_K.season)/10;
  const dAdj=r=>dAvg>0?((r.onAg||0)+K*dAvg)/((r.min||0)/600000+K):1; const dBest=Math.min(...ok.map(dAdj));
  const tF=ok.reduce((a,r)=>a+(r.gpF||0),0), tG=ok.reduce((a,r)=>a+(r.gp||0),0); const cov=tG?Math.min(1,tF/tG):0; const hW=NOTE_H*cov; const kH=1-hW/((day?NOTE_D.att:wA)+(day?NOTE_D.team:NOTE_S.team)); const hAvg=tF?ok.reduce((a,r)=>a+hustle(r),0)/tF:0; const KH=day?HUSTLE_K.day:HUSTLE_K.season;
  const hAdj=r=>(hustle(r)+KH*hAvg)/((r.gpF||0)+KH); const hBest=hW>0?Math.max(1e-9,...ok.map(hAdj)):1;
  const dTot=day?NOTE_D.def:NOTE_S.def, cW=dTot*cov, dW=dTot-cW; const tU=ok.reduce((a,r)=>a+careUse(r),0), cAvg=tU?ok.reduce((a,r)=>a+(r.tov||0),0)/tU:0; const KC=day?CARE_K.day:CARE_K.season; const cAdj=r=>((r.tov||0)+KC*cAvg)/(careUse(r)+KC); const cOn=cW>0&&cAvg>0; const cBest=cOn?Math.min(...ok.map(cAdj)):1;
  const tR=ok.reduce((a,r)=>a+(r.gpR||0),0), tSh=ok.reduce((a,r)=>a+adrAtt(r),0); const covR=!day&&tG&&tSh?Math.min(1,tR/tG):0; const aW=NOTE_AD*covR; const sAvg=tSh?ok.reduce((a,r)=>a+adrPts(r),0)/tSh:0;
  const sAdj=r=>(adrPts(r)+ADR_K*sAvg)/(adrAtt(r)+ADR_K); const sBest=aW>0?Math.max(1e-9,...ok.map(sAdj)):1;
  ok.forEach(r=>{ const E=10*att(r)/mA, V=10*vol(r)/mV, Ad=aW>0?10*sAdj(r)/sBest:10, A=day?E:((NOTE_S.vol-aW)*V+NOTE_S.eff*E+aW*Ad)/wA, T=10*shareOf(r)/mT, Wn=10*win(r)/mW, R=10*reg(r), D=dAvg>0?10*dBest/dAdj(r):10, Hs=hW>0?10*hAdj(r)/hBest:10, C=cOn?10*cBest/cAdj(r):10; const pen=NOTE_W.tech*((r.tech||0)+(r.uns||0))/r.gp;
    out[r.id]={A,T,W:Wn,R,E,V,D,H:Hs,C,Ad,x:{cW,dW,care:cOn?cAdj(r):null,careBest:cOn?cBest:null,careTov:r.tov||0,careUse:careUse(r),day,regFull,aW,covR,adr:aW>0?sAdj(r):null,adrBest:aW>0?sBest:null,adrK:(r.k2||0)+(r.k3||0),adrA:adrAtt(r),hW,kH,cov,hAdj:hW>0?hAdj(r):null,hBest:hW>0?hBest:null,hRaw:hustle(r),gpF:r.gpF||0,att:att(r),mA,vol:vol(r),mV,share:shareOf(r),mT,win:win(r),mW,dAdj:dAvg>0?dAdj(r):null,dBest:dAvg>0?dBest:null,pen,perMin:(r.min||0)>=NOTE_MIN*60000},note:Math.max(0,day?kH*(NOTE_D.att*A+NOTE_D.team*T)+hW*Hs+cW*C+dW*D+NOTE_D.win*Wn+NOTE_D.reg*R-pen:kH*(wA*A+NOTE_S.team*T)+hW*Hs+cW*C+dW*D+NOTE_S.win*Wn+NOTE_S.reg*R-pen)}; }); return out; }
// Niveau de la note : un mot doux pour le joueur lui-même, une pastille seule dans les classements publics (le calcul ne change pas).
const NOTE_LV=[[8.5,'Énorme','lv5'],[7,'Très bon','lv4'],[5.5,'Solide','lv3'],[4,'Correct','lv2'],[0,'En rodage','lv1']];
function noteLv(v){ return v==null||isNaN(v)?null:NOTE_LV.find(x=>v>=x[0]); }
function lvDot(v){ const l=noteLv(v); return l?`<i class="lvd ${l[2]}" title="${l[1]}" role="img" aria-label="niveau ${l[1]}"></i>`:''; }
function lvWord(v){ const l=noteLv(v); return l?`<span class="nlw ${l[2]}"><i class="lvd ${l[2]}"></i>${l[1]}</span>`:''; }
function noteLabel(v){ return fmtN(v)+'/10'; }
function notePick(rows,nSess,minGp){ const el=rows.filter(r=>r.gp>=minGp); if(!el.length) return null; const N=noteParts(el,nSess); return el.map(r=>({r,v:N[r.id].note,parts:N[r.id]})).sort((a,b)=>b.v-a.v||b.r.pts-a.r.pts)[0]; }
function mvpPickPM(rows,minGp){ const n=Math.max(1,...rows.map(r=>r.sessions||1)); return notePick(rows,n,minGp); }
// récompenses avec seuils : 'day' = séance (3 matchs), 'season' = cumul (10 matchs, ou la moitié du maximum en début de saison)
function leaders(rows,scope,sess){ const min=scope==='day'?MIN_DAY:seasonMin(rows); const ok=rows.filter(r=>(r.gp||0)>=min); const best=(f,cond)=>{ const c=ok.filter(r=>!cond||cond(r)); return c.length?[...c].sort((a,b)=>f(b)-f(a))[0]:null; };
  const o={min,n:ok.length};
  o.mvp=scope==='day'?mvpOf(sess,ok):mvpPickPM(ok,min);
  o.scorer=best(r=>perM(r,'pts'),r=>r.pts>0); o.passer=best(r=>perM(r,'ast'),r=>(r.ast||0)>=(scope==='day'?3:10)); o.sniper=best(r=>r.fg3,r=>r.fg3>0);
  o.impact=scope==='day'?null:best(r=>impPerMatch(r),r=>impOk(r)&&impPerMatch(r)>0);
  o.ft=best(r=>pct(r.ftm,r.fta),r=>r.fta>=(scope==='day'?6:15));
  o.clean=best(r=>-perM(r,'pf')-3*((r.tech||0)+(r.uns||0)),r=>!(r.tech||r.uns)); o.win=best(r=>pct(r.w,r.gp),r=>r.gp>=(scope==='day'?4:min));
  o.tech=rows.reduce((a,r)=>a+(r.tech||0),0); o.uns=rows.reduce((a,r)=>a+(r.uns||0),0);
  return o; }
// MVP officiel : s.mvp = id du joueur annoncé le jour même. Une correction de données faite ensuite ne retire pas le titre ; la note, elle, reste calculée.
// Un MVP du jour annoncé au groupe ne change plus, même quand la formule de la note évolue (29/12/2026, passage au jeu sans ballon).
// Le bureau fige un MVP depuis la séance (s.mvp). Les dimanches annoncés avant ce verrou, ou pas encore figés ce jour-là, le sont ici, par date.
const MVP_LOCK0={'2026-10-11':'p07','2026-10-18':'p11','2026-11-01':'m658dqos9p','2026-11-08':'m658dqos9p','2026-11-15':'p26','2026-12-27':'p38'};
function mvpOf(s,rows,minGp){ const p=mvpPick(rows,minGp); const id=s&&(s.mvp||(s.mvp===undefined&&s.status==='closed'&&!s.demoTable?MVP_LOCK0[s.date]:null)); if(!id) return p; const r=rows.find(x=>x.id===id); if(!r) return p; const mg=minGp!=null?minGp:Math.min(MIN_DAY,Math.max(1,...rows.map(x=>x.gp||0))); const el=rows.filter(x=>x.gp>=mg); const N=noteParts(el.includes(r)?el:[...el,r],1); return {r,v:(N[r.id]||{}).note||0,parts:N[r.id],official:true}; }
function mvpPick(rows,minGp){ const mg=minGp!=null?minGp:Math.min(MIN_DAY,Math.max(1,...rows.map(r=>r.gp||0))); return notePick(rows,1,mg); }
function aggregate(sessions){
  const pl={}; const P = id => pl[id] || (pl[id]={id,sessions:0,gp:0,gpApprox:0,w:0,pts:0,fg2:0,fg3:0,fta:0,ftm:0,pf:0,tech:0,uns:0,pm:0,ast:0,imp:0,nImp:0,min:0,chp:0,shareSum:0,nShare:0,onPm:0,onT:0,offPm:0,offT:0,tPts:0,tAst:0,tGp:0,gMin:0,wMin:0,onFor:0,onAg:0,offAg:0});
  let matches=0;
  for(const s of sessions){ const ss=sessionStats(s); matches+=ss.done; for(const [pid,x] of Object.entries(ss.pl)){ const p=P(pid); p.sessions++; if(sessFull(s)) p.sessR=(p.sessR||0)+1; /* dimanches où il a joué au moins un match suivi en complet : la base des rebonds par dimanche */ if((x.gpF||0)>0) p.sessF=(p.sessF||0)+1; for(const k of ['gp','gpF','gpR','gpApprox','w','pts','fg2','fg3','fta','ftm','pf','tech','uns','pm','ast','imp','nImp','min','chp','onPm','onT','offPm','offT','tPts','tAst','tGp','gMin','wMin','onFor','onAg','offAg','a2','a3','k2','k3','orb','drb','stl','tov','blk','t3','minF','astF','fgaF','ftaF']) p[k]=(p[k]||0)+(x[k]||0); if(x.gp){ p.shareSum+=x.tp?((x.pts||0)+1.5*(x.ast||0))/x.tp:0; p.nShare++; } } }
  return {pl:Object.values(pl),matches,sessions:sessions.length};
}
function inStats(s){ return !!s&&(s.status==='closed'||s.status==='live')&&!s.excluded; }
function statsSessions(){ return Object.values(S.sessions).filter(inStats).sort((a,b)=>a.date<b.date?1:-1); }
function periodSessions(){
  const all=statsSessions();
  if(!all.length) return [];
  const ref = S.sid && S.sessions[S.sid] ? S.sessions[S.sid] : all[0];
  const d=new Date(ref.date+'T12:00:00');
  if(S.period==='session') return inStats(ref)?[ref]:[];
  if(!['month','quarter','all'].includes(S.period)){ const b=seasonBounds(); return all.filter(s=>s.date>=b.start&&s.date<b.end); }
  if(S.period==='month'){ const k=ref.date.slice(0,7); return all.filter(s=>s.date.slice(0,7)===k); }
  if(S.period==='quarter'){ const q=Math.floor(d.getMonth()/3); return all.filter(s=>{const x=new Date(s.date+'T12:00:00'); return x.getFullYear()===d.getFullYear()&&Math.floor(x.getMonth()/3)===q;}); }
  if(S.period==='season'){ const ss=S.config.seasonStart||'2026-09-01'; const start = ref.date>=ss? ss : (String(d.getFullYear()-1)+ss.slice(4)); const end=String(new Date(start+'T12:00:00').getFullYear()+1)+start.slice(4); return all.filter(s=>s.date>=start&&s.date<end); }
  return all;
}
function seasonBounds(dateIso){ const ss=S.config.seasonStart||'2026-09-01'; const d=dateIso||today(); const y=+d.slice(0,4); const start = d>=String(y)+ss.slice(4) ? String(y)+ss.slice(4) : String(y-1)+ss.slice(4); return {start, end:String(+start.slice(0,4)+1)+start.slice(4)}; }
function playerSanctions(pid,seasonOnly){ const b=seasonBounds(); return Object.values(S.sanctions).filter(x=>x.pid===pid&&(!seasonOnly||(x.date>=b.start&&x.date<b.end))).sort((a,b)=>a.date<b.date?1:-1); }
function sanctionStatus(pid){ const all=playerSanctions(pid,true); const grave=all.filter(x=>x.cat!=='A'&&x.cat!=='D'); const susp=all.find(x=>x.until&&x.until>=today()); const fineDue=Object.values(S.sanctions).filter(x=>x.pid===pid&&x.fine&&!x.finePaid); const byType={}; all.forEach(x=>byType[x.type]=(byType[x.type]||0)+1);
  let level=0, msg=''; if(grave.length>=3){ level=2; msg='3 sanctions graves cette saison : radiation prévue par le règlement'; } else if(grave.length===2){ level=1; msg='2 sanctions graves cette saison : la prochaine = radiation'; }
  return {all,grave:grave.length,susp,fineDue,blocked:!!susp||fineDue.length>0,byType,level,msg}; }
function attendance(pid){ return Object.values(S.sessions).filter(s=>s.status!=='setup'&&((s.present&&s.present.includes(pid))||TEAMS.some(t=>s.teams&&s.teams[t]&&s.teams[t].players.includes(pid)))).sort((a,b)=>a.date<b.date?1:-1); }
// Règlement, art. 4 : le bureau décide dans les 7 jours qui suivent la séance. On affiche l'échéance sur chaque incident ouvert.
const INC_DAYS=7;
function incDeadline(i){ try{ const d=new Date(i.date+'T12:00:00'); d.setDate(d.getDate()+INC_DAYS); const iso=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10); const left=Math.round((d-new Date(today()+'T12:00:00'))/864e5); return `<div class="small incdl" style="margin-top:4px;${left<0?'color:var(--bad);font-weight:700':left<=2?'color:var(--warn);font-weight:700':'color:var(--muted)'}">${left<0?'⏰ Délai de 7 jours dépassé de '+(-left)+' jour'+(left<-1?'s':''):left===0?'⏰ À décider aujourd\'hui':'À décider avant le '+esc(fmtShort(iso))+' · il reste '+left+' jour'+(left>1?'s':'')}</div>`; }catch(e){ return ''; } }
function openIncidents(){ const out=[]; Object.values(S.sessions).forEach(s=>(s.incidents||[]).forEach(i=>{ if(i.status==='open') out.push({...i,sid:s.id,date:s.date}); })); return out.sort((a,b)=>b.t-a.t); }
function findIncident(iid){ for(const s of Object.values(S.sessions)){ const i=(s.incidents||[]).find(x=>x.id===iid); if(i) return {s,i}; } return null; }
const pname = id => (S.players[id]&&S.players[id].name) || (S.demo&&DEMO.players[id]&&DEMO.players[id].name) || '?';
// pfirst : prénom seul (avec l'initiale si un autre joueur actif a le même prénom) — pour la table de marque, où il faut aller vite
const pfirstRaw = p => { const n=(p.name||'').replace(/\s*\(.*\)\s*/,'').trim(); const parts=n.split(/\s+/); return parts.length>1&&/^[A-ZÀ-Ý]{1,3}\.?$/.test(parts[parts.length-1])?parts.slice(0,-1).join(' '):n; };
const pfirst = id => { const p=S.players[id]; if(!p) return pname(id); const f=pfirstRaw(p); const dup=Object.values(S.players).some(q=>q.id!==id&&q.active!==false&&pfirstRaw(q).toLowerCase()===f.toLowerCase()); return dup?(p.name||'').replace(/\s*\(.*\)\s*/,'').trim():f; };
// pshort : prénom + (surnom). Si le surnom contient déjà le prénom (« Michel Jordan »), le surnom suffit.
const pshort = id => { const p=S.players[id]; if(!p) return pname(id); const f=pfirst(id); const nk=(p.nick||'').trim(); if(!nk) return f; const base=pfirstRaw(p).toLowerCase(); return nk.toLowerCase().includes(base)?nk:f+' ('+nk+')'; };
const narrow = () => window.innerWidth<=480;
const wide = () => window.innerWidth>=1200;
/* Tablette tenue en paysage (900 à 1199 px de large) : pendant la saisie, la page est dessinée sur 1200 px et réduite à l'écran, pour avoir la table en trois colonnes comme sur PC. Partout ailleurs, et en portrait, rien ne change. */
function tabletFit(){ try{ const mv=document.querySelector('meta[name=viewport]'); if(!mv) return; const sw=Math.max(screen.width,screen.height), sh=Math.min(screen.width,screen.height); const land=window.matchMedia('(orientation: landscape)').matches; const touch=window.matchMedia('(pointer: coarse)').matches; const want=touch&&land&&sw>=900&&sw<1200&&sh>=560&&S.view==='live'; const c=want?'width=1200,viewport-fit=cover':'width=device-width,initial-scale=1,viewport-fit=cover'; if(S._vp!==c){ S._vp=c; mv.setAttribute('content',c); } }catch(e){} }
// la table sur grand écran : on agrandit tout pour occuper la fenêtre (base 1366 × 740), sans jamais rétrécir
const lvZoom = () => wide()?Math.round(100*Math.max(1,Math.min(2,window.innerWidth/1366,window.innerHeight/740)))/100:1;
