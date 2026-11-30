// Relais IA de Monibulle, le site https://monibulle.fr
// Il fait deux choses avec Workers AI, sur le plan gratuit de Cloudflare : corriger le mot d'une séance,
// et proposer un déroulé de séance à partir d'une fiche du club.
//
// À coller tel quel dans un Worker Cloudflare qui a une liaison Workers AI nommée AI (voir LISEZMOI.md).
// Il ne garde rien. Il vérifie que l'appel vient du site et d'un appareil connecté avec le code du club,
// envoie la note au modèle (le site a déjà remplacé les prénoms des élèves par des repères [E1], [E2]…)
// et renvoie le texte mis au propre.
//
// Les deux consignes ci-dessous sont recopiées depuis src/logic.js par build.py : les modifier là-bas, pas ici.

const PROJET = "monibulle-app";
// Les deux comptes d'un club : moniteurs.<identifiant>@… pour les moniteurs, admin.<identifiant>@… pour son administrateur.
// Le compte de la plateforme, qui ouvre les clubs, n'a pas à passer par ici.
const COMPTE = /^(moniteurs|admin)\.([a-z0-9][a-z0-9-]{0,28}[a-z0-9])@monibulle-app\.firebaseapp\.com$/;
// L'ancienne adresse du LPC reste admise le temps de la bascule vers monibulle.fr.
const ORIGINES = ["https://monibulle.fr", "https://www.monibulle.fr", "https://lpc-moniteurs.fr", "https://www.lpc-moniteurs.fr"];
// Le premier modèle qui répond gagne. Gemma 4 est ouvert au plan gratuit, Mistral Small sert de secours.
const MODELES = [
  { id: "@cf/google/gemma-4-26b-a4b-it", options: { chat_template_kwargs: { enable_thinking: false } } },
  { id: "@cf/google/gemma-4-26b-a4b-it", options: {} },
  { id: "@cf/mistralai/mistral-small-3.1-24b-instruct", options: {} },
];
const CLES_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX = 1000;          // longueur d'une note à corriger
const MAX_DEMANDE = 3000;  // la demande de séance : thème, conditions, élèves
const MAX_FICHE = 6000;    // la fiche du club jointe à la demande

/*CONSIGNE-IA*/const CONSIGNE_IA=`Tu mets au propre la note qu'un moniteur de plongée a écrite ou dictée après une séance de formation Niveau 1 (FFESSM). La note est entre les balises <note> et </note>.
- Corrige l'orthographe, la grammaire et la ponctuation.
- Corrige les mots que la dictée vocale a mal compris quand le bon mot est évident, surtout le vocabulaire de la plongée (palmage, poumon-ballast, gilet, stab, détendeur, embout, vidage de masque, lâcher et reprise d'embout, remontée contrôlée, tour d'horizon, signes, palier, bloc, lestage, canard, flottabilité).
- Garde le sens, les faits, le ton et la personne grammaticale du moniteur. Fais des phrases courtes.
- N'ajoute aucune information, aucune appréciation et aucun conseil absents de la note. Ne retire aucun fait.
- Si la note est longue ou se répète, resserre-la sans perdre de fait.
- Les repères entre crochets comme [E1] remplacent des prénoms d'élèves. Recopie-les tels quels.
- Réponds uniquement par la note mise au propre, en français, sans titre, sans liste, sans guillemets, sans balises et sans commentaire, en 800 caractères au plus.`;/*FIN-CONSIGNE-IA*/

/*CONSIGNE-SEANCE*/const CONSIGNE_SEANCE=`Tu aides un moniteur de plongée, initiateur FFESSM, à préparer une séance pratique pour des élèves en formation Niveau 1. Tu proposes un plan de séance qu'il relira et adaptera. Il reste seul responsable de sa séance.

Méthode à suivre, celle de la formation des initiateurs :
- Un objectif opérationnel, « à la fin de la séance, l'élève sera capable de… », avec des critères de réussite observables.
- Une justification qui relie l'exercice à la réalité de la plongée.
- Les prérequis à vérifier avant de commencer.
- Une progression du plus simple au plus complet (avec appui puis sans, peu profond puis plus profond, à l'arrêt puis en déplacement), et un retour à l'étape précédente pour l'élève en difficulté.
- Pour chaque exercice, une démonstration lente et décomposée, l'exécution par l'élève, puis la correction.
- Peu de consignes nouvelles à la fois, et une séance qui se termine sur une réussite.
- Un geste se maîtrise rarement en une séance. Respecte l'étape de la progression indiquée dans la demande. En initiation, l'élève découvre le geste avec des aides, sans chercher la réussite complète. En perfectionnement, il reprend là où il s'était arrêté et les aides sont retirées peu à peu. En maîtrise, les situations varient et le geste est évalué selon les critères. Ne cherche pas à tout faire, et dis dans le débriefing ce qui restera pour la séance suivante.
- Quand la demande compte plusieurs thèmes, construis une seule séance qui les enchaîne dans l'ordre le plus logique. Répartis le temps demandé entre eux, annonce cette répartition dans « Dans l'eau », et traite chaque thème dans « Objectif », « Sécurité » et « Fautes fréquentes ». La limite passe alors à 520 mots.

Règles de sécurité :
- Quand une fiche du club est fournie entre <fiche> et </fiche>, appuie-toi d'abord sur elle et n'en contredis aucun point.
- N'invente aucun chiffre de sécurité (profondeur, durée, nombre d'élèves, encadrement) absent de la fiche ou de la demande. Ne dépasse jamais la profondeur maximale de la demande.
- Pour l'encadrement, l'effectif et l'organisation du bassin, renvoie aux consignes du directeur de plongée.
- Rappelle les consignes de base. À la descente, équilibrer les oreilles et le masque. À la remontée, ne jamais bloquer sa respiration et remonter lentement. Le moniteur reste à portée de main de l'élève qui réalise l'exercice.
- Tiens compte de ce qui est dit de chaque élève. Un élève qui appréhende reprend à l'étape la plus simple, un élève qui a déjà acquis le geste le consolide ou aide à la démonstration.
- Si le thème demandé n'a rien à voir avec une séance de plongée, réponds seulement « Ce thème ne correspond pas à une séance de plongée. ».

Les repères entre crochets comme [E1] remplacent les prénoms des élèves. Recopie-les tels quels.

Réponds en français, sans introduction ni conclusion, avec exactement ces huit parties dans cet ordre, chacune précédée de son titre sur une ligne qui commence par « ## » :
## Objectif
## Pourquoi
## Avant de commencer
## Sécurité
## Briefing
## Dans l'eau
## Fautes fréquentes
## Débriefing
Dans chaque partie, des lignes courtes qui commencent par « - ». Dans « Dans l'eau », une ligne par exercice, dans l'ordre, avec une durée indicative entre parenthèses, le tout tenant dans le temps demandé. Pas de gras, pas de tableau, 380 mots au plus.`;/*FIN-CONSIGNE-SEANCE*/

export default {
  async fetch(req, env) {
    const origine = req.headers.get("Origin") || "";
    const permise = ORIGINES.includes(origine);
    const base = permise ? { "Access-Control-Allow-Origin": origine, "Vary": "Origin" } : { "Vary": "Origin" };
    const json = (o, status) => new Response(JSON.stringify(o), { status, headers: { ...base, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

    // Quoi qu'il arrive, la réponse part avec ses en-têtes : sans eux, le navigateur ne montre au site qu'une panne de réseau.
    try {
      if (req.method === "OPTIONS") {
        if (!permise) return new Response(null, { status: 403, headers: base });
        return new Response(null, { status: 204, headers: { ...base, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "86400" } });
      }
      if (!permise) return json({ erreur: "origine" }, 403);
      if (req.method !== "POST") return json({ erreur: "methode" }, 405);

      const jeton = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const mail = await jetonValide(jeton);
      if (!mail) return json({ erreur: "connexion" }, 401);
      // Un compte au bon format ne suffit pas : il faut que la plateforme ait ouvert ce club.
      const club = COMPTE.exec(mail)[2];
      if (!(await clubOuvert(club, jeton))) return json({ erreur: "connexion" }, 401);

      let b = null;
      try { b = await req.json(); } catch (e) {}
      const chaine = v => (typeof v === "string" ? v.trim() : "");
      let consigne, contenu, jetons, limite;
      if (b && b.tache === "seance") {
        // Proposer une séance : la demande du moniteur, et la fiche du club si le thème en a une.
        const demande = chaine(b.demande), fiche = chaine(b.fiche);
        if (!demande || demande.length > MAX_DEMANDE || fiche.length > MAX_FICHE) return json({ erreur: "texte" }, 400);
        consigne = CONSIGNE_SEANCE;
        contenu = "<demande>\n" + demande + "\n</demande>" + (fiche ? "\n<fiche>\n" + fiche + "\n</fiche>" : "");
        jetons = 1300; limite = 6000;
      } else {
        // Corriger une note.
        const texte = chaine(b && b.texte);
        if (!texte || texte.length > MAX) return json({ erreur: "texte" }, 400);
        consigne = CONSIGNE_IA;
        contenu = "<note>\n" + texte + "\n</note>";
        jetons = 700; limite = MAX;
      }
      if (!env || !env.AI || typeof env.AI.run !== "function") return json({ erreur: "liaison" }, 500);

      for (const m of MODELES) {
        try {
          const r = await env.AI.run(m.id, {
            messages: [{ role: "system", content: consigne }, { role: "user", content: contenu }],
            max_tokens: jetons, temperature: 0.2, ...m.options,
          });
          const t = texteDe(r).replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
          if (t) return json({ texte: t.slice(0, limite) }, 200);
        } catch (e) {
          if (quotaEpuise(e)) return json({ erreur: "quota" }, 429);
        }
      }
      return json({ erreur: "ia" }, 502);
    } catch (e) {
      return json({ erreur: "panne" }, 500);
    }
  },
};

// Le texte de la réponse, quelle que soit sa forme (Workers AI classique ou format OpenAI).
function texteDe(r) {
  if (!r) return "";
  if (typeof r === "string") return r;
  if (typeof r.response === "string") return r.response;
  const c = Array.isArray(r.choices) && r.choices[0];
  if (c) {
    if (c.message && typeof c.message.content === "string") return c.message.content;
    if (typeof c.text === "string") return c.text;
  }
  if (r.result) return texteDe(r.result);
  return "";
}

// La part gratuite du jour est épuisée : inutile d'essayer un autre modèle, elle est commune à tous.
function quotaEpuise(e) {
  return /4006|daily free allocation|neurons/i.test(String((e && (e.message || e)) || ""));
}

// ===== Vérification du jeton de connexion Firebase (celui du compte unique du club) =====
let cles = null, clesExpire = 0, clesLues = 0;

const b64url = s => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
};
const lireJSON = s => JSON.parse(new TextDecoder().decode(b64url(s)));

async function cle(kid) {
  const n = Date.now();
  const connue = cles && cles.some(k => k.kid === kid);
  // On relit les clés publiques de Google quand elles ont expiré, ou pour une clé inconnue (au plus une fois par minute).
  if (!cles || n > clesExpire || (!connue && n - clesLues > 60000)) {
    clesLues = n;
    const r = await fetch(CLES_URL);
    if (r.ok) {
      const j = await r.json();
      const m = /max-age=(\d+)/.exec(r.headers.get("Cache-Control") || "");
      cles = Array.isArray(j.keys) ? j.keys : [];
      clesExpire = n + (m ? +m[1] : 3600) * 1000;
    }
  }
  return (cles && cles.find(k => k.kid === kid)) || null;
}

// Le club est-il ouvert ? On lit sa fiche dans le registre de la base, avec le jeton de l'appareil : les règles de la base
// ne la montrent qu'aux comptes de ce club. La réponse est gardée dix minutes.
const ouverts = new Map();
async function clubOuvert(club, jeton) {
  const n = Date.now();
  if ((ouverts.get(club) || 0) > n) return true;
  try {
    const r = await fetch("https://firestore.googleapis.com/v1/projects/" + PROJET + "/databases/(default)/documents/clubs/" + encodeURIComponent(club), { headers: { Authorization: "Bearer " + jeton } });
    if (!r.ok) return false;
    ouverts.set(club, n + 600000);
    return true;
  } catch (e) {
    return false;
  }
}

// Rend l'adresse du compte quand le jeton est bon, sinon une chaîne vide.
async function jetonValide(jeton) {
  try {
    const p = String(jeton || "").split(".");
    if (p.length !== 3) return "";
    const h = lireJSON(p[0]), c = lireJSON(p[1]);
    if (h.alg !== "RS256" || !h.kid) return "";
    const n = Math.floor(Date.now() / 1000);
    if (c.aud !== PROJET || c.iss !== "https://securetoken.google.com/" + PROJET) return "";
    if (typeof c.exp !== "number" || c.exp <= n) return "";
    if (typeof c.iat !== "number" || c.iat > n + 300) return "";
    if (typeof c.auth_time === "number" && c.auth_time > n + 300) return "";
    if (!c.sub || typeof c.email !== "string" || !COMPTE.test(c.email)) return "";
    const jwk = await cle(h.kid);
    if (!jwk) return "";
    const k = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return (await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, b64url(p[2]), new TextEncoder().encode(p[0] + "." + p[1]))) ? c.email : "";
  } catch (e) {
    return "";
  }
}
