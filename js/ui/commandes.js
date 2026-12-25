// Commandes : boutons tactiles (le vrai support) et clavier (essais sur ordinateur).
// Disposition : 03-COMBAT-ATTAQUES-ET-POUVOIRS.md § 4 (Proposition). Chaque bouton a sa couleur.
window.JEU = window.JEU || {};

JEU.Commandes = class {
  constructor(scene) {
    this.scene = scene;
    this.noms = ['gauche', 'droite', 'saut', 'culot', 'rire', 'dodo'];
    this.etat = {};
    this.avant = {};
    this.tactile = {};
    this.noms.forEach((n) => { this.etat[n] = false; this.avant[n] = false; this.tactile[n] = false; });

    this.clavier = scene.input.keyboard.addKeys({
      gauche: 'LEFT', droite: 'RIGHT', q: 'Q', d: 'D',
      haut: 'UP', z: 'Z', espace: 'SPACE', j: 'J', k: 'K', l: 'L'
    });

    this.boutons = {};
    this.visible = scene.sys.game.device.input.touch;
    this.creerBoutons();
  }

  creerBoutons() {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, T = JEU.TEXTES.interface.boutons;
    this.ajouterBouton('gauche', 34, H - 34, 26, '<', 0xf4e1d2, '22px');
    this.ajouterBouton('droite', 98, H - 34, 26, '>', 0xf4e1d2, '22px');
    this.ajouterBouton('saut', L - 38, H - 38, 30, T.saut, 0xf4e1d2);
    this.ajouterBouton('culot', L - 40, H - 108, 24, T.culot, 0xff6a6a);
    this.ajouterBouton('rire', L - 100, H - 94, 24, T.rireGras, 0xffffff);
    this.ajouterBouton('dodo', L - 106, H - 38, 26, T.poudreDodo, 0x9fd0ff);
    this.montrer('rire', false);
    this.montrer('dodo', false);
  }

  // Affiche ou cache un bouton d'attaque (selon l'acquisition).
  montrer(nom, visible, clignoter) {
    const b = this.boutons[nom];
    b.zone.input.enabled = visible;
    b.fond.setVisible(visible && this.visible);
    b.texte.setVisible(visible && this.visible);
    // Nouveau bouton : il grossit et clignote quelques secondes, dans un anneau qui s'élargit.
    if (visible && clignoter && this.visible) {
      const s = this.scene;
      s.tweens.add({ targets: [b.fond, b.texte], alpha: { from: 1, to: 0.25 }, duration: 250, yoyo: true, repeat: 7,
        onComplete: () => { b.fond.setAlpha(1); b.texte.setAlpha(0.9); } });
      s.tweens.add({ targets: [b.fond, b.texte], scale: { from: 1, to: 1.35 }, duration: 400, yoyo: true, repeat: 4, ease: 'Sine.inOut',
        onComplete: () => { b.fond.setScale(1); b.texte.setScale(1); } });
      for (let i = 0; i < 3; i++) {
        const a = s.add.circle(b.fond.x, b.fond.y, b.fond.radius).setStrokeStyle(2, 0xffe066, 0.9).setScrollFactor(0).setDepth(99);
        s.tweens.add({ targets: a, scale: 2.2, alpha: 0, duration: 900, delay: i * 700, onComplete: () => a.destroy() });
      }
    }
  }

  ajouterBouton(nom, x, y, rayon, libelle, couleur, taille) {
    const s = this.scene;
    // Disque sombre et anneau de couleur : lisible sur les décors sombres comme sur les nuages.
    const fond = s.add.circle(x, y, rayon, 0x0e0a1c, 0.4)
      .setStrokeStyle(2, couleur, 0.9).setScrollFactor(0).setDepth(100);
    const texte = s.add.text(x, y, libelle, Object.assign({}, JEU.POLICE, { fontSize: taille || '11px' }))
      .setOrigin(0.5).setScrollFactor(0).setDepth(101).setAlpha(0.9);
    texte.setShadow(1, 1, '#000000', 0, false, true);
    const zone = s.add.zone(x, y, rayon * 2 + 14, rayon * 2 + 14)
      .setScrollFactor(0).setInteractive();

    const presser = () => { this.tactile[nom] = true; fond.setFillStyle(couleur, 0.55); fond.setScale(0.92); texte.setScale(0.92); };
    const lacher = () => { this.tactile[nom] = false; fond.setFillStyle(0x0e0a1c, 0.4); fond.setScale(1); texte.setScale(1); };
    zone.on('pointerdown', presser);
    zone.on('pointerover', (p) => { if (p.isDown) presser(); });
    zone.on('pointerup', lacher);
    zone.on('pointerout', lacher);

    fond.setVisible(this.visible); texte.setVisible(this.visible);
    this.boutons[nom] = { fond, texte, zone };
  }

  // À appeler au début de chaque update de la scène.
  miseAJour() {
    const k = this.clavier, t = this.tactile;
    this.noms.forEach((n) => { this.avant[n] = this.etat[n]; });
    this.etat.gauche = t.gauche || k.gauche.isDown || k.q.isDown;
    this.etat.droite = t.droite || k.droite.isDown || k.d.isDown;
    this.etat.saut = t.saut || k.haut.isDown || k.z.isDown || k.espace.isDown;
    this.etat.culot = t.culot || k.j.isDown;
    this.etat.rire = t.rire || k.k.isDown;
    this.etat.dodo = t.dodo || k.l.isDown;
  }

  tenu(nom) { return this.etat[nom]; }
  vientDAppuyer(nom) { return this.etat[nom] && !this.avant[nom]; }
};
