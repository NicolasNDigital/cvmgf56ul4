// Niveau 3 : la montée vers le palais d'Éos, dans les nuages. Culot et Rire gras.
// Plateformes, trous (tomber coûte 20 et remet sur la dernière plateforme),
// coqs de garde, nuages réveil, sonneries. Tous battus, la Poudre dodo apparaît (un sachet).
window.JEU = window.JEU || {};

JEU.SceneNiveau3 = class extends JEU.SceneNiveau {
  constructor() { super('Niveau3'); }

  // Carte construite par placement : chaque nuage réveil a sous lui une marche d'où un saut
  // l'atteint (saut de 60 px, nuage à 64..80 px du haut), et des escaliers de 2 cases de haut
  // relient le sol aux marches. Les trous coûtent 20 points.
  carte() {
    const l = 90;
    const rangs = [];
    for (let i = 0; i < 11; i++) rangs.push('.'.repeat(l).split(''));
    const poser = (r, c, texte) => { for (let i = 0; i < texte.length; i++) rangs[r][c + i] = texte[i]; };
    const marche = (r, c, n) => poser(r, c, '#'.repeat(n));
    [26, 50, 72].forEach((c) => poser(4, c, 'N'));
    marche(5, 30, 4); marche(5, 76, 4);
    marche(7, 26, 4); marche(7, 48, 4); marche(7, 71, 4);
    marche(9, 8, 6); marche(9, 22, 4); marche(9, 44, 4); marche(9, 56, 5); marche(9, 67, 4); marche(9, 84, 4);
    poser(10, 3, 'L'); poser(10, 14, 'Q'); poser(10, 32, 'S'); poser(10, 44, 'Q');
    poser(10, 56, 'S'); poser(10, 66, 'Q'); poser(10, 84, 'S'); poser(10, 88, 'P');
    poser(10, 78, 'U'); // un supporter marseillais (12/11/2026)
    const sol = '########################..##############...###################..###########################';
    return rangs.map((r) => r.join('')).concat([sol, sol, sol, sol, sol, sol]);
  }

  decor() { return 'nuages'; }
  suivant() { return 'Niveau4'; }
  porteOuverteAuDepart() { return false; }
  aDesTrous() { return true; }
  recompense() { return { attaque: 'poudreDodo', bouton: 'dodo', dessin: 'sachet', texte: JEU.TEXTES.acquisition.poudreDodo }; }

  creerElement(ch, x, bas) {
    if (ch === 'Q') { this.ajouterEnnemi(new JEU.Coq(this, x, bas)); return true; }
    if (ch === 'N') { this.ajouterEnnemi(new JEU.NuageReveil(this, x, bas)); return true; }
    if (ch === 'S') { this.ajouterObjet(new JEU.Sonnerie(this, x, bas)); return true; }
    if (ch === 'U') { this.ajouterEnnemi(new JEU.Supporter(this, x, bas)); return true; }
    return false;
  }

  auDebut() {
    this.afficherBandeau(JEU.TEXTES.interface.niveaux[2]);
  }
};
