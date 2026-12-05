/* La charte des vidéos Monibulle : le personnage, ses couleurs, le décor et la mise en page.
   Chaque scène l'inclut, donne son titre et ses temps, puis dessine son geste dans render(t). */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,k)=>a+(b-a)*k;
function alea(g){let s=g>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const $=id=>document.getElementById(id);
const CH={};
CH.TETE="M 118,-206 C 158,-178 182,-128 180,-88 C 181,-76 176,-66 172,-54 L 226,26 Q 236,42 222,50 L 197,57 C 201,68 208,80 205,92 L 196,100 C 204,106 206,116 199,124 C 190,132 192,142 197,152 C 201,172 184,192 158,196 C 120,200 96,196 78,204 L 70,330 L -128,330 L -110,170 C -236,118 -262,-82 -182,-192 C -120,-272 40,-262 118,-206 Z";
CH.BONNET_BORD="M 178,-150 C 100,-112 -42,-84 -108,14 Q -136,78 -205,150";CH.BONNET=CH.BONNET_BORD+" L -330,160 L -330,-350 L 230,-350 Z";
CH.JUPE="M 118,-108 L 258,-96 L 264,22 Q 278,52 252,68 L 200,76 C 170,74 140,60 120,30 C 104,4 102,-60 118,-108 Z";
CH.JPTS=[[118,-108],[258,-96],[264,22],[268,46],[252,68],[200,76],[150,60],[112,10],[105,-50]];
CH.DEFS='<linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D6A80"/><stop offset=".5" stop-color="#11394A"/><stop offset="1" stop-color="#0A1820"/></linearGradient>'
 +'<linearGradient id="peau" gradientUnits="userSpaceOnUse" x1="40" y1="-220" x2="120" y2="240"><stop offset="0" stop-color="#F4CBAA"/><stop offset="1" stop-color="#D99D76"/></linearGradient>'
 +'<linearGradient id="peauM" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#F4CBAA"/><stop offset="1" stop-color="#DDA57E"/></linearGradient>'
 +'<linearGradient id="bon" gradientUnits="userSpaceOnUse" x1="-60" y1="-270" x2="-120" y2="140"><stop offset="0" stop-color="#8E84F2"/><stop offset="1" stop-color="#4A3FB0"/></linearGradient>'
 +'<radialGradient id="det" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#4B626D"/><stop offset="1" stop-color="#141F25"/></radialGradient>'
 +'<linearGradient id="vit" gradientUnits="userSpaceOnUse" x1="244" y1="0" x2="268" y2="0"><stop offset="0" stop-color="#C98A1F"/><stop offset=".55" stop-color="#FFD98C"/><stop offset="1" stop-color="#D99A2B"/></linearGradient>'
 +'<radialGradient id="bul" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#CFEFF7" stop-opacity=".2"/><stop offset="1" stop-color="#CFEFF7" stop-opacity=".45"/></radialGradient>'
 +'<clipPath id="ct"><path d="'+CH.TETE+'"/></clipPath>'
 +'<filter id="f3"><feGaussianBlur stdDeviation="3"/></filter><filter id="f8"><feGaussianBlur stdDeviation="8"/></filter>'
 +'<filter id="omb" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#04141B" flood-opacity=".45"/></filter>';
// La tête de profil, bonnet de bain et sangle du masque. Origine au centre du crâne.
CH.tete=()=>'<path d="'+CH.TETE+'" fill="url(#peau)"/><g clip-path="url(#ct)">'
 +'<path d="M 150,196 C 110,200 96,196 78,204 L 70,330 L -128,330 L -110,170 C -40,196 70,160 150,196 Z" fill="#A9684A" opacity=".38"/><path d="M 60,140 C 110,170 150,170 190,150 L 200,200 L 60,210 Z" fill="#A9684A" opacity=".16" filter="url(#f3)"/>'
 +'<path d="'+CH.BONNET+'" fill="url(#bon)"/><path d="'+CH.BONNET_BORD+'" fill="none" stroke="#352B8C" stroke-width="5" opacity=".7"/><path d="M 60,-232 C -30,-240 -124,-200 -166,-120" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".22" filter="url(#f3)"/>'
 +'<path d="M 112,-52 C 40,-66 -120,-56 -262,-14" fill="none" stroke="#0D1418" stroke-width="25"/><path d="M 112,-58 C 40,-72 -120,-62 -262,-20" fill="none" stroke="#3A4950" stroke-width="2.5" opacity=".9"/></g>'
 +'<path d="M -58,-6 C -34,-26 -4,-8 -8,26 C -11,52 -32,68 -48,58 C -64,46 -50,26 -58,-6 Z" fill="#E6AF8B"/><path d="M -44,6 C -30,0 -20,14 -24,30 C -27,42 -36,48 -42,44" fill="none" stroke="#B97C58" stroke-width="3" stroke-linecap="round"/>'
 +'<path d="M 134,-42 Q 150,-56 168,-44 Q 152,-33 134,-42 Z" fill="#fff"/><circle cx="154" cy="-44" r="6.6" fill="#3B2A20"/><circle cx="156.4" cy="-46.4" r="1.9" fill="#fff"/>'
 +'<path id="paupiere" d="M 131,-43 Q 150,-59 171,-45 Q 152,-30 131,-43 Z" fill="#EDBE9C" opacity="0"/>'
 +'<path d="M 132,-43 Q 150,-58 170,-45" fill="none" stroke="#5A3A2A" stroke-width="3" stroke-linecap="round"/><path d="M 128,-72 Q 152,-84 177,-74" fill="none" stroke="#6B4530" stroke-width="6" stroke-linecap="round"/>'
 +'<path d="M 199,84 C 208,88 207,96 198,100 C 206,104 206,118 199,124 C 191,116 191,96 199,84 Z" fill="#C7786A" opacity=".85"/><path d="M 222,50 L 199,57" fill="none" stroke="#B97C58" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>';
// Le masque vu de profil, jupe transparente. À poser par-dessus la tête, dans le même repère.
CH.masque=()=>'<path d="'+CH.JUPE+'" fill="#EAF6FA" fill-opacity=".2"/><path d="'+CH.JUPE+'" fill="none" stroke="#F2FAFC" stroke-width="5" stroke-linejoin="round" opacity=".9"/><path d="M 124,-98 L 240,-90" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>'
 +'<path d="M 242,-98 L 261,-97 L 267,23 L 248,24 Z" fill="url(#vit)"/><path d="M 247,-90 L 252,16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>'
 +'<rect x="100" y="-72" width="22" height="40" rx="6" fill="#0D1418"/><rect x="104" y="-66" width="5" height="28" rx="2.5" fill="#3A4950"/>';
// Le détendeur, centré sur son couvercle. En bouche, ce centre est en (262,142) dans le repère de la tête. Le tuyau part de (42,8).
CH.DET_BOUCHE=[262,142];CH.DET_TUYAU=[42,8];
CH.detendeur=()=>'<g filter="url(#omb)"><rect x="-74" y="-44" width="40" height="30" rx="7" fill="#1A2329"/><rect x="-28" y="38" width="60" height="26" rx="12" fill="#1A262C"/><circle r="48" fill="url(#det)"/><circle r="47" fill="none" stroke="#5C7480" stroke-width="2"/><circle r="30" fill="none" stroke="#B3A9FF" stroke-width="4"/><circle r="22" fill="#0F181D" opacity=".5"/><path d="M -26,-26 Q -10,-42 14,-38" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".28"/></g>';
CH.bulle=(x,y,r,op)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="url(#bul)" stroke="#E8F7FB" stroke-width="1.6" stroke-opacity=".8" opacity="'+op.toFixed(3)+'"/>';
CH.COCHE='<svg viewBox="0 0 24 24" fill="none" stroke="#062019" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// Monte la page. etapes : la première est l'ouverture (n:"N1"), la dernière la conclusion (n:"ok").
CH.monter=o=>{CH.E=o.etapes;CH.D=o.duree;
  document.body.innerHTML='<div id="stage"><svg id="dessin" width="1080" height="1080" viewBox="0 0 1080 1080"><defs>'+CH.DEFS+(o.defs||"")+'</defs><rect width="1080" height="1080" fill="url(#fond)"/><g id="rayons" fill="#BFF1FF" filter="url(#f8)"></g><g id="lointain" filter="url(#f3)"></g><g id="camera"></g><g id="ecran"></g></svg>'
   +'<div id="voile"></div><div id="haut"><div><div id="marque">Monibulle</div><div id="titre"></div></div><div id="temps">'+CH.E.slice(1,-1).map(()=>"<i></i>").join("")+'</div></div><div id="socle"></div><div id="panneau"><div id="pastille"></div><div id="textes"></div></div></div>';
  $("titre").textContent=o.titre;$("textes").innerHTML=CH.E.map((E,i)=>'<div class="cap" id="cap'+i+'"><h2>'+E.h+'</h2><p>'+E.p+'</p></div>').join("");
  const R=alea(7);CH.loin=[];for(let i=0;i<7;i++)CH.loin.push([R()*1080,R()*820,10+R()*26,5+R()*9,R()*6.28]);};
CH.RAYONS=[[60,150,300],[380,110,280],[680,170,360]];
CH.fond=t=>{$("rayons").innerHTML=CH.RAYONS.map((r,i)=>{const x=r[0]+20*Math.sin(t*.35+i*2);return '<path d="M '+x.toFixed(1)+',0 L '+(x+r[1]).toFixed(1)+',0 L '+(x+r[1]+r[2]).toFixed(1)+',1080 L '+(x+r[2]-40).toFixed(1)+',1080 Z" fill-opacity=".05"/>';}).join("");
  $("lointain").innerHTML=CH.loin.map(g=>'<circle cx="'+(g[0]+10*Math.sin(t*.4+g[4])).toFixed(1)+'" cy="'+(((g[1]-g[3]*t)%860+860)%860).toFixed(1)+'" r="'+g[2].toFixed(1)+'" fill="url(#bul)" opacity=".3"/>').join("");};
CH.premierPlan=t=>'<circle cx="'+(790+12*Math.sin(t*.5)).toFixed(1)+'" cy="'+(((900-26*t)%900+900)%900-20).toFixed(1)+'" r="44" fill="url(#bul)" opacity=".22"/>';
CH.camera=(Z,cx,cy,F)=>$("camera").setAttribute("transform","translate("+cx.toFixed(2)+" "+cy.toFixed(2)+") scale("+Z.toFixed(4)+") translate("+(-F[0])+" "+(-F[1])+")");
CH.clin=(t,L)=>$("paupiere").setAttribute("opacity",L.some(c=>t>=c&&t<c+.13)?1:0);
CH.ui=t=>{const E=CH.E,n=E.length;let cur=0;E.forEach((e,i)=>{if(t>=e.s)cur=i;});
  E.forEach((e,i)=>{const ein=i===0?clamp(t/.4):ease((t-e.s-.1)/.35),out=i===n-1?1:clamp((e.e-t)/.18),o=t<e.s||t>e.e?0:Math.min(ein,out),el=$("cap"+i);el.style.opacity=o.toFixed(3);el.style.transform="translateY(calc(-50% + "+((1-ein)*14).toFixed(1)+"px))";});
  const e=E[cur],pa=$("pastille"),pop=cur===0?1:mix(.8,1,ease((t-e.s)/.3));
  if(pa.dataset.n!==e.n){pa.dataset.n=e.n;pa.innerHTML=e.n==="ok"?CH.COCHE:e.n;pa.style.background=e.n==="ok"?"#5DD3B6":"#B3A9FF";pa.style.fontSize=e.n==="N1"?"40px":"50px";}
  pa.style.transform="scale("+pop.toFixed(3)+")";$("titre").style.opacity=ease((t-E[0].e)/.4).toFixed(3);
  [...$("temps").children].forEach((el,i)=>{const k=cur-1;el.style.background=cur===n-1?"#5DD3B6":i<k?"#6F66B8":i===k?"#B3A9FF":"#2D4955";});};
// Une étiquette posée à l'écran, avec son trait. À créer une fois, puis à placer à chaque image.
CH.etiquette=(id,texte)=>'<g id="'+id+'" opacity="0"><path class="tr" fill="none" stroke="#B3A9FF" stroke-width="4" stroke-linecap="round"/><rect class="fd" height="56" rx="14" fill="#0B1A20" fill-opacity=".9" stroke="#B3A9FF" stroke-width="2.5"/><text class="tx" font-family="Archivo" font-size="33" font-weight="720" font-stretch="84%" fill="#E3EDF0">'+texte+'</text></g>';
CH.placer=(id,op,ax,ay,lx,ly)=>{const g=$(id),tx=g.querySelector(".tx"),w=Math.ceil(tx.getComputedTextLength())+36;g.setAttribute("opacity",op.toFixed(3));g.querySelector(".tr").setAttribute("d","M "+ax.toFixed(1)+","+ay.toFixed(1)+" L "+(lx+(ax>lx+w/2?w:0)).toFixed(1)+","+ly.toFixed(1));const f=g.querySelector(".fd");f.setAttribute("x",lx.toFixed(1));f.setAttribute("y",(ly-28).toFixed(1));f.setAttribute("width",w);tx.setAttribute("x",(lx+18).toFixed(1));tx.setAttribute("y",(ly+11).toFixed(1));};
