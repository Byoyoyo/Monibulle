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
globalThis.fetch = async (url) => {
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

globalThis.fetch = vraiFetch;
fs.rmSync(tmp, { recursive: true, force: true });
console.log('\n' + (ko ? ko + ' échec(s), ' + ok + ' réussite(s)' : 'Tout passe, ' + ok + ' contrôles'));
process.exit(ko ? 1 : 0);
