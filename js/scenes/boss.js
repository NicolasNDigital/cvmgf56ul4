// Niveau 5 : le palais d'Éos. Une arène, Éos en deux phases, Morphée en phase 2,
// le paquet cadeau suspendu au-dessus du trône, ouvert à la victoire : la Couette lestée.
// Perdre ramène au début du combat (phase 1).
window.JEU = window.JEU || {};

JEU.BarreBoss = class {
  constructor(scene) {
    this.scene = scene;
    this.largeur = 180; this.hauteur = 7;
    this.x = (JEU.LARGEUR - this.largeur) / 2; this.y = 19;
    this.couleur = 0xc0202a;
    this.libelle = scene.add.text(JEU.LARGEUR / 2, 7, JEU.TEXTES.interface.barreDuBoss, Object.assign({}, JEU.POLICE, { color: '#ffe066' }))
      .setOrigin(0.5, 0).setScrollFactor(0).setDepth(101);
    this.libelle.setShadow(1, 1, '#000000', 0, false, true);
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(100);
    this.max = 200;
    this.dessiner(200);
  }

  dessiner(vie) {
    const g = this.g, part = Phaser.Math.Clamp(vie / this.max, 0, 1);
    const x = this.x, y = this.y, w = this.largeur, h = this.hauteur;
    g.clear();
    g.fillStyle(0x0e0a1c, 0.75);
    g.fillRoundedRect(x - 3, y - 3, w + 6, h + 6, 4);
    g.fillStyle(0x2a1a10, 1);
    g.fillRoundedRect(x, y, w, h, 3);
    const plein = Math.round(w * part);
    if (plein > 0) {
      g.fillStyle(this.couleur, 1);
      g.fillRoundedRect(x, y, plein, h, 3);
      g.fillStyle(0xffffff, 0.35);
      g.fillRoundedRect(x + 1, y + 1, Math.max(1, plein - 2), 2, 1);
    }
    g.lineStyle(1, 0xffe066, 0.9);
    g.strokeRoundedRect(x - 0.5, y - 0.5, w + 1, h + 1, 3);
  }

  phase2(max) { this.couleur = 0xffe066; this.max = max; this.dessiner(max); }
};

JEU.SceneBoss = class extends JEU.SceneNiveau {
  constructor() { super('Boss'); }

  carte() {
    return [
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '................................',
      '...####.............####........',
      '................................',
      '....L...................X.......',
      '################################',
      '################################',
      '################################',
      '################################',
      '################################',
      '################################'
    ];
  }

  decor() {
    // La photo du cadeau se charge dès l'entrée dans le palais, pour être prête à la victoire.
    JEU.Evenement.prechargerPhoto();
    return 'palais';
  }
  musique() { return 'boss'; }
  attaquesForcees() { return JEU.bossDirect ? { rireGras: true, poudreDodo: true } : {}; }

  creerElement(ch, x, bas) {
    if (ch === 'X') { this.eos = this.ajouterEnnemi(new JEU.Eos(this, x, bas)); return true; }
    return false;
  }

  auDebut() {
    JEU.vus = JEU.vus || {};
    const T = JEU.TEXTES.boss, L = JEU.LARGEUR, H = JEU.HAUTEUR;
    // Le grand soleil derrière le trône : halo, rayons qui tournent, disque.
    this.soleil = JEU.Gfx.soleil(this, 456, 110, 110, '#ffe9a8', 1, { profondeur: -34, disque: 30, alpha: 1 });
    this.rayons = JEU.Gfx.rayons(this, 456, 110, 130, 0xffe066, 1, -33);
    this.add.image(456, 176, 'trone').setOrigin(0.5, 1).setDepth(-1);
    // Le paquet dans sa cage de lumière.
    this.paquet = this.add.image(456, 72, 'paquet').setDepth(2);
    this.tweens.add({ targets: this.paquet, y: 68, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.cage = this.add.graphics().setDepth(3);
    this.cage.lineStyle(1, 0xfff3c4, 0.85);
    for (let i = 0; i < 7; i++) this.cage.lineBetween(436 + i * 7, 48, 436 + i * 7, 94);
    this.cage.strokeRect(434, 48, 44, 46);
    this.cage.lineStyle(2, 0xffe066, 1);
    this.cage.strokeRect(432, 46, 48, 50);
    this.cage.lineBetween(456, 30, 456, 46);
    this.lueurCage = this.add.image(456, 71, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setScale(1.6).setAlpha(0.8);
    this.tweens.add({ targets: this.lueurCage, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
    // La nuit que Morphée apporte en phase 2 (invisible pour l'instant) et ses étoiles.
    this.nuit = this.add.rectangle(L / 2, H / 2, L, H, 0x0e0a2c, 0).setScrollFactor(0).setDepth(80);
    this.etoiles = [];
    const r = JEU.Gfx.alea(9);
    for (let i = 0; i < 45; i++) {
      const e = this.add.image(Math.floor(r(L + 40)), Math.floor(r(96)), r() < 0.2 ? 'etoile' : 'px')
        .setScrollFactor(0.1).setDepth(81).setAlpha(0).setScale(r(0.6, 1));
      e.alphaCible = r(0.4, 0.9);
      this.etoiles.push(e);
    }

    this.morphee = this.ajouterObjet(new JEU.Morphee(this, -30, 150));
    this.barreBoss = new JEU.BarreBoss(this);
    this.afficherBandeau(JEU.TEXTES.interface.niveaux[4]);

    const demarrer = () => this.eos.commencer(this.time.now);
    if (!JEU.vus.entree) {
      JEU.vus.entree = true;
      this.cartes(T.entree.map((l) => ({ qui: l.qui, texte: l.texte })), demarrer);
    } else {
      this.time.delayedCall(800, demarrer);
    }
  }

  // Les supporters marseillais présents dans la salle.
  supporters() { return this.ennemis.getChildren().filter((e) => e.active && e instanceof JEU.Supporter); }

  // Appel d'Éos : deux supporters entrent par les côtés, dans un nuage de fumée bleue.
  appelerSupporters() {
    [24, this.largeurMonde - 24].forEach((x, i) => {
      this.time.delayedCall(i * 500, () => {
        if (this.fini || this.eos.etat === 'morte' || this.eos.etat === 'bascule') return;
        const u = this.ajouterEnnemi(new JEU.Supporter(this, x, JEU.Fond.SOL, { agressif: true }));
        u.setAlpha(0);
        this.tweens.add({ targets: u, alpha: 1, duration: 250 });
        for (let k = 0; k < 5; k++) {
          const f = this.add.circle(x + Phaser.Math.Between(-8, 8), JEU.Fond.SOL - Phaser.Math.Between(4, 24), 4, k % 2 ? 0x8fd0ff : 0xffffff, 0.8).setDepth(12);
          this.tweens.add({ targets: f, radius: 14, y: f.y - 16, alpha: 0, duration: 500 + k * 60, onComplete: () => f.destroy() });
        }
      });
    });
  }

  apresPause(ms) {
    if (this.eos) this.eos.decaler(ms);
    if (this.morphee) this.morphee.decaler(ms);
  }

  pendantUpdate() {
    // Oreiller de Morphée : un réveil qui arrive sur Lucille quand elle est tout près de lui.
    if (!this.morphee.actif) return;
    const l = this.lucille, m = this.morphee;
    if (Phaser.Math.Distance.Between(l.x, l.y, m.x, m.y) > 44) return;
    this.projectilesEnnemis.getChildren().slice().forEach((r) => {
      if (r.pose || r.explose) return;
      if (Phaser.Math.Distance.Between(r.x, r.y, l.x, l.y - 16) < 30) m.oreiller(r);
    });
  }

  // Lever de soleil : le fond jaunit, un rayon descend sur la position de Lucille 1 s après.
  leverDeSoleil(x) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR;
    const voile = this.add.rectangle(L / 2, H / 2, L, H, 0xffe066, 0).setScrollFactor(0).setDepth(90);
    this.tweens.add({ targets: voile, fillAlpha: 0.25, duration: 500, yoyo: true, onComplete: () => voile.destroy() });
    this.tweens.add({ targets: this.rayons, alpha: 0.5, duration: 400, yoyo: true });
    const repere = this.add.rectangle(x, 88, 2, 176, 0xffe066, 0.5).setDepth(4);
    this.tweens.add({ targets: repere, alpha: 0.1, duration: 150, yoyo: true, repeat: 2 });
    this.time.delayedCall(1000, () => {
      repere.destroy();
      const rayon = this.add.rectangle(x, 88, 16, 176, 0xfff3c4, 0.9).setDepth(4);
      const halo = this.add.rectangle(x, 88, 40, 176, 0xffe066, 0.3).setDepth(4).setBlendMode(Phaser.BlendModes.ADD);
      this.creerDanger(x, 88, 14, 176, 15, 400);
      this.tweens.add({ targets: [rayon, halo], alpha: 0, scaleX: 0.2, delay: 300, duration: 300, onComplete: () => { rayon.destroy(); halo.destroy(); } });
    });
  }

  // Fin de la phase 1 : Éos tombe à genoux, la nuit tombe sur la salle, elle se relève, Morphée arrive.
  bascule() {
    const T = JEU.TEXTES.boss, eos = this.eos;
    eos.annulerSignal();
    this.supporters().forEach((u) => u.destroy());
    this.dangers.clear(true, true);
    this.projectilesEnnemis.clear(true, true);
    this.tweens.add({ targets: this.nuit, fillAlpha: 0.7, duration: 600 });
    this.tweens.add({ targets: eos, angle: eos.flipX ? -50 : 50, duration: 500 });
    JEU.Audio.jouer('bascule');
    this.cameras.main.shake(300, 0.003);

    this.time.delayedCall(1400, () => {
      this.tweens.add({ targets: eos, angle: 0, duration: 400 });
      eos.phase = 2;
      // Phase 2 plus longue et plus dure (demande de Nicolas du 12/11/2026) : 300 points ;
      // 250 depuis le 25/12/2026 (« trop dur, il faut réduire la difficulté d'un cran »).
      eos.vie = 250;
      eos.vieMax = 250;
      this.barreBoss.phase2(250);
      const suite = () => {
        this.tweens.add({ targets: this.morphee, x: 60, duration: 1200, ease: 'Sine.out' });
        // Morphée amène la nuit : le soleil pâlit, les étoiles s'allument.
        this.tweens.add({ targets: this.soleil.halo, alpha: 0.35, duration: 1500 });
        this.tweens.add({ targets: this.rayons, alpha: 0.06, duration: 1500 });
        this.etoiles.forEach((e, i) => {
          this.tweens.add({ targets: e, alpha: e.alphaCible, duration: 800, delay: 200 + i * 25, onComplete: () => {
            this.tweens.add({ targets: e, alpha: e.alphaCible * 0.3, duration: 700 + (i % 5) * 300, yoyo: true, repeat: -1 });
          } });
        });
        this.time.delayedCall(1300, () => {
          const reprendre = () => {
            this.tweens.add({ targets: this.nuit, fillAlpha: 0.45, duration: 500 });
            this.pouvoirDisponible = true;
            this.barre.pouvoir(true);
            eos.commencer(this.time.now);
            this.morphee.activer(this.time.now);
          };
          if (!JEU.vus.morphee) {
            JEU.vus.morphee = true;
            this.cartes(T.morphee.map((l) => ({ qui: l.qui, texte: l.texte })), reprendre);
          } else reprendre();
        });
      };
      if (!JEU.vus.bascule) {
        JEU.vus.bascule = true;
        this.cartes([{ qui: T.bascule.qui, texte: T.bascule.texte }], suite);
      } else suite();
    });
  }

  // Éos à zéro en phase 2 : elle s'effondre, le soleil se couche, le paquet descend
  // jusqu'à Lucille ; après deux répliques, Lucille l'ouvre : la Couette lestée apparaît.
  // C'est ici que le cadeau est révélé.
  victoire() {
    const T = JEU.TEXTES.victoire, eos = this.eos, cam = this.cameras.main;
    this.fini = true;
    eos.annulerSignal();
    this.lucille.setVelocity(0, 0);
    this.lucille.setAlpha(1);
    this.dangers.clear(true, true);
    this.projectilesEnnemis.clear(true, true);
    this.supporters().forEach((u) => u.destroy());
    this.physics.pause();
    JEU.Audio.musique(null);
    JEU.Audio.jouer('victoire');

    // Les boutons disparaissent le temps de la scène.
    Object.keys(this.commandes.boutons).forEach((k) => { const b = this.commandes.boutons[k]; b.fond.setVisible(false); b.texte.setVisible(false); b.zone.input.enabled = false; });
    eos.setTint(0x8c8c99);
    eos.coq.setTint(0x8c8c99);
    this.tweens.add({ targets: eos, angle: 90, y: eos.y - 6, duration: 800 });
    this.tweens.add({ targets: [this.soleil.halo, this.soleil.disque], y: 230, alpha: 0.15, duration: 2500 });
    this.tweens.add({ targets: this.rayons, alpha: 0, duration: 1500 });
    this.tweens.add({ targets: this.nuit, fillAlpha: 0.7, duration: 2000 });
    this.tweens.add({ targets: [this.cage, this.lueurCage], alpha: 0, duration: 1000, delay: 800 });

    const lx = this.lucille.x, ly = this.lucille.y - 48;
    this.tweens.killTweensOf(this.paquet);
    this.tweens.add({ targets: this.paquet, x: lx, y: ly, duration: 2200, delay: 1200, ease: 'Sine.inOut' });
    // La caméra s'approche de Lucille et du paquet.
    this.time.delayedCall(1200, () => { cam.stopFollow(); cam.pan(lx, ly + 10, 2000, 'Sine.easeInOut'); cam.zoomTo(1.8, 2000, 'Sine.easeInOut'); });
    const lueur = this.add.image(lx, ly, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setAlpha(0).setScale(2);
    this.tweens.add({ targets: lueur, alpha: 0.9, duration: 800, delay: 3000 });

    // La caméra recule ; Éos cède, Morphée invite Lucille à ouvrir son paquet. C'est elle qui
    // l'ouvre, d'un toucher : la révélation est dans js/ui/evenement.js (12/11/2026).
    this.time.delayedCall(3800, () => {
      cam.zoomTo(1, 700, 'Sine.easeInOut');
      cam.pan(cam.midPoint.x, JEU.HAUTEUR / 2, 700, 'Sine.easeInOut');
    });
    this.time.delayedCall(4700, () => {
      this.carteUI.afficherSuite(T.dialogue.map((l) => ({ qui: l.qui, texte: l.texte })), () => {
        this.paquet.setVisible(false);
        lueur.setVisible(false);
        JEU.Evenement.cadeau(this, () => {
          JEU.Sauvegarde.modifier({ termine: true, attaques: this.lucille.listeAttaques() });
          cam.fadeOut(1200, 0, 0, 0);
          this.time.delayedCall(1300, () => this.scene.start('Fin'));
        });
      });
    });
  }
};
