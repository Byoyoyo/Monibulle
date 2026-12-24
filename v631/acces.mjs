import {adresse,profil} from './local.mjs';
// Même ordre de connexion que la page historique. Une panne n’est pas un code refusé.
export async function ouvrirParCode(auth,club,code){
 club=String(club||'').trim().toLowerCase();
 if(!['lpc','svp'].includes(club)||!code)throw Error('Indiquez le club et le code.');
 if(auth.currentUser)await auth.signOut();
 for(const role of ['moniteurs','admin','eleves']){
  const email=adresse(club,role);
  try{
   const r=await auth.signInWithEmailAndPassword(email,code);
   if(r.user.email!==email||auth.currentUser?.uid!==r.user.uid){
    await auth.signOut();throw Error('Profil inattendu. Reconnectez-vous.')
   }
   return profil(r.user.email);
  }catch(e){
   if(!['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password','auth/user-not-found'].includes(e.code)){
    if(e.code==='auth/too-many-requests')throw Error('Trop de tentatives. Patientez avant de réessayer.');
    throw Error('Connexion interrompue. Vérifiez le réseau et réessayez.')
   }
  }
 }
 throw Error('Code refusé. Vérifiez le club et les majuscules.');
}
export function choisirMoniteur(moniteurs={},souhait){
 const actifs=Object.keys(moniteurs).filter(k=>moniteurs[k].actif!==false);
 return actifs.includes(souhait)?souhait:actifs.length===1?actifs[0]:null;
}
