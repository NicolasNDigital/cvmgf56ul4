// Niveau 4 : l'antichambre du palais d'Éos, entre les nuages et le marbre (demande de Nicolas
// du 10/11/2026 : un niveau juste avant le boss pour s'entraîner au lancer). Court.
// Des cibles qui ne s'atteignent qu'à la Poudre dodo : réveils gardiens derrière des grilles,
// bébés derrière leur mur de pleurs ; un nuage réveil, des moustiques.
// La porte s'ouvre quand tous les monstres sont battus et tous les bébés endormis.
window.JEU = window.JEU || {};

JEU.SceneNiveau4 = class extends JEU.SceneNiveau {
  constructor() { super('Niveau4'); }

  // Carte construite par placement, comme au niveau 3. Lettres : g grille, T réveil gardien
  // (immobile), M moustique, B bébé, N nuage réveil, 1 et 2 pancartes.
  carte() {
    const l = 112;
    const rangs = [];
    for (let i = 0; i < 11; i++) rangs.push('.'.repeat(l).split(''));
    const poser = (r, c, texte) => { for (let i = 0; i < texte.length; i++) rangs[r][c + i] = texte[i]; };
    const marche = (r, c, n) => poser(r, c, '#'.repeat(n));
    poser(10, 3, 'L'); poser(10, 7, '1');
    // Première grille : le gardien est posé sur un socle, à hauteur de lancer.
    poser(10, 15, 'g'); marche(10, 23, 2); poser(9, 23, 'T');
    // Deux moustiques.
    poser(10, 33, 'M'); poser(10, 39, 'M');
    // Premier bébé.
    poser(10, 44, '2'); poser(10, 52, 'B');
    // Des marches et un nuage réveil, à viser depuis la marche du haut.
    marche(9, 58, 4); marche(7, 63, 5); poser(5, 71, 'N');
    // Seconde grille : le gardien est en hauteur, on le vise depuis la marche d'en face.
    marche(9, 76, 4); poser(10, 82, 'g'); marche(9, 87, 5); poser(8, 89, 'T');
    // Un moustique, puis le second bébé.
    poser(10, 95, 'M'); poser(10, 102, 'B');
    poser(10, 109, 'P');
    // Deux supporters marseillais, recrutés par Éos (12/11/2026).
    poser(10, 29, 'U'); poser(10, 69, 'U');
    const sol = '#'.repeat(l);
    return rangs.map((r) => r.join('')).concat([sol, sol, sol, sol, sol, sol]);
  }

  decor() { return 'antichambre'; }
  suivant() { return 'Boss'; }
  porteOuverteAuDepart() { return false; }
  attaquesForcees() { return JEU.bossDirect ? { rireGras: true, poudreDodo: true } : {}; }

  creerElement(ch, x, bas) {
    const T = JEU.TEXTES.antichambre;
    if (ch === 'g') { this.ajouterObjet(new JEU.Grille(this, x, bas)); return true; }
    if (ch === 'M') { this.ajouterEnnemi(new JEU.Moustique(this, x, bas)); return true; }
    if (ch === 'B') { this.ajouterDormeur(new JEU.Bebe(this, x, bas)); return true; }
    if (ch === 'N') { this.ajouterEnnemi(new JEU.NuageReveil(this, x, bas)); return true; }
    if (ch === 'U') { this.ajouterEnnemi(new JEU.Supporter(this, x, bas)); return true; }
    if (ch === '1') {
      this.creerDeclencheur(x, bas - 16, 16, 32, () => {
        this.afficherPancarte(x + 50, bas - 46, T.dodo, 7000);
        this.commandes.montrer('dodo', true, true);
      });
      return true;
    }
    if (ch === '2') {
      this.creerDeclencheur(x, bas - 16, 16, 32, () => this.afficherPancarte(x + 40, bas - 46, T.bebe, 7000));
      return true;
    }
    return false;
  }

  auDebut() {
    this.afficherBandeau(JEU.TEXTES.interface.niveaux[3]);
    // Lucille est cadrée à gauche du centre : on voit plus loin devant, là où l'on vise,
    // et les cibles ne passent pas sous les boutons de droite.
    this.cameras.main.setFollowOffset(-60, 0);
  }

  pendantUpdate() {
    if (this.porteOuverte) return;
    if (this.ennemis.countActive(true) > 0) return;
    if (this.dormeurs.getChildren().some((b) => !b.endormi)) return;
    this.ouvrirPorte();
  }
};
