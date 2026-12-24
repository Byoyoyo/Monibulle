// Révision Niveau 1. Les réponses restent dans la page, sans écriture dans le carnet.
// Référentiel FFESSM N1 PE20 (décembre 2025), notamment pages 4, 6, 8 et 11 à 14.
window.securiteN1 = (() => {
  'use strict';
  const regles = [
    ['Respire sans bloquer', 'En plongée avec bouteille, respire normalement sur ton détendeur. Ne retiens jamais ta respiration, surtout en remontant.'],
    ['Maîtrise ta remontée', 'Remonte lentement avec ton guide, à la vitesse indiquée. Reste attentif aux derniers mètres et regarde au-dessus de toi.'],
    ['Équilibre tes oreilles', 'Commence dès la surface, puis recommence souvent à la descente. En cas de gêne, arrête la descente et préviens ton guide. Ne force jamais.'],
    ['Ne plonge jamais seul', 'Au Niveau 1, plonge avec un guide de palanquée. Avant de partir, repère ton binôme et vérifie que tu connais les consignes.'],
    ['Reste avec ta palanquée', 'Garde ton guide et ton binôme en vue, assez près pour communiquer et vous aider. En cas de séparation, applique la procédure du briefing.'],
    ['Surveille ton air', 'Lis régulièrement ton manomètre. Signale à ton guide les pressions convenues au briefing, sans attendre sa demande.'],
    ['Signale toute difficulté', 'Froid, gêne, douleur, essoufflement ou inquiétude, fais signe tout de suite. Si tu es essoufflé, arrête l’effort et demande de l’aide.'],
    ['Respecte les limites et les paliers', 'Suis les consignes du guide pour la profondeur, la durée et les paliers. Montre-lui toute alerte de ton ordinateur.'],
    ['Vérifie ton matériel', 'Avant chaque mise à l’eau, contrôle avec ton binôme la pression, les détendeurs, le gilet et ses purges. Repérez ensemble vos détendeurs de secours.'],
    ['Sache renoncer', 'Si tu ne te sens pas prêt, dis-le à ton moniteur. Tu peux renoncer avant de partir ou demander à interrompre la plongée à tout moment.']
  ];
  // Les clés stables des vidéos sont communes aux deux catalogues.
  const rappels = {
    'tuba': 'Si le tube se remplit, relève la tête pour respirer en surface. Vérifie que le tuba est vide avant de reprendre une inspiration.',
    'passage-embout-tuba': 'Change d’embout uniquement en surface, une fois ta flottabilité assurée. Garde le détendeur à portée de main.',
    'dissociation-bucco-nasale-tuba': 'Reste en surface avec ton moniteur. Si de l’eau te gêne, relève la tête et retrouve une respiration calme.',
    'dissociation-bucco-nasale-detendeur': 'Garde le détendeur en bouche et inspire par la bouche. Si tu es gêné sans masque, signale-le au moniteur.',
    'eau-dans-le-masque': 'De l’eau dans le masque ne bloque pas ton détendeur. Respire par la bouche, garde ta profondeur et fais signe si besoin.',
    'vidage-de-masque': 'Garde le détendeur en bouche. Inspire par la bouche et souffle par le nez sans remonter. Si la gêne persiste, avertis ton moniteur.',
    'lre-en-soufflant': 'Quand l’embout est hors de ta bouche, laisse filer de petites bulles. Vide le détendeur avant d’inspirer à nouveau.',
    'lre-au-bouton': 'Entraîne-toi avec ton moniteur. Replace l’embout avant d’appuyer brièvement sur le bouton et reprends une inspiration douce.',
    'equilibrer-ses-oreilles': 'Équilibre tôt et souvent. Si une oreille ne passe pas, arrête la descente, avertis ton guide et ne force pas. Renonce si la gêne persiste.',
    'remonter-en-expirant': 'Cet exercice se pratique uniquement avec ton moniteur. Garde le détendeur en bouche et laisse l’air sortir en continu, sans précipiter la remontée.',
    'bascule-arriere': 'Vérifie que personne ne se trouve derrière toi. Garde masque et détendeur en place et attends le signal de mise à l’eau.',
    'saut-droit': 'Vérifie avec ton moniteur la profondeur et l’espace disponible. Attends son signal et que la zone soit libre.',
    'depart-plage': 'Observe les vagues et les appuis avec ton binôme. Si les conditions se dégradent, préviens ton guide avant de poursuivre.',
    'entree-assise': 'Vérifie que l’espace sous tes pieds est libre. Garde un appui stable jusqu’au signal du moniteur.',
    'sortie-echelle': 'Reste à l’écart de l’échelle pendant que le plongeur précédent monte. Une chute avec le bloc pourrait te blesser.',
    'canard': 'Vérifie l’espace sous toi avant de basculer. Contrôle ta descente pour pouvoir t’arrêter dès que tes oreilles te gênent.',
    'phoque': 'Garde le guide en vue et équilibre dès le début. Si tu descends trop vite, arrête la descente et signale la difficulté.',
    'palmage-ventral': 'Relève régulièrement la tête pour vérifier la direction, les obstacles et la position de ton binôme.',
    'palmage-dorsal': 'Sur le dos, tu vois mal où tu vas. Vérifie souvent ta trajectoire et reste au contact du groupe.',
    'palmage-sustentation': 'Ne cherche pas à tenir jusqu’à l’épuisement. Dès que tu fatigues, préviens ton moniteur et retrouve un appui sûr.',
    'palmage-immersion': 'Si le rythme devient trop soutenu, arrête l’effort et fais signe au guide. Ne t’épuise pas à rattraper le groupe.',
    'nage-capele': 'Assure ta flottabilité en surface avant de palmer. Préviens ton guide dès que tu as du mal à reprendre ton souffle.',
    'poumon-ballast': 'Ajuste l’amplitude de ta respiration sans la bloquer. Surveille ta profondeur pendant tout le mouvement.',
    'inflateur-purges': 'Repère les purges avant la mise à l’eau. Surveille l’effet de chaque ajout d’air pour éviter une remontée incontrôlée.',
    'stabilisation': 'Choisis un repère de profondeur et respire régulièrement. Préviens ton moniteur si tu ne parviens pas à te stabiliser.',
    'gilet-surface': 'Assure ta flottabilité en gonflant ton gilet en surface. Garde ton détendeur en bouche tant que les vagues peuvent te gêner.',
    'capelage': 'Garde un appui stable avec ton moniteur. Avant de quitter cet appui, vérifiez ensemble les attaches et la flottabilité.',
    'decapelage': 'Avant de retirer ton gilet en surface, assure ta propre flottabilité et coordonne le passage du bloc avec la personne qui le reçoit.',
    'choisir-pmt': 'Un masque douloureux ou des palmes qui compriment le pied méritent un autre réglage. Signale la gêne avant le départ.',
    'lestage': 'Vérifie ton lestage avec ton moniteur dès que tu changes de combinaison, de bloc ou de milieu. Trop de lest rend la flottabilité plus difficile à gérer.',
    'greage': 'Immobilise la bouteille et vérifie la fixation du gilet avec ton binôme. Ne laisse jamais un bloc debout sans maintien.',
    'controle-binome': 'Testez les détendeurs et le gilet ensemble. En cas de doute sur la pression ou le fonctionnement du matériel, reporte la mise à l’eau et préviens ton guide.',
    'degreage': 'Sécurise le bloc. Vérifie avec ton moniteur que le circuit est dépressurisé avant de débrancher le détendeur.',
    'signes-direction': 'Si tu ne comprends pas un signe, demande au guide de le répéter. Réponds « OK » uniquement si tout va bien.',
    'surveiller-air': 'Contrôle ta pression régulièrement et annonce les seuils convenus, même si ton guide ne te pose pas la question.',
    'signes-alerte': 'Fais le signe adapté dès les premiers symptômes et vérifie que ton guide t’a vu. N’attends pas que la gêne augmente.',
    'palanquee': 'Reste assez près pour échanger des signes et recevoir de l’aide. Si le groupe accélère trop, signale-le au guide.',
    'perte-palanquee': 'Applique la procédure de séparation annoncée au briefing. Évite une recherche prolongée et garde le contrôle de ta remontée en respirant.',
    'panne-air': 'Signale immédiatement la panne et prends le détendeur de secours proposé. Reste au contact du donneur pendant la remontée encadrée.',
    'relais-octopus': 'Repère le détendeur de secours avant la plongée. En cas de panne, présente-le sans attendre, vérifie que ton équipier respire et alerte le guide.',
    'essoufflement': 'Arrête aussitôt l’effort, signale ton essoufflement au guide et accepte son assistance. Ne lutte pas pour suivre le groupe.',
    'froid-crampe-malaise': 'Fais signe dès les premiers frissons, la première crampe ou une sensation inhabituelle. Reste près du guide pour recevoir de l’aide.',
    'exercice-panne': 'Ne simule une panne que sous le contrôle direct de ton moniteur. Ne ferme jamais ta bouteille pour cet exercice.',
    'remontee-controlee': 'Respire sans bloquer et suis la vitesse du guide. L’air du gilet se dilate en montant, surveille ta flottabilité jusqu’à la surface.',
    'tenir-palier': 'Surveille ta profondeur et ton air. Si tu as du mal à tenir le palier, avertis immédiatement ton guide.',
    'remontee-anormale': 'Avertis le guide de toute remontée trop rapide ou de tout palier interrompu. En surface, ne te réimmerge jamais de ta propre initiative.',
    'apres-plongee': 'Après la plongée, toute sensation inhabituelle doit être signalée immédiatement au responsable et aux secours, même si elle semble disparaître.',
    'apnee-encadree': 'Jamais d’apnée seul ni d’hyperventilation. Ton encadrant doit assurer une surveillance directe pendant l’apnée et après ton retour en surface.',
    'entrees-pmt': 'Vérifie la profondeur et l’absence d’obstacle avec ton moniteur. Attends son signal avant d’entrer dans l’eau.',
    'immersions-pmt': 'En apnée, assure-toi qu’une personne dédiée te surveille directement. Équilibre sans forcer et interromps la descente en cas de gêne.',
    'palmage-costal': 'Sur le côté, pense à contrôler ce qui se trouve hors de ton champ de vision. Garde ton binôme en vue.',
    'respect-milieu': 'Garde tes distances avec le fond et les animaux. Pour observer, stabilise-toi sans prendre appui sur le milieu.',
    'sens-sous-eau': 'Sous l’eau, la direction d’un son est trompeuse. Avant de faire surface, regarde tout autour de toi et au-dessus de toi.',
    'pression-volumes': 'En remontant, l’air se dilate, même près de la surface. En plongée avec bouteille, ne bloque jamais ta respiration.',
    'desaturation': 'Surveille ton ordinateur et montre les alertes au guide. Reste avec la palanquée et respecte les paliers requis.',
    'cadre-n1': 'Les 20 mètres sont une limite en exploration encadrée, pas un objectif. Respecte la profondeur fixée pour ta plongée.',
    'carnet-plongee': 'En cas de symptôme inhabituel, alerte immédiatement les secours et le responsable. Garde ton ordinateur disponible pour leur transmettre tes paramètres.'
  };

  // Une situation par règle, dans le même ordre. La réponse est indexée à partir de zéro.
  const quiz = [
    ['Tu remontes avec ton détendeur en bouche. Comment respires-tu ?',
      ['Je garde l’air inspiré au fond.', 'Je respire normalement, sans bloquer.', 'Je retiens mon souffle sur les derniers mètres.'], 1,
      'Quand la pression diminue, l’air dans tes poumons se dilate. En respirant sans bloquer, tu le laisses sortir et tu évites une surpression pulmonaire.'],
    ['La surface est toute proche. Comment termines-tu la remontée ?',
      ['Je rejoins la surface au plus vite.', 'Je laisse mon gilet me remonter seul.', 'Je contrôle ma vitesse avec le guide et je regarde au-dessus de moi.'], 2,
      'Près de la surface, le volume de l’air varie beaucoup. Surveille ta flottabilité jusqu’au bout et vérifie que la zone est libre avant de sortir.'],
    ['À la descente, une oreille commence à te faire mal. Que fais-tu ?',
      ['Je stoppe la descente et je préviens le guide.', 'J’attends d’être au fond pour le signaler.', 'Je force pour équilibrer plus vite.'], 0,
      'La douleur indique que la pression ne s’équilibre pas. Ne force pas. Si la gêne persiste, renonce à poursuivre la descente et reste avec ton guide.'],
    ['Ton guide est encore à bord. Ton binôme, lui aussi Niveau 1, propose de descendre à deux. Que réponds-tu ?',
      ['D’accord si on reste à faible profondeur.', 'On attend le guide et son signal.', 'On peut partir si on connaît le site.'], 1,
      'En exploration au Niveau 1, tu plonges avec un guide de palanquée. La présence d’un autre débutant ne suffit pas pour partir en autonomie.'],
    ['Un poisson s’éloigne de ta palanquée. Que fais-tu ?',
      ['Je le suis le temps de faire une photo.', 'Je reste sur place en attendant le retour du groupe.', 'Je garde le contact avec le groupe et je le montre à mon binôme.'], 2,
      'À proximité de tes équipiers, tu peux communiquer et recevoir de l’aide. Si tu perds le groupe, applique la procédure expliquée avant la plongée.'],
    ['Ton manomètre indique la pression à laquelle le guide t’a demandé de le prévenir. Quand lui fais-tu signe ?',
      ['Dès maintenant.', 'Quand il me le demandera.', 'Au retour sur le bateau.'], 0,
      'Le guide a besoin de connaître la réserve d’air de chacun pour organiser le retour. Consulte régulièrement ton manomètre et annonce les seuils convenus.'],
    ['En palmant, tu as de plus en plus de mal à reprendre ton souffle. Quelle est ta priorité ?',
      ['Accélérer pour rejoindre le premier plongeur.', 'Arrêter l’effort et signaler immédiatement mon essoufflement.', 'Attendre la prochaine pause du groupe.'], 1,
      'Continuer à forcer peut aggraver l’essoufflement. Arrête l’effort, avertis le guide et accepte son assistance.'],
    ['Au palier, ton ordinateur indique encore du temps alors que ton binôme veut repartir. Que fais-tu ?',
      ['Je suis uniquement l’ordinateur de mon binôme.', 'Je garde l’information pour le débriefing.', 'Je montre mon écran au guide et je respecte le palier requis.'], 2,
      'Les indications peuvent varier d’un plongeur à l’autre. Préviens le guide pour qu’il organise la remontée du groupe en respectant les contraintes de chacun.'],
    ['Ton matériel fonctionnait hier. Que vérifies-tu avant de te mettre à l’eau aujourd’hui ?',
      ['La pression, les détendeurs, le gilet et les purges avec mon binôme.', 'Seulement le réglage de mon masque.', 'Uniquement la fermeture des sangles.'], 0,
      'Le contrôle se fait à chaque plongée. Vérifier ensemble le matériel permet aussi de savoir où trouver le détendeur de secours de son binôme.'],
    ['Tout le groupe est prêt, mais tu ne te sens pas en état de plonger. Que fais-tu ?',
      ['Je pars pour ne pas retarder la sortie.', 'Je préviens mon moniteur et je renonce à la plongée.', 'J’attends le fond pour décider.'], 1,
      'Tu peux dire non à tout moment. En parler avant la mise à l’eau permet au moniteur d’adapter l’organisation sans exposer la palanquée.']
  ];

  const icone = d => '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const bouclier = icone('M12 2 3.5 5.5V11c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5.5Z M8 12l3 3 5-6');
  const externe = icone('M6 18 18 6 M7 6h11v11');
  const lien = (url,t) => '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+t+externe+'</a>';
  const bouton = (action,libelle) => '<button type="button" class="sn-action" data-sn="'+action+'">'+libelle+'</button>';

  function accueil(){
    return `<section class="sn-bloc" aria-label="Sécurité en plongée Niveau 1">
      <div class="sn-entete">
        <details class="sn-regles">
          <summary>${bouclier}<span>Les 10 règles d’or du plongeur</span>${icone('M6 9l6 6 6-6')}</summary>
          <ol>${regles.map(([titre,texte])=>`<li><strong>${titre}</strong><p>${texte}</p></li>`).join('')}</ol>
          <p class="sn-note">Ces rappels complètent les consignes de ton moniteur. Travaille les gestes dans l’eau avec lui.</p>
        </details>
        ${bouton('debut','Quiz sécurité <span>10 questions</span>')}
      </div>
      <div class="sn-jeu" hidden></div>
      <div class="sn-liens" role="group" aria-label="Manuel de formation technique de la FFESSM">
        ${lien('https://api.ffessm.fr/V1/Commissions/ManuelFormationList/Download/ccafd736-20f8-476e-808d-c311c69dd485','MFT Niveau 1 · PDF')}
        ${lien('https://mft.ffessm.fr/','MFT complet FFESSM')}
      </div>
    </section>`;
  }
  function rappel(id){
    const texte = rappels[id] || 'Travaille ce geste avec ton moniteur et signale immédiatement toute difficulté.';
    return `<aside class="sn-rappel"><strong>${bouclier} Le réflexe sécurité</strong><p>${texte}</p></aside>`;
  }

  // Un état éphémère par affichage du catalogue, y compris si plusieurs clubs utilisent l’appareil.
  const parties = new WeakMap();
  function afficher(jeu,html){
    jeu.innerHTML = html;
    const titre = jeu.querySelector('[tabindex]');
    titre.focus({preventScroll:true});
    titre.scrollIntoView({block:'start'});
  }
  function question(jeu,partie){
    const i = partie.length;
    const [intitule,choix] = quiz[i];
    afficher(jeu,`<div class="sn-ligne"><strong>Question ${i+1} sur ${quiz.length}</strong>${bouton('fin','Quitter')}</div>
      <progress value="${i+1}" max="${quiz.length}" aria-label="Position dans le quiz"></progress>
      <h2 tabindex="-1">${intitule}</h2>
      <div class="sn-choix">${choix.map((c,k)=>bouton(k,'<span>'+String.fromCharCode(65+k)+'</span>'+c)).join('')}</div>
      <p class="sn-note">Entraînement libre · Aucun résultat enregistré</p>`);
  }
  function bilan(jeu,partie){
    const erreurs = partie.flatMap((rep,i)=>rep===quiz[i][2]?[]:[i]);
    afficher(jeu,`<h2 tabindex="-1">Ton résultat · ${quiz.length-erreurs.length} / ${quiz.length}</h2>
      ${erreurs.length?'<p>À revoir avec ton moniteur</p>'+erreurs.map(i=>`<details class="sn-revoir"><summary>${regles[i][0]}</summary><p>${regles[i][1]}</p></details>`).join(''):'<p>Bravo, tu as trouvé toutes les bonnes réponses !</p>'}
      <p class="sn-note">Seul ton moniteur valide tes compétences en plongée.</p>
      <div class="sn-suite">${bouton('debut','Recommencer')}${bouton('fin','Revenir aux leçons')}</div>`);
  }
  document.addEventListener('click',ev=>{
    const b = ev.target.closest?.('button[data-sn]');
    const bloc = b?.closest('.sn-bloc');
    if(!bloc || b.disabled) return;
    const jeu = bloc.querySelector('.sn-jeu');
    const ouvrir = bloc.querySelector('.sn-entete button');
    const action = b.dataset.sn;
    if(action==='fin'){
      parties.delete(jeu);
      jeu.replaceChildren();
      jeu.hidden=true;
      ouvrir.hidden=false;
      ouvrir.focus();
      return;
    }
    if(action==='debut'){
      bloc.querySelector('.sn-regles').open=false;
      ouvrir.hidden=true;
      jeu.hidden=false;
      parties.set(jeu,[]);
      return question(jeu,parties.get(jeu));
    }
    const partie = parties.get(jeu);
    if(!partie) return;
    if(action==='suite') return partie.length===quiz.length?bilan(jeu,partie):question(jeu,partie);
    if(!/^[012]$/.test(action) || partie.length>=quiz.length) return;
    const [intitule,choix,correct,explication] = quiz[partie.length];
    const rep = Number(action);
    partie.push(rep);
    const juste = rep===correct;
    afficher(jeu,`<div class="sn-ligne"><strong>Correction · ${partie.length} / ${quiz.length}</strong>${bouton('fin','Quitter')}</div>
      <h2 tabindex="-1">${juste?'Bonne réponse !':'À retenir'}</h2>
      <p>${intitule}</p>
      ${juste?'':'<p class="sn-erreur">Ta réponse est incorrecte. Tu as choisi « '+choix[rep]+' »</p>'}
      <div class="sn-correction"><strong>${choix[correct]}</strong><p>${explication}</p></div>
      ${bouton('suite',partie.length===quiz.length?'Voir mon résultat':'Question suivante')}`);
  });
  return {accueil,rappel};
})();
