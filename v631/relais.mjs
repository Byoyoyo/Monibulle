import {preparerDemande} from './demande.mjs';
import {profil} from './local.mjs';
// L'adresse du relais est définie à la construction, jamais fournie par le formulaire.
export async function proposer({auth,club,plan,eleves,niveau,origine,transport=fetch}){
 if(!origine)throw Error('Le relais distant est désactivé dans cette version locale.');
 const user=auth.currentUser;
 if(!user)throw Error('Reconnectez-vous au club.');
 const p=profil(user.email);
 if(p.club!==club||p.role!=='moniteur')throw Error('Sélectionnez un profil moniteur du club.');
 if(!['E1','E2','E3','E4'].includes(niveau))throw Error('Qualification de l’encadrant à vérifier.');
 if(plan.place==='Fosse'&&!['6','plus'].includes(plan.fond))throw Error('Précisez la profondeur du fond de la fosse.');
 const q=preparerDemande(plan,eleves,niveau);
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),30000);
 try{
  const token=await user.getIdToken();
  if(user!==auth.currentUser)throw Error('Session terminée.');
  if(origine!=='https://ia.monibulle.fr')throw Error('Relais inconnu.');
  const options={method:'POST',redirect:'error',credentials:'omit',
   referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal,
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(q)};
  let r;
  const debut=Date.now();
  try{r=await transport(origine+'/',options)}
  catch(e){
   if(e.name!=='TypeError'||Date.now()-debut>3500||user!==auth.currentUser)throw e;
   r=await transport('https://monibulle-ia.seb-pham.workers.dev/',options);
  }
  if(r.status===429)throw Error('Quota IA atteint. Le déroulé local est conservé.');
  if(r.status===401||r.status===403)throw Error('Le relais refuse cette session. Reconnectez-vous.');
  if(!r.ok)throw Error('Relais indisponible. Réessayez plus tard.');
  const body=await r.json();
  if(user!==auth.currentUser)throw Error('Session terminée.');
  if(typeof body.texte!=='string'||!body.texte.trim()||body.texte.length>6000)throw Error('Proposition IA incomplète.');
  return body.texte.trim();
 }catch(e){
  if(e.name==='AbortError'||e instanceof SyntaxError||e instanceof TypeError)throw Error('Réponse IA indisponible. Le déroulé local est conservé.');
  throw e;
 }finally{clearTimeout(timeout)}
}
