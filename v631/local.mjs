const FB={apiKey:"AIzaSyBK8tdFYmp5GQKdOib6FJjYJ1ytXKG27oU",authDomain:"monibulle-app.firebaseapp.com",projectId:"monibulle-app",storageBucket:"monibulle-app.firebasestorage.app",messagingSenderId:"152522749330",appId:"1:152522749330:web:5ea1cd1e2233f40489fd4b"};
export const projectId=FB.projectId;
export const modeLocal=false;
export const origineIA='https://ia.monibulle.fr';
export function services(firebase){
 if(location.protocol!=='https:'||!['monibulle.fr','www.monibulle.fr'].includes(location.hostname))throw Error('Domaine inconnu');
 const app=firebase.initializeApp(FB);
 return {app,auth:app.auth(),db:app.firestore()};
}
export function profil(email){
 const m=/^(admin|moniteurs|eleves)\.(lpc|svp)@monibulle-app\.firebaseapp\.com$/.exec(email||'');
 if(!m)throw Error('Compte non reconnu.');
 return {club:m[2],role:({admin:'admin',moniteurs:'moniteur',eleves:'eleve'})[m[1]]};
}
export function adresse(club,role){
 const email=role+'.'+club+'@monibulle-app.firebaseapp.com';
 profil(email);return email;
}
