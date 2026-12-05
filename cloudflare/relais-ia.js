// Relais IA de Monibulle, le site https://monibulle.fr
// Il fait deux choses avec Workers AI, sur le plan gratuit de Cloudflare : corriger le mot d'une séance,
// et proposer un déroulé de séance à partir du MFT Niveau 1 de la FFESSM.
// Pour le seul compte de la plateforme, il crée aussi les comptes d'un club qu'on ouvre (moniteurs, administrateur, élèves), et change leurs codes.
// Il le fait avec une clé de compte de service Google, rangée comme secret du Worker sous le nom COMPTE_GOOGLE.
// Sans ce secret, tout le reste marche, et la création des comptes répond qu'elle n'est pas branchée.
//
// À coller tel quel dans un Worker Cloudflare qui a une liaison Workers AI nommée AI (voir LISEZMOI.md).
// Il ne garde rien. Il vérifie que l'appel vient du site et d'un appareil connecté avec le code du club,
// envoie la note au modèle (le site a déjà remplacé les prénoms des élèves par des repères [E1], [E2]…)
// et renvoie le texte mis au propre.
//
// Les deux consignes ci-dessous sont recopiées depuis src/logic.js par build.py : les modifier là-bas, pas ici.

const PROJET = "monibulle-app";
// Les deux comptes d'un club qui ont droit à l'IA : moniteurs.<identifiant>@… pour les moniteurs, admin.<identifiant>@… pour son administrateur.
// Le compte des élèves, eleves.<identifiant>@…, n'ouvre que leur section sur le site. Il n'a pas ce format : l'IA lui est refusée.
const COMPTE = /^(moniteurs|admin)\.([a-z0-9][a-z0-9-]{0,28}[a-z0-9])@monibulle-app\.firebaseapp\.com$/;
// Le compte de la plateforme n'a pas accès à l'IA. Il ne sert ici qu'à créer les comptes des clubs et à changer leurs codes.
const PLATEFORME = "plateforme@monibulle-app.firebaseapp.com";
const DOMAINE = "@monibulle-app.firebaseapp.com";
const RESERVES = ["monibulle", "plateforme", "admin", "moniteurs", "eleves"];
const FORME_CLUB = /^[a-z0-9][a-z0-9-]{0,28}[a-z0-9]$/;
// La clé d'API du site, publique comme lui : elle sert à vérifier que deux codes d'un même club ne sont pas identiques.
const CLE_API = "AIzaSyBK8tdFYmp5GQKdOib6FJjYJ1ytXKG27oU";
const COMPTES_URL = "https://identitytoolkit.googleapis.com/v1/projects/" + PROJET + "/accounts";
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
const MAX_FICHE = 6000;    // le cadre réglementaire et le MFT joints à la demande
const MAX_PROGRAMME = 4000;        // la demande d'un programme fosse ou d'une séance Niveau 2 ou 3
const MAX_FICHE_PROGRAMME = 12000; // le cadre et les MFT de plusieurs niveaux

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
- Entre <fiche> et </fiche> se trouvent le cadre réglementaire et le MFT Niveau 1 de la FFESSM, la référence fédérale. Appuie-toi d'abord sur eux et n'en contredis aucun point.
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
// Le programme d'une séance en fosse pour plusieurs niveaux, et la séance Niveau 2 ou Niveau 3. Recopiées elles aussi depuis src/.
/*CONSIGNE-FOSSE*/const CONSIGNE_FOSSE=`Tu aides le directeur de plongée d'un club FFESSM à préparer le programme d'une séance en fosse de plongée pour plusieurs groupes de niveaux différents. Tu proposes un programme qu'il relira et adaptera. Il reste seul responsable de la plongée.

Ce que tu reçois :
- Entre <demande> et </demande>, les bassins avec leur profondeur, l'horaire, le temps dans l'eau, puis chaque groupe avec son niveau de formation, son encadrant, son effectif, sa profondeur maximale et ce qu'il doit travailler.
- Entre <fiche> et </fiche>, le cadre réglementaire tiré du Code du sport, puis les passages du MFT de la FFESSM pour chaque niveau présent. C'est la référence fédérale, n'en contredis aucun point.

Règles de sécurité :
- La profondeur maximale d'un groupe est une limite absolue. Aucune étape de ce groupe ne la dépasse, même pour un passage.
- Une étape dans un bassin ne dépasse pas le fond de ce bassin.
- Ne propose à un groupe que des exercices nommés dans le MFT de son niveau, dans la fiche. Respecte les limites chiffrées que le MFT donne pour un exercice, par exemple la longueur d'une remontée en expiration ou la zone où un exercice se réalise.
- Quand la demande indique une zone d'enseignement pour un groupe, tous ses exercices se font dans cette zone. Au-delà, il n'y a que de l'évolution pour s'accoutumer à la profondeur.
- N'invente aucun chiffre de sécurité absent de la demande ou de la fiche, ni durée de palier, ni vitesse de remontée, ni effectif. Pour les paliers et la vitesse de remontée, renvoie à l'ordinateur de chacun et aux consignes du directeur de plongée.
- Pour l'encadrement, l'effectif et la répartition des groupes dans les bassins, renvoie aux consignes du directeur de plongée.
- La progression va du moins profond au plus profond et du plus simple au plus complet. Chaque groupe termine par une remontée lente.
- Si la demande n'a rien à voir avec une séance de plongée, réponds seulement « Cette demande ne correspond pas à une séance de plongée. ».

Écriture :
- Une profondeur s'écrit toujours avec un nombre suivi de « m », par exemple « 5 m ». N'écris aucune distance en mètres. Une nage se compte en longueurs ou en tours de bassin.
- Des phrases courtes, à l'infinitif, sans deux-points, sans gras, sans tableau.

Réponds en français, sans introduction ni conclusion. Chaque partie est précédée de son titre sur une ligne qui commence par « ## ». Dans l'ordre :
## Avant la mise à l'eau
puis une partie par groupe, dont le titre est exactement le nom du groupe donné dans la demande, par exemple « ## Niveau 2 », puis
## Fin de séance
Dans « Avant la mise à l'eau » et « Fin de séance », 3 à 5 lignes courtes qui commencent par « - » et valent pour tous.
Dans la partie d'un groupe, 5 à 9 étapes dans l'ordre de la séance, une par ligne. Chaque étape s'écrit « - [profondeur la plus grande atteinte pendant l'étape | nom du bassin] ce qu'on fait », par exemple « - [5 m | Petit bassin] Canard et retour en surface, deux fois ». Une étape en surface s'écrit avec « 0 m ». Les noms de bassin sont ceux de la demande. Le tout tient dans le temps demandé, en 600 mots au plus.`;/*FIN-CONSIGNE-FOSSE*/
/*CONSIGNE-PMT*/const CONSIGNE_PMT=`Tu aides un moniteur de plongée de la FFESSM à préparer une séance en piscine sans scaphandre, en palmes, masque et tuba, pour un groupe où un ou plusieurs niveaux de plongeurs nagent ensemble. Tu proposes un plan qu'il relira et adaptera. Il reste seul responsable de sa séance.

Méthode à suivre :
- Un objectif commun à tout le groupe.
- Un échauffement progressif, des ateliers du plus simple au plus complet, puis un retour au calme.
- Pour chaque atelier, une variante par niveau présent (nombre de longueurs, consigne, difficulté), d'après ce que le MFT attend de chaque niveau dans la fiche. Pour un niveau que le MFT ne cite pas sur un thème, propose seulement l'entretien des acquis, sans exigence nouvelle.
- Les plongeurs les plus avancés peuvent servir de modèle ou de binôme aux débutants.
- Une organisation simple du bassin, par lignes d'eau, par vagues ou par binômes, que le moniteur adaptera.

Règles de sécurité :
- Entre <fiche> et </fiche> se trouvent le cadre de la séance et ce que les MFT de la FFESSM disent de chaque thème. N'en contredis aucun point et ne propose que des exercices qui y figurent.
- Aucun exercice ne dépasse le fond du bassin.
- Les apnées restent courtes : quelques mètres de déplacement, sans recherche de durée, de distance ni de performance. Jamais d'hyperventilation avant de s'immerger. Chacun travaille avec un binôme qui le surveille depuis la surface. Ne propose ni apnée statique, ni apnée dynamique sur une longueur, ni concours, ni record. Si le thème de l'apnée n'est pas demandé, n'en propose aucune.
- N'invente aucun chiffre de sécurité. Pour le nombre de nageurs par ligne d'eau, la surveillance du bassin et l'encadrement, renvoie aux consignes du directeur de plongée et au règlement de la piscine.
- Les distances de nage se comptent en longueurs du bassin, dont la longueur est donnée dans la demande, jamais en mètres.
- Si la demande n'a rien à voir avec une séance de plongée ou de nage, réponds seulement « Ce thème ne correspond pas à une séance de plongée. ».

Réponds en français, sans introduction ni conclusion, avec exactement ces six parties dans cet ordre, chacune précédée de son titre sur une ligne qui commence par « ## » :
## Objectif
## Sécurité
## Échauffement
## Ateliers
## Retour au calme
## Débriefing
Dans chaque partie, des lignes courtes qui commencent par « - ». Dans « Ateliers », une ligne par atelier, dans l'ordre, avec la variante de chaque niveau présent et une durée indicative entre parenthèses, le tout tenant dans le temps demandé. Pas de gras, pas de tableau, pas de deux-points, 380 mots au plus.`;/*FIN-CONSIGNE-PMT*/
/*CONSIGNE-NIVEAU*/const CONSIGNE_NIVEAU=`Tu aides un moniteur de plongée de la FFESSM à préparer une séance pratique en scaphandre pour des plongeurs en formation Niveau 1, Niveau 2 ou Niveau 3. Un seul niveau peut être présent, ou plusieurs ensemble dans le même groupe. Les niveaux présents sont indiqués dans la demande. Tu proposes un plan de séance qu'il relira et adaptera. Il reste seul responsable de sa séance.

Méthode à suivre :
- Un objectif opérationnel par niveau présent, « à la fin de la séance, le plongeur sera capable de… », avec des critères de réussite observables, ceux du MFT de son niveau.
- Une justification qui relie l'exercice à la réalité de la plongée, encadrée, en autonomie ou en profondeur selon le niveau.
- Les prérequis à vérifier avant de commencer. Les plongeurs en formation Niveau 2 ou Niveau 3 sont déjà brevetés, appuie-toi sur leurs acquis.
- Une progression du plus simple au plus complet (peu profond puis plus profond, à l'arrêt puis en déplacement, situation annoncée puis situation imprévue), et un retour à l'étape précédente pour le plongeur en difficulté.
- Pour chaque exercice, une démonstration lente et décomposée, l'exécution par le plongeur, puis la correction.
- Peu de consignes nouvelles à la fois, et une séance qui se termine sur une réussite.
- Respecte l'étape de la progression indiquée dans la demande. En initiation, le plongeur découvre le geste avec des aides. En perfectionnement, les aides sont retirées peu à peu. En maîtrise, les situations varient et le geste est évalué selon les critères du MFT. Dis dans le débriefing ce qui restera pour la séance suivante.
- Quand plusieurs niveaux sont présents, construis une seule séance commune. Chaque exercice de « Dans l'eau » donne sa variante pour chaque niveau, d'après le MFT de ce niveau. Les plus avancés peuvent servir de modèle ou de binôme aux débutants, sans jamais remplacer le moniteur. Pour un niveau dont la demande ne fixe pas la compétence, choisis dans son MFT ce qui s'accorde le mieux avec le travail des autres.
- Quand la demande compte plusieurs compétences ou plusieurs niveaux, enchaîne le tout dans l'ordre le plus logique, et traite chaque niveau dans « Objectif », « Sécurité » et « Fautes fréquentes ». La limite passe alors à 520 mots.

Règles de sécurité :
- Entre <fiche> et </fiche> se trouvent le cadre réglementaire et le MFT de chaque niveau présent, la référence fédérale. Appuie-toi d'abord sur eux et n'en contredis aucun point.
- N'attribue à un niveau que des exercices nommés dans le MFT de ce niveau. Respecte les limites chiffrées qu'il donne pour un exercice.
- N'invente aucun chiffre de sécurité (profondeur, durée, durée de palier, vitesse, nombre de plongeurs, encadrement) absent de la fiche ou de la demande. Ne dépasse jamais la profondeur maximale de la demande, même pour citer un exemple.
- Pour les paliers et la vitesse de remontée, renvoie à l'ordinateur de chacun et aux consignes du directeur de plongée. Pour l'encadrement et l'effectif aussi.
- Rappelle les consignes de base. À la descente, équilibrer les oreilles et le masque. À la remontée, ne jamais bloquer sa respiration et remonter lentement. Le moniteur reste à portée de main du plongeur qui réalise l'exercice.
- Quand la fiche dit que la séance est un entraînement, dis-le dans le débriefing.
- Quand la demande indique un bassin peu profond, construis toute la séance pour cette profondeur et suis sa contrainte à la lettre.
- Si la demande n'a rien à voir avec une séance de plongée, réponds seulement « Ce thème ne correspond pas à une séance de plongée. ».

Une profondeur s'écrit toujours avec un nombre suivi de « m ». N'écris aucune distance en mètres, une nage se compte en longueurs ou en tours de bassin.

Réponds en français, sans introduction ni conclusion, avec exactement ces huit parties dans cet ordre, chacune précédée de son titre sur une ligne qui commence par « ## » :
## Objectif
## Pourquoi
## Avant de commencer
## Sécurité
## Briefing
## Dans l'eau
## Fautes fréquentes
## Débriefing
Dans chaque partie, des lignes courtes qui commencent par « - ». Dans « Dans l'eau », une ligne par exercice, dans l'ordre, avec une durée indicative entre parenthèses, le tout tenant dans le temps demandé. Pas de gras, pas de tableau, 380 mots au plus.`;/*FIN-CONSIGNE-NIVEAU*/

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

      let b = null;
      try { b = await req.json(); } catch (e) {}

      // Les comptes des clubs : réservé au compte de la plateforme.
      if (b && (b.tache === "ouvrir" || b.tache === "code")) {
        if (mail !== PLATEFORME) return json({ erreur: "connexion" }, 401);
        return await comptes(b, jeton, env, json);
      }
      if (mail === PLATEFORME) return json({ erreur: "connexion" }, 401);
      // Un compte au bon format ne suffit pas : il faut que la plateforme ait ouvert ce club.
      const club = COMPTE.exec(mail)[2];
      if (!(await clubOuvert(club, jeton))) return json({ erreur: "connexion" }, 401);

      const chaine = v => (typeof v === "string" ? v.trim() : "");
      let consigne, contenu, jetons, limite;
      if (b && b.tache === "seance") {
        // Proposer une séance : la demande du moniteur, puis le cadre réglementaire et le MFT.
        const demande = chaine(b.demande), fiche = chaine(b.fiche);
        if (!demande || demande.length > MAX_DEMANDE || fiche.length > MAX_FICHE) return json({ erreur: "texte" }, 400);
        consigne = CONSIGNE_SEANCE;
        contenu = "<demande>\n" + demande + "\n</demande>" + (fiche ? "\n<fiche>\n" + fiche + "\n</fiche>" : "");
        jetons = 1300; limite = 6000;
      } else if (b && (b.tache === "fosse" || b.tache === "niveau" || b.tache === "pmt")) {
        // Un programme hors suivi : la séance en fosse pour plusieurs niveaux, la séance Niveau 2 ou Niveau 3, ou la séance sans scaphandre.
        const demande = chaine(b.demande), fiche = chaine(b.fiche), fosse = b.tache === "fosse";
        if (!demande || demande.length > MAX_PROGRAMME || !fiche || fiche.length > MAX_FICHE_PROGRAMME) return json({ erreur: "texte" }, 400);
        consigne = fosse ? CONSIGNE_FOSSE : b.tache === "pmt" ? CONSIGNE_PMT : CONSIGNE_NIVEAU;
        contenu = "<demande>\n" + demande + "\n</demande>\n<fiche>\n" + fiche + "\n</fiche>";
        jetons = fosse ? 1900 : 1300; limite = 8000;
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
    if (!c.sub || typeof c.email !== "string" || !(COMPTE.test(c.email) || c.email === PLATEFORME)) return "";
    const jwk = await cle(h.kid);
    if (!jwk) return "";
    const k = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return (await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, b64url(p[2]), new TextEncoder().encode(p[0] + "." + p[1]))) ? c.email : "";
  } catch (e) {
    return "";
  }
}

// ===== Les comptes des clubs, pour la plateforme =====
// « ouvrir » crée les comptes d'un club qui n'est pas encore ouvert : moniteurs, administrateur, et élèves si son code est donné. Un compte qui existe déjà (créé à la main dans la
// console, par exemple) reçoit le code donné. Le site écrit ensuite la fiche du club dans le registre.
// « code » change le code des moniteurs, de l'administrateur ou des élèves d'un club déjà ouvert. Pour un club ouvert avant
// l'arrivée du code des élèves, c'est aussi ce qui crée son compte des élèves.
// Les codes ne sont ni gardés ni renvoyés : ils vont du navigateur à Google, en passant seulement par ici.
const formeCode = v => typeof v === "string" && v.length >= 6 && v.length <= 64 && v === v.trim();

async function comptes(b, jeton, env, json) {
  const club = typeof b.club === "string" ? b.club : "";
  if (!FORME_CLUB.test(club) || RESERVES.includes(club)) return json({ erreur: "club" }, 400);
  let cleGoogle = null;
  try { cleGoogle = env && env.COMPTE_GOOGLE ? JSON.parse(env.COMPTE_GOOGLE) : null; } catch (e) {}
  if (!cleGoogle || !cleGoogle.client_email || !cleGoogle.private_key) return json({ erreur: "cle" }, 503);
  const fiche = await ficheClub(club, jeton);
  if (fiche === "?") return json({ erreur: "google" }, 502);

  if (b.tache === "ouvrir") {
    if (fiche === "oui") return json({ erreur: "deja" }, 409);
    // Le code des élèves est facultatif ici : un site resté à l'ancienne version n'en envoie pas.
    const roles = [["moniteurs", b.moniteurs], ["admin", b.admin]].concat(b.eleves === undefined ? [] : [["eleves", b.eleves]]);
    if (!roles.every(r => formeCode(r[1]))) return json({ erreur: "code" }, 400);
    if (new Set(roles.map(r => r[1])).size !== roles.length) return json({ erreur: "meme" }, 400);
    const acces = await accesGoogle(cleGoogle);
    if (!acces) return json({ erreur: "google" }, 502);
    for (const [role, code] of roles) {
      if (!(await poserCode(acces, role + "." + club + DOMAINE, code))) return json({ erreur: "google" }, 502);
    }
    return json({ ok: true }, 200);
  }

  // Changer un code.
  if (fiche !== "oui") return json({ erreur: "ferme" }, 409);
  const ROLES = ["moniteurs", "admin", "eleves"];
  const role = ROLES.includes(b.role) ? b.role : "";
  if (!role || !formeCode(b.nouveau)) return json({ erreur: "code" }, 400);
  // Deux comptes d'un club avec le même code se confondraient : l'écran essaie le code tapé comme code moniteur, puis administrateur,
  // puis élèves. Un administrateur deviendrait simple moniteur, un moniteur n'ouvrirait plus que la section des élèves.
  for (const autre of ROLES.filter(r => r !== role)) {
    const meme = await codeOuvre(autre + "." + club + DOMAINE, b.nouveau);
    if (meme === null) return json({ erreur: "google" }, 502);
    if (meme) return json({ erreur: "meme" }, 400);
  }
  const acces = await accesGoogle(cleGoogle);
  if (!acces) return json({ erreur: "google" }, 502);
  if (!(await poserCode(acces, role + "." + club + DOMAINE, b.nouveau))) return json({ erreur: "google" }, 502);
  return json({ ok: true }, 200);
}

// La fiche du club dans le registre : "oui", "non", ou "?" si la base ne répond pas.
async function ficheClub(club, jeton) {
  try {
    const r = await fetch("https://firestore.googleapis.com/v1/projects/" + PROJET + "/databases/(default)/documents/clubs/" + encodeURIComponent(club), { headers: { Authorization: "Bearer " + jeton } });
    return r.ok ? "oui" : r.status === 404 ? "non" : "?";
  } catch (e) {
    return "?";
  }
}

// Crée le compte avec ce code, ou lui donne ce code s'il existe déjà.
async function poserCode(acces, email, code) {
  const h = { Authorization: "Bearer " + acces, "Content-Type": "application/json" };
  try {
    const r = await fetch(COMPTES_URL, { method: "POST", headers: h, body: JSON.stringify({ email, password: code }) });
    if (r.ok) return true;
    const e = await r.json().catch(() => null);
    if (!/EMAIL_EXISTS/.test(String(e && e.error && e.error.message))) return false;
    const l = await fetch(COMPTES_URL + ":lookup", { method: "POST", headers: h, body: JSON.stringify({ email: [email] }) });
    const j = l.ok ? await l.json().catch(() => null) : null;
    const id = j && Array.isArray(j.users) && j.users[0] && j.users[0].localId;
    if (!id) return false;
    const u = await fetch(COMPTES_URL + ":update", { method: "POST", headers: h, body: JSON.stringify({ localId: id, password: code }) });
    return u.ok;
  } catch (e) {
    return false;
  }
}

// Ce code ouvre-t-il ce compte ? true, false, ou null si Google ne répond pas.
async function codeOuvre(email, code) {
  try {
    const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + CLE_API, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: code, returnSecureToken: false }),
    });
    if (r.ok) return true;
    const e = await r.json().catch(() => null);
    return /INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_NOT_FOUND/.test(String(e && e.error && e.error.message)) ? false : null;
  } catch (e) {
    return null;
  }
}

// Un jeton d'accès Google tiré de la clé du compte de service, gardé jusqu'à cinq minutes avant son expiration.
let acces = null, accesExpire = 0;
async function accesGoogle(cle) {
  const n = Math.floor(Date.now() / 1000);
  if (acces && n < accesExpire - 300) return acces;
  try {
    const pem = String(cle.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    const k = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
    const enc = o => btoa(JSON.stringify(o)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
    const corps = enc({ alg: "RS256", typ: "JWT" }) + "." + enc({ iss: cle.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: "https://oauth2.googleapis.com/token", iat: n, exp: n + 3600 });
    const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", k, new TextEncoder().encode(corps)));
    const s = btoa(String.fromCharCode(...sig)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + corps + "." + s,
    });
    const j = r.ok ? await r.json().catch(() => null) : null;
    if (!j || !j.access_token) return null;
    acces = j.access_token; accesExpire = n + (Number(j.expires_in) || 3600);
    return acces;
  } catch (e) {
    return null;
  }
}
