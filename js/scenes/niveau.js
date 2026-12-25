// Scène de base d'un niveau : carte en caractères, Lucille, ennemis, dangers, porte,
// barre de vie, commandes, cartes de texte, pause, pouvoir spécial, reprise au début
// du niveau, sauvegarde, fond en parallaxe. Les niveaux héritent et précisent carte(), decor(), etc.
window.JEU = window.JEU || {};

// Couleur de fond de la caméra par ambiance (derrière le ciel dessiné dans js/graphismes.js).
JEU.DECORS = {
  nuit: { fond: 0x1b1430 },
  chambre: { fond: 0x2a1f3d },
  couloir: { fond: 0x3a2a4a },
  rue: { fond: 0x3b4a6b },
  nuages: { fond: 0x6a7fb5 },
  antichambre: { fond: 0x8fb0e0 },
  palais: { fond: 0xf5c87a }
};

// Objets des récompenses : la bulle « HA HA » du Rire gras.
JEU.creerTexturesRecompenses = function (scene) {
  JEU.dessinerPixels(scene, 'bulle-haha', [
    '....WWWWWWWWWWWWWW....',
    '..WWWWWWWWWWWWWWWWWW..',
    '.WWWWWWWWWWWWWWWWWWWW.',
    'WWK.KW.K.WWWK.KW.K.WWW',
    'WWK.KWK.KWWWK.KWK.KWWW',
    'WWKKKWKKKWWWKKKWKKKWWW',
    'WWK.KWK.KWWWK.KWK.KWWW',
    'WWK.KWK.KWWWK.KWK.KWWW',
    '.WWWWWWWWWWWWWWWWWWWW.',
    '..WWWWWWWWWWWWWWWWWW..',
    '....WWWWWWWWWWWWWW....',
    '......WW..............',
    '.....WW...............',
    '....W.................'
  ], { W: 0xfafafa, K: 0x1b1430 }, { contour: JEU.CONTOUR });
};

JEU.SceneNiveau = class extends Phaser.Scene {
  constructor(cle) { super(cle); this.cle = cle; }

  // À préciser dans les niveaux.
  carte() { return []; }
  decor() { return 'nuit'; }
  suivant() { return null; }
  porteOuverteAuDepart() { return true; }
  aDesTrous() { return false; }
  attaquesForcees() { return {}; }
  recompense() { return null; }
  musique() { return 'niveau'; }
  auDebut() {}
  pendantUpdate() {}
  aLaFin(cb) { cb(); }
  creerElement() { return false; }

  create() {
    const T = JEU.TUILE, nomDecor = this.decor(), d = JEU.DECORS[nomDecor];
    JEU.Gfx.textures(this);
    JEU.Fx.textures(this);
    JEU.Lucille.creerTextures(this);
    JEU.ReveilSauteur.creerTextures(this);
    JEU.creerTexturesBebe(this); // avant le niveau 4, qui reprend le même bébé
    JEU.RayonDeSoleil.creerTextures(this);
    JEU.creerTexturesDecor(this, nomDecor);
    JEU.creerTexturesProjectiles(this);
    JEU.creerTexturesRecompenses(this);
    JEU.creerTexturesNiveau2(this);
    JEU.creerTexturesNiveau3(this);
    JEU.creerTexturesNiveau4(this);
    JEU.creerTexturesBoss(this);

    this.fini = false;
    this.enPause = false;
    this.pouvoirDisponible = true;
    this.recompenseApparue = false;
    this.dernierSol = null;
    if (this.cle !== 'Test') JEU.Sauvegarde.modifier({ niveau: this.cle });
    const attaques = {};
    (JEU.Sauvegarde.lire().attaques || []).forEach((k) => { attaques[k] = true; });
    Object.assign(attaques, this.attaquesForcees());

    const carte = this.carte();
    const largeur = carte[0].length * T, hauteur = carte.length * T;
    this.physics.world.setBounds(0, 0, largeur, hauteur);
    this.physics.world.setBoundsCollision(true, true, true, !this.aDesTrous());
    this.cameras.main.setBounds(0, 0, largeur, hauteur);
    this.cameras.main.setBackgroundColor(d.fond);
    this.largeurMonde = largeur; this.hauteurMonde = hauteur;

    // Le décor : ciel, couches en parallaxe, lumières, particules ; puis la vignette.
    this.fond = JEU.Fond.creer(this, nomDecor);
    JEU.Fx.premierPlan(this, nomDecor, this.fond);
    JEU.Gfx.vignette(this);
    JEU.Fx.profondeur(this);
    this.grille = carte;

    this.sols = this.physics.add.staticGroup();
    this.ennemis = this.physics.add.group({ collideWorldBounds: true });
    this.dangers = this.physics.add.group({ allowGravity: false, immovable: true });
    this.projectiles = this.physics.add.group();
    this.projectilesEnnemis = this.physics.add.group();
    // Barrières (grilles, murs de pleurs) : elles n'arrêtent que Lucille. Dormeurs : les bébés,
    // qu'on ne frappe pas et que la Poudre dodo endort.
    this.barrieres = this.physics.add.staticGroup();
    this.dormeurs = this.physics.add.group({ allowGravity: false, immovable: true });
    this.objets = [];
    this.commandes = new JEU.Commandes(this);
    this.carteUI = new JEU.Carte(this);

    let depart = { x: 40, y: hauteur - 16 };
    let porte = null;
    const differes = [];
    carte.forEach((ligne, j) => {
      for (let i = 0; i < ligne.length; i++) {
        const ch = ligne[i], x = i * T + T / 2, bas = (j + 1) * T;
        if (ch === '.') continue;
        if (ch === '#') {
          const dessous = j > 0 && carte[j - 1][i] === '#';
          // Corps physique seulement : le sol visible est peint d'un seul tenant (js/sol.js).
          this.sols.create(x, j * T + T / 2, nomDecor + (dessous ? '-tuile-pleine' : '-tuile')).setVisible(false);
          // Ombre portée sous les plateformes en l'air.
          const enLAir = j < carte.length - 1 && carte[j + 1][i] !== '#';
          if (enLAir && !dessous) this.add.rectangle(x, (j + 1) * T + 2, T, 4, 0x000000, 0.25).setDepth(-1);
        } else if (ch === 'L') depart = { x, y: bas };
        else if (ch === 'P') porte = { x, y: bas };
        else differes.push({ ch, x, bas, i, j });
      }
    });

    JEU.Sol.dessiner(this, nomDecor, carte);

    this.lucille = new JEU.Lucille(this, depart.x, depart.y, this.commandes, attaques);
    this.barre = new JEU.BarreDeVie(this, this.lucille.vieMax);
    this.lucille.ombre = this.add.image(depart.x, depart.y, 'ombre').setDepth(0.5);
    this.commandes.montrer('rire', !!this.lucille.attaques.rireGras);
    this.commandes.montrer('dodo', !!this.lucille.attaques.poudreDodo);

    differes.forEach((e) => {
      if (this.creerElement(e.ch, e.x, e.bas, e.i, e.j)) return;
      if (e.ch === 'R') this.ajouterEnnemi(new JEU.ReveilSauteur(this, e.x, e.bas));
      else if (e.ch === 'T') this.ajouterEnnemi(new JEU.ReveilSauteur(this, e.x, e.bas, { immobile: true }));
      // Bébé qui pleure (à la place de la cafetière depuis le 25/12/2026).
      else if (e.ch === 'C' || e.ch === 'c') this.ajouterDormeur(new JEU.BebeQuiPleure(this, e.x, e.bas));
      else if (e.ch === 'Y') this.ajouterDanger(new JEU.RayonDeSoleil(this, e.x, e.x + 10 * T, e.bas - 6));
    });

    this.physics.add.collider(this.lucille, this.sols);
    this.physics.add.collider(this.lucille, this.barrieres);
    this.physics.add.overlap(this.projectiles, this.dormeurs, (p, b) => { if (!b.endormi) p.exploser(); });
    const pasDeCoup = (hb, b) => b.pasDeCoup(this.lucille.coupId);
    this.physics.add.overlap(this.lucille.hitbox, this.dormeurs, pasDeCoup);
    this.physics.add.overlap(this.lucille.hitboxRire, this.dormeurs, pasDeCoup);
    // Un ennemi avec ySol (Éos) ne heurte que le sol : il traverse les plateformes en l'air.
    this.physics.add.collider(this.ennemis, this.sols, null, (e, t) => !e.ySol || t.y - JEU.TUILE / 2 >= e.ySol - 1);
    this.physics.add.overlap(this.lucille.hitbox, this.ennemis, (hb, e) => e.frapper(10, this.lucille.coupId));
    this.physics.add.overlap(this.lucille.hitboxRire, this.ennemis, (hb, e) => {
      if (e.dernierCoup === this.lucille.coupId) return;
      e.reculer(this.lucille.direction);
      e.frapper(8, this.lucille.coupId);
    });
    this.physics.add.overlap(this.projectiles, this.ennemis, (p, e) => { e.frapper(p.degats, p.id); p.exploser(); });
    this.physics.add.collider(this.projectiles, this.sols, (p) => p.exploser());
    this.physics.add.overlap(this.lucille, this.projectilesEnnemis, (l, p) => {
      this.blesserLucille(p.degats, p.x);
      if (p.toucher) p.toucher(); else p.exploser();
    });
    this.physics.add.collider(this.projectilesEnnemis, this.sols, (p) => p.exploser());
    this.physics.add.overlap(this.lucille, this.ennemis, (l, e) => this.blesserLucille(e.degats, e.x));
    this.physics.add.overlap(this.lucille, this.dangers, (l, d2) => this.blesserLucille(d2.degats, d2.x));

    if (porte) {
      this.porteOuverte = this.porteOuverteAuDepart();
      this.porteLueur = this.add.image(porte.x, porte.y - 16, 'halo-ffe9a8-40').setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(0).setAlpha(this.porteOuverte ? 0.7 : 0);
      this.tweens.add({ targets: this.porteLueur, scale: 1.15, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.porteImage = this.add.image(porte.x, porte.y, this.porteOuverte ? 'porte-ouverte' : 'porte-fermee')
        .setOrigin(0.5, 1).setDepth(1);
      const zone = this.add.zone(porte.x, porte.y - 16, 12, 32);
      this.physics.add.existing(zone, true);
      this.physics.add.overlap(this.lucille, zone, () => {
        if (this.porteOuverte) { this.terminer(); return; }
        // Porte fermée : un rappel, pas plus d'une fois toutes les 5 s.
        if (this.time.now < (this.rappelPorte || 0) || this.recompenseApparue) return;
        this.rappelPorte = this.time.now + 5000;
        this.afficherPancarte(porte.x - 40, porte.y - 44, JEU.TEXTES.interface.porteFermee, 3000);
      });
      this.porte = porte;
    }

    this.cameras.main.startFollow(this.lucille, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(80, 60);
    // Ouverture en iris sur Lucille.
    this.cameras.main.fadeIn(150, 14, 10, 28);
    JEU.Fx.iris(this, true, Phaser.Math.Clamp(depart.x, 40, JEU.LARGEUR - 40), Math.min(depart.y - 16, JEU.HAUTEUR - 40), 650);

    this.creerBoutonPause();
    JEU.Audio.bouton(this, JEU.LARGEUR - 40, 14);
    this.input.on('pointerdown', () => JEU.Audio.demarrer());
    JEU.Audio.musique(this.musique());
    this.auDebut();
  }

  // Haut du premier sol sous le point (x, y), ou null au-dessus d'un trou.
  solSous(x, y) {
    const T = JEU.TUILE, g = this.grille, i = Math.floor(x / T);
    for (let j = Math.max(0, Math.floor((y - 2) / T)); j < g.length; j++) if (g[j][i] === '#') return j * T;
    return null;
  }

  // Ombre portée au sol : plus petite et plus pâle quand on est haut.
  placerOmbre(o, x, y) {
    const sol = this.solSous(x, y);
    if (sol === null) { o.setVisible(false); return; }
    const h = Phaser.Math.Clamp((sol - y) / 110, 0, 1);
    o.setVisible(true).setPosition(x, sol + 1).setScale(1 - h * 0.55).setAlpha(1 - h * 0.6);
  }

  update(temps) {
    if (this.fond) this.fond.update();
    if (this.lucille.visible) this.placerOmbre(this.lucille.ombre, this.lucille.x, this.lucille.y);
    else this.lucille.ombre.setVisible(false);
    this.ennemis.getChildren().forEach((e) => { if (e.ombre) this.placerOmbre(e.ombre, e.x, e.y); });
    if (this.fini || this.enPause) return;
    this.commandes.miseAJour();
    this.lucille.update(temps);
    this.ennemis.getChildren().forEach((e) => e.update(temps, this.lucille));
    this.dangers.getChildren().forEach((d) => { if (d.update) d.update(temps); });
    this.dormeurs.getChildren().forEach((b) => b.update(temps, this.lucille));
    this.objets.forEach((o) => o.update(temps, this.lucille));
    this.surveillerChutes();
    this.surveillerRecompense();
    this.pendantUpdate(temps);
  }

  ajouterObjet(o) { this.objets.push(o); return o; }
  lancerProjectile(p) { this.projectiles.add(p); p.apresAjout(); return p; }
  lancerProjectileEnnemi(p) { this.projectilesEnnemis.add(p); p.apresAjout(); return p; }

  // Trous : tomber coûte 20 et remet Lucille sur la dernière position au sol.
  surveillerChutes() {
    const l = this.lucille;
    if (l.body.blocked.down && !l.endormie) this.dernierSol = { x: l.x, y: l.y };
    if (l.y > this.hauteurMonde + 40) {
      const retour = this.dernierSol || { x: 40, y: this.hauteurMonde - 16 };
      l.setPosition(retour.x, retour.y - 2);
      l.setVelocity(0, 0);
      JEU.Audio.jouer('tomber');
      this.cameras.main.flash(200, 255, 255, 255);
      l.invulnerableJusqua = 0;
      this.blesserLucille(20, retour.x + 1);
      if (l.vie > 0) l.invulnerableJusqua = this.time.now + 1500;
    }
    // Ce qui tombe dans les trous disparaît.
    this.ennemis.getChildren().slice().forEach((e) => { if (e.y > this.hauteurMonde + 60) e.destroy(); });
    this.projectiles.getChildren().slice().forEach((p) => { if (p.y > this.hauteurMonde + 60) p.destroy(); });
    this.projectilesEnnemis.getChildren().slice().forEach((p) => { if (p.y > this.hauteurMonde + 60) p.destroy(); });
  }

  // Tous les monstres battus : la récompense apparaît devant la porte ; la ramasser
  // affiche l'écran d'explication, donne l'attaque et ouvre la porte.
  surveillerRecompense() {
    const r = this.recompense();
    if (!r || this.recompenseApparue || !this.porte) return;
    if (this.ennemis.countActive(true) > 0) return;
    this.recompenseApparue = true;
    if (this.lucille.attaques[r.attaque]) { this.ouvrirPorte(); return; }
    const x = this.porte.x - 30, y = this.porte.y - 24;
    const lueur = this.add.image(x, y, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setAlpha(0.9);
    const objet = this.add.image(x, y, r.dessin).setDepth(2);
    this.tweens.add({ targets: [objet, lueur], y: y - 6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: lueur, scale: 1.3, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const etincelles = this.add.particles(x, y, 'etincelle', {
      x: { min: -14, max: 14 }, y: { min: -14, max: 14 }, lifespan: 700, speedY: { min: -20, max: -5 },
      scale: { start: 0.8, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 180, tint: 0xfff3c4, blendMode: Phaser.BlendModes.ADD
    }).setDepth(3);
    const zone = this.add.zone(x, y, 24, 32);
    this.physics.add.existing(zone, true);
    const chevauchement = this.physics.add.overlap(this.lucille, zone, () => {
      chevauchement.destroy(); zone.destroy(); objet.destroy(); lueur.destroy(); etincelles.destroy();
      JEU.Audio.jouer('ramasser');
      this.cameras.main.flash(250, 255, 240, 180);
      // Un vrai événement : « Bravo Lucille ! » (js/ui/evenement.js).
      this.lucille.setVelocity(0, 0);
      this.mettreEnPause();
      JEU.Evenement.nouvelleAttaque(this, { nom: r.texte.nom, texte: r.texte.texte, dessin: r.dessin, demo: r.attaque }, () => {
        this.reprendre();
        this.lucille.acquerir(r.attaque);
        JEU.Sauvegarde.modifier({ attaques: this.lucille.listeAttaques() });
        this.commandes.montrer(r.bouton, true, true);
        this.ouvrirPorte();
      });
    });
  }

  ajouterEnnemi(e) {
    this.ennemis.add(e);
    if (e.apresAjout) e.apresAjout();
    e.ombre = this.add.image(e.x, e.y, 'ombre').setDepth(0.5);
    e.once('destroy', () => e.ombre.destroy());
    return e;
  }
  ajouterDormeur(b) { this.dormeurs.add(b); if (b.apresAjout) b.apresAjout(); return b; }
  ajouterDanger(d) { this.dangers.add(d); if (d.apresAjout) d.apresAjout(); return d; }

  // Zone de dégâts temporaire (jet de vapeur, onde...).
  creerDanger(x, y, largeur, hauteur, degats, duree) {
    const z = this.add.zone(x, y, largeur, hauteur);
    this.physics.add.existing(z);
    this.dangers.add(z);
    z.body.setAllowGravity(false);
    z.degats = degats;
    this.time.delayedCall(duree, () => z.destroy());
    return z;
  }

  // Zone invisible qui déclenche cb une seule fois quand Lucille la touche.
  creerDeclencheur(x, y, largeur, hauteur, cb) {
    const z = this.add.zone(x, y, largeur, hauteur);
    this.physics.add.existing(z, true);
    const chevauchement = this.physics.add.overlap(this.lucille, z, () => {
      chevauchement.destroy(); z.destroy(); cb();
    });
    return z;
  }

  blesserLucille(n, depuisX) {
    if (this.fini || this.enPause) return;
    if (!this.lucille.recevoirDegats(n, depuisX, this.time.now)) return;
    this.barre.dessiner(this.lucille.vie);
    // Éclair rouge sur les bords.
    const L = JEU.LARGEUR, H = JEU.HAUTEUR;
    const v = this.add.rectangle(L / 2, H / 2, L, H, 0xc0202a, 0.25).setScrollFactor(0).setDepth(88);
    this.tweens.add({ targets: v, alpha: 0, duration: 250, onComplete: () => v.destroy() });
    if (this.lucille.vie <= 0) this.vieAZero();
  }

  vieAZero() {
    this.mettreEnPause();
    const T = JEU.TEXTES.pouvoir;
    if (this.pouvoirDisponible) {
      // Un gros événement : le nom du pouvoir lettre par lettre (js/ui/evenement.js),
      // puis la sieste, pendant laquelle la barre de vie se remplit à vue.
      const premiere = !JEU.Sauvegarde.lire().pouvoirExplique;
      JEU.Evenement.pouvoir(this, premiere, () => {
        JEU.Sauvegarde.modifier({ pouvoirExplique: true });
        this.pouvoirDisponible = false;
        this.barre.pouvoir(false);
        this.reprendre();
        this.barre.briller(premiere ? 3000 : 2000);
        this.lucille.dormir(premiere ? 3000 : 2000, () => this.barre.dessiner(this.lucille.vie), (v) => this.barre.dessiner(v));
      });
    } else {
      this.carteUI.afficher({ texte: T.consomme, sombre: true }, () => this.perdre());
    }
  }

  perdre() {
    if (this.fini) return;
    this.fini = true;
    this.afficherMessage(JEU.TEXTES.interface.reprise, 0);
    this.cameras.main.fadeOut(900, 14, 10, 28);
    this.time.delayedCall(1400, () => this.scene.restart());
  }

  terminer() {
    if (this.fini) return;
    this.fini = true;
    this.lucille.setVelocity(0, 0);
    this.aLaFin(() => {
      const suivant = this.suivant();
      if (suivant && this.scene.manager.keys[suivant]) {
        // Fermeture en iris sur Lucille, puis le niveau suivant.
        const cam = this.cameras.main;
        JEU.Fx.iris(this, false, this.lucille.x - cam.scrollX, this.lucille.y - 16 - cam.scrollY, 600);
        this.time.delayedCall(750, () => this.scene.start(suivant));
      } else {
        this.afficherMessage(JEU.TEXTES.interface.finProvisoire, 0);
        this.time.delayedCall(2500, () => this.scene.start('Titre'));
      }
    });
  }

  ouvrirPorte() {
    this.porteOuverte = true;
    JEU.Audio.jouer('porte');
    if (this.porteImage) {
      this.porteImage.setTexture('porte-ouverte');
      this.tweens.add({ targets: this.porteImage, alpha: { from: 0.4, to: 1 }, duration: 300, yoyo: true, repeat: 2 });
      if (this.porteLueur) this.tweens.add({ targets: this.porteLueur, alpha: 0.7, duration: 800 });
    }
  }

  // Tout effacer et revenir au titre, qui enchaîne sur le tutoriel.
  recommencerJeu() {
    this.fini = true;
    JEU.Sauvegarde.effacer();
    JEU.vus = {};
    JEU.Audio.musique(null);
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(550, () => this.scene.start('Titre'));
  }

  mettreEnPause() {
    if (this.enPause) return;
    this.enPause = true;
    this.pauseDepuis = this.time.now;
    this.physics.pause();
  }

  reprendre() {
    if (!this.enPause) return;
    this.enPause = false;
    this.physics.resume();
    this.apresPause(this.time.now - this.pauseDepuis);
  }

  // Les scènes qui ont des minuteries propres (le boss) décalent leurs échéances.
  apresPause() {}

  soignerLucille(n) {
    this.lucille.vie = Math.min(this.lucille.vieMax, this.lucille.vie + n);
    this.barre.dessiner(this.lucille.vie);
  }

  // Message affiché une seule fois par session (consignes du boss).
  premiereFois(cle, texte) {
    JEU.vus = JEU.vus || {};
    if (JEU.vus[cle]) return;
    JEU.vus[cle] = true;
    this.afficherMessage(texte, 2500);
  }

  creerBoutonPause() {
    const L = JEU.LARGEUR;
    const tactile = this.commandes.visible;
    const fond = this.add.circle(L - 14, 14, 9, 0x0e0a1c, 0.4).setStrokeStyle(1, 0xf4e1d2, 0.8)
      .setScrollFactor(0).setDepth(100);
    this.add.text(L - 14, 14, 'II', JEU.POLICE).setOrigin(0.5).setScrollFactor(0).setDepth(101);
    const zone = this.add.zone(L - 14, 14, 28, 28).setScrollFactor(0).setInteractive();
    const basculer = () => {
      if (this.fini || this.carteUI.active || this.lucille.endormie) return;
      this.mettreEnPause();
      const TI = JEU.TEXTES.interface;
      const libelle = TI.recommencerJeu + (tactile ? '' : ' (' + TI.touche.replace('{t}', 'R') + ')');
      this.carteUI.afficher({ texte: TI.pause, boutons: [{ texte: libelle, touche: 'R', action: () => this.recommencerJeu() }] }, () => this.reprendre());
    };
    zone.on('pointerdown', basculer);
    this.input.keyboard.on('keydown-ESC', basculer);
    fond.setData('zone', zone);
  }

  // Cartes d'histoire ou de dialogue, jeu en pause pendant l'affichage.
  cartes(liste, cb) {
    this.mettreEnPause();
    this.carteUI.afficherSuite(liste, () => { this.reprendre(); if (cb) cb(); });
  }

  // Message centré, fixé à la caméra ; duree 0 = reste affiché.
  afficherMessage(texte, duree) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR;
    const t = this.add.text(L / 2, H / 2, texte, Object.assign({}, JEU.POLICE, { align: 'center', wordWrap: { width: L - 80 } }))
      .setOrigin(0.5).setScrollFactor(0).setDepth(201);
    const fond = this.add.graphics().setScrollFactor(0).setDepth(200);
    fond.fillStyle(0x0e0a1c, 0.75);
    fond.fillRect(0, H / 2 - t.height / 2 - 8, L, t.height + 16);
    fond.fillStyle(0xffe066, 1);
    fond.fillRect(0, H / 2 - t.height / 2 - 8, L, 1);
    fond.fillRect(0, H / 2 + t.height / 2 + 7, L, 1);
    if (duree > 0) {
      this.tweens.add({ targets: [fond, t], alpha: 0, delay: duree, duration: 400,
        onComplete: () => { fond.destroy(); t.destroy(); } });
    }
  }

  // Nom du niveau. « Niveau 2 : la rue » s'affiche en grand : le numéro en petites lettres
  // dorées, le nom du lieu en grand, un trait d'or qui se déploie ; le tout glisse et s'efface.
  // Un texte sans « : » garde le petit bandeau.
  afficherBandeau(texte) {
    const L = JEU.LARGEUR;
    const parties = texte.split(' : ');
    if (parties.length === 2) {
      const y = 70, objets = [];
      const bande = this.add.rectangle(L / 2, y + 4, L, 58, 0x0e0a1c, 0.55).setScrollFactor(0).setDepth(200).setScale(1, 0);
      const petit = this.add.text(L / 2, y - 16, parties[0].toUpperCase().split('').join(' '), Object.assign({}, JEU.POLICE, { color: '#ffe066' }))
        .setOrigin(0.5).setScrollFactor(0).setDepth(201).setAlpha(0);
      const grand = this.add.text(L / 2 - 40, y + 6, parties[1], Object.assign({}, JEU.POLICE, { fontSize: '33px', color: '#f4e1d2' }))
        .setOrigin(0.5).setScrollFactor(0).setDepth(201).setAlpha(0);
      grand.setShadow(2, 2, '#5a1a1a', 0, false, true);
      const trait = this.add.rectangle(L / 2, y + 27, Math.max(120, grand.width + 40), 2, 0xffe066, 1).setScrollFactor(0).setDepth(201).setScale(0, 1);
      const losange = this.add.image(L / 2, y + 27, 'etincelle').setScrollFactor(0).setDepth(202).setTint(0xffe066).setScale(0);
      objets.push(bande, petit, grand, trait, losange);
      this.tweens.add({ targets: bande, scaleY: 1, duration: 250, delay: 350 });
      this.tweens.add({ targets: petit, alpha: 1, duration: 300, delay: 500 });
      this.tweens.add({ targets: grand, alpha: 1, x: L / 2, duration: 450, delay: 600, ease: 'Sine.out' });
      this.tweens.add({ targets: trait, scaleX: 1, duration: 500, delay: 800, ease: 'Sine.out' });
      this.tweens.add({ targets: losange, scale: 1, angle: 180, duration: 500, delay: 1000, ease: 'Back.out' });
      this.tweens.add({ targets: [petit, grand, trait, losange], alpha: 0, delay: 2900, duration: 500 });
      this.tweens.add({ targets: grand, x: L / 2 + 40, delay: 2900, duration: 500, ease: 'Sine.in' });
      this.tweens.add({ targets: bande, scaleY: 0, delay: 3200, duration: 250, onComplete: () => objets.forEach((o) => o.destroy()) });
      return;
    }
    const t = this.add.text(L / 2, 44, texte, Object.assign({}, JEU.POLICE, { color: '#ffe066' }))
      .setOrigin(0.5).setScrollFactor(0).setDepth(201).setAlpha(0);
    t.setShadow(1, 1, '#000000', 0, false, true);
    const fond = this.add.graphics().setScrollFactor(0).setDepth(200).setAlpha(0);
    fond.fillStyle(0x0e0a1c, 0.7);
    fond.fillRect(L / 2 - t.width / 2 - 16, 34, t.width + 32, 20);
    fond.fillStyle(0xffe066, 1);
    fond.fillRect(L / 2 - t.width / 2 - 16, 34, t.width + 32, 1);
    fond.fillRect(L / 2 - t.width / 2 - 16, 53, t.width + 32, 1);
    this.tweens.add({ targets: [t, fond], alpha: 1, duration: 400, delay: 300 });
    this.tweens.add({ targets: [t, fond], alpha: 0, delay: 2600, duration: 600, onComplete: () => { t.destroy(); fond.destroy(); } });
  }

  // Pancarte posée dans le décor (tutoriel, Morphée), qui s'efface après quelques secondes.
  afficherPancarte(x, y, texte, duree) {
    const t = this.add.text(x, y, texte, Object.assign({}, JEU.POLICE, { align: 'center', lineSpacing: 4, wordWrap: { width: 180 } }))
      .setOrigin(0.5, 1).setDepth(50);
    const fond = this.add.graphics().setDepth(49);
    fond.fillStyle(0x0e0a1c, 0.8);
    fond.fillRoundedRect(x - t.width / 2 - 6, y - t.height - 5, t.width + 12, t.height + 10, 4);
    fond.lineStyle(1, 0xf4e1d2, 0.6);
    fond.strokeRoundedRect(x - t.width / 2 - 6, y - t.height - 5, t.width + 12, t.height + 10, 4);
    fond.fillStyle(0x0e0a1c, 0.8);
    fond.fillTriangle(x - 4, y + 5, x + 4, y + 5, x, y + 9);
    this.tweens.add({ targets: [t, fond], alpha: 0, delay: duree || 5000, duration: 500,
      onComplete: () => { t.destroy(); fond.destroy(); } });
  }
};
