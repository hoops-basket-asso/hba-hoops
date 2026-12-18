// Relais « voix témoin » de Hoops Stats — à coller dans un Worker Cloudflare.
// Rôle : recevoir le commentaire transcrit et la saisie d'un match, les faire lire par Claude,
// et renvoyer la liste des écarts. La clé de l'API reste ici, jamais dans l'appli.
//
// Réglages à créer dans le Worker (Paramètres → Variables et secrets) :
//   ANTHROPIC_API_KEY  (secret)  la clé créée dans la console Claude
//   ALLOWED_EMAILS     (texte)   les e-mails des comptes bureau, séparés par des virgules
//   MODEL              (texte, facultatif)  le modèle à utiliser ; par défaut claude-haiku-5-5

const PROJECT = 'hba-hoops';                               // projet Firebase de l'appli
const ORIGINS = ['https://hoops-basket-asso.github.io'];   // seule l'appli en ligne peut appeler le relais
const MAX_OUT = 32000;                                     // réflexion du modèle + réponse : le modèle réfléchit avant d'écrire, et cette réflexion compte dans la limite
const MAX_BODY = 60000;                                    // taille maximale d'une demande, en caractères
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let keys = null, keysAt = 0;

const b64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const txt = u => new TextDecoder().decode(u);

// Vérifie que l'appelant est bien connecté à l'appli avec un compte autorisé.
async function whoIs(token) {
  const p = String(token || '').split('.'); if (p.length !== 3) throw new Error('jeton absent');
  const head = JSON.parse(txt(b64(p[0]))), body = JSON.parse(txt(b64(p[1])));
  if (head.alg !== 'RS256') throw new Error('jeton invalide');
  if (!keys || Date.now() - keysAt > 3600000) { const r = await fetch(JWKS); if (!r.ok) throw new Error('clés Google indisponibles'); keys = (await r.json()).keys; keysAt = Date.now(); }
  const jwk = keys.find(k => k.kid === head.kid); if (!jwk) throw new Error('jeton inconnu');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
  const now = Date.now() / 1000;
  if (!ok || body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || !(body.exp > now)) throw new Error('jeton refusé');
  return String(body.email || '').toLowerCase();
}

const SYSTEM = `Tu assistes le marqueur d'un match de basket amateur. Il saisit les actions au doigt et commente le match à voix haute. Tu reçois :
- "joueurs" : les joueurs des deux équipes (id, nom, équipe) ;
- "entendu" : son commentaire transcrit automatiquement, avec l'heure du chrono (t, en secondes) ; la transcription est imparfaite, surtout sur les prénoms ;
- "saisi" : les actions qu'il a saisies (i = numéro de ligne, t, type, valeur, id du joueur) ;
- "niveau" : les types d'actions suivis dans ce match.
Compare les deux et signale seulement les écarts dont tu es raisonnablement sûr. Comprends le langage courant : corrections ("c'était plutôt Nicolas", "annule la faute"), remplacements ("Daddo sort, Gilles entre"), pronoms ("il la remet", "encore lui"). Rapproche un prénom mal transcrit du joueur le plus plausible ; s'il y a un doute entre deux joueurs, ne signale rien. Ignore les phrases qui ne décrivent pas une action du match, et les types absents de "niveau". Une action dite et saisie à moins de 30 secondes d'écart n'est pas un écart. Une position sur le terrain ("à trois points dans le corner", "s'arrête à trois points") n'est pas un panier : il faut un tir et son résultat. Une même action répétée ou reformulée ne compte qu'une fois. Donne au plus 25 écarts, les plus sûrs d'abord ; "phrase" : 8 mots au plus ; "raison" : 12 mots au plus.
Si "cartes" est fourni : ce sont des écarts déjà repérés par un analyseur simple, qui se trompe souvent (passeur pris pour le tireur, endroit pris pour un tir, action répétée, tentative ratée comptée comme réussie, prénom mal entendu). Rends un avis sur CHAQUE carte, dans l'ordre : "ok":true seulement si le commentaire décrit bien cette action pour ce joueur et que la correction proposée est juste au regard de "saisi" ; sinon "ok":false. Si deux cartes décrivent la même action, une seule est ok, l'autre a pour raison "doublon". "raison" : 10 mots au plus, en français. Dans ce cas "ecarts" ne contient que ce qu'aucune carte ne couvre (corrections, remplacements, actions sans carte), 15 au plus.
Réponds uniquement par un objet JSON, sans texte autour : {"ecarts":[{"genre":"ajouter|corriger|supprimer|remplacement","t":secondes,"type":"pt|miss|reb|ast|stl|to|blk|foul|ft|sub","v":2 ou 3 ou null,"off":true|false|null,"made":true|false|null,"pid":"id du joueur concerné","pid2":"id du second joueur (remplaçant entrant) ou null","ligne":numéro de la ligne saisie visée ou null,"phrase":"les mots entendus","raison":"une phrase courte en français"}]}
Avec "cartes", l'objet devient : {"cartes":[{"id":"l'id reçu","ok":true|false,"raison":"..."}],"ecarts":[...]}`;

// Lit la réponse du modèle. Si elle est coupée ou entourée de texte, on garde les écarts complets au lieu de tout perdre.
function lire(out, cle) {
  const a = out.indexOf('{'), z = out.lastIndexOf('}');
  try { const r = JSON.parse(out.slice(a, z + 1)); if (Array.isArray(r[cle])) return r[cle]; if (cle in r) return null; if (cle === 'ecarts' && Array.isArray(r)) return r; return cle === 'ecarts' && Array.isArray(r.cartes) ? [] : null; } catch (e) {}
  const q = out.indexOf('"' + cle + '"'); const k = q < 0 ? (cle === 'ecarts' && out.indexOf('"cartes"') < 0 ? out.indexOf('[') : -1) : out.indexOf('[', q); if (k < 0) return null;
  const list = []; let depth = 0, start = -1, str = false, esc = false;
  for (let i = k + 1; i < out.length; i++) { const c = out[i];
    if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
    if (c === '"') str = true; else if (c === '{') { if (!depth) start = i; depth++; }
    else if (c === '}') { depth--; if (!depth && start >= 0) { try { list.push(JSON.parse(out.slice(start, i + 1))); } catch (e) {} start = -1; } }
    else if (c === ']' && !depth) break; }
  return list.length || /\[\s*\]/.test(out.slice(k, k + 12)) ? list : null;
}

async function analyse(req, env) {
  const raw = await req.text(); if (raw.length > MAX_BODY) return { status: 413, body: { erreur: 'demande trop longue' } };
  let d; try { d = JSON.parse(raw); } catch (e) { return { status: 400, body: { erreur: 'demande illisible' } }; }
  if (!Array.isArray(d.joueurs) || !Array.isArray(d.entendu) || !Array.isArray(d.saisi)) return { status: 400, body: { erreur: 'demande incomplète' } };
  if (!d.entendu.length) return { status: 200, body: { ecarts: [] } };
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: env.MODEL || 'claude-haiku-5-5', max_tokens: MAX_OUT, system: SYSTEM,
      messages: [{ role: 'user', content: JSON.stringify(Object.assign({ joueurs: d.joueurs, niveau: d.niveau || [], entendu: d.entendu, saisi: d.saisi }, Array.isArray(d.cartes) && d.cartes.length ? { cartes: d.cartes.slice(0, 80) } : {})) }] })
  });
  if (!r.ok) { let why = ''; try { const e = await r.json(); why = String((e.error && e.error.message) || '').slice(0, 140); } catch (e) {} return { status: 502, body: { erreur: 'le service a répondu ' + r.status + (why ? ' : ' + why : '') } }; }
  const j = await r.json(); const out = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  const avec = Array.isArray(d.cartes) && d.cartes.length > 0;
  const list = lire(out, 'ecarts'), cartes = avec ? lire(out, 'cartes') : null;
  if (!list && !cartes) return { status: 502, body: { erreur: 'réponse illisible (' + (j.stop_reason || '?') + ', ' + out.length + ' caractères)' } };
  const body = { ecarts: (list || []).slice(0, 40), jetons: j.usage || null, coupee: j.stop_reason === 'max_tokens', modele: j.model || null };
  if (cartes) body.cartes = cartes.slice(0, 80);
  return { status: 200, body };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' };
    const send = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...cors } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET') return send(200, { relais: 'Hoops Stats · voix témoin', cle: env.ANTHROPIC_API_KEY ? 'présente' : 'ABSENTE', comptes: String(env.ALLOWED_EMAILS || '').split(',').filter(x => x.trim()).length });
    if (req.method !== 'POST') return send(405, { erreur: 'méthode refusée' });
    if (!ORIGINS.includes(origin)) return send(403, { erreur: 'origine refusée' });
    if (!env.ANTHROPIC_API_KEY) return send(500, { erreur: 'clé absente du relais' });
    let email; try { email = await whoIs((req.headers.get('Authorization') || '').replace(/^Bearer /i, '')); } catch (e) { return send(401, { erreur: String(e.message || e) }); }
    const allowed = String(env.ALLOWED_EMAILS || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
    if (!email || !allowed.includes(email)) return send(403, { erreur: 'compte non autorisé' });
    try { const r = await analyse(req, env); return send(r.status, r.body); } catch (e) { return send(500, { erreur: 'panne du relais' }); }
  }
};
