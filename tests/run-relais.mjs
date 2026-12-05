// Tests du relais Cloudflare (cloudflare/relais-ia.js), sans Cloudflare ni Google.
// Une fausse paire de clés signe des jetons comme ceux de Firebase, une fausse liaison AI répond à la place du modèle.
// Lancer : node tests/run-relais.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import assert from 'assert';
import { fileURLToPath, pathToFileURL } from 'url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ICI, '..', 'cloudflare', 'relais-ia.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'relais-'));
fs.copyFileSync(SRC, path.join(tmp, 'relais.mjs'));

// Clés publiques imitées : une paire RSA générée ici, publiée au format JWK comme le fait Google.
const paire = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const autre = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pub = await crypto.subtle.exportKey('jwk', paire.publicKey);
let lecturesCles = 0;
const lecturesRegistre = [];
const vraiFetch = globalThis.fetch;
// Google imité pour les comptes : le service de jetons d'accès, et les comptes du projet (adresse, code, identifiant).
const cleService = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pkcs8 = Buffer.from(await crypto.subtle.exportKey('pkcs8', cleService.privateKey)).toString('base64');
const COMPTE_GOOGLE = JSON.stringify({ type: 'service_account', client_email: 'monibulle-comptes@monibulle-app.iam.gserviceaccount.com',
  private_key: '-----BEGIN PRIVATE KEY-----\n' + pkcs8.match(/.{1,64}/g).join('\n') + '\n-----END PRIVATE KEY-----\n' });
const google = { comptes: new Map(), jetons: 0, appels: [], panne: false };
const reponse = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function fauxGoogle(u, init) {
  const corps = init && init.body;
  if (u === 'https://oauth2.googleapis.com/token') {
    google.appels.push('jeton');
    const a = new URLSearchParams(corps).get('assertion').split('.');
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cleService.publicKey, Buffer.from(a[2], 'base64url'), new TextEncoder().encode(a[0] + '.' + a[1]));
    const c = JSON.parse(Buffer.from(a[1], 'base64url'));
    if (!ok || c.iss !== 'monibulle-comptes@monibulle-app.iam.gserviceaccount.com' || c.aud !== 'https://oauth2.googleapis.com/token' || !/cloud-platform/.test(c.scope)) return reponse({ error: 'invalid_grant' }, 400);
    google.jetons++;
    return reponse({ access_token: 'acces-google-' + google.jetons, expires_in: 3599 });
  }
  const b = JSON.parse(corps || '{}');
  if (u.startsWith('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=')) {
    google.appels.push('essai ' + b.email);
    const c = google.comptes.get(b.email);
    return c && c.code === b.password ? reponse({ localId: c.id }) : reponse({ error: { code: 400, message: 'INVALID_LOGIN_CREDENTIALS' } }, 400);
  }
  const base = 'https://identitytoolkit.googleapis.com/v1/projects/monibulle-app/accounts';
  if (!/^Bearer acces-google-\d+$/.test((init.headers || {}).Authorization || '')) return reponse({ error: { code: 401, message: 'UNAUTHENTICATED' } }, 401);
  if (google.panne) return reponse({ error: { code: 500, message: 'INTERNAL' } }, 500);
  if (u === base) {
    google.appels.push('créer ' + b.email);
    if (google.comptes.has(b.email)) return reponse({ error: { code: 400, message: 'EMAIL_EXISTS' } }, 400);
    const id = 'u' + (google.comptes.size + 1);
    google.comptes.set(b.email, { id, code: b.password });
    return reponse({ localId: id, email: b.email });
  }
  if (u === base + ':lookup') {
    const c = google.comptes.get(b.email[0]);
    return reponse(c ? { users: [{ localId: c.id, email: b.email[0] }] } : {});
  }
  if (u === base + ':update') {
    const e = [...google.comptes].find(p => p[1].id === b.localId);
    google.appels.push('changer ' + (e ? e[0] : '?'));
    if (!e) return reponse({ error: { code: 400, message: 'USER_NOT_FOUND' } }, 400);
    e[1].code = b.password;
    return reponse({ localId: b.localId });
  }
  throw new Error('appel Google inattendu : ' + u);
}
globalThis.fetch = async (url, init) => {
  if (/^https:\/\/(oauth2|identitytoolkit)\.googleapis\.com\//.test(String(url))) return fauxGoogle(String(url), init);
  if (String(url).startsWith('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')) {
    lecturesCles++;
    return new Response(JSON.stringify({ keys: [{ ...pub, kid: 'k1', alg: 'RS256', use: 'sig' }] }), { headers: { 'Cache-Control': 'public, max-age=20000' } });
  }
  // Le registre des clubs, lu dans la base avec le jeton de l'appareil : seuls « lpc » et « abysse » sont ouverts.
  const reg = 'https://firestore.googleapis.com/v1/projects/monibulle-app/databases/(default)/documents/clubs/';
  if (String(url).startsWith(reg)) {
    lecturesRegistre.push(String(url).slice(reg.length));
    return ['lpc', 'abysse'].includes(String(url).slice(reg.length)) ? new Response(JSON.stringify({ name: 'clubs/abysse', fields: {} })) : new Response('{}', { status: 404 });
  }
  throw new Error('appel réseau inattendu : ' + url);
};
const { default: relais } = await import(pathToFileURL(path.join(tmp, 'relais.mjs')).href);

const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const maintenant = () => Math.floor(Date.now() / 1000);
async function jeton(change = {}, cleSignature = paire.privateKey, entete = {}) {
  const n = maintenant();
  const c = { iss: 'https://securetoken.google.com/monibulle-app', aud: 'monibulle-app', auth_time: n - 100, user_id: 'u1', sub: 'u1', iat: n - 60, exp: n + 3500, email: 'moniteurs.lpc@monibulle-app.firebaseapp.com', email_verified: false, ...change };
  const h = { alg: 'RS256', kid: 'k1', typ: 'JWT', ...entete };
  const corps = b64(h) + '.' + b64(c);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cleSignature, new TextEncoder().encode(corps));
  return corps + '.' + Buffer.from(sig).toString('base64url');
}
const appels = [];
function env(repondre) {
  return { AI: { run: async (modele, entree) => { appels.push({ modele, entree }); return repondre(modele, entree); } } };
}
const OK = env(() => ({ choices: [{ message: { role: 'assistant', content: 'Travail du poumon-ballast avec [E1].' } }] }));
const req = (o = {}) => new Request('https://relais.exemple.workers.dev/', {
  method: o.method || 'POST',
  headers: { Origin: o.origin === undefined ? 'https://monibulle.fr' : o.origin, 'Content-Type': 'application/json', ...(o.jeton ? { Authorization: 'Bearer ' + o.jeton } : {}) },
  body: (o.method || 'POST') === 'POST' ? JSON.stringify(o.corps === undefined ? { texte: 'travail du poumon balast avec [E1]' } : o.corps) : undefined,
});
const lire = async r => ({ status: r.status, corps: r.status === 204 ? null : await r.json().catch(() => null), h: Object.fromEntries(r.headers) });

let ok = 0, ko = 0;
async function cas(nom, fn) {
  try { await fn(); ok++; console.log('  ok   ' + nom); }
  catch (e) { ko++; console.log('  FAIL ' + nom + '\n       ' + String(e && e.message || e).split('\n').slice(0, 6).join('\n       ')); }
}

console.log('Relais IA (Cloudflare)');
await cas('un appareil connecté au club obtient la note mise au propre', async () => {
  appels.length = 0;
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), OK));
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.corps, { texte: 'Travail du poumon-ballast avec [E1].' });
  assert.strictEqual(r.h['access-control-allow-origin'], 'https://monibulle.fr');
  assert.strictEqual(r.h['cache-control'], 'no-store');
  assert.strictEqual(appels.length, 1);
  assert.strictEqual(appels[0].modele, '@cf/google/gemma-4-26b-a4b-it');
  const m = appels[0].entree.messages;
  assert.strictEqual(m[0].role, 'system');
  assert.match(m[0].content, /^Tu mets au propre la note qu'un moniteur de plongée/);
  assert.strictEqual(m[1].content, '<note>\ntravail du poumon balast avec [E1]\n</note>');
  assert.strictEqual(appels[0].entree.temperature, 0.2);
});
await cas('les deux consignes sont les mêmes que celles de la page', async () => {
  const page = fs.readFileSync(path.join(ICI, '..', 'src', 'logic.js'), 'utf8');
  for (const nom of ['CONSIGNE-IA', 'CONSIGNE-SEANCE']) {
    const re = new RegExp('/\\*' + nom + '\\*/[\\s\\S]*?/\\*FIN-' + nom + '\\*/');
    assert.ok(page.match(re)[0].length > 400, nom);
    assert.strictEqual(fs.readFileSync(SRC, 'utf8').match(re)[0], page.match(re)[0], nom);
  }
});
await cas('proposer une séance : la demande et la fiche partent avec la consigne de l\'assistant', async () => {
  appels.length = 0;
  const e = env(() => ({ response: '## Objectif\n- Vider son masque.' }));
  const corps = { tache: 'seance', demande: 'Thème : Vidage de masque\nÉlèves : 1\n- [E1] : 4 compétences acquises sur 10', fiche: 'Thème : Vidage de masque\nObjectif : …' };
  const r = await lire(await relais.fetch(req({ jeton: await jeton(), corps }), e));
  assert.deepStrictEqual([r.status, r.corps], [200, { texte: '## Objectif\n- Vider son masque.' }]);
  const m = appels[0].entree.messages;
  assert.match(m[0].content, /^Tu aides un moniteur de plongée, initiateur FFESSM/);
  assert.strictEqual(m[1].content, '<demande>\n' + corps.demande + '\n</demande>\n<fiche>\n' + corps.fiche + '\n</fiche>');
  assert.strictEqual(appels[0].entree.max_tokens, 1300);
  // Sans fiche, pour un thème libre.
  appels.length = 0;
  await relais.fetch(req({ jeton: await jeton(), corps: { tache: 'seance', demande: 'Thème : Palmage' } }), e);
  assert.strictEqual(appels[0].entree.messages[1].content, '<demande>\nThème : Palmage\n</demande>');
});
await cas('séance : demande vide ou trop longue, fiche trop longue, connexion absente : refusé', async () => {
  for (const corps of [{ tache: 'seance' }, { tache: 'seance', demande: '  ' }, { tache: 'seance', demande: 'x'.repeat(3001) }, { tache: 'seance', demande: 'ok', fiche: 'x'.repeat(6001) }]) {
    assert.strictEqual((await relais.fetch(req({ jeton: await jeton(), corps }), OK)).status, 400, JSON.stringify(corps).slice(0, 40));
  }
  assert.strictEqual((await relais.fetch(req({ corps: { tache: 'seance', demande: 'ok' } }), OK)).status, 401);
});
await cas('les consignes des programmes sont les mêmes que celles de la page', async () => {
  const page = fs.readFileSync(path.join(ICI, '..', 'src', 'fosse.js'), 'utf8');
  for (const nom of ['CONSIGNE-FOSSE', 'CONSIGNE-NIVEAU', 'CONSIGNE-PMT']) {
    const re = new RegExp('/\\*' + nom + '\\*/[\\s\\S]*?/\\*FIN-' + nom + '\\*/');
    assert.ok(page.match(re)[0].length > 400, nom);
    assert.strictEqual(fs.readFileSync(SRC, 'utf8').match(re)[0], page.match(re)[0], nom);
  }
});
await cas('programme fosse, séance Niveau 2 ou 3 et séance sans scaphandre : chacun part avec sa consigne, le cadre et le MFT', async () => {
  for (const [tache, debut, jetons] of [['fosse', /^Tu aides le directeur de plongée d'un club FFESSM à préparer le programme d'une séance en fosse/, 1900], ['niveau', /^Tu aides un moniteur de plongée de la FFESSM à préparer une séance pratique en scaphandre pour des plongeurs en formation Niveau 1, Niveau 2 ou Niveau 3/, 1300],
    ['pmt', /^Tu aides un moniteur de plongée de la FFESSM à préparer une séance en piscine sans scaphandre/, 1300]]) {
    appels.length = 0;
    const e = env(() => ({ response: '## Avant la mise à l\'eau\n- Gréer.' }));
    const corps = { tache, demande: 'Groupes :\n1. « Niveau 2 » : 4 plongeurs', fiche: 'Cadre réglementaire…\nMFT Niveau 2…' };
    const r = await lire(await relais.fetch(req({ jeton: await jeton(), corps }), e));
    assert.deepStrictEqual([r.status, r.corps], [200, { texte: '## Avant la mise à l\'eau\n- Gréer.' }], tache);
    const m = appels[0].entree.messages;
    assert.match(m[0].content, debut);
    assert.strictEqual(m[1].content, '<demande>\n' + corps.demande + '\n</demande>\n<fiche>\n' + corps.fiche + '\n</fiche>');
    assert.strictEqual(appels[0].entree.max_tokens, jetons);
  }
});
await cas('programmes : demande vide ou trop longue, fiche absente ou trop longue, connexion absente : refusé', async () => {
  for (const tache of ['fosse', 'niveau', 'pmt']) {
    for (const corps of [{ tache }, { tache, demande: 'ok' }, { tache, demande: '  ', fiche: 'ok' }, { tache, demande: 'x'.repeat(4001), fiche: 'ok' }, { tache, demande: 'ok', fiche: 'x'.repeat(12001) }]) {
      assert.strictEqual((await relais.fetch(req({ jeton: await jeton(), corps }), OK)).status, 400, JSON.stringify(corps).slice(0, 40));
    }
    assert.strictEqual((await relais.fetch(req({ corps: { tache, demande: 'ok', fiche: 'ok' } }), OK)).status, 401);
  }
});
await cas('la réponse au format classique de Workers AI marche aussi, et les clés de Google ne sont lues qu\'une fois', async () => {
  const e = env(() => ({ response: '  Palmage correct.  ' }));
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), e));
  assert.deepStrictEqual([r.status, r.corps], [200, { texte: 'Palmage correct.' }]);
  assert.strictEqual(lecturesCles, 1);
});
await cas('le compte administrateur est accepté comme celui des moniteurs', async () => {
  const r = await lire(await relais.fetch(req({ jeton: await jeton({ email: 'admin.lpc@monibulle-app.firebaseapp.com' }) }), OK));
  assert.strictEqual(r.status, 200);
  // Une adresse qui ressemble ne passe pas. Un compte sans club non plus, ni celui de la plateforme, ni ceux de l'ancien projet.
  for (const email of ['admin.lpc@monibulle-app.firebaseapp.com.exemple.fr', 'ADMIN.lpc@monibulle-app.firebaseapp.com', 'admin@exemple.fr',
    'admin@monibulle-app.firebaseapp.com', 'moniteurs@monibulle-app.firebaseapp.com', 'plateforme@monibulle-app.firebaseapp.com',
    'moniteurs@lpc-suivi-n1.firebaseapp.com', 'admin.lpc@lpc-suivi-n1.firebaseapp.com']) {
    assert.strictEqual((await relais.fetch(req({ jeton: await jeton({ email }) }), OK)).status, 401, email);
  }
});
await cas('les comptes d\'un club passent si le club est ouvert, et seulement dans ce cas', async () => {
  const D = '@monibulle-app.firebaseapp.com';
  // La fiche du LPC a été lue aux premiers appels, puis gardée : on ne compte ici que les lectures qui suivent.
  lecturesRegistre.length = 0;
  for (const email of ['moniteurs.abysse' + D, 'admin.abysse' + D]) {
    assert.strictEqual((await relais.fetch(req({ jeton: await jeton({ email }) }), OK)).status, 200, email);
  }
  // Le registre n'est relu qu'une fois : la réponse est gardée.
  assert.deepStrictEqual(lecturesRegistre, ['abysse']);
  // Un compte au bon format, mais d'un club que la plateforme n'a pas ouvert.
  assert.strictEqual((await relais.fetch(req({ jeton: await jeton({ email: 'admin.pirate' + D }) }), OK)).status, 401);
  assert.deepStrictEqual(lecturesRegistre, ['abysse', 'pirate']);
  // Le LPC est un club comme les autres : sa fiche, déjà lue, n'est pas redemandée.
  assert.strictEqual((await relais.fetch(req({ jeton: await jeton() }), OK)).status, 200);
  assert.deepStrictEqual(lecturesRegistre, ['abysse', 'pirate']);
  // Des adresses qui ressemblent ne passent pas, et le registre n'est même pas consulté.
  for (const email of ['admin.' + D, 'admin..abysse' + D, 'admin.Abysse' + D, 'admin.a' + D, 'president.abysse' + D, 'admin.abysse@exemple.fr', 'admin.abysse/../lpc' + D]) {
    assert.strictEqual((await relais.fetch(req({ jeton: await jeton({ email }) }), OK)).status, 401, email);
  }
  assert.strictEqual(lecturesRegistre.length, 2);
});
await cas('l\'ancienne adresse du LPC reste acceptée le temps de la bascule', async () => {
  for (const origin of ['https://lpc-moniteurs.fr', 'https://www.lpc-moniteurs.fr']) {
    const r = await lire(await relais.fetch(req({ origin, jeton: await jeton() }), OK));
    assert.deepStrictEqual([r.status, r.h['access-control-allow-origin']], [200, origin]);
  }
  assert.strictEqual((await relais.fetch(req({ origin: 'https://lpc-moniteurs.fr.exemple.fr', jeton: await jeton() }), OK)).status, 403);
});
await cas('le www du site est accepté, la préparation du navigateur (OPTIONS) aussi', async () => {
  const r = await lire(await relais.fetch(req({ jeton: await jeton(), origin: 'https://www.monibulle.fr' }), OK));
  assert.strictEqual(r.status, 200);
  const p = await lire(await relais.fetch(req({ method: 'OPTIONS' }), OK));
  assert.strictEqual(p.status, 204);
  assert.strictEqual(p.h['access-control-allow-headers'], 'Authorization, Content-Type');
  assert.strictEqual(p.h['access-control-allow-methods'], 'POST, OPTIONS');
});
await cas('un autre site est refusé, sans même appeler le modèle', async () => {
  appels.length = 0;
  for (const origin of ['https://exemple.fr', '', 'https://monibulle.fr.exemple.fr', 'http://monibulle.fr']) {
    const r = await lire(await relais.fetch(req({ jeton: await jeton(), origin }), OK));
    assert.strictEqual(r.status, 403, origin);
    assert.strictEqual(r.h['access-control-allow-origin'], undefined);
  }
  assert.strictEqual((await relais.fetch(req({ method: 'OPTIONS', origin: 'https://exemple.fr' }), OK)).status, 403);
  assert.strictEqual(appels.length, 0);
});
await cas('sans jeton valable, rien ne passe', async () => {
  appels.length = 0;
  const n = maintenant();
  const mauvais = [
    '', 'abc', 'a.b.c',
    await jeton({ aud: 'autre-projet' }),
    await jeton({ iss: 'https://securetoken.google.com/autre-projet' }),
    await jeton({ email: 'quelquun@exemple.fr' }),
    await jeton({ email: undefined }),
    await jeton({ exp: n - 10 }),
    await jeton({ iat: n + 3600 }),
    await jeton({ sub: '' }),
    await jeton({}, autre.privateKey),
    await jeton({}, paire.privateKey, { alg: 'none' }),
    await jeton({}, paire.privateKey, { kid: 'inconnue' }),
  ];
  // Un jeton dont on a changé le contenu après la signature.
  const bon = await jeton();
  const [h, , s] = bon.split('.');
  mauvais.push(h + '.' + b64({ ...JSON.parse(Buffer.from(bon.split('.')[1], 'base64url')), email: 'moniteurs.lpc@monibulle-app.firebaseapp.com', aud: 'monibulle-app', sub: 'pirate' }) + '.' + s);
  for (const j of mauvais) {
    const r = await lire(await relais.fetch(req({ jeton: j }), OK));
    assert.strictEqual(r.status, 401, j.slice(0, 40));
    assert.deepStrictEqual(r.corps, { erreur: 'connexion' });
  }
  assert.strictEqual(appels.length, 0);
});
await cas('texte vide ou trop long : refusé', async () => {
  for (const corps of [{ texte: '' }, { texte: '   ' }, {}, { texte: 'x'.repeat(1001) }, { texte: 42 }]) {
    const r = await lire(await relais.fetch(req({ jeton: await jeton(), corps }), OK));
    assert.strictEqual(r.status, 400, JSON.stringify(corps).slice(0, 30));
  }
});
await cas('seul POST est accepté', async () => {
  const r = await lire(await relais.fetch(req({ jeton: await jeton(), method: 'GET' }), OK));
  assert.strictEqual(r.status, 405);
});
await cas('si Gemma refuse l\'option de réflexion, on la retire, puis on passe à Mistral', async () => {
  appels.length = 0;
  const e = env((modele, entree) => {
    if (modele.includes('gemma')) throw new Error(entree.chat_template_kwargs ? 'option inconnue' : 'modèle indisponible');
    return { response: 'Texte de secours.' };
  });
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), e));
  assert.deepStrictEqual([r.status, r.corps], [200, { texte: 'Texte de secours.' }]);
  assert.deepStrictEqual(appels.map(a => [a.modele, !!a.entree.chat_template_kwargs]), [['@cf/google/gemma-4-26b-a4b-it', true], ['@cf/google/gemma-4-26b-a4b-it', false], ['@cf/mistralai/mistral-small-3.1-24b-instruct', false]]);
});
await cas('la part gratuite du jour épuisée : 429, sans essayer les autres modèles', async () => {
  appels.length = 0;
  const e = env(() => { throw new Error('AiError: 4006: you have used up your daily free allocation of 10,000 neurons'); });
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), e));
  assert.deepStrictEqual([r.status, r.corps], [429, { erreur: 'quota' }]);
  assert.strictEqual(appels.length, 1);
});
await cas('tous les modèles en panne, ou une réponse vide : 502', async () => {
  const e = env(() => { throw new Error('panne'); });
  assert.strictEqual((await relais.fetch(req({ jeton: await jeton() }), e)).status, 502);
  const vide = env(() => ({ response: '   ' }));
  assert.strictEqual((await relais.fetch(req({ jeton: await jeton() }), vide)).status, 502);
});
await cas('la réflexion du modèle, s\'il en écrit, ne sort pas', async () => {
  const e = env(() => ({ response: '<think>Je réfléchis.</think>Remontée contrôlée réussie.' }));
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), e));
  assert.deepStrictEqual(r.corps, { texte: 'Remontée contrôlée réussie.' });
});
await cas('une panne imprévue du relais part quand même avec les en-têtes que le navigateur attend', async () => {
  const casse = { get AI() { throw new Error('imprévu'); } };
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), casse));
  assert.deepStrictEqual([r.status, r.corps], [500, { erreur: 'panne' }]);
  assert.strictEqual(r.h['access-control-allow-origin'], 'https://monibulle.fr');
});
await cas('liaison AI oubliée dans Cloudflare : une erreur claire', async () => {
  const r = await lire(await relais.fetch(req({ jeton: await jeton() }), {}));
  assert.deepStrictEqual([r.status, r.corps], [500, { erreur: 'liaison' }]);
});

// ===== Les comptes des clubs =====
const PF = 'plateforme@monibulle-app.firebaseapp.com', D = '@monibulle-app.firebaseapp.com';
const AVEC = { COMPTE_GOOGLE, AI: OK.AI };
const ouvrir = async (o, env = AVEC, mail = PF) => lire(await relais.fetch(req({ jeton: await jeton({ email: mail }), corps: { tache: 'ouvrir', ...o } }), env));
const changer = async (o, env = AVEC, mail = PF) => lire(await relais.fetch(req({ jeton: await jeton({ email: mail }), corps: { tache: 'code', ...o } }), env));
await cas('la plateforme ouvre un club : ses deux comptes sont créés avec leurs codes, et rien n\'est renvoyé', async () => {
  google.appels.length = 0;
  const r = await ouvrir({ club: 'corail', moniteurs: 'code-moniteurs-1', admin: 'code-admin-1' });
  assert.deepStrictEqual([r.status, r.corps], [200, { ok: true }]);
  assert.deepStrictEqual([google.comptes.get('moniteurs.corail' + D).code, google.comptes.get('admin.corail' + D).code], ['code-moniteurs-1', 'code-admin-1']);
  assert.deepStrictEqual(google.appels, ['jeton', 'créer moniteurs.corail' + D, 'créer admin.corail' + D]);
  assert.ok(!JSON.stringify(r).includes('code-'), 'aucun code dans la réponse');
  // Le jeton d'accès Google est gardé : un second club n'en redemande pas.
  google.appels.length = 0;
  assert.strictEqual((await ouvrir({ club: 'murene', moniteurs: 'murene-mon', admin: 'murene-adm' })).status, 200);
  assert.ok(!google.appels.includes('jeton'));
});
await cas('un compte déjà créé à la main reçoit le code donné, sans doublon', async () => {
  google.comptes.set('admin.sevran' + D, { id: 'u-main', code: 'ancien-code' });
  google.appels.length = 0;
  const r = await ouvrir({ club: 'sevran', moniteurs: 'sevran-mon', admin: 'sevran-adm' });
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual([google.comptes.get('admin.sevran' + D).code, google.comptes.get('admin.sevran' + D).id], ['sevran-adm', 'u-main']);
  assert.deepStrictEqual(google.appels, ['créer moniteurs.sevran' + D, 'créer admin.sevran' + D, 'changer admin.sevran' + D]);
});
await cas('ouvrir : seul le compte de la plateforme, un identifiant valable, un club pas encore ouvert, deux codes différents', async () => {
  const n = google.comptes.size;
  for (const mail of ['admin.lpc' + D, 'moniteurs.lpc' + D]) assert.deepStrictEqual((await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, AVEC, mail)).status, 401, mail);
  const cas2 = [[{ club: 'abysse', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, 409, 'deja'], [{ club: 'Pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, 400, 'club'],
    [{ club: 'monibulle', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, 400, 'club'], [{ club: 'plateforme', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, 400, 'club'],
    [{ club: 'pirate', moniteurs: 'court', admin: 'bbbbbb' }, 400, 'code'], [{ club: 'pirate', moniteurs: 'aaaaaa', admin: ' bbbbbb' }, 400, 'code'],
    [{ club: 'pirate', moniteurs: 'aaaaaa' }, 400, 'code'], [{ club: 'pirate', moniteurs: 'aaaaaa', admin: 'aaaaaa' }, 400, 'meme']];
  for (const [o, st, e] of cas2) assert.deepStrictEqual([(await ouvrir(o)).status, (await ouvrir(o)).corps], [st, { erreur: e }], JSON.stringify(o));
  assert.strictEqual(google.comptes.size, n, 'aucun compte créé');
  // Sans la clé dans Cloudflare : une erreur claire, et l'IA marche toujours.
  assert.deepStrictEqual([(await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, OK)).status, (await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, OK)).corps], [503, { erreur: 'cle' }]);
  assert.deepStrictEqual([(await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb' }, { COMPTE_GOOGLE: 'pas du json', AI: OK.AI })).corps], [{ erreur: 'cle' }]);
  // Le compte de la plateforme n'a pas accès à l'IA.
  assert.strictEqual((await relais.fetch(req({ jeton: await jeton({ email: PF }) }), AVEC)).status, 401);
});
await cas('changer un code : le compte reçoit le nouveau code, le même code pour les deux comptes est refusé', async () => {
  google.comptes.set('moniteurs.abysse' + D, { id: 'u-am', code: 'abysse-mon' });
  google.comptes.set('admin.abysse' + D, { id: 'u-aa', code: 'abysse-adm' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'moniteurs', nouveau: 'abysse-mon-2' })).corps, { ok: true });
  assert.strictEqual(google.comptes.get('moniteurs.abysse' + D).code, 'abysse-mon-2');
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'admin', nouveau: 'abysse-mon-2' })).corps, { erreur: 'meme' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'moniteurs', nouveau: 'abysse-adm' })).corps, { erreur: 'meme' });
  assert.strictEqual(google.comptes.get('admin.abysse' + D).code, 'abysse-adm');
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'admin', nouveau: 'abysse-adm-2' })).corps, { ok: true });
  assert.strictEqual(google.comptes.get('admin.abysse' + D).code, 'abysse-adm-2');
  // Un club pas encore ouvert, un rôle inconnu, un code trop court, un autre compte que la plateforme.
  assert.deepStrictEqual((await changer({ club: 'pirate', role: 'admin', nouveau: 'abcdefg' })).corps, { erreur: 'ferme' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'plateforme', nouveau: 'abcdefg' })).corps, { erreur: 'code' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'admin', nouveau: 'abc' })).corps, { erreur: 'code' });
  assert.strictEqual((await changer({ club: 'abysse', role: 'admin', nouveau: 'abcdefg' }, AVEC, 'admin.abysse' + D)).status, 401);
  assert.strictEqual(google.comptes.get('admin.abysse' + D).code, 'abysse-adm-2');
});
await cas('le code des élèves : créé à l\'ouverture ou après coup, différent des deux autres, et sans accès à l\'IA', async () => {
  // À l'ouverture, avec trois codes, le club a ses trois comptes.
  google.appels.length = 0;
  assert.deepStrictEqual((await ouvrir({ club: 'requin', moniteurs: 'requin-mon', admin: 'requin-adm', eleves: 'requin-elv' })).corps, { ok: true });
  assert.deepStrictEqual(['moniteurs', 'admin', 'eleves'].map(r => (google.comptes.get(r + '.requin' + D) || {}).code), ['requin-mon', 'requin-adm', 'requin-elv']);
  // Trois codes différents, et un code des élèves bien formé.
  assert.deepStrictEqual((await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb', eleves: 'aaaaaa' })).corps, { erreur: 'meme' });
  assert.deepStrictEqual((await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb', eleves: 'bbbbbb' })).corps, { erreur: 'meme' });
  assert.deepStrictEqual((await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb', eleves: 'abc' })).corps, { erreur: 'code' });
  assert.ok(!google.comptes.has('eleves.pirate' + D));
  // Un club ouvert avant l'arrivée de ce code : « changer » crée son compte des élèves.
  assert.ok(!google.comptes.has('eleves.abysse' + D));
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'eleves', nouveau: 'abysse-elv' })).corps, { ok: true });
  assert.strictEqual(google.comptes.get('eleves.abysse' + D).code, 'abysse-elv');
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'eleves', nouveau: 'abysse-elv-2' })).corps, { ok: true });
  assert.strictEqual(google.comptes.get('eleves.abysse' + D).code, 'abysse-elv-2');
  // Le code des élèves ne peut être ni celui des moniteurs ni celui de l'administrateur, et l'inverse non plus.
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'eleves', nouveau: 'abysse-mon-2' })).corps, { erreur: 'meme' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'eleves', nouveau: 'abysse-adm-2' })).corps, { erreur: 'meme' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'moniteurs', nouveau: 'abysse-elv-2' })).corps, { erreur: 'meme' });
  assert.deepStrictEqual((await changer({ club: 'abysse', role: 'admin', nouveau: 'abysse-elv-2' })).corps, { erreur: 'meme' });
  assert.strictEqual(google.comptes.get('eleves.abysse' + D).code, 'abysse-elv-2');
  // Le compte des élèves n'a droit à rien ici : ni à l'IA, ni aux codes. Et « eleves » ne peut pas être l'identifiant d'un club.
  assert.strictEqual((await relais.fetch(req({ jeton: await jeton({ email: 'eleves.lpc' + D }) }), AVEC)).status, 401);
  assert.strictEqual((await changer({ club: 'abysse', role: 'eleves', nouveau: 'abcdefg' }, AVEC, 'eleves.abysse' + D)).status, 401);
  assert.deepStrictEqual((await ouvrir({ club: 'eleves', moniteurs: 'aaaaaa', admin: 'bbbbbb', eleves: 'cccccc' })).corps, { erreur: 'club' });
});
await cas('Google en panne : une erreur claire', async () => {
  google.panne = true;
  const r = await ouvrir({ club: 'pirate', moniteurs: 'aaaaaa', admin: 'bbbbbb' });
  google.panne = false;
  assert.deepStrictEqual([r.status, r.corps], [502, { erreur: 'google' }]);
  assert.strictEqual(r.h['access-control-allow-origin'], 'https://monibulle.fr');
});

globalThis.fetch = vraiFetch;
fs.rmSync(tmp, { recursive: true, force: true });
console.log('\n' + (ko ? ko + ' échec(s), ' + ok + ' réussite(s)' : 'Tout passe, ' + ok + ' contrôles'));
process.exit(ko ? 1 : 0);
