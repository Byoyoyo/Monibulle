/* La charte des vidéos Monibulle, deuxième version : un dessin plus réaliste.
   Le personnage, son matériel, le décor de piscine et la mise en page sont définis ici une fois.
   Chaque scène donne son titre et ses temps à CH.monter, puis dessine son geste dans render(t). */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,k)=>a+(b-a)*k;
function alea(g){let s=g>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const $=id=>document.getElementById(id);
const CH={};
// La tête de profil, tournée vers la droite. Origine au centre du crâne.
CH.TETE="M 112,-214 C 150,-192 176,-150 181,-104 C 183,-92 186,-84 184,-74 C 181,-66 174,-60 171,-52 C 178,-36 196,-10 214,12 C 222,22 232,30 229,40 C 227,48 216,52 207,53 C 202,55 198,58 197,62 C 198,72 203,82 202.5,90 C 202,96 199,99 196,101 C 200,104 203.5,111 201,120 C 199,127 194,131 193,138 C 193,148 201,158 198,170 C 195,186 180,196 160,199 C 120,203 86,196 62,206 C 60,240 64,290 58,340 L -140,340 C -134,280 -128,220 -118,176 C -210,140 -252,30 -238,-70 C -224,-170 -140,-246 -30,-250 C 30,-252 80,-236 112,-214 Z";
CH.PROFIL="M 112,-214 C 150,-192 176,-150 181,-104 C 183,-92 186,-84 184,-74 C 181,-66 174,-60 171,-52 C 178,-36 196,-10 214,12 C 222,22 232,30 229,40";
CH.BONNET_BORD="M 172,-152 C 100,-120 -30,-96 -92,-8 C -116,40 -130,96 -168,150";CH.BONNET=CH.BONNET_BORD+" L -330,170 L -330,-350 L 240,-350 Z";
CH.SANGLE="M 112,-52 C 40,-66 -120,-56 -262,-14";
CH.JUPE="M 118,-108 L 258,-96 L 264,22 Q 278,52 252,68 L 200,76 C 170,74 140,60 120,30 C 104,4 102,-60 118,-108 Z";
CH.JPTS=[[118,-108],[258,-96],[264,22],[268,46],[252,68],[200,76],[150,60],[112,10],[105,-50]];
CH.DEFS=`<linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C9DBE"/><stop offset=".45" stop-color="#1C6A87"/><stop offset="1" stop-color="#0D3547"/></linearGradient>
<radialGradient id="vign" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#04141B" stop-opacity="0"/><stop offset="1" stop-color="#04141B" stop-opacity=".5"/></radialGradient>
<pattern id="carreaux" width="58" height="58" patternUnits="userSpaceOnUse"><path d="M 58 0 H 0 V 58" fill="none" stroke="#E6FAFF" stroke-opacity=".1" stroke-width="2.4"/></pattern>
<linearGradient id="peau" gradientUnits="userSpaceOnUse" x1="60" y1="-220" x2="110" y2="240"><stop offset="0" stop-color="#E6BDA1"/><stop offset=".55" stop-color="#D3A083"/><stop offset="1" stop-color="#BA866A"/></linearGradient>
<linearGradient id="peauM" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#E8C1A6"/><stop offset="1" stop-color="#C9957A"/></linearGradient>
<linearGradient id="capG" gradientUnits="userSpaceOnUse" x1="-20" y1="-260" x2="-120" y2="150"><stop offset="0" stop-color="#4A4F7C"/><stop offset=".5" stop-color="#2C2F55"/><stop offset="1" stop-color="#171933"/></linearGradient>
<linearGradient id="rimG" gradientUnits="userSpaceOnUse" x1="0" y1="-250" x2="0" y2="60"><stop offset="0" stop-color="#D8F6FF" stop-opacity=".75"/><stop offset="1" stop-color="#D8F6FF" stop-opacity="0"/></linearGradient>
<linearGradient id="jupeG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FBFF" stop-opacity=".30"/><stop offset=".6" stop-color="#F2FBFF" stop-opacity=".12"/><stop offset="1" stop-color="#F2FBFF" stop-opacity=".24"/></linearGradient>
<linearGradient id="cadreG" gradientUnits="userSpaceOnUse" x1="238" y1="0" x2="270" y2="0"><stop offset="0" stop-color="#0E1418"/><stop offset=".5" stop-color="#46555E"/><stop offset="1" stop-color="#151D22"/></linearGradient>
<radialGradient id="detDeg" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#5A6C76"/><stop offset=".55" stop-color="#27343B"/><stop offset="1" stop-color="#0E161A"/></radialGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E3ECF0"/><stop offset=".45" stop-color="#77878F"/><stop offset=".7" stop-color="#C2CED4"/><stop offset="1" stop-color="#55646C"/></linearGradient>
<radialGradient id="bul" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="#D8F6FF" stop-opacity=".16"/><stop offset="1" stop-color="#D8F6FF" stop-opacity=".5"/></radialGradient>
<clipPath id="ct"><path d="${CH.TETE}"/></clipPath>
<filter id="f2"><feGaussianBlur stdDeviation="2"/></filter><filter id="f3"><feGaussianBlur stdDeviation="3"/></filter><filter id="f5"><feGaussianBlur stdDeviation="5"/></filter><filter id="f8"><feGaussianBlur stdDeviation="8"/></filter><filter id="f12"><feGaussianBlur stdDeviation="12"/></filter><filter id="f30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34"/></filter>
<filter id="omb" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#04141B" flood-opacity=".5"/></filter>`;
CH.tete=()=>`<path d="${CH.TETE}" fill="url(#peau)"/><g clip-path="url(#ct)">
<path d="M 160,199 C 120,203 86,196 62,206 L 58,340 L -140,340 L -118,176 C -60,198 40,172 100,186 C 124,192 146,198 160,199 Z" fill="#693B28" opacity=".46" filter="url(#f5)"/>
<ellipse cx="108" cy="98" rx="62" ry="28" transform="rotate(-24 108 98)" fill="#8A5238" opacity=".17" filter="url(#f12)"/>
<ellipse cx="158" cy="-50" rx="29" ry="21" fill="#693B28" opacity=".3" filter="url(#f5)"/>
<ellipse cx="126" cy="-140" rx="50" ry="44" fill="#FFF2E6" opacity=".17" filter="url(#f12)"/>
<ellipse cx="124" cy="6" rx="44" ry="26" fill="#FFF2E6" opacity=".17" filter="url(#f12)"/>
<path d="M 177,-38 C 190,-16 206,6 220,24" fill="none" stroke="#FFF2E6" stroke-width="7" stroke-linecap="round" opacity=".2" filter="url(#f3)"/>
<ellipse cx="203" cy="59" rx="10" ry="5" fill="#693B28" opacity=".4" filter="url(#f2)"/><ellipse cx="195" cy="134" rx="10" ry="5" fill="#693B28" opacity=".3" filter="url(#f2)"/>
<path d="M 199,36 C 207,29 218,34 215,46" fill="none" stroke="#A46548" stroke-width="2.2" stroke-linecap="round" opacity=".7"/><ellipse cx="212" cy="49.5" rx="5" ry="2.2" transform="rotate(-10 212 49.5)" fill="#52291E" opacity=".8"/>
<path d="M 196,101 C 190,101 184,104 180,108" fill="none" stroke="#8A4A3E" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
<path d="M 150,198 C 96,192 22,170 -22,112" fill="none" stroke="#FFF2E6" stroke-width="5" stroke-linecap="round" opacity=".12" filter="url(#f3)"/>
<path d="${CH.BONNET_BORD}" fill="none" stroke="#3A1F14" stroke-width="12" opacity=".3" filter="url(#f3)" transform="translate(4 6)"/>
<path d="${CH.BONNET}" fill="url(#capG)"/><path d="${CH.BONNET_BORD}" fill="none" stroke="#11132A" stroke-width="5" opacity=".8"/><path d="${CH.BONNET_BORD}" fill="none" stroke="#7E84B5" stroke-width="1.6" opacity=".55" transform="translate(-3 -5)"/>
<path d="M 70,-226 C -20,-238 -118,-204 -168,-126" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".2" filter="url(#f5)"/><path d="M 30,-236 C -30,-238 -84,-222 -124,-186" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28" filter="url(#f2)"/>
<path d="M -206,-40 C -214,20 -196,90 -160,140" fill="none" stroke="#080916" stroke-width="40" opacity=".35" filter="url(#f12)"/>
<g id="sangleG"><path d="${CH.SANGLE}" fill="none" stroke="#0B1114" stroke-width="25"/><path d="${CH.SANGLE}" fill="none" stroke="#263238" stroke-width="25" stroke-dasharray="2.2 8" opacity=".9"/><path d="${CH.SANGLE}" fill="none" stroke="#56666E" stroke-width="2.2" opacity=".9" transform="translate(0 -8.5)"/><path d="${CH.SANGLE}" fill="none" stroke="#000" stroke-width="4" opacity=".35" transform="translate(0 13)" filter="url(#f2)"/></g>
<path d="M -140,264 C -70,278 10,284 62,272 L 58,340 L -140,340 Z" fill="#0E161A"/><path d="M -140,264 C -70,278 10,284 62,272" fill="none" stroke="#42525A" stroke-width="3"/><path d="M -140,276 C -70,290 10,296 62,284" fill="none" stroke="#1E2A30" stroke-width="2" stroke-dasharray="5 5"/>
<path d="${CH.TETE}" fill="#3C9DBE" opacity=".1"/><path d="${CH.TETE}" fill="none" stroke="url(#rimG)" stroke-width="7" filter="url(#f2)"/></g>
<path d="M -56,-18 C -40,-30 -22,-12 -26,14 C -28,36 -40,50 -50,46" fill="none" stroke="#3A1F14" stroke-width="12" opacity=".25" filter="url(#f5)"/>
<path d="M -52,-22 C -30,-40 0,-28 2,4 C 4,30 -8,52 -22,66 C -32,74 -42,70 -42,58 C -42,46 -48,36 -54,20 C -58,6 -60,-12 -52,-22 Z" fill="#DCA27E"/>
<path d="M -44,-10 C -28,-24 -10,-12 -10,8 C -10,26 -20,40 -30,50" fill="none" stroke="#A8694C" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M -36,2 C -26,-2 -19,8 -22,22 C -25,33 -33,35 -36,26 C -38,18 -40,8 -36,2 Z" fill="#8A5238" opacity=".55"/><path d="M -48,-18 C -30,-34 -4,-24 -2,2" fill="none" stroke="#F6D6BF" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
<g transform="translate(160 -44) scale(.84) translate(-160 44)"><path d="M 141,-43 C 150,-52 162,-55 169,-51 C 173,-47 173,-41 168,-37 C 160,-35 150,-37 141,-43 Z" fill="#EFEAE3"/><path d="M 141,-43 C 150,-52 162,-55 169,-51 C 170,-49 160,-49 148,-44 Z" fill="#3A2418" opacity=".3"/>
<ellipse cx="166.3" cy="-44.4" rx="4.3" ry="7.2" fill="#4D3524"/><ellipse cx="167.6" cy="-44.4" rx="2.1" ry="4.1" fill="#120A07"/><circle cx="166.6" cy="-47.6" r="1.5" fill="#fff"/>
<path id="paupiere" d="M 137,-44 C 148,-56 163,-58 172,-52 C 175,-46 173,-40 168,-36 C 158,-34 148,-36 137,-44 Z" fill="#D5A07E" opacity="0"/>
<path d="M 138,-43 C 148,-54 162,-57 171,-52 L 174,-54" fill="none" stroke="#33201A" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M 141,-43 C 150,-37 160,-35 168,-37" fill="none" stroke="#9B6248" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><path d="M 139,-52 C 150,-63 164,-64 175,-58" fill="none" stroke="#9B6248" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>
<path d="M 134,-70 C 148,-82 170,-84 187,-75 C 172,-78 152,-76 138,-67 Z" fill="#4A3222" opacity=".9"/>
<path d="M 201.5,84 C 204.5,88 204,95 196,101 C 192.5,98 196,90 201.5,84 Z" fill="#B46E63"/><path d="M 196,101 C 201.5,103 204.5,111 201.5,120 C 198,125 193.5,123 193,116 C 193,110 193.5,105 196,101 Z" fill="#C27F73"/><ellipse cx="199.4" cy="111.5" rx="1.7" ry="4.6" fill="#fff" opacity=".25"/>`;
// Le masque vu de profil, jupe transparente. Le fond se pose sur la tête, l'eau éventuelle par-dessus, puis le contour.
CH.masqueFond=()=>`<path d="${CH.JUPE}" fill="url(#jupeG)"/>`;
CH.masqueContour=()=>`<path d="${CH.JUPE}" fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round" opacity=".12" filter="url(#f3)"/><path d="${CH.JUPE}" fill="none" stroke="#F4FBFE" stroke-width="3.6" stroke-linejoin="round" opacity=".82"/>
<path d="M 126,-99 L 236,-91" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><path d="M 122,-88 C 112,-50 114,-10 126,22" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".3"/>
<path d="M 238,-101 L 262,-100 L 269,25 L 244,27 Z" fill="url(#cadreG)"/><path d="M 263,-98 L 269,24" fill="none" stroke="#C9F2FF" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><path d="M 241,-99 L 247,25" fill="none" stroke="#8E84F2" stroke-width="2.2" stroke-linecap="round"/>
<rect x="98" y="-74" width="26" height="44" rx="7" fill="#0B1114"/><rect x="103" y="-68" width="6" height="32" rx="3" fill="url(#metal)"/><rect x="113" y="-66" width="5" height="28" rx="2.5" fill="#2A363C"/>`;
CH.masque=()=>CH.masqueFond()+CH.masqueContour();
// Le détendeur, centré sur son couvercle. En bouche, ce centre est en (262,142) dans le repère de la tête. Le tuyau part de (42,8).
CH.DET_BOUCHE=[262,142];CH.DET_TUYAU=[42,8];CH.DET_EMBOUT=[-58,-28];
CH.detendeur=()=>`<g filter="url(#omb)"><path d="M -78,-46 C -80,-50 -74,-52 -66,-50 L -34,-42 L -34,-10 L -66,-10 C -76,-10 -80,-14 -78,-20 Z" fill="#1B2226"/><path d="M -74,-44 L -40,-37" fill="none" stroke="#4A565C" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
<path d="M -44,34 C -20,48 24,48 46,34 C 58,44 60,60 52,66 L -48,66 C -58,60 -56,44 -44,34 Z" fill="#141C20"/><path d="M -40,58 L 44,58" fill="none" stroke="#2F3C43" stroke-width="2.4" stroke-linecap="round"/>
<rect x="36" y="-8" width="26" height="32" rx="4" fill="url(#metal)"/><path d="M 44,-8 V 24 M 52,-8 V 24" stroke="#48565E" stroke-width="1.6" opacity=".8"/>
<circle r="48" fill="url(#detDeg)"/><circle r="47" fill="none" stroke="#0A1013" stroke-width="2"/><circle r="40" fill="none" stroke="url(#metal)" stroke-width="5"/><circle r="31" fill="#11191D"/><circle r="31" fill="none" stroke="#8E84F2" stroke-width="2.6"/>
<circle r="22" fill="none" stroke="#2B383F" stroke-width="2"/><circle r="13" fill="#1D282E"/><circle r="13" fill="none" stroke="#46555E" stroke-width="1.6"/>
<path d="M -30,-22 C -18,-38 6,-42 22,-34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3" filter="url(#f2)"/><ellipse cx="-12" cy="-14" rx="12" ry="7" transform="rotate(-30 -12 -14)" fill="#fff" opacity=".1"/></g>`;
CH.tuyau=d=>`<path d="${d}" fill="none" stroke="#000" stroke-width="30" stroke-linecap="round" opacity=".28" filter="url(#f5)" transform="translate(0 8)"/><path d="${d}" fill="none" stroke="#0C1215" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4A5961" stroke-width="3" stroke-linecap="round" opacity=".9" transform="translate(-5 -6)"/>`;
// La main à plat, vue de profil, le bout des doigts à l'origine. Et la main qui tient le détendeur, centrée sur son couvercle.
CH.mainPlat=()=>`<ellipse cx="74" cy="14" rx="100" ry="12" fill="#04141B" opacity=".42" filter="url(#f3)"/><g filter="url(#omb)">
<path d="M 24,-38 L 98,-48 C 110,-55 124,-55 136,-49 L 96,-44 L 16,-35 Z" fill="#B98059"/>
<path d="M -6,-16 C -6,-28 4,-34 16,-35 L 96,-44 C 112,-50 126,-50 138,-44 C 180,-56 222,-46 246,-30 L 262,-22 L 256,36 C 226,34 196,30 170,22 C 150,16 140,8 128,6 L 16,2 C 2,2 -6,-4 -6,-16 Z" fill="url(#peauM)"/>
<path d="M 178,16 C 160,8 132,20 112,32 C 99,41 104,56 118,54 C 140,50 168,44 190,32 Z" fill="#D69C76"/></g>
<path d="M 20,0 L 128,5" fill="none" stroke="#7A4632" stroke-width="5" stroke-linecap="round" opacity=".3" filter="url(#f2)"/><path d="M 20,-31 L 94,-40" fill="none" stroke="#FFF2E6" stroke-width="4" stroke-linecap="round" opacity=".35" filter="url(#f2)"/>
<path d="M 30,-19 L 118,-27" fill="none" stroke="#B37A56" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M 118,-46 C 126,-42 130,-34 128,-26" fill="none" stroke="#A8694C" stroke-width="2" stroke-linecap="round" opacity=".5"/>
<path d="M 116,36 C 130,30 150,26 172,22" fill="none" stroke="#FFF2E6" stroke-width="3" stroke-linecap="round" opacity=".28" filter="url(#f2)"/>
<path d="M -3,-22 C -2,-30 6,-33 14,-33.5 L 34,-36 L 35,-28 L 8,-24 Z" fill="#F6DDCC" opacity=".92"/>`;
CH.mainIndex=()=>`<g filter="url(#omb)">
<path d="M 112,-46 C 150,-60 214,-52 246,-30 L 262,-22 L 256,38 C 226,42 190,44 160,43 C 132,42 112,32 108,10 C 105,-10 106,-34 112,-46 Z" fill="url(#peauM)"/>
<path d="M -6,-18 C -6,-29 3,-34 15,-34 L 126,-42 L 130,-8 L 15,-3 C 3,-3 -6,-8 -6,-18 Z" fill="url(#peauM)"/>
<path d="M 196,22 C 172,10 142,6 124,11 C 111,15 112,30 125,32 C 148,35 174,38 198,36 Z" fill="#D69C76"/></g>
<path d="M 20,-5 L 122,-10" fill="none" stroke="#7A4632" stroke-width="5" stroke-linecap="round" opacity=".28" filter="url(#f2)"/><path d="M 20,-30 L 120,-38" fill="none" stroke="#FFF2E6" stroke-width="4" stroke-linecap="round" opacity=".35" filter="url(#f2)"/>
<path d="M 128,-44 C 150,-52 190,-50 222,-38" fill="none" stroke="#FFF2E6" stroke-width="4" stroke-linecap="round" opacity=".28" filter="url(#f2)"/>
<path d="M 126,-6 C 118,-2 114,4 115,10" fill="none" stroke="#A8694C" stroke-width="2.2" stroke-linecap="round" opacity=".55"/><path d="M 132,-40 C 138,-30 138,-16 132,-6" fill="none" stroke="#A8694C" stroke-width="2" stroke-linecap="round" opacity=".45"/>
<path d="M 130,34 C 150,37 172,39 194,37" fill="none" stroke="#A8694C" stroke-width="2" stroke-linecap="round" opacity=".4"/><path d="M 128,13 C 146,10 166,14 184,22" fill="none" stroke="#FFF2E6" stroke-width="3" stroke-linecap="round" opacity=".28" filter="url(#f2)"/>
<path d="M -3,-22 C -2,-30 6,-32.5 14,-33 L 34,-34.5 L 35,-26.5 L 8,-23 Z" fill="#F6DDCC" opacity=".92"/>`;
CH.mainPrise=()=>`<g transform="translate(34 2) scale(.94)"><path d="M 46,-56 C 84,-66 128,-56 146,-32 C 156,-10 156,14 148,34 C 128,56 88,62 50,56 C 40,30 40,-30 46,-56 Z" fill="url(#peauM)"/>
<ellipse cx="112" cy="-30" rx="34" ry="16" fill="#FFF2E6" opacity=".2" filter="url(#f5)"/><ellipse cx="100" cy="42" rx="44" ry="12" fill="#7A4632" opacity=".28" filter="url(#f5)"/>
${[[58,27,-6,31,19],[60,6,-18,10,21],[60,-17,-22,-12,22],[60,-40,-14,-35,21]].map(f=>`<path d="M ${f[0]},${f[1]} L ${f[2]},${f[3]}" stroke="#B37A56" stroke-width="${f[4]+2.6}" stroke-linecap="round" fill="none"/><path d="M ${f[0]},${f[1]} L ${f[2]},${f[3]}" stroke="#E6B691" stroke-width="${f[4]}" stroke-linecap="round" fill="none"/><path d="M ${f[0]-6},${f[1]-f[4]*.28} L ${f[2]+6},${f[3]-f[4]*.28}" stroke="#FFF2E6" stroke-width="3" stroke-linecap="round" fill="none" opacity=".3"/><ellipse cx="${f[2]-1}" cy="${f[3]}" rx="6" ry="${(f[4]*.3).toFixed(1)}" fill="#F6DDCC" opacity=".9"/>`).join("")}
<path d="M 64,-52 C 74,-30 74,30 62,50" fill="none" stroke="#A8694C" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>${[-40,-17,6,27].map(y=>`<path d="M 56,${y-7} q 7,7 0,14" fill="none" stroke="#A8694C" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>`).join("")}</g>`;
// L'avant-bras en combinaison, du poignet au coude.
CH.bras=(x0,y0,x1,y1,l)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,P=(a,o)=>(x0+ux*a-uy*o).toFixed(1)+","+(y0+uy*a+ux*o).toFixed(1),w=l||90;
  return `<g filter="url(#omb)"><path d="M ${P(0,0)} L ${P(L,0)}" fill="none" stroke="#0C1215" stroke-width="${w}" stroke-linecap="round"/><path d="M ${P(0,0)} L ${P(40,0)}" fill="none" stroke="#1A2328" stroke-width="${w}"/><path d="M ${P(40,0)} L ${P(46,0)}" fill="none" stroke="#8E84F2" stroke-width="${w}"/></g><path d="M ${P(8,w*.3)} L ${P(L,w*.3)}" fill="none" stroke="#3B4A52" stroke-width="5" stroke-linecap="round" opacity=".8" filter="url(#f2)"/><path d="M ${P(50,-w*.12)} L ${P(L,-w*.12)}" fill="none" stroke="#27333A" stroke-width="2" stroke-dasharray="6 6"/>`;};
CH.bulle=(x,y,r,op)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="url(#bul)" stroke="#F0FBFF" stroke-width="1.5" stroke-opacity=".85" opacity="'+op.toFixed(3)+'"/>';
CH.COCHE='<svg viewBox="0 0 24 24" fill="none" stroke="#062019" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// Monte la page. etapes : la première est l'ouverture (n:"N1"), la dernière la conclusion (n:"ok").
CH.monter=o=>{CH.E=o.etapes;CH.D=o.duree;
  document.body.innerHTML='<div id="stage"><svg id="dessin" width="1080" height="1080" viewBox="0 0 1080 1080"><defs>'+CH.DEFS+(o.defs||"")+'</defs><rect width="1080" height="1080" fill="url(#fond)"/>'
   +'<g filter="url(#f3)"><rect width="1080" height="1080" fill="url(#carreaux)"/><rect id="bandeFond" y="580" width="1080" height="58" fill="#0A2A3A" opacity=".2"/></g><ellipse cx="600" cy="-60" rx="760" ry="300" fill="#DDF8FF" opacity=".3" filter="url(#f30)"/>'
   +'<g id="rayons" fill="#DDF8FF" filter="url(#f8)"></g><g id="caust" fill="#DDF8FF" filter="url(#f30)"></g><g id="lointain" filter="url(#f3)"></g><g id="camera"></g><rect width="1080" height="1080" fill="url(#vign)"/><g id="ecran"></g></svg>'
   +'<div id="voile"></div><div id="haut"><div><div id="marque">Monibulle</div><div id="titre"></div><div id="sousTitre"></div></div><div id="temps">'+CH.E.slice(1,-1).map(()=>"<i></i>").join("")+'</div></div><div id="socle"></div><div id="panneau"><div id="pastille"></div><div id="textes"></div></div></div>';
  $("titre").textContent=o.titre;$("sousTitre").textContent=o.sousTitre||"";$("textes").innerHTML=CH.E.map((E,i)=>'<div class="cap" id="cap'+i+'"><h2>'+E.h+'</h2><p>'+E.p+'</p></div>').join("");
  const R=alea(7);CH.loin=[];for(let i=0;i<8;i++)CH.loin.push([R()*1080,R()*820,8+R()*24,5+R()*9,R()*6.28]);};
CH.RAYONS=[[40,150,300],[360,110,280],[660,170,360]];
CH.fond=t=>{$("rayons").innerHTML=CH.RAYONS.map((r,i)=>{const x=r[0]+22*Math.sin(t*.35+i*2);return '<path d="M '+x.toFixed(1)+',0 L '+(x+r[1]).toFixed(1)+',0 L '+(x+r[1]+r[2]).toFixed(1)+',1080 L '+(x+r[2]-40).toFixed(1)+',1080 Z" fill-opacity=".075"/>';}).join("");
  $("caust").innerHTML=[[250,300,170,.5],[760,420,210,.37],[540,640,180,.44]].map((c,i)=>'<ellipse cx="'+(c[0]+60*Math.sin(t*c[3]+i)).toFixed(1)+'" cy="'+(c[1]+34*Math.cos(t*c[3]*.8+i*2)).toFixed(1)+'" rx="'+c[2]+'" ry="'+(c[2]*.55).toFixed(0)+'" fill-opacity="'+(.07+.035*Math.sin(t*.9+i*1.7)).toFixed(3)+'"/>').join("");
  $("lointain").innerHTML=CH.loin.map(g=>'<circle cx="'+(g[0]+10*Math.sin(t*.4+g[4])).toFixed(1)+'" cy="'+(((g[1]-g[3]*t)%860+860)%860).toFixed(1)+'" r="'+g[2].toFixed(1)+'" fill="url(#bul)" opacity=".3"/>').join("");};
CH.premierPlan=t=>'<circle cx="'+(800+12*Math.sin(t*.5)).toFixed(1)+'" cy="'+(((900-26*t)%900+900)%900-20).toFixed(1)+'" r="44" fill="url(#bul)" opacity=".2"/>';
CH.camera=(Z,cx,cy,F)=>$("camera").setAttribute("transform","translate("+cx.toFixed(2)+" "+cy.toFixed(2)+") scale("+Z.toFixed(4)+") translate("+(-F[0])+" "+(-F[1])+")");
CH.clin=(t,L)=>$("paupiere").setAttribute("opacity",L.some(c=>t>=c&&t<c+.13)?1:0);
CH.ui=t=>{const E=CH.E,n=E.length;let cur=0;E.forEach((e,i)=>{if(t>=e.s)cur=i;});
  E.forEach((e,i)=>{const ein=i===0?clamp(t/.4):ease((t-e.s-.1)/.35),out=i===n-1?1:clamp((e.e-t)/.18),o=t<e.s||t>e.e?0:Math.min(ein,out),el=$("cap"+i);el.style.opacity=o.toFixed(3);el.style.transform="translateY(calc(-50% + "+((1-ein)*14).toFixed(1)+"px))";});
  const e=E[cur],pa=$("pastille"),pop=cur===0?1:mix(.8,1,ease((t-e.s)/.3));
  if(pa.dataset.n!==e.n){pa.dataset.n=e.n;pa.innerHTML=e.n==="ok"?CH.COCHE:e.n;pa.style.background=e.n==="ok"?"#5DD3B6":"#B3A9FF";pa.style.fontSize=e.n==="N1"?"40px":"50px";}
  pa.style.transform="scale("+pop.toFixed(3)+")";const o=ease((t-E[0].e)/.4).toFixed(3);$("titre").style.opacity=o;$("sousTitre").style.opacity=o;
  [...$("temps").children].forEach((el,i)=>{const k=cur-1;el.style.background=cur===n-1?"#5DD3B6":i<k?"#8D85D6":i===k?"#C9C2FF":"rgba(227,237,240,.28)";});};
// Une étiquette posée à l'écran, avec son trait. À créer une fois, puis à placer à chaque image.
CH.etiquette=(id,texte)=>'<g id="'+id+'" opacity="0"><path class="tr" fill="none" stroke="#C9C2FF" stroke-width="4" stroke-linecap="round"/><rect class="fd" height="56" rx="14" fill="#0B1A20" fill-opacity=".92" stroke="#C9C2FF" stroke-width="2.5"/><text class="tx" font-family="Archivo" font-size="33" font-weight="720" font-stretch="84%" fill="#E3EDF0">'+texte+'</text></g>';
CH.placer=(id,op,ax,ay,lx,ly)=>{const g=$(id),tx=g.querySelector(".tx"),w=Math.ceil(tx.getComputedTextLength())+36;g.setAttribute("opacity",op.toFixed(3));g.querySelector(".tr").setAttribute("d","M "+ax.toFixed(1)+","+ay.toFixed(1)+" L "+(lx+(ax>lx+w/2?w:0)).toFixed(1)+","+ly.toFixed(1));const f=g.querySelector(".fd");f.setAttribute("x",lx.toFixed(1));f.setAttribute("y",(ly-28).toFixed(1));f.setAttribute("width",w);tx.setAttribute("x",(lx+18).toFixed(1));tx.setAttribute("y",(ly+11).toFixed(1));};

/* ── Les gestes faits en surface ─────────────────────────────────────────────
   La ligne d'eau, le bord du bassin, le buste du plongeur penché et le tuba. */
CH.DEFS+=`<linearGradient id="airDeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4F8496"/><stop offset=".7" stop-color="#9CCBD6"/><stop offset="1" stop-color="#C9E8EE"/></linearGradient>
<linearGradient id="nappeDeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CCBDD"/><stop offset="1" stop-color="#2E8DB0"/></linearGradient>`;
// La ligne d'eau à la hauteur y, avec son clapotis.
CH.vague=(x,t,y)=>y+5*Math.sin(x/95+t*1.5)+2.4*Math.sin(x/38-t*2.2);
CH.ligneEau=(t,y)=>{let d="";for(let x=-240;x<=1320;x+=16)d+=(d?" L ":"M ")+x+","+CH.vague(x,t,y).toFixed(1);return d;};
// L'air, le mur carrelé et le bord du bassin. À poser derrière le personnage.
CH.air=(t,y)=>{const l=CH.ligneEau(t,y);return '<clipPath id="airClip"><path d="'+l+' L 1320,-500 L -240,-500 Z"/></clipPath><g clip-path="url(#airClip)"><rect x="-240" y="-500" width="1560" height="'+(y+520)+'" fill="url(#airDeg)"/>'
  +'<g filter="url(#f3)"><rect x="-240" y="-500" width="1560" height="'+(y+404)+'" fill="url(#carreaux)"/><rect x="-240" y="'+(y-96)+'" width="1560" height="26" fill="#EDF6F5" opacity=".7"/><rect x="-240" y="'+(y-70)+'" width="1560" height="10" fill="#16485A" opacity=".45"/><rect x="-240" y="'+(y-60)+'" width="1560" height="90" fill="url(#nappeDeg)" opacity=".85"/></g></g>';};
// L'eau devant le personnage. Elle teinte ce qui est immergé et trace la ligne de surface.
CH.eauDevant=(t,y)=>{const l=CH.ligneEau(t,y);return '<path d="'+l+' L 1320,1400 L -240,1400 Z" fill="#1E84AB" opacity=".3"/><path d="'+l+'" fill="none" stroke="#fff" stroke-width="16" opacity=".22" filter="url(#f5)"/><path d="'+l+'" fill="none" stroke="#F0FCFF" stroke-width="4" stroke-linecap="round" opacity=".92"/>';};
// Le buste en combinaison, à poser juste après la tête quand elle se penche. Son bord supérieur fait le col.
CH.buste=()=>`<path d="M -150,246 C -80,268 10,276 70,258 C 108,300 134,372 142,452 L 190,1500 L -520,1500 C -470,1000 -290,500 -150,246 Z" fill="#0E161A"/><path d="M -150,246 C -290,500 -470,1000 -520,1500" fill="none" stroke="#3B4A52" stroke-width="6" opacity=".8" filter="url(#f2)"/><path d="M 70,258 C 108,300 134,372 142,452 L 190,1500" fill="none" stroke="#27333A" stroke-width="3"/><path d="M -150,246 C -80,268 10,276 70,258" fill="none" stroke="#42525A" stroke-width="4"/><path d="M -146,260 C -78,282 12,290 74,272" fill="none" stroke="#1E2A30" stroke-width="2" stroke-dasharray="5 5"/><path d="M -60,300 C -90,600 -150,1000 -200,1500" fill="none" stroke="#8E84F2" stroke-width="5" opacity=".5"/>`;
// Le tuba, porté à gauche, donc derrière la tête vue de profil. Le tube se pose avant la tête, l'embout et son coude après.
// L'eau dans le tube et dans le coude se règle par stroke-dasharray, sur 100.
CH.TUBA_EMBOUT="M 198,106 L 240,108 C 280,110 292,152 270,180 C 258,196 238,204 216,200";CH.TUBA_TUBE="M 216,200 C 184,196 162,150 150,100 L 0,-430";
CH.TUBA_HAUT=[0,-430];CH.TUBA_DIR=[-.2723,-.9622];
CH.tubaTube=()=>`<g filter="url(#omb)"><path d="${CH.TUBA_TUBE}" fill="none" stroke="#0B1114" stroke-width="42"/></g>
<path d="${CH.TUBA_TUBE}" fill="none" stroke="#A9DCEA" stroke-opacity=".34" stroke-width="31"/>
<path id="tubaEau" d="${CH.TUBA_TUBE}" pathLength="100" fill="none" stroke="#3FAEDD" stroke-opacity=".94" stroke-width="31" stroke-dasharray="0 100"/>
<path d="${CH.TUBA_TUBE}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".4" transform="translate(-10 -3)"/>
<path d="M 21.5,-354 L 7.9,-402" fill="none" stroke="#8E84F2" stroke-width="42"/><path d="M 21.5,-354 L 7.9,-402" fill="none" stroke="#fff" stroke-width="4" opacity=".35" transform="translate(-10 -3)"/>
<ellipse cx="0" cy="-430" rx="21" ry="8" transform="rotate(-15.8 0 -430)" fill="#06090B" stroke="#56666E" stroke-width="2"/>`;
CH.tubaEmbout=()=>`<g filter="url(#omb)"><path d="${CH.TUBA_EMBOUT}" fill="none" stroke="#0B1114" stroke-width="40"/></g>
<path d="${CH.TUBA_EMBOUT}" fill="none" stroke="#A9DCEA" stroke-opacity=".3" stroke-width="29"/>
<path id="tubaEauCoude" d="${CH.TUBA_EMBOUT}" pathLength="100" fill="none" stroke="#3FAEDD" stroke-opacity=".94" stroke-width="27" stroke-dasharray="0 100"/>
<path d="M 240,96 C 272,98 286,128 280,158" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".4"/>
<rect x="189" y="83" width="17" height="48" rx="7" fill="#11191D" stroke="#2F3C43" stroke-width="2"/>`;

/* ── Descendre et remonter ──────────────────────────────────────────────────
   Le décor qui défile, le repère de profondeur, et la main du signe « OK ». */
// Le mur carrelé défile de d pixels : positif quand on remonte, négatif quand on descend.
CH.defile=d=>{$("carreaux").setAttribute("patternTransform","translate(0 "+d.toFixed(1)+")");$("bandeFond").setAttribute("y",((((580+d)%1400)+1400)%1400-160).toFixed(1));};
// Le repère de profondeur, à poser dans #ecran : la surface en haut, le fond en bas, et le plongeur entre les deux.
CH.jaugeSvg=()=>'<g id="jauge" opacity="0" font-family="Archivo" font-size="27" font-weight="720" font-stretch="84%" fill="#E3EDF0" text-anchor="middle"><rect x="962" y="246" width="96" height="592" rx="22" fill="#0B1A20" fill-opacity=".5"/>'
  +'<text x="1010" y="284">surface</text><text x="1010" y="820">fond</text><line x1="1010" y1="306" x2="1010" y2="776" stroke="#C9E4EC" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
  +[0,1,2,3,4].map(i=>'<line x1="996" y1="'+(306+117.5*i)+'" x2="1024" y2="'+(306+117.5*i)+'" stroke="#C9E4EC" stroke-width="4" stroke-linecap="round" opacity=".6"/>').join("")
  +'<g id="jaugeP"><circle r="17" fill="#8E84F2" stroke="#FFFFFF" stroke-width="3.5"/><path id="jaugeF" d="M -7,-3 L 0,5 L 7,-3" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
// k va de 0, la surface, à 1, le fond. sens : 1 on descend, -1 on remonte, 0 on reste.
CH.jauge=(op,k,sens)=>{$("jauge").setAttribute("opacity",op.toFixed(3));$("jaugeP").setAttribute("transform","translate(1010 "+(306+470*clamp(k)).toFixed(1)+")");$("jaugeF").setAttribute("transform","scale(1 "+(sens<0?-1:1)+")");$("jaugeF").setAttribute("opacity",sens?1:0);};
// La main qui fait le signe « OK », vue de face : le pouce et l'index en anneau, les trois autres doigts levés. Le poignet est à l'origine.
CH.mainOK=()=>{const doigt=(x0,y0,x1,y1,w)=>`<path d="M ${x0},${y0} L ${x1},${y1}" stroke="#B37A56" stroke-width="${w+2.6}" stroke-linecap="round" fill="none"/><path d="M ${x0},${y0} L ${x1},${y1}" stroke="#E6B691" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="M ${x0-w*.22},${y0} L ${x1-w*.22},${y1+4}" stroke="#FFF2E6" stroke-width="3" stroke-linecap="round" fill="none" opacity=".3"/><ellipse cx="${x1}" cy="${y1-2}" rx="${(w*.3).toFixed(1)}" ry="6" fill="#F6DDCC" opacity=".85"/>`;
  return `<g filter="url(#omb)">${doigt(10,-78,6,-160,21)}${doigt(32,-74,44,-148,20)}${doigt(50,-62,72,-122,18)}
<path d="M -38,-6 C -46,-40 -40,-70 -20,-86 C 6,-98 46,-92 60,-66 C 66,-40 58,-14 44,2 C 20,10 -16,8 -38,-6 Z" fill="url(#peauM)"/>
<circle cx="-42" cy="-94" r="26" fill="none" stroke="#B37A56" stroke-width="21.6"/><circle cx="-42" cy="-94" r="26" fill="none" stroke="#E6B691" stroke-width="19"/></g>
<path d="M -62,-110 A 26 26 0 0 1 -26,-116" fill="none" stroke="#FFF2E6" stroke-width="3" stroke-linecap="round" opacity=".4"/><path d="M -28,-12 C -34,-36 -30,-58 -18,-70" fill="none" stroke="#A8694C" stroke-width="2" stroke-linecap="round" opacity=".45"/><ellipse cx="14" cy="-48" rx="30" ry="22" fill="#FFF2E6" opacity=".14" filter="url(#f5)"/>`;};
