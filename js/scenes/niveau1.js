// Niveau 1 : le couloir et la cuisine, à l'aube. Culot seul. Réveils sauteurs,
// bébés qui pleurent (à la place des cafetières depuis le 25/12/2026), rayons de soleil. La porte est ouverte d'emblée (pas d'acquisition).
window.JEU = window.JEU || {};

JEU.SceneNiveau1 = class extends JEU.SceneNiveau {
  constructor() { super('Niveau1'); }

  carte() {
    const l = 70, vide = '.'.repeat(l), sol = '#'.repeat(l);
    const ligne = (contenu) => (contenu + vide).slice(0, l);
    return [
      vide, vide, vide, vide, vide,
      ligne('..............................#####...'),
      vide,
      ligne('..............#####.......####.............######'),
      vide,
      ligne('..........####........####.......................####.......####.'),
      ligne('...L......R.............Y.....R.......C.............R.......C...R...P'),
      sol, sol, sol, sol, sol, sol
    ];
  }

  decor() { return 'couloir'; }
  suivant() { return 'Niveau2'; }

  auDebut() {
    this.afficherBandeau(JEU.TEXTES.interface.niveaux[0]);
  }
};
