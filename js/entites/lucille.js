// Lucille : robe longue rouge, grand chapeau noir, cheveux henné, peau blanche
// (apparence donnée par Nicolas le 08/11/2026). Course, saut, Culot, vie.
window.JEU = window.JEU || {};

JEU.Lucille = class extends Phaser.Physics.Arcade.Sprite {
  // Le dessin est dans js/entites/lucille-dessin.js (refait le 25/12/2026) : vue de trois
  // quarts, 24 × 36, marche en quatre temps, respiration, saut, chute et poses d'attaque.
  static creerTextures(scene) {
    if (scene.textures.exists('lucille')) return;
    const D = JEU.LucilleDessin;
    Object.keys(D.poses).forEach((cle) => JEU.dessinerPixels(scene, cle, D.poses[cle], D.palette, { contour: JEU.CONTOUR }));
  }

  // attaques : { culot, rireGras, poudreDodo } déjà acquises.
  constructor(scene, x, y, commandes, attaques) {
    super(scene, x, y, 'lucille');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.setCollideWorldBounds(true);
    this.body.setSize(10, 30).setOffset(7, 6);
    this.setDepth(10);

    this.commandes = commandes;
    this.vieMax = 100;
    this.vie = this.vieMax;
    this.vitesse = 110;
    this.impulsionSaut = 330;
    this.impulsionDoubleSaut = 300; // second saut en l'air, un peu moins haut (demandé par Nicolas le 10/11/2026)
    this.sautsEnLAir = 1;
    this.direction = 1;
    this.invulnerableJusqua = 0;
    this.endormie = false;
    this.attaques = Object.assign({ culot: true, rireGras: false, poudreDodo: false }, attaques || {});
    this.pret = { culot: 0, rireGras: 0, poudreDodo: 0 };
    this.coupId = 0; // identifiant du coup en cours, pour ne toucher un ennemi qu'une fois par coup

    // Zone de frappe du Culot : 1 case devant Lucille, active 120 ms.
    this.hitbox = this.creerHitbox(40, 24);
    // Zone du Rire gras : 2 cases devant, en cône (approché par un rectangle), active 200 ms.
    this.hitboxRire = this.creerHitbox(80, 28);
  }

  creerHitbox(largeur, hauteur) {
    const z = this.scene.add.zone(this.x, this.y, largeur, hauteur);
    this.scene.physics.add.existing(z);
    z.body.setAllowGravity(false);
    z.body.enable = false;
    return z;
  }

  acquerir(nom) { this.attaques[nom] = true; }

  listeAttaques() { return Object.keys(this.attaques).filter((k) => this.attaques[k]); }

  update(temps) {
    const c = this.commandes, corps = this.body;
    const auSol = corps.blocked.down || corps.touching.down;

    if (this.endormie) {
      this.setVelocityX(0);
      this.setAlpha(1);
      return;
    }

    if (c.tenu('gauche')) {
      this.setVelocityX(-this.vitesse); this.direction = -1; this.setFlipX(true);
    } else if (c.tenu('droite')) {
      this.setVelocityX(this.vitesse); this.direction = 1; this.setFlipX(false);
    } else if (auSol) {
      this.setVelocityX(0);
    }

    // Atterrissage après une vraie chute : un nuage de poussière.
    if (auSol && this.enLAir && this.vitesseChute > 160) this.poussiere(6);
    this.enLAir = !auSol;
    this.vitesseChute = corps.velocity.y;
    if (auSol) this.sautsEnLAir = 1;
    if (c.vientDAppuyer('saut') && auSol) {
      this.setVelocityY(-this.impulsionSaut);
      JEU.Audio.jouer('saut');
      this.poussiere();
    } else if (c.vientDAppuyer('saut') && this.sautsEnLAir > 0) {
      // Double saut : une fois par saut, y compris après être tombée d'une marche.
      this.sautsEnLAir -= 1;
      this.setVelocityY(-this.impulsionDoubleSaut);
      JEU.Audio.jouer('double-saut');
      this.effetDoubleSaut();
    }
    // Appui court, saut bas : on coupe la montée quand le bouton est lâché.
    if (!c.tenu('saut') && corps.velocity.y < -120) this.setVelocityY(-120);

    if (c.vientDAppuyer('culot') && temps >= this.pret.culot) this.donnerCulot(temps);
    if (this.attaques.rireGras && c.vientDAppuyer('rire') && temps >= this.pret.rireGras) this.rireGras(temps);
    if (this.attaques.poudreDodo && c.vientDAppuyer('dodo') && temps >= this.pret.poudreDodo) this.lancerPoudre(temps);
    if (this.hitbox.body.enable) this.placerHitbox(this.hitbox, 22);
    if (this.hitboxRire.body.enable) this.placerHitbox(this.hitboxRire, 44);

    this.setAlpha(temps < this.invulnerableJusqua && Math.floor(temps / 80) % 2 === 0 ? 0.3 : 1);

    // Animation : pose d'attaque un court instant, saut en l'air, marche au sol quand on
    // avance, sinon repos avec un clin d'yeux de temps en temps.
    if (temps < (this.poseJusqua || 0)) this.setTexture(this.pose);
    else if (!auSol) this.setTexture(corps.velocity.y < 40 ? 'lucille-saut' : 'lucille-chute');
    else if (Math.abs(corps.velocity.x) > 10) {
      const pas = Math.floor(temps / 110);
      this.setTexture('lucille-marche' + ((pas % 4) + 1));
      // Poussière au pied qui se pose (temps 1 et 3 du pas).
      if (pas !== this.dernierPas && pas % 2 === 0) this.poussiere(1);
      this.dernierPas = pas;
    } else if (temps % 3400 < 130) this.setTexture('lucille-clin');
    else this.setTexture(Math.floor(temps / 650) % 2 === 0 ? 'lucille' : 'lucille-souffle');
  }

  poser(texture, duree) { this.pose = texture; this.poseJusqua = this.scene.time.now + duree; }

  // Double saut : un anneau doré s'ouvre sous les pieds, quelques étincelles, une vrille.
  effetDoubleSaut() {
    const s = this.scene;
    const anneau = s.add.ellipse(this.x, this.y, 10, 4).setStrokeStyle(2, 0xffe066, 0.9).setDepth(9);
    s.tweens.add({ targets: anneau, scaleX: 2.6, scaleY: 2.2, y: this.y + 4, alpha: 0, duration: 300, onComplete: () => anneau.destroy() });
    for (let i = 0; i < 6; i++) {
      const p = s.add.rectangle(this.x, this.y - 2, 2, 2, 0xfff3c4, 1).setDepth(9).setBlendMode(Phaser.BlendModes.ADD);
      const a = Math.PI * (0.15 + 0.7 * (i / 5));
      s.tweens.add({ targets: p, x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 8, alpha: 0, duration: 350, onComplete: () => p.destroy() });
    }
    s.tweens.add({ targets: this, angle: this.direction * 360, duration: 320, ease: 'Sine.out', onComplete: () => { if (!this.endormie) this.setAngle(0); } });
    // Rémanences dorées pendant la vrille.
    [0, 70, 140].forEach((d) => s.time.delayedCall(d, () => { if (this.active && !this.endormie) JEU.Fx.remanence(s, this); }));
  }

  // Petit nuage de poussière aux pieds (saut, pas).
  poussiere(n) {
    const s = this.scene;
    for (let i = 0; i < (n || 3); i++) {
      const p = s.add.rectangle(this.x + Phaser.Math.Between(-6, 6), this.y - 1, 2, 2, 0xf4e1d2, 0.6).setDepth(9);
      s.tweens.add({ targets: p, y: p.y - Phaser.Math.Between(3, 8), x: p.x - this.direction * Phaser.Math.Between(2, 8), alpha: 0,
        duration: 350, onComplete: () => p.destroy() });
    }
  }

  placerHitbox(zone, distance) {
    zone.setPosition(this.x + this.direction * distance, this.y - 16);
  }

  activerHitbox(zone, distance, duree) {
    zone.body.enable = true;
    this.placerHitbox(zone, distance);
    this.scene.time.delayedCall(duree, () => { zone.body.enable = false; });
  }

  texteDeCoup(texte, couleur, distance, echelleFinale) {
    const t = this.scene.add.text(this.x + this.direction * distance, this.y - 30, texte,
      Object.assign({}, JEU.POLICE, { color: couleur })).setOrigin(0.5).setDepth(20);
    t.setShadow(1, 1, '#000000', 0, false, true);
    this.scene.tweens.add({ targets: t, y: t.y - 10, alpha: 0, scale: echelleFinale || 1, duration: 300, onComplete: () => t.destroy() });
  }

  donnerCulot(temps) {
    this.pret.culot = temps + 400;
    this.coupId += 1;
    this.activerHitbox(this.hitbox, 22, 120);
    this.setVelocityX(this.body.velocity.x + this.direction * 40);
    this.texteDeCoup(JEU.TEXTES.interface.coups.culot, '#ffe066', 18);
    JEU.Audio.jouer('culot');
    // Trait de frappe devant elle.
    const s = this.scene;
    const trait = s.add.rectangle(this.x + this.direction * 18, this.y - 16, 14, 3, 0xffe066, 0.9).setDepth(19).setAngle(-this.direction * 25);
    s.tweens.add({ targets: trait, scaleX: 1.6, alpha: 0, duration: 120, onComplete: () => trait.destroy() });
    // Le bras part, un croissant doré fend l'air.
    this.poser('lucille-culot', 160);
    const croissant = s.add.image(this.x + this.direction * 16, this.y - 17, 'croissant').setDepth(19).setFlipX(this.direction < 0)
      .setTint(0xffe066).setBlendMode(Phaser.BlendModes.ADD).setScale(0.7, 0.8);
    s.tweens.add({ targets: croissant, x: croissant.x + this.direction * 12, scaleX: 1.2, scaleY: 1.1, alpha: 0, duration: 170, onComplete: () => croissant.destroy() });
  }

  rireGras(temps) {
    this.pret.rireGras = temps + 600;
    this.coupId += 1;
    this.activerHitbox(this.hitboxRire, 44, 200);
    this.texteDeCoup(JEU.TEXTES.interface.coups.rireGras, '#ffffff', 40, 1.8);
    JEU.Audio.jouer('rire');
    this.poser('lucille-rire', 260);
    // Lucille se penche en arrière ; une onde de rire s'élargit devant elle.
    const s = this.scene;
    this.scene.tweens.add({ targets: this, angle: -this.direction * 10, duration: 100, yoyo: true });
    for (let i = 0; i < 3; i++) {
      const c = s.add.circle(this.x + this.direction * 10, this.y - 18, 6).setStrokeStyle(2, 0xffffff, 0.8).setDepth(19);
      s.tweens.add({ targets: c, radius: 30 + i * 10, x: this.x + this.direction * (40 + i * 8), alpha: 0, duration: 260, delay: i * 60, onComplete: () => c.destroy() });
    }
  }

  // Poudre dodo (remplace le Lancer de réveil de Lucille, décision de Nicolas du 10/11/2026) :
  // une nuée de poudre lancée en cloche, qui éclate au premier contact.
  lancerPoudre(temps) {
    this.pret.poudreDodo = temps + 1200;
    this.coupId += 1;
    const p = new JEU.PoudreDodo(this.scene, this.x + this.direction * 8, this.y - 14, this.direction);
    p.id = this.coupId;
    this.scene.lancerProjectile(p);
    JEU.Audio.jouer('poudre');
    this.poser('lucille-lance', 200);
    // Le geste : Lucille se penche un peu en avant.
    this.scene.tweens.add({ targets: this, angle: this.direction * 8, duration: 90, yoyo: true });
  }

  // Sommeil très profond, presque coma : Lucille s'écroule, dort `duree` ms,
  // invulnérable ; la vie remonte à vue jusqu'à la moitié (enVie(v) à chaque pas),
  // puis « Debout ! ». cb à la fin.
  dormir(duree, cb, enVie) {
    const s = this.scene;
    this.endormie = true;
    this.setVelocity(0, 0);
    this.invulnerableJusqua = s.time.now + duree + 800;
    // Couchée sur le dos, la tête en arrière, les yeux fermés. Elle pivote autour d'un bord
    // de l'image pour reposer sur le sol au lieu de s'y enfoncer ; le décalage du corps
    // compense, il ne bouge pas.
    this.setAngle(this.direction > 0 ? -90 : 90);
    this.setTexture('lucille-clin');
    if (this.direction > 0) { this.setOrigin(0, 1); this.body.setOffset(-5, 6); }
    else { this.setOrigin(1, 1); this.body.setOffset(19, 6); }
    this.hitbox.body.enable = false;
    JEU.Audio.jouer('dodo');
    // La vie remonte pendant la sieste, avec un son qui monte ; des étoiles s'échappent.
    const moitie = Math.round(this.vieMax / 2);
    s.time.delayedCall(500, () => { if (this.active) JEU.Audio.jouer('vie'); });
    s.tweens.addCounter({ from: 0, to: moitie, duration: duree - 700, delay: 500, onUpdate: (tw) => {
      if (!this.active) return;
      this.vie = Math.round(tw.getValue());
      if (enVie) enVie(this.vie);
    } });
    const halo = s.add.image(this.x, this.y - 6, 'halo-ffe9a8-40').setBlendMode(Phaser.BlendModes.ADD).setDepth(9).setAlpha(0).setTint(0x9fb0ff);
    s.tweens.add({ targets: halo, alpha: 0.8, scale: 1.3, duration: 700, yoyo: true, repeat: Math.max(0, Math.round(duree / 1400) - 1), onComplete: () => halo.destroy() });
    for (let i = 0; i < Math.floor(duree / 250); i++) {
      s.time.delayedCall(300 + i * 250, () => {
        if (!this.active) return;
        const e = s.add.image(this.x + Phaser.Math.Between(-16, 16), this.y - 4, i % 2 ? 'etoile' : 'etincelle').setDepth(20).setTint(i % 2 ? 0xffe066 : 0x9fb0ff).setScale(0.7);
        s.tweens.add({ targets: e, y: e.y - Phaser.Math.Between(22, 44), alpha: 0, angle: 180, duration: 900, onComplete: () => e.destroy() });
      });
    }

    const zs = [];
    for (let i = 0; i < Math.floor(duree / 700); i++) {
      s.time.delayedCall(i * 700, () => {
        if (!this.active) return;
        const z = s.add.text(this.x - this.direction * 26, this.y - 16, 'z', Object.assign({}, JEU.POLICE, { color: '#9fb0ff' }))
          .setOrigin(0.5).setDepth(20);
        zs.push(z);
        s.tweens.add({ targets: z, y: z.y - 24, x: z.x - this.direction * 8, alpha: 0, scale: 1.6, duration: 900, onComplete: () => z.destroy() });
      });
    }
    const compte = s.add.text(this.x, this.y - 40, '', Object.assign({}, JEU.POLICE, { fontSize: '22px', color: '#ffe066' }))
      .setOrigin(0.5).setDepth(20);
    compte.setShadow(2, 2, '#000000', 0, false, true);
    const secondes = Math.ceil(duree / 1000);
    for (let i = 0; i < secondes; i++) {
      s.time.delayedCall(i * 1000, () => { if (compte.active) compte.setText(String(secondes - i)); });
    }
    s.time.delayedCall(duree, () => {
      compte.destroy();
      if (!this.active) return;
      this.setAngle(0);
      this.setOrigin(0.5, 1);
      this.body.setOffset(7, 6);
      this.endormie = false;
      this.vie = moitie;
      JEU.Audio.jouer('debout');
      const debout = s.add.text(this.x, this.y - 44, JEU.TEXTES.pouvoir.debout, Object.assign({}, JEU.POLICE, { fontSize: '22px', color: '#ffe066' }))
        .setOrigin(0.5).setDepth(21).setScale(0.3);
      debout.setShadow(2, 2, '#000000', 0, false, true);
      s.tweens.add({ targets: debout, scale: 1, duration: 250, ease: 'Back.out' });
      s.tweens.add({ targets: debout, y: debout.y - 14, alpha: 0, delay: 700, duration: 400, onComplete: () => debout.destroy() });
      s.cameras.main.flash(200, 255, 243, 196);
      this.poussiere(6);
      if (cb) cb();
    });
  }

  // Renvoie true si le coup a porté (pas pendant l'invulnérabilité).
  recevoirDegats(n, depuisX, temps) {
    if (temps < this.invulnerableJusqua || this.vie <= 0) return false;
    this.vie = Math.max(0, this.vie - n);
    this.invulnerableJusqua = temps + 1000;
    JEU.Audio.jouer('degats');
    const sens = this.x < depuisX ? -1 : 1;
    this.setVelocity(sens * 120, -150);
    this.scene.cameras.main.shake(120, 0.004);
    return true;
  }
};
