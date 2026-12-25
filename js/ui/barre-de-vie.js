// Barre de vie de Lucille, en haut à gauche : cœur, nom, barre à coins arrondis avec reflet,
// et l'icône du pouvoir spécial (un oreiller « Zz ») à côté.
window.JEU = window.JEU || {};

JEU.BarreDeVie = class {
  constructor(scene, max) {
    this.scene = scene;
    this.max = max;
    this.largeur = 90;
    this.hauteur = 7;
    this.x = 22; this.y = 19;
    JEU.Gfx.textures(scene);
    this.coeur = scene.add.image(this.x - 11, this.y + 3, 'coeur').setScrollFactor(0).setDepth(101);
    scene.tweens.add({ targets: this.coeur, scale: 1.25, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.libelle = scene.add.text(this.x, 7, JEU.TEXTES.interface.barreDeVie, JEU.POLICE)
      .setScrollFactor(0).setDepth(101);
    this.libelle.setShadow(1, 1, '#000000', 0, false, true);
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(100);
    this.dessiner(max);

    // Icône du pouvoir : un oreiller avec « Zz ».
    const ix = this.x + this.largeur + 16, iy = this.y + 3;
    this.iconeFond = scene.add.image(ix, iy, 'oreiller').setScale(1.5).setScrollFactor(0).setDepth(100);
    this.iconeTexte = scene.add.text(ix, iy - 1, 'zz', Object.assign({}, JEU.POLICE, { color: '#1b1430' }))
      .setOrigin(0.5).setScrollFactor(0).setDepth(101);
    this.pouvoir(true);
  }

  dessiner(vie) {
    const g = this.g, part = Phaser.Math.Clamp(vie / this.max, 0, 1);
    const x = this.x, y = this.y, w = this.largeur, h = this.hauteur;
    g.clear();
    g.fillStyle(0x0e0a1c, 0.75);
    g.fillRoundedRect(x - 3, y - 3, w + 6, h + 6, 4);
    g.fillStyle(0x3a1020, 1);
    g.fillRoundedRect(x, y, w, h, 3);
    const plein = Math.round(w * part);
    if (plein > 0) {
      g.fillStyle(part > 0.3 ? 0xc0202a : 0xff6a3d, 1);
      g.fillRoundedRect(x, y, plein, h, 3);
      g.fillStyle(0xffffff, 0.35);
      g.fillRoundedRect(x + 1, y + 1, Math.max(1, plein - 2), 2, 1);
    }
    g.lineStyle(1, 0xf4e1d2, 0.9);
    g.strokeRoundedRect(x - 0.5, y - 0.5, w + 1, h + 1, 3);
  }

  // La barre brille pendant que la vie remonte (pouvoir spécial).
  briller(duree) {
    const s = this.scene;
    const lueur = s.add.rectangle(this.x + this.largeur / 2, this.y + this.hauteur / 2, this.largeur + 10, this.hauteur + 10, 0xffe066, 0.35)
      .setScrollFactor(0).setDepth(99).setBlendMode(Phaser.BlendModes.ADD);
    s.tweens.add({ targets: lueur, alpha: 0.05, scaleY: 1.5, duration: 300, yoyo: true, repeat: Math.round(duree / 600), onComplete: () => lueur.destroy() });
    s.tweens.add({ targets: this.coeur, scale: 2, duration: 200, yoyo: true, repeat: Math.round(duree / 400) });
  }

  pouvoir(disponible) {
    this.iconeFond.setAlpha(disponible ? 1 : 0.25);
    this.iconeTexte.setAlpha(disponible ? 1 : 0.4);
  }
};
