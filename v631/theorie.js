// Supports de révision Monibulle. Les repères du MFT renvoient à la compétence
// concernée. Visuels des fiches 4, 5 et 7 générés avec ImageGen, légendes et repères en SVG.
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
  // Chaque figure possède ses propres identifiants, même si deux fiches sont montées.
  let numeroSchema=0;
  function planche(alt,h,contenu){
    const id='n1figure'+(++numeroSchema)+'-';
    const dessin=contenu.replaceAll('@id-',id);
    return `<svg class="th-svg" viewBox="0 0 360 ${h}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" stroke-linecap="round" stroke-linejoin="round">${dessin}</svg>`;
  }
  const mer=`<defs>
    <linearGradient id="@id-eau" x2="0" y2="1">
      <stop stop-color="#106184"/><stop offset=".46" stop-color="#093756"/><stop offset="1" stop-color="#061e36"/>
    </linearGradient>
    <linearGradient id="@id-rayon" x2="0" y2="1">
      <stop stop-color="#66ffea" stop-opacity=".16"/><stop offset="1" stop-color="#66ffea" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="360" height="360" fill="url(#@id-eau)"/>
  <path d="M75 0h46L2 215h-65zM140 0h14L70 213H34zM162 0h77l-62 219H73zM244 0h8l-24 134h-28z" fill="url(#@id-rayon)"/>`;
  const plongeuse=`<image href="/v631/plongeuse-poumons.webp" width="360" height="360"/>`;
  const molecule=(x,y,i)=>`<g transform="translate(${x} ${y}) rotate(${[25,-38,0,57][i%4]})">
      <path d="M-3.6 0H3.6" stroke="#041d30" stroke-width="12"/>
      ${disque(-3.5,0,4.4,'#67ffed')}${disque(3.5,0,4.4,'#26c8ca')}</g>`;

  function baros(){
    const repere=(x,y,ligne,c=turquoise)=>`<path d="${ligne}" stroke="#042236" stroke-width="4" fill="none"/>
      <path d="${ligne}" stroke="${c}" stroke-width="1.8" fill="none"/>
      ${disque(x,y,9,c+'45')}${disque(x,y,5.5,'#08263f')}${disque(x,y,3.8,c)}`;
    const phase=(y,dy,c,nom)=>`<rect x="10" y="${y}" width="113" height="32" rx="16" fill="#06253b" stroke="${c}" stroke-opacity=".6"/>
      ${fleche(27,y+(dy>0?9:23),dy,c)}${texte(40,y+21,nom,14,c,'start')}`;
    return planche('Plongeuse de face. À la descente, repère les oreilles, les sinus et le masque. À la remontée, les poumons et les bronches sont visibles en transparence.',360,
      plongeuse+
      phase(14,14,turquoise,'Descente')+phase(181,-14,orange,'Remontée')+
      repere(124,88,'M124 88L106 101H80')+texte(72,106,'Oreilles',15,blanc,'end')+
      repere(180,51,'M180 51L206 28H271')+texte(278,33,'Sinus',15,blanc,'start')+
      repere(224,90,'M224 90L244 101H271')+texte(278,106,'Masque',15,blanc,'start')+
      '<rect x="255" y="262" width="101" height="33" rx="12" fill="#061f36" opacity=".92"/>'+
      repere(221,253,'M221 253L246 278H262',orange)+texte(268,283,'Poumons',15,blanc,'start'));
  }
  function azote(etape){
    const [titre,phrase,nbSang,nbMuscle]=[
      ['Avant la plongée','Ton corps contient déjà de l’azote dissous.',3,3],
      ['Après un moment au fond','Le muscle absorbe peu à peu plus d’azote.',8,9],
      ['En remontant puis en surface','L’excès quitte le muscle progressivement.',4,6]
    ][etape];
    const sang=[[99,46],[161,86],[293,99],[183,32],[245,49],[312,31],[66,67],[43,104]];
    const muscle=[[31,167],[173,213],[319,177],[113,185],[207,155],[266,210],[59,190],[155,161],[231,193]];
    const flux=etape===0?'': [94,182,270].map(x=>{
      const y=etape===1?101:149,dy=etape===1?48:-48;
      return `<path d="M${x} ${y}v${dy}m-6 ${-Math.sign(dy)*7}l6 ${Math.sign(dy)*7} 6 ${-Math.sign(dy)*7}" fill="none" stroke="#061d32" stroke-width="6"/>`+fleche(x,y,dy,blanc);
    }).join('');
    const legende=(y,t)=>`<rect x="9" y="${y}" width="78" height="27" rx="9" fill="#041e34" opacity=".92"/>${texte(48,y+19,t,15)}`;
    return planche(titre+'. '+phrase+' En haut, le sang. En bas, le muscle. Les paires turquoise représentent les molécules d’azote dissoutes. Schéma sans échelle.',348,
      `<image href="/v631/azote-muscle.webp" width="360" height="240"/>
      <rect width="360" height="240" fill="#190c21" opacity=".16"/>
      ${legende(10,'Sang')}${legende(207,'Muscle')}
      ${sang.slice(0,nbSang).map(([x,y],i)=>molecule(x,y,i)).join('')}
      ${muscle.slice(0,nbMuscle).map(([x,y],i)=>molecule(x,y,i)).join('')}${flux}
      <rect y="240" width="360" height="36" fill="#061e36"/>
      ${molecule(26,258,0)}${texte(46,263,'Azote dissous (N₂)',14,turquoise,'start')}
      ${texte(345,263,'Sans échelle',12,gris,'end')}
      ${texte(180,303,titre,17)}${texte(180,327,phrase,14,gris)}`);
  }
  function poussee(charge){
    const masse=charge?'2 500':'2 000';
    // Modèle en eau douce. La partie immergée croît à mesure que le navire s'enfonce.
    const fenetres=(x,y,n,pas)=>Array.from({length:n},(_,i)=>
      `<rect x="${x+pas*i}" y="${y}" width="${pas-3}" height="5" rx="1.5" fill="#103955"/>`).join('');
    return planche(`Paquebot fluvial ${charge?'plus':'peu'} chargé. À l’équilibre, pour ${masse} tonnes, il déplace environ ${masse} mètres cubes d’eau douce. ${charge?'Sa coque s’enfonce davantage.':''}`,260,
      `<defs>
        <linearGradient id="@id-ciel" x2="0" y2="1"><stop stop-color="#57c3e3"/><stop offset="1" stop-color="#e6fffb"/></linearGradient>
        <linearGradient id="@id-fleuve" x2="0" y2="1"><stop stop-color="#087790"/><stop offset="1" stop-color="#092b46"/></linearGradient>
        <linearGradient id="@id-coque" x2="0" y2="1"><stop stop-color="#1b4e6d"/><stop offset="1" stop-color="#062337"/></linearGradient>
      </defs>
      <rect width="360" height="128" fill="url(#@id-ciel)"/>
      ${disque(308,37,19,'#fff5c3')}
      <path d="M0 72Q23 50 61 74T135 82T236 90T310 73T360 68V130H0Z" fill="#78bbbf"/>
      <path d="M0 88Q46 64 145 108T322 95L360 81V130H0Z" fill="#418a9a"/>
      <rect y="118" width="360" height="142" fill="url(#@id-fleuve)"/>
      <g transform="translate(0 ${charge?9:0})">
        <path d="M57 92L62 72H86L92 58H230L251 71H279L291 93Z" fill="#fffcf1"/>
        <path d="M92 57H238L251 67H85Z" fill="#d2e8e8"/>
        <path d="M114 57L106 34H133L144 57Z" fill="#f46a37"/>
        <path d="M106 34H133L136 40H108Z" fill="#123653"/>
        <path d="M206 56V28M196 37H216M187 55V44" stroke="#264e65" stroke-width="2.5"/>
        <path d="M207 28L227 32L207 36Z" fill="#f86834"/>
        <path d="M61 72H276M87 58H239M45 87H288" stroke="#fff" stroke-width="4"/>
        ${fenetres(97,62,11,12)}${fenetres(70,76,15,12)}
        <path d="M251 75H278L282 82H251Z" fill="#144868"/>
        <path d="M33 89H273Q310 89 335 78Q315 128 290 148L275 154H73L46 132Z" fill="url(#@id-coque)"/>
        <path d="M37 99H258Q299 99 328 91" stroke="#ff8b45" stroke-width="4" fill="none"/>
        <path d="M53 138H300L282 153Q277 155 268 155H77Q70 155 53 138Z" fill="#dc523b"/>
        ${Array.from({length:19},(_,i)=>disque(61+i*13,104,1.8,'#93d1dc')).join('')}
      </g>
      <rect y="118" width="360" height="55" fill="#15d4d8" opacity=".26"/>
      <path d="M0 118H360" stroke="#e1fffb" stroke-width="2"/>
      <path d="M7 126H32M319 137H349M21 142H42M322 125H334" stroke="#56ebea" stroke-width="2"/>
      <path d="M0 173H360" stroke="#1b6478"/>
      <rect y="174" width="360" height="86" fill="#082941"/>
      ${trait(175,190,175,245,'#30607c')}
      ${texte(89,201,'Masse totale',15,gris)}${texte(89,233,masse+' t',24,orange)}
      ${texte(266,201,'Eau douce déplacée',14,gris)}${texte(266,233,'≈ '+masse+' m³',23,turquoise)}`);
  }
  function desaturation(){
    const etape=(n,x,y,w,titre)=>`
      <rect x="${x}" y="${y-17}" width="${w}" height="34" rx="17" fill="#041e34" fill-opacity=".94" stroke="#719eab" stroke-width=".8"/>
      ${disque(x+17,y,12,turquoise)}${texte(x+17,y+5,n,15,'#06283c')}
      ${texte(x+35,y+5,titre,15,blanc,'start')}`;
    // Le trajet est schématisé. Les paires de la fiche 5 indiquent uniquement le gaz dissous.
    const trajet=d=>`<path d="${d}" stroke="#031e33" stroke-width="6.5" fill="none" opacity=".85"/>
      <path d="${d}" stroke="#85fff1" stroke-width="3" fill="none"/>`;
    return planche('Plongeuse de face, poumons en transparence. Suis les flèches de bas en haut. 1. L’azote dissous quitte les tissus. 2. Le sang le transporte. 3. Il passe dans l’air des poumons. 4. Tu l’élimines en expirant.',478,
      `${plongeuse}
      <image href="/v631/azote-muscle.webp" y="332" width="360" height="108" preserveAspectRatio="xMidYMid slice"/>
      <path d="M0 332H360" stroke="#74b4bf" stroke-width="2"/>
      ${[[131,418],[204,409],[260,425],[327,410],[153,356],[253,355],[313,373]].map(([x,y],i)=>molecule(x,y,i)).join('')}
      ${trajet('M180 420V370m-7 8 7-8 7 8 M287 412V367m-7 8 7-8 7 8')}
      ${trajet('M180 349Q180 323 147 302l-12-10m1 11-1-11 11-1 M180 337Q184 322 213 302l12-10m-1 11 1-11-11-1')}
      ${trajet('M180 212V173m-7 8 7-8 7 8 M211 143Q231 138 238 111l-10 5m10-5 5 10')}
      ${etape(1,9,413,94,'Tissus')}
      ${etape(2,9,359,88,'Sang')}
      ${etape(3,9,236,113,'Poumons')}
      ${etape(4,238,49,114,'Air expiré')}
      <rect y="440" width="360" height="38" fill="#061e36"/>
      ${molecule(21,459,0)}${texte(39,464,'Azote dissous',14,blanc,'start')}
      <circle cx="181" cy="459" r="6" fill="none" stroke="#acefff" stroke-width="1.6"/>
      ${texte(196,464,'Bulles d’air expiré',14,blanc,'start')}`);
  }
  // Afficheur à sept segments. Les valeurs servent uniquement à apprendre à lire l'écran.
  function chiffres(x,y,s,k){
    const segments=['M2 0H14','M16 2V14','M16 18V30','M14 32H2','M0 30V18','M0 14V2','M2 16H14'];
    const allumes=['012345','12','01346','01236','1256','02356','023456','012','0123456','012356'];
    return `<g transform="translate(${x} ${y}) scale(${k}) skewX(-4)" stroke="#142b24" stroke-width="3.3" stroke-linecap="square">`+
      [...s].map((n,i)=>`<path transform="translate(${i*24} 0)" d="${[...allumes[n]].map(a=>segments[a]).join('')}"/>`).join('')+'</g>';
  }
  function ordinateur(zone){
    const ecran='#172c24';
    const champ=(x,y,t,k=10)=>texte(x,y,t,k,ecran);
    const choix=[
      [106,60,78,56,'12,0 m','Profondeur actuelle'],
      [145,120,105,58,'23 min','Temps restant sans palier'],
      [101,182,89,43,'18 min','Durée déjà écoulée']
    ];
    const [x,y,w,h,valeur,nom]=choix[zone];
    return planche(`Exemple fictif inspiré du Mares Puck Pro. Profondeur actuelle 12 mètres, maximum 16,4 mètres, temps sans palier 23 minutes, durée écoulée 18 minutes, température 24 degrés. Sélection : ${nom}, ${valeur}.`,330,mer+
      `<defs>
        <linearGradient id="@id-acier" x2=".6" y2="1">
          <stop stop-color="#f8ffff"/><stop offset=".24" stop-color="#8298a7"/><stop offset=".42" stop-color="#e3edf2"/><stop offset=".75" stop-color="#8da2b1"/><stop offset="1" stop-color="#d8e6e9"/>
        </linearGradient>
        <linearGradient id="@id-lcd" x2=".25" y2="1"><stop stop-color="#8aa388"/><stop offset=".35" stop-color="#c1d9af"/><stop offset="1" stop-color="#9ab792"/></linearGradient>
        <linearGradient id="@id-caoutchouc" x2="1" y2="0"><stop stop-color="#010c18"/><stop offset=".2" stop-color="#2a3a47"/><stop offset=".75" stop-color="#182833"/><stop offset="1" stop-color="#010c18"/></linearGradient>
      </defs>
      <rect x="113" width="134" height="294" fill="url(#@id-caoutchouc)"/>
      <path d="M124 0V282M236 0V282" stroke="#455560" stroke-width="3"/>
      ${disque(180,144,139,'url(#@id-caoutchouc)')}${disque(180,144,131,'url(#@id-acier)')}
      ${disque(180,144,117,'#0e171c')}${disque(180,144,105,'url(#@id-lcd)')}
      <path d="M82 116H278M82 180H278" stroke="#445a45" stroke-width="1"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" stroke="#ff8f33" stroke-width="3.5" fill="#ffffcd"/>
      ${champ(145,74,'depth',12)}${chiffres(117,81,'12',.86)}${disque(154,108,2.1,ecran)}
      ${chiffres(160,88,'0',.64)}${champ(177,109,'m',10)}
      ${champ(214,80,'max',11)}${chiffres(192,87,'16',.6)}${disque(219,106,1.8,ecran)}${chiffres(224,92,'4',.44)}
      ${champ(197,134,'no deco',13)}${chiffres(175,141,'23',.95)}${champ(222,152,'′',18)}
      ${champ(121,198,'dive',11)}${champ(121,210,'time',11)}${chiffres(142,190,'18',.76)}${champ(181,200,'′',16)}
      ${chiffres(201,191,'24',.65)}${champ(240,202,'°C',11)}
      ${Array.from({length:10},(_,i)=>`<rect x="${147+i*6}" y="${(i<2||i>7)?227:229}" width="4" height="9" rx="1" fill="${i<3?ecran:'#708c70'}"/>`).join('')}
      ${champ(219,234,'N₂',10)}
      <path d="M89 96A104 104 0 0 1 232 54L115 135Z" fill="#fff" opacity=".095"/>
      <path d="M148 268Q180 275 212 268L206 280Q180 286 154 280Z" fill="#ff613b" stroke="#5b312e" stroke-width="2"/>
      <rect y="288" width="360" height="42" fill="#061e36"/>
      ${texte(16,315,valeur,18,orange,'start')}${texte(344,315,nom,15,blanc,'end')}
      ${choix.map(([a,b,l,h],n)=>`<rect x="${a}" y="${b}" width="${l}" height="${h}" fill="#fff" fill-opacity="0" cursor="pointer" data-lecture="${n}"/>`).join('')}`);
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
      'Comment un gaz peut-il entrer dans un muscle ?',
      'Pense au sucre dans ton café. Les grains disparaissent, mais le sucre est toujours là, réparti dans le liquide. Il s’est dissous. De même, des molécules d’azote de l’air que tu respires passent des poumons dans le sang, puis dans les tissus, comme les muscles.',
      'À 10 m en mer, tu respires de l’air à environ deux fois la pression de surface. La pression de l’azote double aussi. Ton muscle peut alors contenir davantage d’azote dissous. C’est la loi de Henry. Le changement prend du temps. Plus tu restes au fond, plus ton muscle se rapproche de ce nouvel équilibre.',
      'Compare les trois étapes. À la remontée, l’excès d’azote repasse peu à peu dans le sang et rejoint les poumons. Tu l’élimines en expirant. Une remontée trop rapide peut favoriser la formation de bulles. Suis ton guide et respecte la vitesse de remontée et les paliers requis.'],
    ['La poussée d’Archimède',9,poussee,
      'Pourquoi un paquebot en acier peut-il flotter ?',
      'Son poids l’attire vers le bas. L’eau le pousse vers le haut avec une force égale au poids de l’eau déplacée. Plus le volume immergé est grand, plus cette poussée est forte.',
      'La masse volumique, c’est la masse divisée par le volume. Grâce à l’air dans sa coque, le paquebot est en moyenne moins dense que l’eau. Il flotte quand le poids de l’eau déplacée équilibre son poids.',
      'Ton gilet reçoit de l’air de ta bouteille. Ton volume augmente, ta masse reste presque la même et la poussée augmente. Ajuste ton gilet par petites touches, attends l’effet et affine ta flottabilité en respirant sans jamais bloquer.'],
    ['La désaturation',12,desaturation,
      'Pourquoi contrôler la remontée même si je me sens bien ?',
      'Suis les flèches depuis les tissus, en bas du schéma. Pendant la remontée et après la sortie, l’azote en excès quitte progressivement les tissus. Le sang le transporte vers les poumons et tu l’expires. Comme sur la fiche 5, les paires turquoise représentent l’azote dissous. Les bulles près du masque viennent de l’air expiré par le détendeur. Une baisse de pression trop rapide peut favoriser la formation de bulles et un accident de désaturation.',
      'Reste avec ton guide, contrôle ta vitesse et respecte les paliers requis. Une table fédérale relie profondeur et durée aux paliers selon ses règles de lecture. Ton moniteur peut te montrer un exemple.',
      'Après une plongée, signale immédiatement tout symptôme inhabituel au responsable et aux secours, même s’il disparaît. Ne te réimmerge pas de ta propre initiative.'],
    ['Lire son ordinateur',14,ordinateur,
      'Quelle différence entre « no deco » et « dive time » ?',
      'Touche une zone de l’écran ou un bouton. Cet exemple fictif s’inspire du Mares Puck Pro. En haut, « depth » indique ta profondeur actuelle (12 m) et « max » la profondeur maximale atteinte (16,4 m). En bas, « dive time » indique que tu plonges depuis 18 minutes.',
      'Au centre, « no deco » (NDL) indique le temps estimé à cette profondeur avant qu’un palier de décompression devienne obligatoire. Les 23 minutes affichées varient avec ton profil. Elles ne donnent ni ton autonomie en air ni un objectif de durée.',
      'Repère ces indications avec ton moniteur avant de plonger. Montre toute alerte au guide et contrôle séparément ta pression d’air.']
  ];
  const btn=(action,nom)=>`<button type="button" class="sn-action" data-sn="${action}">${nom}</button>`;
  const numero=i=>String(i+1).padStart(2,'0');
  const menu=()=>`<div class="sn-ligne"><h2 tabindex="-1">Fiches de théorie</h2>${btn('retour','Fermer')}</div>
    <p class="sn-note">Niveau 1 · Huit notions à revoir avec ton moniteur.</p>
    <div class="th-menu">${fiches.map(([nom],i)=>btn('fiche-'+i,'<span>'+numero(i)+'</span>'+nom)).join('')}</div>`;
  function forces(){
    return planche('Si le poids dépasse la poussée, je tends à descendre. À égalité je suis en équilibre. Si la poussée dépasse le poids, je tends à monter.',156,
      trait(16,6,344,6,'#28516a')+texte(180,29,'Plongeur immergé',15)+
      [18,30,42].map((h,i)=>{
        const x=60+120*i;
        return disque(x,90,8,'#d9f6fc')+fleche(x,78,-h,turquoise)+fleche(x,102,30,orange)+texte(x,150,['Je descends','Équilibre','Je monte'][i],14);
      }).join('')+texte(14,53,'Poussée',12,turquoise,'start')+texte(245,125,'Poids',12,orange,'end'));
  }
  const commandes=new Map([
    [ballon,['metres','Profondeur du ballon',[[0,'Surface'],[10,'10 m'],[20,'20 m']]]],
    [azote,['azote','Étapes de la plongée',[[0,'Surface'],[1,'Au fond'],[2,'Remontée']]]],
    [poussee,['charge','Chargement du paquebot',[[0,'Peu chargé'],[1,'Plus chargé']]]],
    [ordinateur,['lecture','Zone à lire sur l’ordinateur',[[0,'Profondeur'],[1,'Sans palier'],[2,'Durée']]]]
  ]);
  function controles(dessin){
    if(!commandes.has(dessin))return '';
    const [action,nom,options]=commandes.get(dessin);
    return `<div class="th-profondeur" role="group" aria-label="${nom}">${options.map(([d,label])=>
      `<button type="button" data-sn="${action}-${d}" aria-pressed="${d===0}">${label}</button>`).join('')}</div>
      <span class="th-lecture" role="status"></span>`;
  }
  function fiche(i,mft){
    const [nom,page,dessin,titre,texte1,texte2,geste]=fiches[i];
    return `<div class="sn-ligne">${btn('fiches','Toutes les fiches')}${btn('retour','Fermer')}</div>
      <p class="sn-theme">Niveau 1 · Fiche ${numero(i)} / 08</p><h2 tabindex="-1">${nom}</h2>
      <div class="th-corps"><div class="th-visuel">
        <div class="th-figure">${dessin(0)}</div>
        ${controles(dessin)}
        ${dessin===poussee?forces():''}
      </div>
      <div class="th-texte"><h3>${titre}</h3><p>${texte1}</p><p>${texte2}</p>
        ${dessin===azote?'<p><strong>Dissous ou liquide ?</strong> Les paires turquoise représentent des molécules dispersées, sans gouttes ni bulles. Pour liquéfier de l’azote pur à la pression atmosphérique, il faudrait le refroidir à environ −196 °C. À la température du corps, la pression seule ne peut pas le liquéfier.</p>':''}
        ${dessin===poussee?'<p>Choisis « Plus chargé ». Un mètre cube (1 m³) d’eau douce pèse environ une tonne. Avec 500 tonnes de plus, la coque s’enfonce et déplace 500 m³ de plus. La ligne de charge fixe une limite de sécurité pour garder une réserve de flottabilité.</p>':''}
      </div></div>
      <div class="sn-correction"><strong>En plongée</strong><p>${geste}</p></div>
      <div class="th-pied"><a href="${mft}#page=${page}" target="_blank" rel="noopener noreferrer">Repère MFT · p. ${page} ↗</a>
      ${i?btn('fiche-'+(i-1),'Précédente'):''}${i<7?btn('fiche-'+(i+1),'Suivante'):btn('fiches','Sommaire')}</div>`;
  }
  function illustrer(cours,action){
    const groupe=cours.querySelector('.th-profondeur');
    if(!groupe)return;
    for(const [dessin,[prefixe,,options]] of commandes){
      const option=options.find(([n])=>action===prefixe+'-'+n);
      if(!option||!cours.querySelector('button[data-sn="'+action+'"]'))continue;
      const figure=cours.querySelector('.th-figure');
      figure.innerHTML=dessin(option[0]);
      cours.querySelector('.th-lecture').textContent=figure.querySelector('svg').getAttribute('aria-label');
      cours.querySelectorAll('.th-profondeur button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sn===action)));
      return;
    }
  }
  return {menu,fiche,illustrer};
})();
