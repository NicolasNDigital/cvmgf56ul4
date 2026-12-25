// Plein écran et paysage sur téléphone (demande de Nicolas du 22/12/2026, après essai).
// Chrome sur Android n'accorde le plein écran qu'à la fin d'un toucher (touchend), pas au
// début (touchstart, que Phaser utilise) : la demande faite par l'écran titre était refusée.
// On la fait donc à chaque fin de toucher tant que la page n'est pas en plein écran :
// si Lucille en sort (geste retour), le toucher suivant l'y remet. Le paysage ne peut être
// verrouillé qu'une fois en plein écran, d'où l'enchaînement.
window.JEU = window.JEU || {};

JEU.PleinEcran = {
  enCours: false,

  actif() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },

  verrouillerPaysage() {
    try {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
    } catch (e) { /* refusé : le message « Tourne ton téléphone » prend le relais */ }
  },

  demander() {
    if (this.actif() || this.enCours) return;
    const el = document.documentElement;
    const demander = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!demander) return; // iPhone : Safari ne le permet pas, le jeu reste dans la page
    this.enCours = true;
    try {
      const p = demander.call(el, { navigationUI: 'hide' });
      if (p && p.then) {
        p.then(() => this.verrouillerPaysage(), () => {}).finally(() => { this.enCours = false; });
      } else {
        this.enCours = false;
        this.verrouillerPaysage();
      }
    } catch (e) { this.enCours = false; }
  }
};

document.addEventListener('touchend', () => JEU.PleinEcran.demander(), { passive: true });
