// Niveau 2 : la rue, le trajet du matin. Culot seul ; les ennemis attaquent de loin.
// Deux moustiques (retour de Nicolas du 10/11/2026) et quatre supporters marseillais
// (demandes du 12/11/2026) : un en chemin, trois au bout de la rue, allongée de 26 cases.
// Tous battus, Rire gras apparaît devant la porte, avec son écran d'explication.
window.JEU = window.JEU || {};

JEU.SceneNiveau2 = class extends JEU.SceneNiveau {
  constructor() { super('Niveau2'); }

  carte() {
    const l = 106, vide = '.'.repeat(l), sol = '#'.repeat(l);
    const ligne = (contenu) => (contenu + vide).slice(0, l);
    return [
      vide, vide, vide, vide, vide,
      ligne('........................................######'),
      vide,
      ligne('..................######............####..................######'),
      ligne('............G...............G.......................G.................G'),
      ligne('..............####..............####..................####........####'),
      ligne('...L................E.....M....U......V.........E.........M...V.......E..........U.......U.......U....P'),
      sol, sol, sol, sol, sol, sol
    ];
  }

  decor() { return 'rue'; }
  suivant() { return 'Niveau3'; }
  porteOuverteAuDepart() { return false; }
  recompense() { return { attaque: 'rireGras', bouton: 'rire', dessin: 'bulle-haha', texte: JEU.TEXTES.acquisition.rireGras }; }

  creerElement(ch, x, bas) {
    if (ch === 'G') { this.ajouterEnnemi(new JEU.Pigeon(this, x, bas)); return true; }
    if (ch === 'E') { this.ajouterEnnemi(new JEU.Eboueur(this, x, bas)); return true; }
    if (ch === 'V') { this.ajouterEnnemi(new JEU.Voisin(this, x, bas)); return true; }
    if (ch === 'M') { this.ajouterEnnemi(new JEU.Moustique(this, x, bas)); return true; }
    if (ch === 'U') { this.ajouterEnnemi(new JEU.Supporter(this, x, bas)); return true; }
    return false;
  }

  auDebut() {
    this.afficherBandeau(JEU.TEXTES.interface.niveaux[1]);
  }
};
