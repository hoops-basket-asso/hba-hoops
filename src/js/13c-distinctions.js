// ---------- distinctions statistiques de la saison ----------
// Un classement d'honneur, sans trophée ni médaille (les trophées officiels restent ceux de AWARDS).
// Chaque distinction a un volume minimum, et ne s'ouvre que lorsque HON_OPEN joueurs réguliers l'atteignent : en dessous, un seul tir ferait changer le nom.
// « Régulier » = le même quota de présence que les trophées (AW_PRES). Les chiffres viennent des matchs suivis en complet, comme le profil.
const HON_OPEN=5, HON_REB_MIN=10;
const HON=[
  {k:'adr',icon:'🎯',name:'Le plus adroit',what:'tirs tentés',min:30,ma:(r,z)=>[r.fg2+r.fg3,r.a2+r.a3]},
  {k:'adr3',icon:'🏹',name:'Le plus adroit à 3 points',what:'tirs à 3 points',min:20,ma:(r,z)=>[r.fg3,r.a3]},
  {k:'paint',icon:'🧱',name:'Le plus adroit dans la raquette',what:'tirs dans la raquette',min:15,ma:(r,z)=>z.r},
  {k:'mid',icon:'📐',name:'Le plus adroit à mi-distance',what:'tirs à mi-distance',min:15,ma:(r,z)=>z.m},
  {k:'reb',icon:'🪣',name:'Meilleur rebondeur',what:'matchs suivis en complet',min:HON_REB_MIN,reb:true}];
function seasonHonors(){ const sess=seasonLadderSessions(); const sig='hon|'+sess.map(x=>sigOf(x)).join(';'); if(S._hon&&S._hon.sig===sig) return S._hon; const n=sess.length; const R=profRaw(sess); const pres={}; aggregate(sess).pl.forEach(r=>pres[r.id]=r.sessions||0); const minPres=Math.ceil(n*AW_PRES);
  const ids=Object.keys(R).filter(id=>S.players[id]&&(pres[id]||0)>=minPres); const Z={}; ids.forEach(id=>Z[id]=zoneStats(sess,id).z);
  const list=HON.map(h=>{ let c; if(h.reb) c=ids.filter(id=>R[id].gp>=h.min&&R[id].ms>0).map(id=>{ const r=R[id], t=r.orb+r.drb; return {pid:id,v:per10(t,r.ms),a:t,value:`${fmt1(per10(t,r.ms))} rebonds pour 10 min (${t} en ${r.gp} matchs)`}; });
    else c=ids.map(id=>{ const [m,a]=h.ma(R[id],Z[id]); return {pid:id,m,a}; }).filter(x=>x.a>=h.min).map(x=>({...x,v:x.m/x.a,value:`${Math.round(100*x.m/x.a)} % · ${x.m} sur ${x.a}`}));
    c.sort((a,b)=>b.v-a.v||b.a-a.a); return {...h,n:c.length,open:c.length>=HON_OPEN,top:c.slice(0,3)}; });
  return S._hon={sig,n,minPres,list}; }
function honorsCard(){ const H=seasonHonors(); if(H.n<2) return ''; const pl=(k,w)=>k+' '+w+(k>1?'s':'');
  return `<div class="card" id="honorsCard"><h2>Distinctions <span class="muted" style="font-size:16px;font-family:var(--body);font-weight:500">de la saison</span></h2><p class="muted small" style="margin-top:-4px">Sans trophée ni médaille. Calculées sur les matchs suivis en complet, pour les joueurs présents à ${H.minPres} dimanche${H.minPres>1?'s':''} sur ${H.n} au moins. Chacune s'ouvre quand ${HON_OPEN} joueurs ont assez de volume.</p>${H.list.map(h=>h.open?`<div class="lead" data-act="player-detail" data-id="${h.top[0].pid}" data-hon="${h.k}" style="cursor:pointer"><div class="ico">${h.icon}</div><div><div class="what" style="font-weight:600">${esc(h.name)}</div><div class="who">${esc(pname(h.top[0].pid))}</div><div class="what">${esc(h.top[0].value)}${h.top[1]?` <span class="muted">· 2e ${esc(pname(h.top[1].pid))}${h.top[2]?' · 3e '+esc(pname(h.top[2].pid)):''}</span>`:''}</div><div class="what muted">${h.n} joueurs qualifiés · au moins ${h.min} ${esc(h.what)}</div></div></div>`:`<div class="lead" data-hon="${h.k}" data-wait="1" style="opacity:.6"><div class="ico">${h.icon}</div><div><div class="what" style="font-weight:600">${esc(h.name)}</div><div class="what muted">Pas encore ouverte : il faut ${HON_OPEN} joueurs avec au moins ${h.min} ${esc(h.what)} (${h.n} pour l'instant).</div></div></div>`).join('')}</div>`; }
