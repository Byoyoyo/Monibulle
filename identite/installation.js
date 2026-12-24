/* Le navigateur décide si l'installation directe est disponible. */
window.monibulleInstallation = (() => {
  let invitation = null, installee = false, enCours = false;
  const autonome = () => installee || navigator.standalone === true ||
    ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay']
      .some(mode => window.matchMedia('(display-mode: ' + mode + ')').matches);
  function actualiser() {
    document.querySelectorAll('.mb-installer').forEach(el => {
      el.hidden = autonome() || (el.classList.contains('mb-direct') && !invitation);
      el.disabled = enCours;
    });
  }
  window.addEventListener('beforeinstallprompt', evenement => {
    if (autonome()) return;
    evenement.preventDefault();
    invitation = evenement;
    actualiser();
  });
  window.addEventListener('appinstalled', () => {
    installee = true;
    invitation = null;
    actualiser();
    if (document.querySelector('.mb-guide')) closeBox();
    if (typeof notice === 'function') notice('Monibulle est installé.');
  });
  function bouton() {
    if (autonome()) return '';
    return '<button type="button" class="mb-installer" onclick="monibulleInstallation.ouvrir()">' +
      '<img src="/identite/app.svg" width="36" height="36" alt="">' +
      '<span>Installer Monibulle<span class="mb-tel"> sur mon téléphone</span></span>' +
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></button>';
  }
  function guide() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(ua);
    const retour = document.body.classList.contains('locked') ? '' :
      '<button class="subtle" type="button" onclick="account()">Retour à mon compte</button>';
    modal('Installer Monibulle', `<div class="stack mb-guide">
      <button type="button" class="btn mb-installer mb-direct" hidden onclick="monibulleInstallation.ouvrir()">Installer maintenant</button>
      <details ${android?'open':''}><summary>Android</summary>
      <ol><li>Ouvrez Monibulle dans <b>Chrome</b>.</li>
      <li>Touchez le menu <b>⋮</b>, puis <b>Ajouter à l’écran d’accueil</b> ou <b>Installer l’application</b>.</li>
      <li>Choisissez <b>Installer</b> si cette option est proposée, puis confirmez.</li></ol></details>
      <details ${ios?'open':''}><summary>iPhone ou iPad</summary>
      <ol><li>Ouvrez Monibulle dans <b>Safari</b>.</li>
      <li>Touchez <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>.</li>
      <li>Activez <b>Ouvrir comme app web</b> si l’option apparaît, puis touchez <b>Ajouter</b>.</li></ol></details>
      <details ${!ios&&!android?'open':''}><summary>Ordinateur</summary>
      <p>Dans Chrome ou Edge, cliquez sur l’icône d’installation dans la barre d’adresse si elle apparaît, puis confirmez.</p></details>
      <p class="sub">Si Monibulle est déjà installé, ouvrez-le depuis son icône.</p>
      ${retour}</div>`);
    actualiser();
  }
  async function ouvrir() {
    if (autonome() || enCours) return;
    if (!invitation) return guide();
    const demande = invitation;
    invitation = null;
    enCours = true;
    actualiser();
    try {
      const choix = await demande.prompt() || await demande.userChoice;
      if (choix?.outcome === 'accepted' && !installee) {
        if (document.querySelector('.mb-guide')) closeBox();
        notice('Installation demandée.');
      }
    } catch {
      if (!autonome()) guide();
    } finally {
      enCours = false;
      actualiser();
    }
  }
  return { bouton, ouvrir };
})();
