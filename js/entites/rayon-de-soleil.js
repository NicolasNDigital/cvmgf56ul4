// Rayon de soleil, danger du niveau 1 : traverse une portion de l'écran à hauteur de genoux,
// on saute par-dessus. Intouchable, dégâts faibles.
window.JEU = window.JEU || {};

JEU.RayonDeSoleil = class extends Phaser.Physics.Arcade.Image {
  static creerTextures(scene) {
    JEU.dessinerPixels(scene, 'rayon', [
      'jJJJJJJJJJJJJJJJJJJJJJJJJJJJJJj',
      'JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ',
      'jJJJJJJJJJJJJJJJJJJJJJJJJJJJJJj'
    ], { J: 0xffe066, j: 0xffd23a });
  }

  // Va et vient entre xMin et xMax.
  constructor(scene, xMin, xMax, y) {
    super(scene, xMax, y, 'rayon');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(4);
    this.xMin = xMin; this.xMax = xMax;
    this.vitesse = 80;
    this.sens = -1;
    this.degats = 5;
  }

  apresAjout() {
    this.body.setAllowGravity(false);
    this.setImmovable(true);
    this.body.setSize(28, 3);
  }

  update() {
    if (!this.body) return;
    this.setVelocityX(this.sens * this.vitesse);
    if (this.sens < 0 && this.x <= this.xMin) this.sens = 1;
    if (this.sens > 0 && this.x >= this.xMax) this.sens = -1;
    this.setAlpha(0.7 + 0.3 * Math.sin(this.scene.time.now / 120));
  }
};
