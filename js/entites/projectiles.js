// Projectiles et ondes : la Poudre dodo lancée par Lucille, la poubelle de l'éboueur,
// le réveil qui tombe du nuage, l'onde au sol (perceuse, sonnerie).
window.JEU = window.JEU || {};

// Petit éclat de texte à un endroit.
JEU.eclat = function (scene, x, y, texte, couleur) {
  const t = scene.add.text(x, y, texte, Object.assign({}, JEU.POLICE, { color: couleur || '#d9d9d9' }))
    .setOrigin(0.5).setDepth(20);
  scene.tweens.add({ targets: t, y: y - 12, alpha: 0, scale: 1.4, duration: 400, onComplete: () => t.destroy() });
};

JEU.creerTexturesProjectiles = function (scene) {
  // Sac-poubelle noué que lance l'éboueur (25/12/2026 ; c'était une petite poubelle grise).
  JEU.dessinerPixels(scene, 'poubelle', JEU.DessinsRue.sac.lignes, JEU.DessinsRue.sac.palette, { contour: JEU.CONTOUR });
  // Poudre dodo : une petite nuée bleu pâle piquée d'or, et le sachet (récompense du niveau 3).
  JEU.dessinerPixels(scene, 'poudre', [
    '...bb.J...',
    '.JbBBbb...',
    '.bBBWBBb.J',
    'bBWBBBWBb.',
    'bBBBJBBBb.',
    '.bBWBBBb..',
    'J.bbBbb.J.',
    '....b.....'
  ], { B: 0xcfe6ff, b: 0x9fc4f0, W: 0xffffff, J: 0xffe066 });
  JEU.dessinerPixels(scene, 'sachet', [
    '....JJ..JJ....',
    '.....JJJJ.....',
    '....bRRRRb....',
    '.....bBBb.....',
    '....bBBBBb....',
    '...bBBWBBBb...',
    '..bBBWBBBBBb..',
    '..bBBBBJBBBb..',
    '.bBBBBJJJBBBb.',
    '.bBBBBBJBBBBb.',
    '.bBBBBBBBBBBb.',
    '..bBBBBBBBBb..',
    '...bbbbbbbb...'
  ], { B: 0xcfe6ff, b: 0x7fa8e0, W: 0xffffff, J: 0xffe066, R: 0xc0202a }, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'onde', [
    '..J....J....', '.JJJ..JJJ..J', 'JJJJJJJJJJJJ', 'JJJJJJJJJJJJ'
  ], { J: 0xffe066 });
};

// Poudre dodo lancée par Lucille : une nuée en cloche qui laisse une traînée scintillante
// et éclate en petite nuée au premier contact. Endort les bébés, blesse le reste.
JEU.PoudreDodo = class extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, sens) {
    super(scene, x, y, 'poudre');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.sens = sens;
    this.degats = 15;
    this.id = 0;
    this.explose = false;
    this.trainee = scene.add.particles(0, 0, 'px', {
      follow: this, lifespan: 380, frequency: 28, speed: { min: 4, max: 22 }, gravityY: 40,
      scale: { start: 1, end: 0 }, alpha: { start: 0.9, end: 0 },
      tint: [0xcfe6ff, 0xffffff, 0xffe066, 0x9fc4f0], blendMode: Phaser.BlendModes.ADD
    }).setDepth(8);
  }

  // Cloche basse : portée d'environ 9 cases, sans passer au-dessus des ennemis.
  apresAjout() {
    this.body.setGravityY(-200);
    this.body.setSize(8, 8);
    this.setVelocity(this.sens * 300, -170);
    this.setAngularVelocity(this.sens * 300);
  }

  // Éclate au premier contact ; tout ce qui est tout près reçoit la poudre aussi.
  exploser() {
    if (this.explose) return;
    this.explose = true;
    const s = this.scene, x = this.x, y = this.y;
    JEU.eclat(s, x, y - 10, JEU.TEXTES.interface.coups.poudre, '#cfe6ff');
    JEU.Audio.jouer('pouf');
    JEU.nueeDePoudre(s, x, y);
    s.ennemis.getChildren().slice().forEach((e) => {
      if (e.active && Phaser.Math.Distance.Between(e.x, e.y - e.displayHeight / 2, x, y) < 36) e.frapper(this.degats, this.id);
    });
    if (s.dormeurs) {
      s.dormeurs.getChildren().forEach((b) => {
        if (b.active && Phaser.Math.Distance.Between(b.x, b.y - 8, x, y) < 30) b.recevoirPoudre();
      });
    }
    this.trainee.stop();
    const trainee = this.trainee;
    s.time.delayedCall(500, () => trainee.destroy());
    this.destroy();
  }

  // Sortie du monde (trou) : la traînée part avec.
  destroy(fromScene) {
    if (this.trainee && !this.explose) this.trainee.destroy();
    super.destroy(fromScene);
  }
};

// La petite nuée de l'éclatement : trois volutes bleu pâle et des paillettes dorées.
JEU.nueeDePoudre = function (scene, x, y, profondeur, fixe) {
  const p = profondeur || 12;
  for (let i = 0; i < 5; i++) {
    const c = scene.add.circle(x + Phaser.Math.Between(-6, 6), y + Phaser.Math.Between(-4, 4), 4, i % 2 ? 0xcfe6ff : 0xffffff, 0.75).setDepth(p);
    if (fixe) c.setScrollFactor(0);
    scene.tweens.add({ targets: c, radius: 12 + i * 2, x: c.x + Phaser.Math.Between(-10, 10), y: c.y - Phaser.Math.Between(4, 14), alpha: 0,
      duration: 420 + i * 60, onComplete: () => c.destroy() });
  }
  for (let i = 0; i < 10; i++) {
    const e = scene.add.image(x, y, i % 3 ? 'px' : 'etincelle').setDepth(p + 1).setTint(i % 2 ? 0xffe066 : 0xffffff).setBlendMode(Phaser.BlendModes.ADD).setScale(i % 3 ? 1 : 0.6);
    if (fixe) e.setScrollFactor(0);
    const a = (Math.PI * 2 * i) / 10;
    scene.tweens.add({ targets: e, x: x + Math.cos(a) * Phaser.Math.Between(12, 26), y: y + Math.sin(a) * Phaser.Math.Between(8, 20) - 4, alpha: 0,
      duration: 500, onComplete: () => e.destroy() });
  }
};

// Base des projectiles ennemis : blessent Lucille, explosent au sol.
JEU.ProjectileEnnemi = class extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, texture, degats) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(9);
    this.degats = degats;
    this.explose = false;
  }

  apresAjout() {}

  exploser() {
    if (this.explose) return;
    this.explose = true;
    this.auSol();
    this.destroy();
  }

  auSol() {}
};

// Sac-poubelle de l'éboueur : lancé en cloche vers Lucille.
JEU.Poubelle = class extends JEU.ProjectileEnnemi {
  constructor(scene, x, y, cibleX) {
    super(scene, x, y, 'poubelle', 10);
    this.cibleX = cibleX;
  }

  apresAjout() {
    const dx = this.cibleX - this.x;
    this.setVelocity(Phaser.Math.Clamp(dx / 0.9, -200, 200), -260);
    this.setAngularVelocity(dx < 0 ? -300 : 300);
  }
};

// Réveil qui tombe du nuage : explose au sol en une petite onde.
JEU.ReveilTombant = class extends JEU.ProjectileEnnemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'reveil', 10);
    this.setScale(0.75);
  }

  auSol() {
    JEU.Audio.jouer('dring');
    JEU.eclat(this.scene, this.x, this.y - 8, JEU.TEXTES.interface.coups.reveil);
    this.scene.creerDanger(this.x, this.y - 4, 36, 10, 10, 300);
  }
};

// Onde au sol : avance dans un sens, puis s'efface. Dans le groupe des dangers.
JEU.Onde = class extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, sens, vitesse, duree, degats) {
    super(scene, x, y, 'onde');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(8);
    this.sens = sens; this.vitesse = vitesse; this.degats = degats;
    scene.time.delayedCall(duree, () => { if (this.active) this.destroy(); });
  }

  apresAjout() {
    this.body.setAllowGravity(false);
    this.setFlipX(this.sens < 0);
    this.setVelocityX(this.sens * this.vitesse);
  }

  update() {}
};
