// Moustiques, bébés et grilles (retours de Nicolas du 10/11/2026, 08 § 1 et § 4).
// Le moustique vole en zigzag autour de Lucille et pique ; le bébé pleure derrière un mur de
// pleurs et ne s'endort qu'à la Poudre dodo ; la grille s'ouvre quand son gardien est battu.
window.JEU = window.JEU || {};

JEU.creerTexturesNiveau4 = function (scene) {
  // Moustique : corps fin rayé, œil rouge, trompe, ailes claires cernées de bleu (deux poses).
  const palM = { W: 0xf4f8ff, w: 0x7f9fd0, K: 0x1e1e28, k: 0x6a6a7a, R: 0xd0202a, Y: 0xe0a030 };
  JEU.dessinerPixels(scene, 'moustique', [
    '..ww..ww...',
    '.wWWw.wWWw.',
    '..wWw.wWw..',
    '...KKKKKR..',
    '.KkKkKKKKYY',
    '...K.K.K...',
    '..K..K..K..'
  ], palM);
  JEU.dessinerPixels(scene, 'moustique-2', [
    '...........',
    '...........',
    'wWWWwwwWWWw',
    '...KKKKKR..',
    '.KkKkKKKKYY',
    '...K.K.K...',
    '...K.K..K..'
  ], palM);

  // Le bébé dans son couffin : dessin dans js/entites/bebe.js (refait le 25/12/2026, pleurs façon manga).
  // Onde de pleurs : une vague bleue au ras du sol.
  JEU.dessinerPixels(scene, 'pleur', [
    '...LL.......',
    '..LllL...LL.',
    '.LllllL.LllL',
    'LllllllLlllL',
    'LLLLLLLLLLLL'
  ], { L: 0x6ab0ff, l: 0xcfe6ff });

  // Grille dorée, du sol au plafond : trois barreaux, des traverses, des pointes.
  if (!scene.textures.exists('grille')) {
    const g = scene.make.graphics({ add: false }), h = 176;
    [1, 6, 11].forEach((x) => {
      g.fillStyle(0x9a6a14, 1); g.fillRect(x - 1, 0, 4, h);
      g.fillStyle(0xffe066, 1); g.fillRect(x, 0, 2, h);
      g.fillStyle(0xfff3c4, 1); g.fillRect(x, 0, 1, h);
    });
    for (let y = 20; y < h; y += 36) {
      g.fillStyle(0x9a6a14, 1); g.fillRect(0, y - 1, 14, 5);
      g.fillStyle(0xffe066, 1); g.fillRect(0, y, 14, 3);
      g.fillStyle(0xfff3c4, 1); g.fillRect(0, y, 14, 1);
    }
    g.fillStyle(0xb8801e, 1); g.fillRect(0, h - 4, 14, 4);
    g.generateTexture('grille', 14, h);
    g.destroy();
  }
};

// Moustique : attend en vol, puis tourne en zigzag autour de la tête de Lucille en bourdonnant
// de plus en plus fort, et pique. Petit et rapide : dur au Culot, facile au Rire gras. 1 coup.
JEU.Moustique = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y - 60, 'moustique', 5, 5);
    this.setDepth(11).setScale(1.5);
    this.etat = 'attente';
    this.phase = Math.random() * 6;
    this.prochainePiqure = 0;
    this.finEtat = 0;
    this.prochainBzz = 0;
    this.y0 = this.y;
    this.cri = JEU.TEXTES.interface.coups.moustique;
  }

  apresAjout() {
    super.apresAjout();
    this.body.setAllowGravity(false);
    this.body.setSize(9, 6).setOffset(1, 1);
  }

  reculer(sens) {
    this.reculJusqua = this.scene.time.now + 300;
    this.setVelocity(sens * 160, -40);
  }

  update(temps, cible) {
    if (!this.body) return;
    this.setTexture(Math.floor(temps / 60) % 2 ? 'moustique' : 'moustique-2');
    if (this.reculJusqua && temps < this.reculJusqua) return;
    const dx = cible.x - this.x, d = Phaser.Math.Distance.Between(this.x, this.y, cible.x, cible.y - 24);

    // Bourdonnement : plus il est près, plus il est fort et rapproché.
    if (d < 170 && temps >= this.prochainBzz) {
      this.prochainBzz = temps + 180 + d * 2;
      JEU.Audio.bourdonner(1 - d / 170);
    }

    if (this.etat === 'attente') {
      this.setVelocity(Math.cos(temps / 300 + this.phase) * 14, Math.sin(temps / 200 + this.phase) * 14);
      if (Math.abs(dx) < 170 && !cible.endormie) { this.etat = 'tourne'; this.prochainePiqure = temps + 1600; }
    } else if (this.etat === 'tourne') {
      // Zigzag : il vise un point qui tourne autour de la tête de Lucille.
      const a = temps / 260 + this.phase;
      const vx = cible.x + Math.cos(a) * 46 - this.x, vy = cible.y - 44 + Math.sin(a * 1.7) * 16 - this.y;
      const v = new Phaser.Math.Vector2(vx, vy);
      if (v.length() > 1) v.normalize().scale(95);
      this.setVelocity(v.x + Math.sin(temps / 70) * 30, v.y + Math.cos(temps / 55) * 30);
      this.setFlipX(dx < 0);
      if (temps >= this.prochainePiqure && d < 90 && !cible.endormie) {
        this.etat = 'pique'; this.finEtat = temps + 450;
        const p = new Phaser.Math.Vector2(cible.x - this.x, cible.y - 18 - this.y).normalize().scale(175);
        this.setVelocity(p.x, p.y);
        this.setFlipX(p.x < 0);
        JEU.Audio.jouer('piqure');
      }
    } else if (this.etat === 'pique') {
      if (temps >= this.finEtat || this.body.blocked.down) { this.etat = 'souffle'; this.finEtat = temps + 600; this.setVelocity(0, -20); }
    } else if (this.etat === 'souffle') {
      // Après la piqûre, il reste un instant sur place : c'est le moment du Culot.
      if (temps >= this.finEtat) { this.etat = 'tourne'; this.prochainePiqure = temps + 2400; }
    }
  }
};

// Bébé dans son couffin : il pleure, ses pleurs font un mur que Lucille ne passe pas et des
// ondes au sol qu'il faut sauter. On ne frappe pas un bébé : seule la Poudre dodo l'endort,
// et le passage s'ouvre.
JEU.Bebe = class extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'bebe');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(5);
    this.endormi = false;
    this.prochainsPleurs = 0;
    this.prochainAnneau = 0;
    this.dernierCoup = -1;
    this.degats = 5;

    // Le mur de pleurs, à gauche du couffin : une colonne d'ondes bleues, du sol au plafond.
    const xm = x - 44;
    this.mur = scene.add.zone(xm, y - 100, 8, 200);
    scene.physics.add.existing(this.mur, true);
    scene.barrieres.add(this.mur);
    this.murDessin = scene.add.graphics().setDepth(4);
    this.murDessin.fillStyle(0x3a80ff, 0.22);
    this.murDessin.fillRect(xm - 8, y - 176, 16, 176);
    for (let i = 0; i < 3; i++) {
      this.murDessin.lineStyle(2, i === 1 ? 0xffffff : 0x2a6ae0, i === 1 ? 0.95 : 0.85);
      this.murDessin.beginPath();
      for (let yy = 0; yy <= 176; yy += 4) {
        const xx = xm - 5 + i * 5 + Math.sin(yy / 9 + i) * 2.5;
        if (yy === 0) this.murDessin.moveTo(xx, y - yy); else this.murDessin.lineTo(xx, y - yy);
      }
      this.murDessin.strokePath();
    }
    scene.tweens.add({ targets: this.murDessin, alpha: 0.55, duration: 380, yoyo: true, repeat: -1 });
    this.xMur = xm;
  }

  apresAjout() {
    this.body.setSize(22, 16).setOffset(2, 6);
  }

  update(temps, cible) {
    if (this.endormi) return;
    const s = this.scene, d = Math.abs(cible.x - this.x);
    if (d > 300) return;
    // La poudre qui passe au-dessus du couffin éclate et retombe sur le bébé : Lucille peut
    // la lancer de tout près comme de loin.
    s.projectiles.getChildren().slice().forEach((p) => {
      if (p.active && !p.explose && Math.abs(p.x - this.x) < 12 && p.y < this.y && p.y > this.y - 70) { p.exploser(); this.recevoirPoudre(); }
    });
    if (this.endormi) return;
    // Anneaux de pleurs autour du couffin, larmes.
    if (temps >= this.prochainAnneau) {
      this.prochainAnneau = temps + 520;
      const c = s.add.circle(this.x, this.y - 14, 5).setStrokeStyle(2, 0x3a80ff, 0.8).setDepth(4);
      s.tweens.add({ targets: c, radius: 40, alpha: 0, duration: 700, onComplete: () => c.destroy() });
      JEU.larmesQuiCoulent(s, this.x, this.y - 10);
      this.setTexture(this.texture.key === 'bebe' ? 'bebe-2' : 'bebe');
    }
    // Toutes les 3 s : un grand cri, une onde au sol vers Lucille.
    if (this.prochainsPleurs === 0) this.prochainsPleurs = temps + 1200;
    if (temps >= this.prochainsPleurs && d < 230) {
      this.prochainsPleurs = temps + 3000;
      const sens = cible.x < this.x ? -1 : 1;
      JEU.Audio.jouer('pleurs');
      JEU.eclat(s, this.x, this.y - 30, JEU.TEXTES.interface.coups.pleurs, '#9fd0ff');
      JEU.larmesManga(s, this.x, this.y - 14, 700);
      s.tweens.add({ targets: this, scaleY: 1.15, duration: 90, yoyo: true, repeat: 1 });
      const o = new JEU.Onde(s, this.x + sens * 14, this.y, sens, 100, 1700, this.degats);
      o.setTexture('pleur');
      s.ajouterDanger(o);
    }
  }

  // Un coup de Culot ou de Rire gras : rien, sinon un rappel.
  pasDeCoup(idCoup) {
    if (this.endormi || idCoup === this.dernierCoup) return;
    this.dernierCoup = idCoup;
    JEU.eclat(this.scene, this.x, this.y - 30, JEU.TEXTES.interface.coups.bebeFrappe, '#ffe066');
  }

  recevoirPoudre() {
    if (this.endormi) return;
    this.endormi = true;
    const s = this.scene;
    this.setTexture('bebe-dort');
    JEU.Audio.jouer('berceuse');
    JEU.eclat(s, this.x, this.y - 28, JEU.TEXTES.interface.coups.bebeDort, '#cfe6ff');
    // Le mur de pleurs s'efface, le passage s'ouvre.
    this.mur.destroy();
    s.tweens.killTweensOf(this.murDessin);
    const dessin = this.murDessin;
    s.tweens.add({ targets: dessin, alpha: 0, duration: 500, onComplete: () => dessin.destroy() });
    // Le couffin se balance, des « z » montent.
    s.tweens.add({ targets: this, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.zs = s.time.addEvent({ delay: 1000, loop: true, callback: () => {
      if (!this.active) return;
      const z = s.add.text(this.x + 4, this.y - 24, 'z', Object.assign({}, JEU.POLICE, { color: '#9fb0ff' })).setOrigin(0.5).setDepth(6);
      s.tweens.add({ targets: z, y: z.y - 22, x: z.x + 8, alpha: 0, scale: 1.5, duration: 1300, onComplete: () => z.destroy() });
    } });
  }
};

// Grille dorée : arrête Lucille (pas la Poudre dodo, qui passe entre les barreaux).
// Elle se lève quand son gardien, le premier ennemi placé derrière elle, est battu.
JEU.Grille = class extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'grille');
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(4);
    this.zone = scene.add.zone(x, y - 100, 10, 200);
    scene.physics.add.existing(this.zone, true);
    scene.barrieres.add(this.zone);
    this.gardien = null;
    this.ouverte = false;
  }

  update() {
    if (this.ouverte) return;
    // Le gardien est choisi une fois tous les ennemis posés : le plus proche à droite.
    if (!this.gardien) {
      let mieux = null;
      this.scene.ennemis.getChildren().forEach((e) => {
        if (e.x > this.x && e.x < this.x + 220 && e.gardienPossible && (!mieux || e.x < mieux.x)) mieux = e;
      });
      this.gardien = mieux;
      if (mieux) {
        // Un halo doré signale la cible à viser.
        this.repere = this.scene.add.image(mieux.x, mieux.y - 8, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setDepth(4).setAlpha(0.7);
        this.scene.tweens.add({ targets: this.repere, scale: 1.3, alpha: 0.35, duration: 600, yoyo: true, repeat: -1 });
      }
      return;
    }
    if (!this.gardien.active) this.ouvrir();
  }

  ouvrir() {
    this.ouverte = true;
    this.zone.destroy();
    if (this.repere) this.repere.destroy();
    JEU.Audio.jouer('grille');
    this.scene.tweens.add({ targets: this, y: this.y - 150, alpha: 0, duration: 900, ease: 'Sine.in', onComplete: () => this.destroy() });
  }
};
