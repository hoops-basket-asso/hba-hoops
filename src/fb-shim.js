// ---------- Hoops Stats · couche Firebase (remplace la base de l'artefact Claude) ----------
(function(){
  const cfg = window.FIREBASE_CONFIG;
  if(new URLSearchParams(location.search).get('mode')==='test'){ return; } // ?mode=test : entraînement local, aucune connexion à la base de l'association
  if(!cfg || !window.firebase){ return; } // sans config : l'appli tombe en mode entraînement local
  firebase.initializeApp(cfg);
  const auth = firebase.auth();
  const fs = firebase.firestore();
  try{ fs.settings({ ignoreUndefinedProperties:true }); }catch(e){}
  try{ fs.enablePersistence({ synchronizeTabs:true }).catch(()=>{}); }catch(e){}

  const qs = new URLSearchParams(location.search);
  const FB = window.FB = {
    auth, fs,
    role: 'viewer',           // viewer | bureau | scorer
    email: null,
    scorerToken: qs.get('marqueur') || null,
    scorerSid: qs.get('seance') || null,
    ready: null,
    listeners: []
  };

  // --- rôle : bureau si connecté par email et présent dans config/bureau ---
  async function resolveRole(user){
    if(!user){ FB.role='viewer'; FB.email=null; return; }
    if(user.isAnonymous){ FB.role = FB.scorerToken ? 'scorer' : 'viewer'; FB.email=null;
      // Le marqueur dépose son code dans une fiche privée à son appareil (scorerClaims/{uid}) : la base vérifie le code là, plus dans la séance.
      // Si les nouvelles règles ne sont pas encore publiées, le dépôt est refusé et on garde l'ancien fonctionnement (code joint à la séance).
      // Sans réseau, on n'attend pas plus de 4 secondes : le marqueur démarre avec l'ancien fonctionnement, et bascule dès que le dépôt aboutit.
      if(FB.scorerToken){ FB.claimOk = false; const w = fs.doc('scorerClaims/'+user.uid).set({ token: FB.scorerToken, at: Date.now() }).then(()=>{ FB.claimOk = true; }).catch(()=>{ FB.claimOk = false; }); await Promise.race([w, new Promise(r=>setTimeout(r,4000))]); }
      return; }
    FB.email = user.email || null;
    try{
      const d = await fs.doc('config/bureau').get();
      const emails = (d.exists && Array.isArray(d.data().emails)) ? d.data().emails.map(x=>String(x).toLowerCase()) : [];
      FB.role = emails.includes(String(user.email||'').toLowerCase()) ? 'bureau' : 'viewer';
      if(FB.role==='viewer' && !d.exists){ FB.role='bootstrap'; } // première connexion : la liste du bureau n'existe pas encore
    }catch(e){ FB.role='viewer'; }
  }

  FB.ready = new Promise(res=>{
    const un = auth.onAuthStateChanged(async u=>{ await resolveRole(u); FB.listeners.forEach(f=>f()); res(); });
  });

  // connexion anonyme pour tout visiteur (nécessaire au lien marqueur et au compteur de fréquentation ; aucune donnée personnelle)
  FB.ready.then(()=>{ if(!auth.currentUser){ auth.signInAnonymously().catch(()=>{}); } });
  // compteur de fréquentation : 1 ouverture par session d'appli, appareil identifié par un jeton aléatoire local (pas de cookie tiers, pas de nom)
  /* compteur anonyme d'usage (cartes, récaps, fiches, liens directs) : un nombre par jour, sans nom ; sans effet tant que les règles ne l'autorisent pas */
  /* preuve de connexion pour le relais de la voix témoin : il vérifie que l'appel vient d'un compte bureau */
  FB.idToken = async ()=>{ try{ const u=auth.currentUser; return u&&!u.isAnonymous&&u.getIdToken?await u.getIdToken():null; }catch(e){ return null; } };
  /* Journal de la voix témoin : une fiche par match (voice/{séance_match}), lue et écrite par le bureau seulement. */
  FB.saveVoice = async (id,data)=>{ await FB.ready; await fs.doc('voice/'+id).set(data); };
  FB.loadVoice = async (id)=>{ await FB.ready; const d=await fs.doc('voice/'+id).get(); return d.exists?d.data():null; };
  FB.countUse = async (kind)=>{ try{ if(!['cards','recaps','fiches','links','films'].includes(kind)) return; await FB.ready; if(!auth.currentUser) await auth.signInAnonymously(); const day=new Date().toISOString().slice(0,10); await fs.doc('visits/'+day).set({[kind]:firebase.firestore.FieldValue.increment(1)},{merge:true}); }catch(e){} };
  /* Vote du fair-play : un bulletin par appareil (votes/{identifiant anonyme}), relisible par le bureau seulement. */
  FB.vote = async (voter,season,choices)=>{ await FB.ready; if(!auth.currentUser) await auth.signInAnonymously(); await fs.doc('votes/'+auth.currentUser.uid).set({voter:String(voter).slice(0,50),season:String(season).slice(0,18),choices,at:Date.now()}); };
  /* Photo proposée par un joueur : une fiche par appareil (photoProps/{identifiant anonyme}). Le bureau la lit, la valide ou l'efface. */
  FB.photoProp = async (pid,photo)=>{ await FB.ready; if(!auth.currentUser) await auth.signInAnonymously(); await fs.doc('photoProps/'+auth.currentUser.uid).set({pid:String(pid).slice(0,50),photo:String(photo),at:Date.now()}); };
  FB.photoProps = async ()=>{ const q=await fs.collection('photoProps').get(); return q.docs.map(d=>({uid:d.id,...d.data()})); };
  FB.photoPropDel = async (uid)=>{ await fs.doc('photoProps/'+uid).delete(); };
  FB.votes = async ()=>{ const q=await fs.collection('votes').get(); return q.docs.map(d=>d.data()); };
  /* Contrôle des règles en vrai (?diag=1) : on tente ce qu'un visiteur ne doit pas pouvoir faire et on regarde si Firebase refuse.
     Les écritures de test visent des fiches « __diag » ; si l'une passe (donc un trou), elle est effacée aussitôt quand c'est possible.
     Connecté au bureau : on vérifie à l'inverse que les lectures réservées passent. Aucune donnée réelle n'est modifiée. */
  FB.diag = async ()=>{ await FB.ready; if(!auth.currentUser) await auth.signInAnonymously(); const bureau=FB.role==='bureau'; const uid=auth.currentUser.uid; const out=[];
    const run=async(label,expect,fn,undo)=>{ let got='ok', err=''; try{ await fn(); }catch(e){ got=(e&&e.code==='permission-denied')||/permission|insufficient/i.test(String(e&&e.message))?'refus':'erreur'; err=String(e&&(e.code||e.message)||''); } if(got==='ok'&&expect==='refus'&&undo){ try{ await undo(); }catch(e){} } out.push({label,expect,got,pass:got===expect,err}); };
    const rd=bureau?'ok':'refus';
    await run('Lire les sanctions',rd,()=>fs.collection('sanctions').get());
    await run('Lire la trésorerie',rd,()=>fs.collection('treasury').get());
    await run('Lire les paiements',rd,()=>fs.collection('payments').get());
    await run('Lire tous les bulletins de vote',rd,()=>fs.collection('votes').get());
    await run('Lire les photos proposées par les joueurs',rd,()=>fs.collection('photoProps').get());
    await run('Lister les liens marqueur',rd,()=>fs.collection('scorerTokens').get());
    await run('Lire les joueurs (public)','ok',()=>fs.collection('players').get());
    await run('Lire les réglages (public)','ok',()=>fs.doc('config/main').get());
    if(!bureau){
      await run('Créer ou modifier une séance','refus',()=>fs.doc('sessions/__diag').set({diag:true,status:'diag',date:'1999-01-01'}),()=>fs.doc('sessions/__diag').delete());
      await run('Créer ou modifier un joueur','refus',()=>fs.doc('players/__diag').set({diag:true,name:'__diag',active:false}),()=>fs.doc('players/__diag').delete());
      await run('Modifier les réglages','refus',()=>fs.doc('config/main').set({diag:true},{merge:true}),()=>fs.doc('config/main').set({diag:firebase.firestore.FieldValue.delete()},{merge:true}));
      await run('Écrire une sanction','refus',()=>fs.doc('sanctions/__diag').set({diag:true}),()=>fs.doc('sanctions/__diag').delete());
      await run('Écrire dans la trésorerie','refus',()=>fs.doc('treasury/__diag').set({diag:true}),()=>fs.doc('treasury/__diag').delete());
      await run('Écrire le bulletin d\'un autre appareil','refus',()=>fs.doc('votes/__diag_autre').set({voter:'diag',season:'diag',choices:{},at:Date.now()}),()=>fs.doc('votes/__diag_autre').delete());
      await run('Lire le bulletin d\'un autre appareil','refus',()=>fs.doc('votes/__diag_autre').get());
      await run('Bulletin au mauvais format (champ en trop)','refus',()=>fs.doc('votes/'+uid).set({voter:'diag',season:'diag',choices:{},at:Date.now(),triche:1}),()=>fs.doc('votes/'+uid).delete());
    }
    return {who:bureau?'bureau':'visiteur',rows:out}; };
  FB.countVisit = async ()=>{ try{ if(sessionStorage.getItem('hs-visit')) return; let did=localStorage.getItem('hs-did'); if(!did){ did=Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b=>b.toString(16).padStart(2,'0')).join(''); localStorage.setItem('hs-did',did); } await FB.ready; if(!auth.currentUser) await auth.signInAnonymously(); const day=new Date().toISOString().slice(0,10); await fs.doc('visits/'+day).set({count:firebase.firestore.FieldValue.increment(1),devices:firebase.firestore.FieldValue.arrayUnion(did)},{merge:true}); sessionStorage.setItem('hs-visit','1'); /* appareils où un joueur s'est identifié (« Je suis… ») : écriture à part, sans effet si les règles ne l'autorisent pas encore */ try{ if(localStorage.getItem('hs-me')) await fs.doc('visits/'+day).set({named:firebase.firestore.FieldValue.arrayUnion(did)},{merge:true}); }catch(e2){} }catch(e){} };
  /* Audience du direct : une fiche par appareil et par jour {day,first,last,live}. On regroupe par jour. */
  FB.liveViews = async (days=8)=>{ const q=await fs.collection('liveViews').get(); const by={}; q.docs.forEach(d=>{ const x=d.data(); if(!x||!x.day) return; (by[x.day]=by[x.day]||[]).push({first:+x.first||0,last:+x.last||0,live:+x.live||0}); }); return Object.keys(by).sort().reverse().slice(0,days).map(day=>({day,rows:by[day]})); };
  FB.visitStats = async (days=14)=>{ const q=await fs.collection('visits').get(); const out=q.docs.map(d=>{ const x=d.data(); return {day:d.id,count:x.count||0,devices:(x.devices||[]).length,named:(x.named||[]).length,ids:x.devices||[],nids:x.named||[],cards:x.cards||0,recaps:x.recaps||0,fiches:x.fiches||0,links:x.links||0,films:x.films||0}; }).sort((a,b)=>a.day<b.day?1:-1); return out.slice(0,days); };
  setTimeout(()=>FB.countVisit(),1500);

  FB.login = async (email,pass)=>{ await auth.signInWithEmailAndPassword(email.trim(),pass); await resolveRole(auth.currentUser); FB.listeners.forEach(f=>f()); return FB.role; };
  FB.logout = async ()=>{ await auth.signOut(); FB.role='viewer'; FB.email=null; FB.listeners.forEach(f=>f()); };
  FB.resetPassword = (email)=>auth.sendPasswordResetEmail(email.trim());
  FB.canWrite = ()=>FB.role==='bureau' || FB.role==='scorer';

  // --- création de la liste bureau au premier lancement ---
  FB.bootstrapBureau = async (emails)=>{ await fs.doc('config/bureau').set({emails}); await resolveRole(auth.currentUser); FB.listeners.forEach(f=>f()); };

  // --- lien marqueur ---
  FB.createScorerLink = async (sid,label,dateIso)=>{
    const token = Array.from(crypto.getRandomValues(new Uint8Array(9))).map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
    const end = new Date(); end.setHours(23,59,0,0);
    if(dateIso&&/^\d{4}-\d{2}-\d{2}$/.test(dateIso)){ const d=new Date(dateIso+'T23:59:00'); if(d>end) end.setTime(d.getTime()); } // lien créé la veille : valable jusqu'au soir de la séance
    await fs.doc('scorerTokens/'+token).set({ sid, label:label||'', expires: firebase.firestore.Timestamp.fromDate(end), createdBy: FB.email||'', createdAt: firebase.firestore.FieldValue.serverTimestamp() });
    const url = location.origin + location.pathname + '?marqueur=' + token + '&seance=' + encodeURIComponent(sid);
    return { token, url, expires:end };
  };
  FB.revokeScorerLink = (token)=>fs.doc('scorerTokens/'+token).delete();
  // ménage : retire les anciens codes restés dans les séances closes (bureau uniquement)
  FB.cleanScorerTokens = async (ids)=>{ if(FB.role!=='bureau') return 0; let n=0; for(const id of ids){ try{ await fs.doc('sessions/'+id).set({ scorerToken: firebase.firestore.FieldValue.delete() },{merge:true}); n++; }catch(e){} } return n; };
  FB.listScorerLinks = async (sid)=>{ const q=await fs.collection('scorerTokens').where('sid','==',sid).get(); return q.docs.map(d=>({token:d.id,...d.data()})); };

  // --- adaptateur "db" au format attendu par l'appli (doc/collection/onSnapshot/set/delete) ---
  const strip = (o)=>JSON.parse(JSON.stringify(o));
  FB.db = {
    doc:(path)=>({
      onSnapshot:(f,err)=>fs.doc(path).onSnapshot(sn=>f({exists:sn.exists,data:()=>sn.data()}), e=>{ if(err) err(e); }),
      set:async(d,opt)=>{ const data=strip(d); if(path.startsWith('sessions/')){ delete data.scorerToken; if(FB.role==='scorer' && FB.scorerToken && !FB.claimOk) data.scorerToken=FB.scorerToken; else if(opt&&opt.merge) data.scorerToken=firebase.firestore.FieldValue.delete(); } if(opt&&opt.merge) await fs.doc(path).set(data,{merge:true}); else await fs.doc(path).set(data); },
      delete:()=>fs.doc(path).delete()
    }),
    collection:(c)=>({
      onSnapshot:(f,err)=>fs.collection(c).onSnapshot({includeMetadataChanges:false}, sn=>f({docs:sn.docs.map(d=>({id:d.id,data:()=>d.data()})),empty:sn.empty,metadata:{fromCache:sn.metadata.fromCache}}), e=>{ if(err) err(e); }),
      doc:(id)=>FB.db.doc(c+'/'+id)
    })
  };

  // --- import initial (bureau) ---
  FB.importAll = async (dump, progress)=>{
    let n=0; let batch=fs.batch(); let inBatch=0;
    for(const [col,docs] of Object.entries(dump)){
      if(col==='config' && docs.bureau) continue;
      for(const [id,data] of Object.entries(docs)){
        batch.set(fs.doc(col+'/'+id), strip(data)); inBatch++; n++;
        if(inBatch>=400){ await batch.commit(); batch=fs.batch(); inBatch=0; if(progress) progress(n); }
      }
    }
    if(inBatch) await batch.commit();
    return n;
  };

  // --- export complet (bureau) ---
  FB.exportAll = async ()=>{ const out={}; out.config={}; for(const id of ['main','bureau']){ try{ const d=await fs.doc('config/'+id).get(); if(d.exists) out.config[id]=d.data(); }catch(e){} }
    out._errors=[]; for(const c of ['players','sessions','sanctions','payments','treasury','scorerTokens','playerNotes','incidents']){ try{ const q=await fs.collection(c).get(); out[c]={}; q.docs.forEach(d=>out[c][d.id]=d.data()); }catch(e){ out._errors.push(c+': '+(e&&e.code||e)); } }
    if(!out._errors.length) delete out._errors; return out; };

  // --- téléchargements (remplace la capacité "downloads" de l'artefact) ---
  FB.downloads = { save: async ({filename,data})=>{ const blob = data instanceof Blob ? data : new Blob([data]); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000); return {status:'saved'}; } };

  // --- interface "claude.use" attendue par l'appli ---
  window.claude = { use: async (name)=>{
    await FB.ready;
    if(name==='db') return FB.db;
    if(name==='user') return { can: async (perm)=> perm==='data.write' ? FB.canWrite() : true };
    if(name==='downloads') return FB.downloads;
    return null;
  } };
})();
