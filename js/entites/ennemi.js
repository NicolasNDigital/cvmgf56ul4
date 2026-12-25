// Base des ennemis : vie en points (un coup de Culot = 10), dégâts, réaction aux coups.
window.JEU = window.JEU || {};

JEU.Ennemi = class extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture, vie, degats) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.vie = vie;
    this.degats = degats;
    this.dernierCoup = -1;
    this.cri = null; // texte affiché à la mort
  }

  // Appelé par la scène après l'ajout au groupe (le groupe écrase certains réglages du corps).
  apresAjout() {
    this.setCollideWorldBounds(true);
  }

  update() {}

  // Poussé par le Rire gras. Les ennemis immobiles ne bougent pas.
  reculer(sens) {
    if (!this.body || this.body.immovable) return;
    this.reculJusqua = this.scene.time.now + 350;
    this.setVelocity(sens * 140, -80);
  }

  // Va et vient au sol entre xMin et xMax, demi-tour sur un mur. Suspendu pendant un recul.
  patrouiller(vitesse, xMin, xMax) {
    if (this.reculJusqua && this.scene.time.now < this.reculJusqua) return;
    if (this.sensMarche === undefined) this.sensMarche = 1;
    if (this.x <= xMin || this.body.blocked.left) this.sensMarche = 1;
    if (this.x >= xMax || this.body.blocked.right) this.sensMarche = -1;
    this.setVelocityX(this.sensMarche * vitesse);
    this.setFlipX(this.sensMarche < 0);
  }

  frapper(degats, idCoup) {
    if (idCoup === this.dernierCoup) return;
    this.dernierCoup = idCoup;
    this.vie -= degats;
    JEU.Fx.impact(this.scene, this.x, this.y - this.displayHeight / 2);
    if (this.vie <= 0) { this.mourir(); return; }
    JEU.Audio.jouer('coup');
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => { if (this.active) this.clearTint(); });
  }

  mourir() {
    const s = this.scene;
    JEU.Audio.jouer(this.cri === JEU.TEXTES.interface.coups.reveil ? 'dring' : 'pof');
    JEU.Fx.eclatMonstre(s, this.x, this.y - this.displayHeight / 2);
    if (this.cri) {
      const t = s.add.text(this.x, this.y - this.displayHeight - 4, this.cri,
        Object.assign({}, JEU.POLICE, { color: '#d9d9d9' })).setOrigin(0.5).setDepth(20);
      s.tweens.add({ targets: t, y: t.y - 12, alpha: 0, duration: 400, onComplete: () => t.destroy() });
    }
    this.destroy();
  }
};
