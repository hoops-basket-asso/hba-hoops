// ---------- Guides et documents, aide-mémoire de la table, visite guidée (30/12/2026, demandes de Wilfried) ----------
// 1. Les documents produits pour l'appli y sont consultables et téléchargeables : fichiers posés dans guides/, à côté de l'appli.
//    Le dépôt est public : on n'y met rien qui soit réservé au bureau.
// 2. La table en 6 gestes : la version courte du mode opératoire, en tête du guide de la table. Les joueurs trouvent tout trop long.
// 3. La visite guidée : à la première ouverture, quatre bulles pointent les onglets, chacune sur sa page. Rejouable depuis « Guides et documents ».
const DOCS=[
  {k:'memo',ic:'⚡',t:'La table en 6 gestes',d:'L\'essentiel pour tenir la table dès ton premier dimanche.',meta:'Dans l\'appli · 30 secondes',act:'guide'},
  {k:'simple',ic:'📄',t:'Guide de la table · saisie simple',d:'Points, passes et fautes, pas à pas avec les écrans.',file:'guides/guide-table-saisie-simple.pdf',meta:'PDF · 9 pages · 29 déc. 2026'},
  {k:'complet',ic:'📄',t:'Guide de la table · saisie complète',d:'Tirs ratés, rebonds, interceptions, contres : le standard visé.',file:'guides/guide-table-saisie-complete.pdf',meta:'PDF · 7 pages · 29 déc. 2026'},
  {k:'ri',ic:'📜',t:'Règlement intérieur',d:'Les 10 règles du dimanche, les sanctions, la liste des 21.',file:'guides/reglement-interieur.pdf',meta:'PDF · 5 pages · version 3 du 1er oct. 2026'},
  {k:'calc',ic:'🧮',t:'Comment c\'est calculé',d:'La note, le ladder, le joueur du mois, les trophées.',meta:'Dans l\'appli',act:'rules'}];
function docUrl(f){ return APP_PUBLIC+f; }
function docsSheet(){ const card=d=>`<div class="docc" data-doc="${d.k}"><div class="doci" aria-hidden="true">${d.ic}</div><div class="docb"><h3>${d.t}</h3><p>${d.d}</p><small>${d.meta}</small><div class="row" style="gap:8px;margin-top:8px">${d.file?`<a class="btn primary sm" href="${docUrl(d.file)}" target="_blank" rel="noopener">Ouvrir</a><a class="btn ghost sm" href="${docUrl(d.file)}" download>Télécharger</a>`:`<button class="btn primary sm" data-act="${d.act}">Ouvrir</button>`}</div></div></div>`;
  return `<div class="sheet-bg" data-act="sheet-close"><div class="sheet" data-stop="1" id="docsSheet"><h2>Guides et documents</h2><p class="muted small">Tout ce qu'il faut pour tenir la table et connaître les règles.</p>${DOCS.map(card).join('')}<div class="row" style="margin-top:14px;gap:8px"><button class="btn navy grow" data-act="tour-start">▶ Refaire la visite guidée</button><button class="btn ghost" data-act="sheet-close">Fermer</button></div></div></div>`; }
// La table en 6 gestes : les vraies touches de la table, dans l'ordre où on s'en sert.
function tableMemo(){ const row=(keys,t,s)=>`<div class="mm"><div class="mks">${keys}</div><div class="mmt"><b>${t}</b><small>${s}</small></div></div>`; const k=(c,l)=>`<span class="mk ${c}">${l}</span>`;
  return `<div class="memo" id="tableMemo"><h3 class="memoh">La table en 6 gestes</h3>${row(k('kgo','▶'),'Lance le chrono','Dans la dernière minute, arrête-le à chaque sifflet.')+row(k('k2','+2')+k('k3','+3'),'Un panier','Sur la ligne du joueur. Puis touche le passeur dans le bandeau vert, ou « Personne ».')+row(k('kf','F'),'Une faute','Sur la ligne du joueur.')+row(k('kn','Nom'),'Tout le reste','Touche le nom du joueur : tir raté, rebond, interception, contre, balle perdue, lancer franc, remplacement.')+row(k('ku','↶'),'Une erreur','« Annuler », ou touche l\'action à corriger.')+row(k('ke','Fin'),'Fin du match','Le bouton en bas. Le match suivant se propose tout seul.')}</div>`; }
// ---------- visite guidée ----------
// Chaque étape éclaire un onglet (go) ou un élément de la page (in), et dit en trois lignes au plus ce qu'on y trouve.
// Une étape dont l'élément n'est pas à l'écran est sautée.
function tourSteps(){ const me=meTabOn(); const bur=!!document.querySelector('#tabs [data-go="bureau"]')&&S.unlocked; const anon=!S.me&&!S.unlocked; return [
  {go:'home',t:'Accueil',d:'Ta page de départ.',li:['Le résultat du dernier dimanche','Le direct, pendant les matchs','La prochaine séance']},
  ...(anon?[{go:'home',in:'#whoCard, #meSel, #whoLink',t:'Dis qui tu es',d:'Choisis ton prénom ici. L\'appli te montre alors ta note, ta fiche et ta carte du dimanche. Pas de compte, pas de mot de passe.'}]:[]),
  {go:'stats',t:'Stats',d:'Tous les classements.',li:['Le classement de chaque dimanche','Le ladder : le classement de la saison','Les trophées et le joueur du mois']},
  {go:'stats',in:'[data-period="season"]',t:'Dimanche ou saison',d:'Ce bouton passe du classement d\'un dimanche au ladder de toute la saison.'},
  {go:'players',t:'Joueurs',d:'Tout l\'effectif.',li:['La fiche de chaque joueur','Sa note, sa courbe, ses tirs, ses duos','Touche un nom pour l\'ouvrir']},
  {go:'share',t:me?'Moi':'Débrief',d:me?'Ta page à toi.':'Le dimanche en images.',li:me?['Ta note et ta feuille de stats','Ton film du dimanche','Ta carte à partager dans le groupe']:['L\'affiche et le détail du dimanche','Les images à partager dans le groupe','Dis qui tu es : cet onglet devient « Moi »']},
  ...(bur?[{go:'bureau',t:'Bureau',d:'L\'espace du bureau.',li:['Les séances et la table de marque','La caisse','La discipline et les réglages']}]:[]),
  {go:'home',in:'[data-act="rules"]',t:'Comprendre ta note',d:'Ce livre explique le calcul de la note. Dans ta fiche, touche chaque partie de ta note pour voir d\'où elle vient.'},
  {go:'home',end:true,t:'À toi de jouer',d:'Les guides de la table et le règlement sont en bas de l\'accueil, dans «\u00a0Guides et documents\u00a0».'}]; }
function tourTarget(st){ if(st.end) return null; if(st.in){ for(const q of st.in.split(',')){ const e=[...document.querySelectorAll('#main '+q.trim())].find(x=>x.offsetParent!==null); if(e) return e; } return null; } return document.querySelector('#tabs [data-go="'+st.go+'"]'); }
function tourOk(){ return !S.scorer&&!S.demo&&!S.local&&!document.getElementById('install')&&!document.getElementById('story')&&!document.querySelector('.sheet-bg')&&!!document.querySelector('#tabs [data-go="stats"]'); }
function tourPlace(){ const el=document.getElementById('tour'); if(!el) return; const st=el._steps[el._i]; const tg=tourTarget(st); const hole=el.querySelector('.tr-hole'), bub=el.querySelector('.tr-bub'); const W=window.innerWidth, H=window.innerHeight;
  if(!tg){ hole.className='tr-hole none'; hole.style.cssText='left:50%;top:50%;width:0;height:0'; bub.className='tr-bub mid'; bub.style.cssText=`left:${(W-Math.min(340,W-24))/2}px;top:${Math.max(40,H/2-130)}px`; return; }
  const r=tg.getBoundingClientRect(), pad=st.in?6:4; hole.className='tr-hole'; hole.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+2*pad}px;height:${r.height+2*pad}px;opacity:1`;
  const bw=Math.min(340,W-24); const cx=r.left+r.width/2; const left=Math.max(12,Math.min(W-bw-12,cx-bw/2)); const bh=bub.offsetHeight||200; let below=r.top<H/2; if(below&&r.bottom+18+bh>H-8&&r.top-18-bh>8) below=false; if(!below&&r.top-18-bh<8&&r.bottom+18+bh<=H-8) below=true;
  const y=below?Math.min(r.bottom+18,H-bh-10):Math.max(10,r.top-18-bh); bub.className='tr-bub '+(below?'dn':'up'); bub.style.cssText=`width:${bw}px;left:${left}px;top:${y}px;--ax:${Math.max(22,Math.min(bw-22,cx-left))}px`; }
function tourShow(i,dir){ const el=document.getElementById('tour'); if(!el) return; const S0=el._steps; if(i>=S0.length){ tourEnd(); return; } const st=S0[i]; if(S.view!==st.go){ S.view=st.go; S.sheet=null; render(); }
  const tg=tourTarget(st); if(!tg&&!st.end){ S0.splice(i,1); tourShow(i); return; } /* élément absent de cet écran : étape sautée */ el._i=i;
  if(st.in&&tg){ try{ tg.scrollIntoView({block:'center'}); }catch(e){} } else window.scrollTo(0,0);
  const shown=S0.filter(x=>!x.end).length, n=S0.slice(0,i).filter(x=>!x.end).length+1;
  el.querySelector('.tr-bub').innerHTML=`<div class="tr-n">${st.end?'':'Visite guidée · '+n}</div><h3>${st.t}</h3><p>${st.d}</p>${st.li?`<ul class="tr-li">${st.li.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<div class="tr-dots" aria-hidden="true">${S0.map((x,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><div class="row" style="gap:8px;margin-top:12px">${st.end?`<button class="btn ghost" data-tr="docs">Voir les guides</button><button class="btn primary grow" data-tr="end">C'est parti</button>`:`<button class="btn ghost" data-tr="end">Passer</button><button class="btn primary grow" data-tr="next">Suivant</button>`}</div>`;
  tourPlace(); requestAnimationFrame(tourPlace); }
function tourStart(manual){ if(document.getElementById('tour')) return false; if(!manual&&!tourOk()) return false; S.sheet=null; const el=document.createElement('div'); el.id='tour'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Visite guidée'); el.innerHTML='<div class="tr-hole"></div><div class="tr-bub"></div>'; document.body.appendChild(el); el._steps=tourSteps(); S._tourRan=true;
  el.addEventListener('click',ev=>{ ev.stopPropagation(); const b=ev.target.closest('[data-tr]'); if(b){ const a=b.dataset.tr; if(a==='next') tourShow(el._i+1); else if(a==='docs'){ tourEnd(); S.sheet={type:'docs'}; render(); } else tourEnd(); return; } if(ev.target.closest('.tr-hole')) tourShow(el._i+1); });
  el._rs=()=>tourPlace(); window.addEventListener('resize',el._rs); tourShow(0); return true; }
function tourEnd(){ const el=document.getElementById('tour'); try{ localStorage.setItem('hs-tour','1'); }catch(e){} if(!el) return; window.removeEventListener('resize',el._rs); el.remove(); if(S.view!=='home'){ S.view='home'; render(); window.scrollTo(0,0); } }
// Première ouverture : la visite part seule, une fois. « ?visite » la force (et sert aux tests, où elle ne part jamais seule : les tests pilotent le navigateur).
function maybeTour(){ try{ const force=/[?&]visite\b/.test(location.search); if(!force&&(navigator.webdriver||localStorage.getItem('hs-tour'))) return; if(!tourOk()){ if((S._tourTry=(S._tourTry||0)+1)<8) setTimeout(maybeTour,1500); return; } tourStart(false); }catch(e){} }
setTimeout(maybeTour,1800);
