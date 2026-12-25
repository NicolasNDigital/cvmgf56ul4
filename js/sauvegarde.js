// Sauvegarde dans le navigateur (localStorage) : niveau atteint, attaques acquises,
// pouvoir spécial déjà expliqué. Tout est rattrapé : sans localStorage, le jeu marche quand même.
window.JEU = window.JEU || {};

JEU.ORDRE_NIVEAUX = ['Tutoriel', 'Niveau1', 'Niveau2', 'Niveau3', 'Niveau4', 'Boss'];

JEU.Sauvegarde = {
  CLE: 'lucille-noel',

  lire() {
    let s;
    try { s = JSON.parse(localStorage.getItem(this.CLE)) || {}; } catch (e) { s = {}; }
    // Sauvegardes d'avant le 12/11/2026 : le Lancer de réveil de Lucille est devenu la Poudre dodo.
    if (s.attaques) s.attaques = s.attaques.map((a) => (a === 'lancerDeReveil' ? 'poudreDodo' : a));
    return s;
  },

  ecrire(obj) {
    try { localStorage.setItem(this.CLE, JSON.stringify(obj)); } catch (e) { /* tant pis */ }
  },

  modifier(partiel) {
    this.ecrire(Object.assign(this.lire(), partiel));
  },

  effacer() {
    try { localStorage.removeItem(this.CLE); } catch (e) { /* tant pis */ }
  },

  // Numéro du niveau pour les textes (Niveau1 -> 1), 0 pour le tutoriel.
  numero(cle) {
    const i = JEU.ORDRE_NIVEAUX.indexOf(cle);
    return i < 0 ? 0 : i;
  }
};
