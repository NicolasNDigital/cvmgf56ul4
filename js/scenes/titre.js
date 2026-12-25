// Écran titre : l'aube sur les collines, le palais d'Éos au loin, Lucille qui regarde le
// soleil se lever. Un toucher lance le jeu, passe en plein écran et verrouille le paysage
// quand le téléphone le permet (Android, Chrome). Propose de reprendre une partie sauvegardée.
window.JEU = window.JEU || {};

JEU.SceneTitre = class extends Phaser.Scene {
  constructor() { super('Titre'); }

  create() {
    // index.html#test ouvre le niveau de test, une seule fois par chargement.
    if (location.hash === '#test' && !JEU.testLance) { JEU.testLance = true; this.scene.start('Test'); return; }
    // index.html#boss ouvre directement le combat, avec les trois attaques.
    if (location.hash === '#boss' && !JEU.testLance) { JEU.testLance = true; JEU.bossDirect = true; this.scene.start('Boss'); return; }

    // index.html#niveau4 ouvre l'antichambre, avec les trois attaques.
    if (location.hash === '#niveau4' && !JEU.testLance) { JEU.testLance = true; JEU.bossDirect = true; this.scene.start('Niveau4'); return; }

    const T = JEU.TEXTES.titre, L = JEU.LARGEUR, H = JEU.HAUTEUR, G = JEU.Gfx, C = JEU.COULEURS;
    this.largeurMonde = L;
    G.textures(this);
    JEU.Lucille.creerTextures(this);

    // Le ciel de l'aube, les étoiles qui pâlissent, le soleil qui monte derrière les collines.
    G.ciel(this, 'ciel-titre', [[0, '#120c24'], [0.3, '#3a2258'], [0.55, '#8a3a62'], [0.75, '#e07a5a'], [1, '#f7c07a']]);
    G.etoiles(this, 70, H * 0.5, 0, 13);
    const soleil = G.soleil(this, 330, 230, 110, '#ffe9a8', 0, { profondeur: -34, disque: 26, alpha: 1 });
    const rayons = G.rayons(this, 330, 230, 150, 0xffe066, 0, -33);
    this.tweens.add({ targets: [soleil.halo, soleil.disque, rayons], y: 200, duration: 7000, ease: 'Sine.out' });

    // Collines : la lointaine porte le palais d'Éos, la proche porte Lucille.
    const g = this.add.graphics().setDepth(-30);
    // Le haut des collines est éclairé par le soleil levant (liseré rose, 29/11/2026).
    g.fillStyle(0xd06a7a, 1);
    g.fillEllipse(360, 298, 520, 200);
    g.fillStyle(0x8a3a62, 1);
    g.fillEllipse(80, 308, 360, 160);
    g.fillStyle(0x3a2258, 1);
    g.fillEllipse(360, 301, 520, 200);
    g.fillEllipse(80, 311, 360, 160);
    // Le palais, petit, sur la colline de droite.
    g.fillStyle(0x2a1844, 1);
    for (let i = 0; i < 5; i++) g.fillRect(392 + i * 10, 192, 4, 20);
    g.fillRect(388, 188, 52, 4);
    g.fillTriangle(388, 188, 440, 188, 414, 174);
    g.fillRect(386, 212, 56, 4);
    G.soleil(this, 414, 196, 40, '#ffd27a', 0, { profondeur: -31, alpha: 0.6 });
    const g2 = this.add.graphics().setDepth(-20);
    // La colline proche est enneigée : un liseré de neige qui prend la lumière de l'aube.
    g2.fillStyle(0x8a6a9a, 1);
    g2.fillEllipse(120, 328, 480, 220);
    g2.fillEllipse(420, 338, 300, 200);
    g2.fillStyle(0x4a3866, 1);
    g2.fillEllipse(120, 330, 480, 220);
    g2.fillEllipse(420, 340, 300, 200);
    g2.fillStyle(0x1e1236, 1);
    g2.fillEllipse(120, 336, 480, 220);
    g2.fillEllipse(420, 346, 300, 200);
    // Quelques herbes hautes et un petit sapin au premier plan.
    g2.fillStyle(0x16102a, 1);
    for (let x = 10; x < L; x += 7) g2.fillRect(x, 236 + (x % 3) * 2, 1, 8 + (x % 5));
    const lumieres = G.sapin(g2, 60, 236, 60);
    G.guirlande(this, lumieres, -19);

    // Lucille, de dos à nous mais tournée vers le soleil, sur la colline.
    const lucille = this.add.image(170, 228, 'lucille').setOrigin(0.5, 1).setScale(2).setDepth(-10);
    this.tweens.add({ targets: lucille, y: 227, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    G.motes(this, 0xffe066, { frequence: 200, yMin: 20, yMax: 240 });
    G.vignette(this, 0.5);
    // Une étoile filante de temps en temps (12/11/2026).
    this.time.addEvent({ delay: 3600, loop: true, startAt: 2400, callback: () => {
      const x = Phaser.Math.Between(60, L - 120), y = Phaser.Math.Between(8, 60);
      const e = this.add.rectangle(x, y, 22, 1, 0xfff3c4, 0.9).setAngle(24).setDepth(-36).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: e, x: x + 110, y: y + 48, alpha: 0, scaleX: 0.3, duration: 700, ease: 'Sine.in', onComplete: () => e.destroy() });
    } });

    // Le titre.
    const ombre = this.add.text(L / 2 + 3, 63, T.ligne1, Object.assign({}, JEU.POLICE, { fontSize: '44px', color: '#5a1020' })).setOrigin(0.5).setDepth(5);
    const titre = this.add.text(L / 2, 60, T.ligne1, Object.assign({}, JEU.POLICE, { fontSize: '44px', color: C.or })).setOrigin(0.5).setDepth(6);
    const sous = this.add.text(L / 2, 96, T.ligne2, JEU.POLICE).setOrigin(0.5).setDepth(6);
    sous.setShadow(1, 1, '#000000', 0, false, true);
    [ombre, titre, sous].forEach((t) => t.setAlpha(0));
    this.tweens.add({ targets: [ombre, titre], alpha: 1, y: '-=6', duration: 900, delay: 300, ease: 'Sine.out' });
    this.tweens.add({ targets: sous, alpha: 1, duration: 900, delay: 900 });
    // Reflet qui passe sur le titre.
    // Il n'est visible que pendant son passage (avant, il restait en attente à gauche du titre).
    const reflet = this.add.rectangle(L / 2 - 140, 60, 14, 40, 0xffffff, 0.35).setDepth(7).setAngle(20).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    this.time.addEvent({ delay: 4400, loop: true, startAt: 2900, callback: () => {
      reflet.setPosition(L / 2 - 140, 60).setAlpha(1);
      this.tweens.add({ targets: reflet, x: L / 2 + 140, duration: 1800, onComplete: () => reflet.setAlpha(0) });
    } });

    JEU.Audio.bouton(this, L - 14, 14);
    const appui = this.add.text(L / 2, 250, T.appui, JEU.POLICE).setOrigin(0.5).setDepth(6);
    appui.setShadow(1, 1, '#000000', 0, false, true);
    this.tweens.add({ targets: appui, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    this.cameras.main.fadeIn(800, 0, 0, 0);

    const demarrer = () => {
      JEU.Audio.demarrer();
      JEU.Audio.musique('niveau');
      this.pleinEcran();
      this.input.off('pointerdown', demarrer);
      this.input.keyboard.off('keydown-ENTER', demarrer);
      appui.destroy();
      this.proposerReprise();
    };
    this.input.once('pointerdown', demarrer);
    this.input.keyboard.once('keydown-ENTER', demarrer);
  }

  // Partie sauvegardée au-delà du tutoriel : « On continue ? »
  proposerReprise() {
    const s = JEU.Sauvegarde.lire();
    const n = JEU.Sauvegarde.numero(s.niveau);
    const finie = !!s.termine;
    if (!finie && (!s.niveau || n < 1 || !this.scene.manager.keys[s.niveau])) {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(550, () => this.scene.start('Tutoriel'));
      return;
    }

    const L = JEU.LARGEUR, H = JEU.HAUTEUR, TS = JEU.TEXTES.interface.sauvegarde, TI = JEU.TEXTES.interface, C = JEU.COULEURS;
    const panneau = this.add.graphics().setDepth(10);
    panneau.fillStyle(0x000000, 0.5); panneau.fillRoundedRect(L / 2 - 156, H / 2 - 16, 320, 104, 6);
    panneau.fillStyle(0x1b1430, 0.97); panneau.fillRoundedRect(L / 2 - 160, H / 2 - 20, 320, 104, 6);
    panneau.lineStyle(2, 0xffe066, 1); panneau.strokeRoundedRect(L / 2 - 160, H / 2 - 20, 320, 104, 6);
    this.add.text(L / 2, H / 2 + 2, finie ? TS.finie : TS.question.replace('{n}', String(n)), Object.assign({}, JEU.POLICE, { align: 'center', wordWrap: { width: 290 } }))
      .setOrigin(0.5).setDepth(11);
    const tactile = this.sys.game.device.input.touch;
    const rappel = (t) => (tactile ? '' : '\n(' + TI.touche.replace('{t}', t) + ')');
    const bouton = (x, libelle, cb) => {
      const fond = this.add.graphics().setDepth(11);
      fond.fillStyle(0xffffff, 0.12); fond.fillRoundedRect(x - 68, H / 2 + 26, 136, 36, 5);
      fond.lineStyle(1, 0xf4e1d2, 0.9); fond.strokeRoundedRect(x - 68, H / 2 + 26, 136, 36, 5);
      this.add.text(x, H / 2 + 44, libelle, Object.assign({}, JEU.POLICE, { color: C.or, align: 'center', lineSpacing: 2 })).setOrigin(0.5).setDepth(12);
      const zone = this.add.zone(x, H / 2 + 44, 136, 36).setInteractive().setDepth(12);
      zone.on('pointerdown', cb);
      return zone;
    };
    // Petit délai pour que le toucher de l'écran titre ne choisisse pas tout seul.
    const cible = finie ? 'Fin' : s.niveau;
    this.time.delayedCall(300, () => {
      const recommencer = () => { JEU.Sauvegarde.effacer(); JEU.vus = {}; this.scene.start('Tutoriel'); };
      bouton(L / 2 - 76, (finie ? TS.revoir : TS.continuer) + rappel('Entrée'), () => this.scene.start(cible));
      bouton(L / 2 + 76, TS.recommencer + rappel('R'), recommencer);
      this.input.keyboard.once('keydown-ENTER', () => this.scene.start(cible));
      this.input.keyboard.once('keydown-R', recommencer);
    });
  }

  // Le vrai déclencheur est la fin du toucher (js/plein-ecran.js) ; cet appel couvre les
  // navigateurs qui l'acceptent dès le début du toucher.
  pleinEcran() {
    if (this.sys.game.device.input.touch) JEU.PleinEcran.demander();
  }
};
