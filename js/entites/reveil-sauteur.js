// Réveil sauteur, ennemi du niveau 1 : sautille vers Lucille, 1 coup, dégâts faibles.
// Option immobile : le réveil du tutoriel, qui sonne sur place.
window.JEU = window.JEU || {};

JEU.ReveilSauteur = class extends JEU.Ennemi {
  static creerTextures(scene) {
    JEU.dessinerPixels(scene, 'reveil', [
      '..BB....BB..',
      '.BBB....BBB.',
      '..GGGGGGGG..',
      '.GWWWWWWWWG.',
      'GWWWWWWWWWWG',
      'GWWWWWRWWWWG',
      'GWWWWWRRRWWG',
      'GWWWWWWWWWWG',
      '.GWWWWWWWWG.',
      '..GGGGGGGG..',
      '..SS....SS..',
      '.SS......SS.'
    ], { B: 0xd9d9d9, G: 0x8c8c99, W: 0xfafafa, R: 0xc0202a, S: 0x44444c }, { contour: JEU.CONTOUR });
  }

  constructor(scene, x, y, options) {
    super(scene, x, y, 'reveil', 10, 5);
    this.body.setSize(10, 11).setOffset(1, 1);
    this.setDepth(5);
    this.cri = JEU.TEXTES.interface.coups.reveil;
    this.immobile = !!(options && options.immobile);
    this.gardienPossible = this.immobile; // un réveil immobile peut garder une grille (niveau 4)
    this.portee = 150;
    this.prochainSaut = 0;
    this.prochaineSonnerie = 0;
  }

  update(temps, cible) {
    if (!this.body) return;
    if (this.immobile) {
      // Sonne sur place : petit tremblement toutes les 1,2 s.
      if (temps >= this.prochaineSonnerie) {
        this.prochaineSonnerie = temps + 1200;
        this.scene.tweens.add({ targets: this, angle: { from: -12, to: 12 }, duration: 60, yoyo: true, repeat: 4,
          onComplete: () => { if (this.active) this.setAngle(0); } });
      }
      return;
    }
    if (!this.body.blocked.down) return;
    this.setVelocityX(0);
    const d = cible.x - this.x;
    if (temps >= this.prochainSaut && Math.abs(d) < this.portee) {
      const sens = d < 0 ? -1 : 1;
      this.setVelocity(sens * 70, -210);
      this.prochainSaut = temps + 900;
      this.setFlipX(sens < 0);
    }
  }
};
