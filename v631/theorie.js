// Supports de révision Monibulle. Les repères du MFT renvoient à la compétence
// concernée. Les schémas, exemples et textes sont propres à Monibulle.
window.theorieN1 = (() => {
  'use strict';
  const blanc='#f6ffff', turquoise='#5de4d3', orange='#ffb166', gris='#bcdae7';
  const texte=(x,y,t,taille=13,c=blanc,ancre='middle')=>
    `<text x="${x}" y="${y}" text-anchor="${ancre}" fill="${c}" font-size="${taille}" font-weight="650">${t}</text>`;
  const trait=(x,y,u,v,c=gris)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="1.5" fill="none"/>`;
  const disque=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const schema=(alt,contenu)=>`<svg class="th-svg" viewBox="0 0 320 186" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${contenu}</svg>`;
  const fleche=(x,y,dy,c)=>`<path d="M${x} ${y}v${dy}m-5 ${-Math.sign(dy)*6}l5 ${Math.sign(dy)*6} 5 ${-Math.sign(dy)*6}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  const vague='<path d="M0 26q10-6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#5de4d3" stroke-width="2"/>';
  function air(){
    const gaz=[['Azote','78 %',turquoise],['Oxygène','21 %',orange],['Autres gaz','1 %',blanc]];
    return schema('Air sec, environ 78 % d’azote, 21 % d’oxygène et 1 % d’autres gaz.',
      Array.from({length:100},(_,i)=>disque(21+i%10*13,32+Math.floor(i/10)*13,4.8,gaz[i<78?0:i<99?1:2][2])).join('')+
      gaz.map(([nom,p,c],i)=>disque(171,43+48*i,5,c)+texte(184,40+48*i,nom,13,c,'start')+texte(184,61+48*i,p,19,blanc,'start')).join(''));
  }
  function pression(){
    return schema('Pression absolue en mer, environ un bar à la surface, deux à dix mètres et trois à vingt mètres.',
      vague+[0,10,20].map((d,i)=>texte(17,48+i*57,d?d+' m':'Surface',13,blanc,'start')+
        Array.from({length:i+1},(_,k)=>`<rect x="${86+k*42}" y="${32+i*57}" width="38" height="22" rx="4" fill="${k?turquoise:orange}"/>`).join('')+
        texte(300,49+i*57,'≈ '+(i+1)+(i?' bars':' bar'),15,blanc,'end')).join('')+
        texte(160,182,'Orange · atmosphère     Turquoise · eau',11,gris));
  }
  function ballon(d){
    const pression=1+d/10, r=49/Math.cbrt(pression),volume=['entier','la moitié','un tiers'][d/10];
    return schema('À '+d+' m, le ballon contient la même quantité d’air et son volume représente '+(d?volume+' du volume initial.':'le volume initial.'),
      '<circle cx="80" cy="86" r="49" stroke="#bcdae7" fill="none" stroke-dasharray="3 4"/>'+
      disque(80,86,r,turquoise)+`<path d="M80 ${85+r}l-6 9h12z" fill="${turquoise}"/>`+
      `<path d="M${80-r*.7} 80 Q${80-r*.6} ${86-r*.64} 76 ${86-r*.71}" stroke="#edffff" stroke-width="5" stroke-linecap="round" fill="none"/>`+
      texte(80,166,'Profil en surface',11,gris)+texte(164,43,d?d+' m':'Surface',18,blanc,'start')+
      texte(164,72,'≈ '+pression+(d?' bars':' bar'),16,orange,'start')+
      texte(164,113,'Volume initial',13,gris,'start')+texte(164,140,['100 %','50 %','≈ 33 %'][d/10],24,turquoise,'start'));
  }
  function baros(){
    return schema('À la descente, oreilles, sinus et masque. À la remontée, attention aux poumons.',
      fleche(30,26,130,turquoise)+fleche(290,155,-130,orange)+
      '<path d="M127 95Q113 70 115 52Q116 18 153 18Q187 18 189 49L197 62L188 66L185 82L169 83V97 M151 100V144 M151 115L128 134 M151 115L174 134" stroke="#bcdae7" stroke-width="3" fill="none"/>'+
      '<path d="M143 117Q129 94 109 137Q97 168 139 157Q146 146 143 117M159 117Q173 94 193 137Q205 168 163 157Q156 146 159 117" fill="#ffb166"/>'+
      '<rect x="162" y="42" width="36" height="20" rx="6" stroke="#5de4d3" stroke-width="3" fill="none"/>'+
      disque(174,35,4,turquoise)+disque(139,56,5,turquoise)+trait(99,55,132,55)+trait(177,32,211,25)+trait(198,53,211,53)+trait(190,138,206,138)+
      texte(94,59,'Oreille',12,blanc,'end')+texte(215,29,'Sinus',12,blanc,'start')+texte(215,57,'Masque',12,blanc,'start')+texte(210,142,'Poumons',12,blanc,'start')+
      texte(67,178,'Descente',13,turquoise)+texte(252,178,'Remontée',13,orange));
  }
  function azote(){
    const points=[[24,15],[50,12],[74,17],[16,38],[43,32],[67,42],[30,53],[51,58],[80,61],[19,70],[61,75],[35,80]];
    return schema('L’azote dissous dans un tissu augmente progressivement sous pression et diminue pendant la désaturation.',
      [3,12,6].map((n,i)=>{
        const x=10+i*104;
        return texte(x+46,27,['Avant','Au fond','Retour'][i],14,blanc)+
          `<rect x="${x}" y="41" rx="12" width="92" height="94" fill="#164967"/>`+
          points.slice(0,n).map(([a,b])=>disque(x+a,41+b,3.8,turquoise)).join('');
      }).join('')+texte(160,158,'Points · azote dissous dans un tissu',12,turquoise)+texte(160,175,'Schéma qualitatif, sans échelle',11,gris));
  }
  function poussee(){
    return schema('Poussée vers le haut et poids vers le bas. À l’équilibre, ces forces se compensent.',
      [30,45,57].map((h,i)=>{
        const x=55+105*i;
        return disque(x,83,13,'#d9f6fc')+fleche(x,66,-h,turquoise)+fleche(x,100,45,orange)+texte(x,171,['Je descends','Équilibre','Je monte'][i],12);
      }).join(''));
  }
  function desaturation(){
    return schema('L’azote dissous quitte progressivement les tissus, passe par le sang et rejoint les poumons avant d’être expiré.',
      [51,160,269].map((x,i)=>disque(x,83,43,'#174663')+texte(x,88,['Tissus','Sang','Poumons'][i],13,blanc)).join('')+
      [98,207].map(x=>`<path d="M${x} 83h15m-6-6 6 6-6 6" stroke="#5de4d3" stroke-width="2.5" fill="none"/>`).join('')+
      fleche(269,35,-24,turquoise)+texte(209,24,'Air expiré',12,turquoise)+texte(160,157,'Élimination progressive de l’azote',14));
  }
  function ordinateur(){
    return schema('Exemple fictif d’ordinateur de plongée. Profondeur actuelle 12 mètres, durée écoulée 18 minutes, temps sans palier affiché 23 minutes.',
      '<rect x="44" y="7" width="232" height="150" rx="26" fill="#183f59" stroke="#81acbb" stroke-width="2"/><rect x="55" y="18" width="210" height="128" rx="18" fill="#031e33"/>'+
      texte(108,43,'Profondeur',12,gris)+texte(211,43,'Durée',12,gris)+texte(108,72,'12 m',23)+texte(211,72,'18 min',21)+trait(68,86,252,86,'#325469')+
      texte(160,107,'NDL · sans palier',13,turquoise)+texte(160,133,'23 min',21,turquoise)+texte(160,177,'Écran fictif · exemple de lecture',12,gris));
  }
  const fiches=[
    ['La composition de l’air',8,air,
      'Que contient ma bouteille quand je plonge à l’air ?',
      'De l’air comprimé. Sur 100 parts d’air sec, compte environ 78 parts d’azote, 21 d’oxygène et une d’autres gaz, surtout de l’argon.',
      'Ton organisme utilise l’oxygène. Une partie de l’azote se dissout dans tes tissus sous pression. À ventilation identique, plus tu descends, plus chaque inspiration consomme d’air du bloc.',
      'Surveille ta pression au manomètre et indique au guide les seuils convenus au briefing.'],
    ['La pression en profondeur',14,pression,
      'Pourquoi mes oreilles réagissent-elles dès les premiers mètres ?',
      'Au niveau de la mer, l’atmosphère exerce déjà environ 1 bar. En mer, chaque tranche de 10 m d’eau ajoute environ 1 bar. La pression totale, dite absolue, double donc entre la surface et 10 m.',
      'À la descente, l’eau appuie davantage sur le tympan. Il faut équilibrer la pression de part et d’autre avant que la gêne apparaisse.',
      'Équilibre doucement dès le début et souvent. Si ça ne passe pas, arrête la descente et avertis ton guide. Ne force jamais.'],
    ['Le ballon et la profondeur',14,ballon,
      'Que devient un ballon fermé sous l’eau ?',
      'Choisis une profondeur. Dans ce modèle, le ballon est souple, la quantité d’air et la température restent constantes. Quand la pression absolue double, le volume est divisé par deux. C’est la loi de Boyle-Mariotte.',
      'Le pointillé montre la taille en surface. En remontant, l’air reprend du volume. Dans ton gilet aussi, l’air se dilate et peut accélérer ta remontée.',
      'Surveille ta vitesse avec ton guide et ajuste ton gilet comme tu l’as appris. En remontant au détendeur, respire sans jamais bloquer.'],
    ['Les barotraumatismes',6,baros,
      'Comment une différence de pression peut-elle me blesser ?',
      'Un barotraumatisme est une lésion due à une différence de pression. À la descente, équilibre tes oreilles sans forcer et souffle doucement par le nez dans le masque pour éviter le plaquage.',
      'En cas de douleur à l’oreille ou aux sinus, arrête la descente et préviens le guide. À la remontée, l’air des poumons se dilate. Si tu le bloques, il peut provoquer une surpression pulmonaire.',
      'Ne poursuis jamais une descente douloureuse. Respire librement pendant toute la remontée, même près de la surface.'],
    ['L’azote dissous',14,azote,
      'Où va l’azote que je respire ?',
      'En profondeur, la pression de l’azote inspiré augmente. Davantage d’azote peut alors se dissoudre dans les tissus, progressivement. C’est le principe de la loi de Henry. L’azote ne se liquéfie pas dans ton corps.',
      'Pense à une bouteille d’eau gazeuse. Le gaz dissous devient visible sous forme de bulles quand tu l’ouvres et que la pression baisse. Cette image illustre le changement de pression. Le gaz de la boisson est du CO₂ et le corps élimine l’azote en respirant.',
      'La profondeur et la durée comptent toutes les deux. Respecte les limites fixées par ton guide.'],
    ['La poussée d’Archimède',9,poussee,
      'Pourquoi puis-je rester entre deux eaux ?',
      'Ton poids agit vers le bas, en orange. L’eau exerce une poussée vers le haut, en turquoise, égale au poids de l’eau déplacée. Quand les deux se compensent, tu peux rester en équilibre sans palmer.',
      'Quand tu ajoutes de l’air dans ton gilet, ton volume augmente. Tu déplaces plus d’eau et la poussée augmente. Une inspiration un peu plus ample modifie aussi légèrement ton volume.',
      'Ajuste ton gilet par petites touches et attends l’effet. Affine ta position en respirant sans bloquer ton souffle.'],
    ['La désaturation',12,desaturation,
      'Pourquoi contrôler la remontée même si je me sens bien ?',
      'Pendant la remontée et après la sortie, l’azote en excès quitte progressivement les tissus. Le sang le transporte vers les poumons et tu l’expires. Une baisse de pression trop rapide peut favoriser la formation de bulles et un accident de désaturation.',
      'Reste avec ton guide, contrôle ta vitesse et respecte les paliers requis. Une table fédérale relie profondeur et durée aux paliers selon ses règles de lecture. Ton moniteur peut te montrer un exemple.',
      'Après une plongée, signale immédiatement tout symptôme inhabituel au responsable et aux secours, même s’il disparaît. Ne te réimmerge pas de ta propre initiative.'],
    ['Lire son ordinateur',14,ordinateur,
      'Comment distinguer les trois indications de cet écran ?',
      'Sur cet exemple fictif, tu es à 12 m et tu plonges depuis 18 minutes. NDL indique une estimation du temps restant à cette profondeur avant qu’un palier obligatoire soit requis. Ici, l’écran affiche 23 minutes.',
      'Cette valeur évolue selon ton profil. Elle ne donne ni ton autonomie en air ni une durée à atteindre. Selon le modèle, la vitesse de remontée, les alarmes et les paliers s’affichent différemment.',
      'Repère ces indications avec ton moniteur avant de plonger. Montre toute alerte au guide et contrôle séparément ta pression d’air.']
  ];
  const btn=(action,nom)=>`<button type="button" class="sn-action" data-sn="${action}">${nom}</button>`;
  const numero=i=>String(i+1).padStart(2,'0');
  const menu=()=>`<div class="sn-ligne"><h2 tabindex="-1">Fiches de théorie</h2>${btn('retour','Fermer')}</div>
    <p class="sn-note">Niveau 1 · Huit notions à revoir avec ton moniteur.</p>
    <div class="th-menu">${fiches.map(([nom],i)=>btn('fiche-'+i,'<span>'+numero(i)+'</span>'+nom)).join('')}</div>`;
  function fiche(i,mft){
    const [nom,page,dessin,titre,texte1,texte2,geste]=fiches[i];
    return `<div class="sn-ligne">${btn('fiches','Toutes les fiches')}${btn('retour','Fermer')}</div>
      <p class="sn-theme">Niveau 1 · Fiche ${numero(i)} / 08</p><h2 tabindex="-1">${nom}</h2>
      <div class="th-corps"><div class="th-visuel">
        <div class="th-figure">${dessin(0)}</div>
        ${dessin===ballon?`<div class="th-profondeur" role="group" aria-label="Profondeur du ballon">${[0,10,20].map(d=>`<button type="button" data-sn="metres-${d}" aria-pressed="${d===0}">${d?d+' m':'Surface'}</button>`).join('')}</div><span class="th-lecture" role="status"></span>`:''}
      </div>
      <div class="th-texte"><h3>${titre}</h3><p>${texte1}</p><p>${texte2}</p></div></div>
      <div class="sn-correction"><strong>En plongée</strong><p>${geste}</p></div>
      <div class="th-pied"><a href="${mft}#page=${page}" target="_blank" rel="noopener noreferrer">Repère MFT · p. ${page} ↗</a>
      ${i?btn('fiche-'+(i-1),'Précédente'):''}${i<7?btn('fiche-'+(i+1),'Suivante'):btn('fiches','Sommaire')}</div>`;
  }
  function profondeur(cours,d){
    const figure=cours.querySelector('.th-figure');
    if(!cours.querySelector('.th-profondeur'))return;
    figure.innerHTML=ballon(d);
    cours.querySelector('.th-lecture').textContent=figure.querySelector('svg').getAttribute('aria-label');
    cours.querySelectorAll('.th-profondeur button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sn==='metres-'+d)));
  }
  return {menu,fiche,profondeur};
})();
