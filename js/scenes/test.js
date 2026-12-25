// Niveau de test, gardé pour les essais : ouvrir index.html#test. Toutes les attaques,
// un échantillon de chaque ennemi, des trous.
window.JEU = window.JEU || {};

JEU.SceneTest = class extends JEU.SceneNiveau {
  constructor() { super('Test'); }

  carte() {
    return [
      '............................................................',
      '............................................................',
      '............................................................',
      '......................................N.....................',
      '............................................................',
      '..........................................######............',
      '............................................................',
      '...................######...........................#####...',
      '.............................R........G.....................',
      '........####................###......R......................',
      '....L..........R.......C....Y.........E......Q...V.S...P....',
      '######################....################....##############',
      '######################....################....##############',
      '######################....################....##############',
      '############################################################',
      '############################################################',
      '############################################################'
    ];
  }

  suivant() { return 'Titre'; }
  aDesTrous() { return false; }
  attaquesForcees() { return { rireGras: true, poudreDodo: true }; }

  creerElement(ch, x, bas) {
    if (ch === 'G') { this.ajouterEnnemi(new JEU.Pigeon(this, x, bas)); return true; }
    if (ch === 'E') { this.ajouterEnnemi(new JEU.Eboueur(this, x, bas)); return true; }
    if (ch === 'V') { this.ajouterEnnemi(new JEU.Voisin(this, x, bas)); return true; }
    if (ch === 'Q') { this.ajouterEnnemi(new JEU.Coq(this, x, bas)); return true; }
    if (ch === 'N') { this.ajouterEnnemi(new JEU.NuageReveil(this, x, bas)); return true; }
    if (ch === 'S') { this.ajouterObjet(new JEU.Sonnerie(this, x, bas)); return true; }
    if (ch === 'M') { this.ajouterEnnemi(new JEU.Moustique(this, x, bas)); return true; }
    if (ch === 'U') { this.ajouterEnnemi(new JEU.Supporter(this, x, bas)); return true; }
    if (ch === 'B') { this.ajouterDormeur(new JEU.Bebe(this, x, bas)); return true; }
    return false;
  }

  auDebut() { this.afficherBandeau(JEU.TEXTES.interface.niveauDeTest); }
};
