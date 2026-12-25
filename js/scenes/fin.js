// Écran final : la nuit de Noël. Lucille dort sous la Couette lestée, il neige derrière la
// fenêtre, le sapin clignote, Morphée s'éloigne, « Joyeux Noël ».
// Reste affiché pour que Lucille le montre à Nicolas ; un toucher ramène au titre.
window.JEU = window.JEU || {};

JEU.SceneFin = class extends Phaser.Scene {
  constructor() { super('Fin'); }

  create() {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, T = JEU.TEXTES, G = JEU.Gfx, C = JEU.COULEURS;
    this.largeurMonde = L;
    G.textures(this);
    JEU.Lucille.creerTextures(this);
    JEU.creerTexturesBoss(this);
    JEU.creerTexturesDecor(this, 'chambre');

    JEU.Audio.musique('fin');
    JEU.Audio.bouton(this, L - 14, 14);

    // La chambre, de nuit : mur, plinthe, parquet.
    G.ciel(this, 'ciel-fin', [[0, '#120c24'], [1, '#241a3c']]);
    const g = this.add.graphics().setDepth(-30);
    for (let x = 0; x < L; x += 16) { g.fillStyle((x / 16) % 2 ? 0x261c40 : 0x241a3c, 1); g.fillRect(x, 0, 16, 206); }
    // Papier peint à rosaces et lambris, comme au tutoriel, dans la pénombre (29/11/2026).
    for (let y = 20, k = 0; y < 150; y += 18, k++) {
      for (let x = (k % 2) * 16 + 8; x < L; x += 32) {
        g.fillStyle(0x30244e, 1);
        g.fillRect(x - 1, y - 3, 2, 2); g.fillRect(x - 1, y + 1, 2, 2); g.fillRect(x - 3, y - 1, 2, 2); g.fillRect(x + 1, y - 1, 2, 2);
        g.fillStyle(0x3a2c5c, 1); g.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    g.fillStyle(0x2e2030, 1); g.fillRect(0, 166, L, 40);
    g.fillStyle(0x4a3640, 1); g.fillRect(0, 166, L, 2);
    for (let x = 4; x < L; x += 28) { g.fillStyle(0x261a28, 1); g.fillRect(x, 173, 22, 25); g.fillStyle(0x3a2a36, 1); g.fillRect(x + 1, 174, 20, 23); }
    g.fillStyle(0x3a2a1c, 1); g.fillRect(0, 200, L, 6);
    // Parquet peint comme dans les niveaux, teinté de nuit.
    const carte = [];
    for (let j = 0; j < 17; j++) carte.push((j < 13 ? '.' : '#').repeat(L / 16));
    JEU.Sol.dessiner(this, 'chambre', carte, { y: -2, teinte: 0x8888aa, profondeur: -29 });
    // La fenêtre : nuit étoilée, lune, neige qui tombe dehors.
    const fx = 300, fy = 50, fw = 120, fh = 104;
    g.fillStyle(0x0a0718, 1); g.fillRect(fx, fy, fw, fh);
    const r = G.alea(77);
    for (let i = 0; i < 40; i++) {
      const e = this.add.image(fx + 4 + Math.floor(r(fw - 8)), fy + 4 + Math.floor(r(fh - 30)), r() < 0.2 ? 'etoile' : 'px').setDepth(-28).setAlpha(r(0.3, 0.9)).setScale(r(0.5, 1));
      this.tweens.add({ targets: e, alpha: 0.15, duration: r(800, 2400), yoyo: true, repeat: -1 });
    }
    G.soleil(this, fx + 86, fy + 30, 40, '#fff3c4', 0, { profondeur: -27, disque: 11, alpha: 0.9 });
    this.add.circle(fx + 82, fy + 27, 9, 0x0a0718, 1).setDepth(-26);
    G.neige(this, fx + 2, fy, fw - 4, fh, -25);
    // Toits enneigés au loin, derrière la vitre.
    const toits = this.add.graphics().setDepth(-24);
    toits.fillStyle(0x1a1430, 1);
    [[fx, 110, 30], [fx + 28, 100, 26], [fx + 52, 118, 40], [fx + 90, 104, 30]].forEach(([x, y, w]) => { toits.fillRect(x, fy + y, w, fh - y); toits.fillStyle(0xf4e1d2, 1); toits.fillRect(x, fy + y - 3, w, 3); toits.fillStyle(0x1a1430, 1); });
    const cadre = this.add.graphics().setDepth(-20);
    cadre.fillStyle(0xf4e1d2, 1);
    cadre.fillRect(fx - 3, fy - 3, fw + 6, 3); cadre.fillRect(fx - 3, fy + fh, fw + 6, 4);
    cadre.fillRect(fx - 3, fy, 3, fh); cadre.fillRect(fx + fw, fy, 3, fh);
    cadre.fillRect(fx + fw / 2 - 1, fy, 3, fh); cadre.fillRect(fx, fy + fh / 2 - 1, fw, 3);
    cadre.fillStyle(0x8e1620, 1); cadre.fillRect(fx - 18, fy - 8, 15, fh + 20); cadre.fillRect(fx + fw + 3, fy - 8, 15, fh + 20);
    cadre.fillStyle(0xc9a24a, 1); cadre.fillRect(fx - 20, fy - 11, fw + 40, 3);
    // Le sapin et ses guirlandes, des paquets dessous.
    const sapin = this.add.graphics().setDepth(-15);
    const lumieres = G.sapin(sapin, 70, 206, 96);
    G.guirlande(this, lumieres, -14);
    this.add.image(48, 206, 'paquet').setOrigin(0.5, 1).setDepth(-13).setScale(0.8).setTint(0x9fd0ff);
    this.add.image(96, 206, 'paquet').setOrigin(0.5, 1).setDepth(-13).setScale(0.7);
    G.motes(this, 0xffe066, { frequence: 320, yMin: 20, yMax: 220 });

    // Le lit, Lucille couchée, la Couette lestée par-dessus.
    this.add.rectangle(140, 206, 6, 50, 0x5a4030, 1).setOrigin(0.5, 1).setDepth(0);
    this.add.rectangle(142, 158, 10, 4, 0x7a5a46, 1).setOrigin(0.5, 1).setDepth(0);
    this.add.rectangle(215, 206, 150, 14, 0x5a4030, 1).setOrigin(0.5, 1).setDepth(0);
    this.add.rectangle(215, 192, 146, 6, 0xf4e1d2, 1).setOrigin(0.5, 1).setDepth(0);
    this.add.rectangle(158, 186, 24, 10, 0xffffff, 1).setOrigin(0.5, 1).setDepth(0);
    this.add.image(176, 180, 'lucille-clin').setOrigin(0.5, 1).setAngle(-90).setDepth(1);
    const couette = this.add.image(228, 194, 'couette').setOrigin(0.5, 1).setScale(3.4, 1.7).setDepth(2);
    this.tweens.add({ targets: couette, scaleY: 1.8, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (let i = 0; i < 3; i++) {
      this.time.addEvent({ delay: 2100, startAt: i * 700, loop: true, callback: () => {
        const z = this.add.text(150, 164, 'z', Object.assign({}, JEU.POLICE, { color: C.bleu })).setOrigin(0.5).setDepth(3);
        this.tweens.add({ targets: z, y: 130, x: 138, alpha: 0, scale: 1.8, duration: 1800, onComplete: () => z.destroy() });
      } });
    }

    const morphee = this.add.image(280, 200, 'morphee').setOrigin(0.5, 1).setDepth(1);
    this.tweens.add({ targets: morphee, x: 360, y: 150, scale: 0.5, alpha: 0, duration: 9000, ease: 'Sine.in' });
    const sable = this.add.particles(0, 0, 'px', {
      follow: morphee, lifespan: 900, speedY: { min: 5, max: 20 }, speedX: { min: -10, max: 10 },
      scale: { start: 1, end: 0 }, alpha: { start: 0.9, end: 0 }, frequency: 120, tint: 0xffe066, blendMode: Phaser.BlendModes.ADD
    }).setDepth(2);
    this.time.delayedCall(8500, () => sable.destroy());
    G.vignette(this, 0.5);

    const ombre = this.add.text(L / 2 + 3, 25, T.interface.joyeuxNoel, Object.assign({}, JEU.POLICE, { fontSize: '33px', color: '#5a1020' })).setOrigin(0.5).setDepth(5);
    const titre = this.add.text(L / 2, 22, T.interface.joyeuxNoel, Object.assign({}, JEU.POLICE, { fontSize: '33px', color: C.or })).setOrigin(0.5).setDepth(6);
    this.tweens.add({ targets: [ombre, titre], scale: 1.04, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const final = this.add.text(L / 2, 242, T.victoire.final, Object.assign({}, JEU.POLICE, { align: 'center', lineSpacing: 6, wordWrap: { width: L - 80 } }))
      .setOrigin(0.5).setDepth(6).setAlpha(0);
    final.setShadow(1, 1, '#000000', 0, false, true);
    this.tweens.add({ targets: final, alpha: 1, duration: 1000, delay: 1500 });
    this.cameras.main.fadeIn(1000, 0, 0, 0);

    this.time.delayedCall(3000, () => {
      this.input.once('pointerdown', () => this.scene.start('Titre'));
      this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Titre'));
    });
  }
};
