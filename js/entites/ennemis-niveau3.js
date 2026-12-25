// Ennemis et dangers du niveau 3, la montée vers le palais : coq de garde, nuage réveil, sonnerie.
window.JEU = window.JEU || {};

JEU.creerTexturesNiveau3 = function (scene) {
  // Coq gaulois (demande de Nicolas du 10/11/2026 : le cliché du coq français, sans vert) :
  // poitrail bombé, tête haute, bec ouvert, grande crête et barbillon rouges, queue en
  // faucille bleue, corps blanc, pattes jaunes. Bleu, blanc, rouge.
  JEU.dessinerPixels(scene, 'coq', [
    '.................RR.R...',
    '................RRRRRR..',
    '...BB...........RRRRR...',
    '..BBBB..........WWWWW...',
    '.BBbBBB.........WWKWWYY.',
    '.BBbbBBB........WWWWW...',
    'BBBbbBBBB.......WWWWRYY.',
    'BBBBbbBBB......WWWWWRR..',
    'BBB.BbbBBB....WWWWWW.R..',
    'BB..BBbbBBW..WWWWWWW....',
    'B...BBBbBWWWWWWWWWWWW...',
    '.....BBBWWWWWWWWWWWWW...',
    '......BWWWWggggWWWWWW...',
    '.......WWWgggggWWWWWW...',
    '.......WWWWggggWWWWW....',
    '........WWWWWWWWWWW.....',
    '.........WWWWWWWWW......',
    '..........WWWWWWW.......',
    '...........Y...Y........',
    '...........Y...Y........',
    '..........YYY.YYY.......'
  ], { B: 0x1f3f9a, b: 0x4a7ae0, R: 0xd0202a, W: 0xf8f8fc, g: 0xc4d0ea, K: 0x14101e, Y: 0xf0b030 }, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'nuage', [
    '.......WWWWWW...........',
    '....WWWWWWWWWWW.........',
    '..WWWWwWWWWWWWWWWWW.....',
    '.WWWWWWWWWWWWwWWWWWWW...',
    'WWWWKKWWWWWKKWWWWWWWWWW.',
    'WWWWKKWWWWWKKWWWWWWWWWWW',
    'GGWWWWWKKKWWWWWWWWWWWWGG',
    '.GGGGGGGGGGGGGGGGGGGGGG.',
    '..GGGgGGGGGGgGGGGGGgGG..',
    '....GGGG....GGGG........'
  ], { W: 0xf0f0f8, w: 0xffffff, G: 0x9a9ab0, g: 0x7a7a94, K: 0x3a3a50 }, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'haut-parleur', [
    'KKKKKKKKKKKK',
    'KGGGGGGGGGGK',
    'KGGGKKKKGGGK',
    'KGGKGGGGKGGK',
    'KGKGGKKGGKGK',
    'KGKGKGGKGKGK',
    'KGKGKGGKGKGK',
    'KGKGGKKGGKGK',
    'KGGKGGGGKGGK',
    'KGGGKKKKGGGK',
    'KGGGGGGGGGGK',
    'KKKKKKKKKKKK',
    '.KK......KK.',
    '.KK......KK.'
  ], { K: 0x2b2b33, G: 0x6e6e7a }, { contour: JEU.CONTOUR });
};

// Coq de garde : charge quand Lucille passe devant, recule après. 4 coups, dégâts forts.
JEU.Coq = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'coq', 40, 20);
    this.body.setSize(14, 17).setOffset(7, 3);
    this.setDepth(5);
    this.x0 = x;
    this.etat = 'garde';
    this.prochaineCharge = 0;
    this.finEtat = 0;
    this.sensCharge = 1;
    this.cri = 'COT COT';
  }

  update(temps, cible) {
    if (!this.body) return;
    const dx = cible.x - this.x;
    if (this.etat === 'garde') {
      this.setVelocityX(0);
      this.setFlipX(dx < 0);
      if (temps >= this.prochaineCharge && Math.abs(dx) < 140 && Math.abs(cible.y - this.y) < 40) {
        this.etat = 'prepare'; this.finEtat = temps + 400; this.sensCharge = dx < 0 ? -1 : 1;
        this.setTint(0xffb0b0);
        this.scene.tweens.add({ targets: this, x: this.x + 2, duration: 50, yoyo: true, repeat: 7 });
      }
    } else if (this.etat === 'prepare') {
      if (temps >= this.finEtat) { this.etat = 'charge'; this.finEtat = temps + 500; this.clearTint(); this.setVelocityX(this.sensCharge * 220); }
    } else if (this.etat === 'charge') {
      if (temps >= this.finEtat || this.body.blocked.left || this.body.blocked.right) { this.etat = 'retour'; }
    } else if (this.etat === 'retour') {
      const d = this.x0 - this.x;
      if (Math.abs(d) < 4) { this.etat = 'garde'; this.prochaineCharge = temps + 1500; this.setVelocityX(0); }
      else { this.setVelocityX(d < 0 ? -60 : 60); this.setFlipX(d < 0); }
    }
  }
};

// Nuage réveil : flotte, laisse tomber des réveils qui explosent au sol. 3 coups, dégâts moyens.
JEU.NuageReveil = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'nuage', 30, 10);
    this.setDepth(5);
    this.x0 = x;
    this.prochainLacher = 0;
  }

  apresAjout() {
    super.apresAjout();
    this.setImmovable(true);
    this.body.setAllowGravity(false);
    this.sensMarche = 1;
  }

  update(temps, cible) {
    if (!this.body) return;
    if (this.prochainLacher === 0) this.prochainLacher = temps + 1500;
    if (this.x <= this.x0 - 50) this.sensMarche = 1;
    if (this.x >= this.x0 + 50) this.sensMarche = -1;
    this.setVelocityX(this.sensMarche * 40);
    if (temps >= this.prochainLacher && Math.abs(cible.x - this.x) < 160) {
      this.prochainLacher = temps + 2000;
      this.scene.lancerProjectileEnnemi(new JEU.ReveilTombant(this.scene, this.x, this.y + 2));
    }
  }
};

// Sonnerie : haut-parleur intouchable, un cercle sonore grandit toutes les 2,5 s ; on saute par-dessus.
JEU.Sonnerie = class extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'haut-parleur');
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(3);
    this.prochaine = 0;
    this.degats = 10;
  }

  update(temps, cible) {
    if (this.prochaine === 0) this.prochaine = temps + 1500;
    if (temps < this.prochaine || Math.abs(cible.x - this.x) > 260) return;
    this.prochaine = temps + 2500;
    const s = this.scene, duree = 1100, rayonMax = 70;
    JEU.Audio.jouer('dring');
    const cercle = s.add.circle(this.x, this.y - 6, 1).setStrokeStyle(2, 0xffe066, 0.9).setDepth(8);
    s.tweens.add({ targets: cercle, radius: rayonMax, alpha: 0.2, duration: duree, onComplete: () => cercle.destroy() });
    const vitesse = rayonMax / (duree / 1000);
    s.ajouterDanger(new JEU.Onde(s, this.x - 6, this.y, -1, vitesse, duree, this.degats).setAlpha(0.01));
    s.ajouterDanger(new JEU.Onde(s, this.x + 6, this.y, 1, vitesse, duree, this.degats).setAlpha(0.01));
  }
};
