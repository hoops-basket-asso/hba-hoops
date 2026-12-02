// Fake firebase compat SDK for tests: in-memory store persisted in localStorage, no security rules.
(function(){
  const KEY='fakefs';
  const load=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } };
  const store=d=>localStorage.setItem(KEY,JSON.stringify(d));
  let data=load(); const subs=[];
  const notify=()=>{ store(data); subs.forEach(f=>{ try{ f(); }catch(e){} }); };
  window.addEventListener('storage',e=>{ if(e.key===KEY){ data=load(); subs.forEach(f=>f()); } });
  const getDoc=(path)=>{ const [c,id]=path.split('/'); return (data[c]||{})[id]; };
  const setDoc=(path,d)=>{ const [c,id]=path.split('/'); (data[c]=data[c]||{})[id]=JSON.parse(JSON.stringify(d)); /* comme le vrai Firestore : une écriture dans une collection que personne n'écoute (compteurs) ne redessine rien */ if(c==='visits'||c==='liveViews'||c==='votes'){ store(data); return; } notify(); };
  const delDoc=(path)=>{ const [c,id]=path.split('/'); if(data[c]) delete data[c][id]; notify(); };
  class Timestamp{ constructor(ms){ this.ms=ms; } toDate(){ return new Date(this.ms); } toJSON(){ return {__ts:this.ms}; } static fromDate(d){ return new Timestamp(d.getTime()); } }
  const revive=(o)=>{ if(o&&typeof o==='object'){ if('__ts' in o) return new Timestamp(o.__ts); for(const k in o) o[k]=revive(o[k]); } return o; };
  const docRef=(path)=>({
    get:async()=>{ const d=getDoc(path); return {exists:!!d,data:()=>d?revive(JSON.parse(JSON.stringify(d))):undefined,id:path.split('/')[1]}; },
    set:async(d,opt)=>{ const deny=localStorage.getItem('fakedeny'); if(deny&&path.startsWith(deny)){ const e=new Error('denied'); e.code='permission-denied'; throw e; } const cur=(opt&&opt.merge)?(getDoc(path)||{}):{}; const out={...cur}; for(const [k,v] of Object.entries(d)){ if(v&&v.__inc!=null) out[k]=(cur[k]||0)+v.__inc; else if(v&&v.__union) out[k]=[...new Set([...(cur[k]||[]),...v.__union])]; else if(v&&v.__del) delete out[k]; else out[k]=v; } setDoc(path,out); },
    delete:async()=>{ delDoc(path); },
    onSnapshot:(a,b,c)=>{ const cb=typeof a==='function'?a:b; const f=()=>{ const d=getDoc(path); cb({exists:!!d,data:()=>d?revive(JSON.parse(JSON.stringify(d))):undefined}); }; f(); subs.push(f); return ()=>{}; }
  });
  const colRef=(c)=>({
    doc:(id)=>docRef(c+'/'+id),
    get:async()=>{ const docs=Object.entries(data[c]||{}).map(([id,d])=>({id,data:()=>revive(JSON.parse(JSON.stringify(d)))})); return {docs,empty:!docs.length}; },
    orderBy:()=>({ limit:(n)=>({ get:async()=>{ const docs=Object.entries(data[c]||{}).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,n).map(([id,d])=>({id,data:()=>d})); return {docs,empty:!docs.length}; } }) }),
    where:(f,op,v)=>{ const pick=()=>Object.entries(data[c]||{}).filter(([id,d])=>d[f]===v).map(([id,d])=>({id,data:()=>revive(JSON.parse(JSON.stringify(d)))})); return { get:async()=>{ const docs=pick(); return {docs,empty:!docs.length}; }, onSnapshot:(a,b)=>{ const cb=typeof a==='function'?a:b; const g=()=>{ const docs=pick(); cb({docs,empty:!docs.length}); }; g(); subs.push(g); return ()=>{}; } }; },
    onSnapshot:(a,b,c2)=>{ const cb=typeof a==='function'?a:b; const f=()=>{ const docs=Object.entries(data[c]||{}).map(([id,d])=>({id,data:()=>revive(JSON.parse(JSON.stringify(d)))})); cb({docs,empty:!docs.length,metadata:{fromCache:false}}); }; f(); subs.push(f); return ()=>{}; }
  });
  const fsObj={ doc:docRef, collection:colRef, settings:()=>{}, enablePersistence:()=>Promise.resolve(), batch:()=>{ const ops=[]; return { set:(ref,d)=>ops.push(()=>ref.set(d)), commit:async()=>{ for(const o of ops) await o(); } }; } };
  let user=null; const authSubs=[];
  const authObj={ get currentUser(){ return user; }, onAuthStateChanged:(f)=>{ authSubs.push(f); setTimeout(()=>f(user),0); return ()=>{}; },
    signInWithEmailAndPassword:async(email,pass)=>{ if(pass==='bad') { const e=new Error('bad'); e.code='auth/wrong-password'; throw e; } user={email,isAnonymous:false,uid:'u_'+email}; localStorage.setItem('fakeauth',JSON.stringify(user)); authSubs.forEach(f=>f(user)); return {user}; },
    signInAnonymously:async()=>{ user={isAnonymous:true,uid:'anon'}; localStorage.setItem('fakeauth',JSON.stringify(user)); authSubs.forEach(f=>f(user)); return {user}; },
    signOut:async()=>{ user=null; localStorage.removeItem('fakeauth'); authSubs.forEach(f=>f(null)); },
    sendPasswordResetEmail:async()=>{} };
  try{ const u=localStorage.getItem('fakeauth'); if(u) user=JSON.parse(u); }catch(e){}
  window.firebase={ initializeApp:()=>{}, auth:()=>authObj, firestore:Object.assign(()=>fsObj,{Timestamp,FieldValue:{serverTimestamp:()=>({__ts:Date.now()}),increment:(n)=>({__inc:n}),arrayUnion:(...a)=>({__union:a}),delete:()=>({__del:true})},FieldPath:{documentId:()=>'__id'}}) };
})();
