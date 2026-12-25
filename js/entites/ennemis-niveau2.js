// Ennemis du niveau 2, la rue : pigeon matinal, éboueur du matin, voisin qui bricole,
// supporter marseillais.
window.JEU = window.JEU || {};

JEU.creerTexturesNiveau2 = function (scene) {
  JEU.creerTexturesOiseaux(scene); // pigeon redessiné le 25/12/2026 (oiseaux-dessin.js)
  // Supporter marseillais : écharpe rayée bleu ciel et blanc tendue au-dessus de la tête
  // (deux poses : bras hauts, bras à mi-hauteur), maillot bleu ciel à bande blanche.
  const palS = { C: 0x4ab4f0, c: 0x2a8ad0, W: 0xfafafa, w: 0xd0dcec, P: 0xf0c8a8, K: 0x2b1b2f, H: 0x3a2a20, R: 0x9a2020, S: 0x1a1a1a };
  const corps = [
    '..CCCCCCCCCC..',
    '...CCWWWWCC...',
    '...CCWWWWCC...',
    '...cCCCCCCc...',
    '...cCCCCCCc...',
    '...cCCCCCCc...',
    '...cCCCCCCc...',
    '...cCCCCCCc...',
    '...WWWWWWWW...',
    '...WWWWWWWW...',
    '...WWw..wWW...',
    '...PPP..PPP...',
    '...PPP..PPP...',
    '...PPP..PPP...',
    '...CCC..CCC...',
    '...CCC..CCC...',
    '...CCC..CCC...',
    '...WWW..WWW...',
    '..SSSS..SSSS..'
  ];
  JEU.dessinerPixels(scene, 'supporter', [
    '.CWCWCWCWCWCW.',
    '.CWCWCWCWCWCW.',
    '..P........P..',
    '..P.HHHHHH.P..',
    '..P.HHHHHH.P..',
    '..P.PPPPPP.P..',
    '..P.PKPPKP.P..',
    '..C.PPRRPP.C..',
    '..CC.PRRP.CC..'
  ].concat(corps), palS, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'supporter-2', [
    '..............',
    '..............',
    '....HHHHHH....',
    'CWCWHHHHHHWCWC',
    'CWCWPPPPPPWCWC',
    '.P..PKPPKP..P.',
    '.P..PPRRPP..P.',
    '.CC..PRRP..CC.',
    '..CC.PPPP.CC..'
  ].concat(corps), palS, { contour: JEU.CONTOUR });
  // Éboueur et voisin : dessins dans js/entites/rue-dessin.js (refaits le 25/12/2026).
  ['eboueur', 'voisin'].forEach((nom) => {
    const D = JEU.DessinsRue[nom];
    Object.keys(D.poses).forEach((cle) => JEU.dessinerPixels(scene, cle, D.poses[cle], D.palette, { contour: JEU.CONTOUR }));
  });
};

// Supporter marseillais (demande de Nicolas du 12/11/2026) : maillot bleu ciel et blanc,
// écharpe tendue à bout de bras. Il crie « Espèce de Fatiguée !! », charge Lucille,
// puis reprend son souffle : c'est le moment de frapper. 2 coups, dégâts moyens.
JEU.Supporter = class extends JEU.Ennemi {
  // options.agressif : appelé par Éos, il repère Lucille de n'importe où dans la salle.
  constructor(scene, x, y, options) {
    super(scene, x, y, 'supporter', 20, 10);
    this.vue = options && options.agressif ? 600 : 150;
    this.body.setSize(8, 24).setOffset(3, 4);
    this.setDepth(5);
    this.etat = 'attente';
    this.finEtat = 0;
    this.sensCharge = 1;
    this.cri = JEU.TEXTES.interface.coups.supporterBattu;
  }

  crier() {
    const s = this.scene;
    JEU.Audio.jouer('supporter');
    if (this.bulle && this.bulle.active) this.bulle.destroy();
    const t = s.add.text(this.x, this.y - 38, JEU.TEXTES.interface.coups.supporter, Object.assign({}, JEU.POLICE, { color: '#8fd0ff' }))
      .setOrigin(0.5).setDepth(21).setScale(0.4);
    t.setStroke('#0e2a5a', 3);
    s.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.out' });
    s.tweens.add({ targets: t, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 5 });
    s.tweens.add({ targets: t, y: t.y - 10, alpha: 0, delay: 1100, duration: 350, onComplete: () => t.destroy() });
    this.bulle = t;
  }

  update(temps, cible) {
    if (!this.body) return;
    // Le cri suit le supporter, sans sortir de l'écran.
    if (this.bulle && this.bulle.active) {
      const cam = this.scene.cameras.main;
      this.bulle.x = Phaser.Math.Clamp(this.x, cam.scrollX + 64, cam.scrollX + JEU.LARGEUR - 64);
    }
    if (this.reculJusqua && temps < this.reculJusqua) return;
    const dx = cible.x - this.x;
    if (this.etat === 'attente') {
      // Il agite son écharpe sur place.
      this.setVelocityX(0);
      this.setFlipX(dx < 0);
      this.setTexture(Math.floor(temps / 260) % 2 ? 'supporter' : 'supporter-2');
      if (Math.abs(dx) < this.vue && (this.vue > 150 || Math.abs(cible.y - this.y) < 48) && !cible.endormie) {
        this.etat = 'crie'; this.finEtat = temps + 650; this.sensCharge = dx < 0 ? -1 : 1;
        this.setTexture('supporter');
        this.crier();
        this.scene.tweens.add({ targets: this, y: this.y - 4, duration: 90, yoyo: true, repeat: 2 });
      }
    } else if (this.etat === 'crie') {
      this.setVelocityX(0);
      if (temps >= this.finEtat) { this.etat = 'charge'; this.finEtat = temps + 900; }
    } else if (this.etat === 'charge') {
      this.setVelocityX(this.sensCharge * 150);
      this.setFlipX(this.sensCharge < 0);
      this.setTexture(Math.floor(temps / 90) % 2 ? 'supporter' : 'supporter-2');
      if (temps >= this.finEtat || this.body.blocked.left || this.body.blocked.right) { this.etat = 'souffle'; this.finEtat = temps + 1300; }
    } else if (this.etat === 'souffle') {
      this.setVelocityX(0);
      this.setTexture('supporter-2');
      if (temps >= this.finEtat) this.etat = 'attente';
    }
  }
};

// Pigeon matinal : vole en vagues en battant des ailes, pique vers Lucille, ailes repliées.
// 1 coup, dégâts faibles. Dessin refait le 25/12/2026 (oiseaux-dessin.js, 21 × 14).
JEU.Pigeon = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'pigeon', 10, 5);
    this.setDepth(5);
    this.y0 = y; this.x0 = x;
    this.etat = 'vol';
    this.prochainPique = 0;
    this.finPique = 0;
    this.cri = 'ROUCOU';
  }

  apresAjout() {
    super.apresAjout();
    this.body.setAllowGravity(false);
    // Corps centré dans l'image (le retournement ne le déplace pas).
    this.body.setSize(13, 8).setOffset(4, 4);
    this.sensMarche = 1;
  }

  update(temps, cible) {
    if (!this.body) return;
    const dx = cible.x - this.x;
    // Battement d'ailes : haut, milieu, bas, milieu ; ailes repliées et bec en avant pour piquer.
    if (this.etat === 'pique') {
      this.setTexture('pigeon-pique');
      this.setAngle(Phaser.Math.RadToDeg(Math.atan2(this.body.velocity.y, Math.abs(this.body.velocity.x) || 1)) * (this.flipX ? -1 : 1) * 0.7);
    } else {
      this.setTexture(['pigeon', 'pigeon-2', 'pigeon-3', 'pigeon-2'][Math.floor(temps / (this.etat === 'remonte' ? 60 : 90)) % 4]);
      this.setAngle(0);
    }
    if (this.etat === 'vol') {
      if (this.x <= this.x0 - 60) this.sensMarche = 1;
      if (this.x >= this.x0 + 60) this.sensMarche = -1;
      this.setVelocity(this.sensMarche * 60, Math.sin(temps / 150) * 40);
      this.setFlipX(this.sensMarche < 0);
      if (temps >= this.prochainPique && Math.abs(dx) < 110 && cible.y > this.y) {
        this.etat = 'pique';
        this.finPique = temps + 500;
        const v = new Phaser.Math.Vector2(dx, cible.y - 16 - this.y).normalize().scale(170);
        this.setVelocity(v.x, v.y);
        this.setFlipX(v.x < 0);
      }
    } else if (this.etat === 'pique') {
      if (temps >= this.finPique || this.body.blocked.down) { this.etat = 'remonte'; this.setVelocity(0, -120); }
    } else if (this.etat === 'remonte') {
      if (this.y <= this.y0) { this.etat = 'vol'; this.prochainPique = temps + 2200; this.setVelocityY(0); }
    }
  }
};

// Éboueur du matin : marche en poussant sa poubelle, lance un sac-poubelle en cloche.
// 3 coups, dégâts moyens. Dessin refait le 25/12/2026 (rue-dessin.js).
JEU.Eboueur = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'eboueur', 30, 10);
    // L'homme est au milieu de l'image (30 × 27), la poubelle devant lui.
    this.body.setSize(10, 26).setOffset(10, 1);
    this.setDepth(5);
    this.x0 = x;
    this.prochainLancer = 0;
    this.lanceJusqua = 0;
  }

  update(temps, cible) {
    if (!this.body) return;
    if (this.prochainLancer === 0) this.prochainLancer = temps + 1800;
    const dx = cible.x - this.x;
    if (this.body.blocked.down) this.patrouiller(40, this.x0 - 56, this.x0 + 56);
    if (temps >= this.prochainLancer && Math.abs(dx) < 220) {
      this.prochainLancer = temps + 2500;
      this.lanceJusqua = temps + 380;
      this.setFlipX(dx < 0);
      const sens = dx < 0 ? -1 : 1;
      const p = new JEU.Poubelle(this.scene, this.x + sens * 6, this.y - 25, cible.x);
      this.scene.lancerProjectileEnnemi(p);
      JEU.eclat(this.scene, this.x - sens * 4, this.y - 32, 'HOP !', '#ffa850');
    }
    // Pose : le bras levé pendant le lancer, sinon il marche (deux images).
    if (temps < this.lanceJusqua) this.setTexture('eboueur-lance');
    else if (Math.abs(this.body.velocity.x) > 5) this.setTexture(Math.floor(temps / 200) % 2 ? 'eboueur-2' : 'eboueur');
    else this.setTexture('eboueur');
  }
};

// Voisin qui bricole : immobile, sa perceuse envoie une onde au sol toutes les 4 s.
// 3 coups, dégâts moyens. Dessin refait le 25/12/2026 (rue-dessin.js) : il perce, la mèche
// tourne et crache de la poussière et des étincelles.
JEU.Voisin = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'voisin', 30, 10);
    // L'homme est au milieu de l'image (30 × 25), l'escabeau derrière, la perceuse devant.
    this.body.setSize(10, 24).setOffset(10, 1);
    this.setDepth(5);
    this.prochaineOnde = 0;
    this.enChauffe = false;
    this.perceJusqua = 0;
  }

  apresAjout() {
    super.apresAjout();
    this.setImmovable(true);
    this.body.setAllowGravity(false);
  }

  update(temps, cible) {
    if (!this.body) return;
    if (this.prochaineOnde === 0) this.prochaineOnde = temps + 2000;
    const sens = cible.x < this.x ? -1 : 1;
    this.setFlipX(sens < 0);
    if (!this.enChauffe && temps >= this.prochaineOnde - 700) {
      this.enChauffe = true;
      this.perceJusqua = this.prochaineOnde + 400;
      this.scene.tweens.add({ targets: this, x: this.x + 1, duration: 40, yoyo: true, repeat: 12 });
    }
    if (temps >= this.prochaineOnde) {
      this.prochaineOnde = temps + 4000;
      this.enChauffe = false;
      this.scene.ajouterDanger(new JEU.Onde(this.scene, this.x + sens * 12, this.y, sens, 120, 1500, this.degats));
      JEU.eclat(this.scene, this.x + sens * 14, this.y - 26, 'VRRRR', '#ffe066');
      JEU.Audio.jouer('bzzz');
    }
    // Il perce : la mèche tourne, poussière et étincelles au bout.
    if (temps < this.perceJusqua) {
      this.setTexture(Math.floor(temps / 50) % 2 ? 'voisin-perce2' : 'voisin-perce1');
      if (Math.floor(temps / 90) !== this.derniereEtincelle) {
        this.derniereEtincelle = Math.floor(temps / 90);
        const s = this.scene, bx = this.x + sens * 14, by = this.y - 12;
        const p = s.add.rectangle(bx, by, 1, 1, Math.random() < 0.5 ? 0xffe066 : 0xd8d0c0, 1).setDepth(6);
        s.tweens.add({ targets: p, x: bx + sens * Phaser.Math.Between(3, 10), y: by + Phaser.Math.Between(-6, 4), alpha: 0,
          duration: 300, onComplete: () => p.destroy() });
      }
    } else this.setTexture('voisin');
  }
};
