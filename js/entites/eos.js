// Éos, déesse du réveil : le boss, en deux phases (04-BOSS-FINAL-EOS.md).
// Phase 1 : Cri du Coq, Lever de soleil, Bond. Phase 2 : Lancer de réveil, Cri du Coq, Réveil général.
window.JEU = window.JEU || {};

JEU.creerTexturesBoss = function (scene) {
  // Éos : dessin dans js/entites/eos-dessin.js (refait le 25/12/2026), à sa vraie taille.
  Object.keys(JEU.EosDessin.poses).forEach((cle) =>
    JEU.dessinerPixels(scene, cle, JEU.EosDessin.poses[cle], JEU.EosDessin.palette, { contour: JEU.CONTOUR }));
  JEU.dessinerPixels(scene, 'cri', [
    '.....JJJJ.....',
    '...JJjjjjJJ...',
    '..JjjWWWWjjJ..',
    '.JjjWW..WWjjJ.',
    '.JjWW....WWjJ.',
    'JjjW......WjjJ',
    'JjWW......WWjJ',
    'JjW...JJ...WjJ',
    'JjW..JjjJ..WjJ',
    'JjW..JjjJ..WjJ',
    'JjW..JjjJ..WjJ',
    'JjW...JJ...WjJ',
    'JjWW......WWjJ',
    'JjjW......WjjJ',
    '.JjWW....WWjJ.',
    '.JjjWW..WWjjJ.',
    '..JjjWWWWjjJ..',
    '...JJjjjjJJ...',
    '.....JJJJ.....',
    '......JJ......'
  ], { J: 0xffe066, j: 0xfff3c4, W: 0xffffff });
  JEU.dessinerPixels(scene, 'trone', [
    '.JJ................JJ.',
    'JjOJ..............JjOJ',
    'JjOOJ............JjOOJ',
    '.JjOOJJJJJJJJJJJJjOOJ.',
    '..JjjjjjjjjjjjjjjjOJ..',
    '..JjRRRRRRRRRRRRRRdJ..',
    '..JjRrRRRRRRRRRRrRdJ..',
    '..JjRRRRRRJJRRRRRRdJ..',
    '..JjRRRRJjJJjJRRRRdJ..',
    '..JjRRRJJJjjJJJRRRdJ..',
    '..JjRRRJJJjjJJJRRRdJ..',
    '..JjRRRRJjJJjJRRRRdJ..',
    '..JjRRRRRRJJRRRRRRdJ..',
    '..JjRrRRRRRRRRRRrRdJ..',
    '..JjRRRRRRRRRRRRRRdJ..',
    '..JjRRRRRRRRRRRRRRdJ..',
    '..JjRrRRRRRRRRRRrRdJ..',
    '..JjRRRRRRRRRRRRRRdJ..',
    '..JjddddddddddddddOJ..',
    '..JOOOOOOOOOOOOOOOOJ..',
    '.JJJJJJJJJJJJJJJJJJJJ.',
    '.JjRRRRRRRRRRRRRRRRdJ.',
    '.JjRrRRRRRRRRRRRRrRdJ.',
    '.JjRRRRRRRRRRRRRRRRdJ.',
    '.JjddddddddddddddddOJ.',
    '.JOOOOOOOOOOOOOOOOOOJ.',
    '.JJJJJJJJJJJJJJJJJJJJ.',
    '.Jj................jJ.',
    '.Jj................jJ.',
    '.JO................OJ.',
    '.JO................OJ.',
    '.JJ................JJ.'
  ], { J: 0xffe066, j: 0xfff3c4, O: 0xb8801e, R: 0x8e1620, r: 0xc0202a, d: 0x5e0e16 }, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'couette', [
    '..RRRRRRRRRRRRRRRRRRRRRRRRRRRR..',
    '.RRrRRRRrRRRRrRRRRrRRRRrRRRRrRR.',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRrRRRRrRRRRrRRRRrRRRRrRRRRrRR',
    'RrRRRRRRRRRRRRRRRRRRRRRRRRRRRRrR',
    'RRRRRRRRrRRRRrRRRRrRRRRrRRRRRRRR',
    'RRRRrRRRRRRRRRRRRRRRRRRRRRRRrRRR',
    'RRRRRRRRRRRRrRRRRrRRRRrRRRRRRRRR',
    'RrRRRRrRRRRRRRRRRRRRRRRRRrRRRRrR',
    'RRRRRRRRRRRRRRRRrRRRRrRRRRRRRRRR',
    'RRRRrRRRRrRRRRrRRRRRRRRRRrRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.'
  ], { R: 0x8e1620, r: 0xc0202a, W: 0xf4e1d2 }, { contour: JEU.CONTOUR });
  // Le paquet cadeau, tel qu'Éos l'a volé : boîte rouge, ruban doré, nœud. La couette
  // reste cachée dedans jusqu'à la victoire.
  if (!scene.textures.exists('paquet')) {
    const lignes = [
      '.......J....J.......',
      '......JJJ..JJJ......',
      '.....JJ.JJJJ.JJ.....',
      '.....JJ.JjjJ.JJ.....',
      '......JJJjjJJJ......',
      '........JJJJ........'
    ];
    for (let y = 6; y < 22; y++) {
      let l = '';
      for (let x = 0; x < 20; x++) {
        let c = '.';
        if (x >= 1 && x <= 18) {
          c = (x <= 4 || y <= 9) ? 'r' : 'R';
          if (x >= 16 || y >= 19) c = 'D';
          if (y === 10) c = 'D';
          if (x >= 8 && x <= 11) c = 'J';
          if (y >= 13 && y <= 15) c = 'J';
          if (x >= 8 && x <= 11 && y >= 13 && y <= 15) c = 'j';
          if (c === 'J' && (x === 8 || y === 13)) c = 'j';
        }
        l += c;
      }
      lignes.push(l);
    }
    JEU.dessinerPixels(scene, 'paquet', lignes, { R: 0xc0202a, r: 0xd94050, D: 0x8e1620, J: 0xffe066, j: 0xfff3c4 }, { contour: JEU.CONTOUR });
  }
  JEU.dessinerPixels(scene, 'morphee', [
    '.......mMMMMM.......',
    '.....mMMMMMMMMn.....',
    '....mMMsMMMMMMMn....',
    '....mMPPPPPPPPMn....',
    '....mMPBBPPBBPMn....',
    '....mMPPPPPPPPMn....',
    '.....MPPpWWpPPn.....',
    '......MMMMMMMn......',
    '....mMMMMMMMMMMn....',
    '...mMMMMsMMMMMMMn...',
    '..mMMMMMMMMMMsMMMn..',
    '..mMMsMMMMMMMMMMMn..',
    '.PmMMMMMMMsMMMMMMnP.',
    '..mMMMMMMMMMMMMMMn..',
    '...mMMMsMMMMMMsMn...',
    '...mMMMMMMMMMMMMn...',
    '....mMMMMMsMMMMn....',
    '....mMMMMMMMMMMn....',
    '.....nMMMMMMMMn.....',
    '....ccNNNNNNNNNN....',
    '..ccNNNNNNNNNNNNNN..',
    '.cNNNNNNNNNNNNNNNNN.',
    'cNNNNNNNNNNNNNNNNNNN',
    '.NNNNNNNNNNNNNNNNNN.',
    '...NNNNNNNNNNNNNN...',
    '.....NNNNNNNNNN.....'
  ], { M: 0x2b3a7a, m: 0x4458a8, n: 0x1c2658, P: 0xdcd6f0, p: 0xb8b0d8, B: 0x1b1430, W: 0xffffff, s: 0xffe066, N: 0x8fa3e0, c: 0xc8d4f5 }, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'bulle-reve', [
    '...BBBBBB...',
    '.BBbbbbbbBB.',
    'BBbbWWbbbbBB',
    'BbbWWbbbbbbB',
    'BbbbbbbbbbbB',
    'BbbbbbbbbbbB',
    'BbbbbbbbbbbB',
    'BbbbbbbbbbbB',
    'BBbbbbbbbbBB',
    '.BBbbbbbbBB.',
    '...BBBBBB...',
    '.....BB.....'
  ], { B: 0x8fa3e0, b: 0xc8d4f5, W: 0xffffff });
  JEU.dessinerPixels(scene, 'oreiller', [
    '.WWWWWWWWWWWW.',
    'WWwwwwwwwwwwWW',
    'WwwwwwwwwwwwwW',
    'WwwwwwwwwwwwwW',
    'WwwwwwwwwwwwwW',
    'WwwwwwwwwwwwwW',
    'WWwwwwwwwwwwWW',
    '.WWWWWWWWWWWW.'
  ], { W: 0xdcd6f0, w: 0xf4f0ff }, { contour: JEU.CONTOUR });
};

JEU.Eos = class extends JEU.Ennemi {
  constructor(scene, x, y) {
    super(scene, x, y, 'eos', 200, 0);
    // Dessinée à sa vraie taille depuis le 25/12/2026 (34 × 56, échelle 1 ; avant, un dessin de
    // 20 × 38 agrandi 1,5 fois). Corps inchangé à l'écran : 22 × 54, pieds au bas du dessin.
    this.body.setSize(22, 54).setOffset(6, 2);
    this.setDepth(6);
    this.vieMax = 200;
    this.phase = 1;
    this.etat = 'attente';     // attente, repos, prepare, attaque, etourdie, bascule, morte
    this.prochaineAction = 0;
    this.derniereAttaque = null;
    this.etourdieJusqua = 0;
    this.x0 = x;
    // Éos ne heurte que le sol (haut du sol = y d'apparition) : les plateformes ne la bloquent plus (10/11/2026).
    this.ySol = y;
    this.coq = scene.add.image(x - 14, y - 40, 'coq').setScale(0.7).setDepth(7);
    // Aura dorée qui respire derrière elle (12/11/2026).
    this.aura = scene.add.image(x, y - 30, 'halo-ffe9a8-40').setBlendMode(Phaser.BlendModes.ADD).setDepth(5).setScale(1.5).setAlpha(0.55);
    scene.tweens.add({ targets: this.aura, scale: 1.8, alpha: 0.35, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.reveilsPoses = [];
  }

  apresAjout() { super.apresAjout(); }
  reculer() {}

  commencer(temps) { this.etat = 'repos'; this.prochaineAction = temps + 1500; }

  decaler(ms) { this.prochaineAction += ms; this.etourdieJusqua += ms; }

  frapper(degats, idCoup) {
    if (idCoup === this.dernierCoup || this.etat === 'attente' || this.etat === 'bascule' || this.etat === 'morte') return;
    this.dernierCoup = idCoup;
    // Endormie par Morphée, elle prend des dégâts multipliés par 1,5 (c'était 2 jusqu'au 12/11/2026).
    // Endormie par le sable : dégâts × 1,75 (× 2 jusqu'au 12/11/2026, × 1,5 jusqu'au 25/12/2026).
    const d = this.etat === 'etourdie' ? Math.round(degats * 1.75) : degats;
    this.vie = Math.max(0, this.vie - d);
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => { if (this.active && this.etat !== 'etourdie') this.clearTint(); });
    this.scene.barreBoss.dessiner(this.vie);
    if (this.vie === 0) {
      this.setTexture('eos-dort');
      if (this.phase === 1) { this.etat = 'bascule'; this.setVelocity(0, 0); this.scene.bascule(); }
      else { this.etat = 'morte'; this.setVelocity(0, 0); this.scene.victoire(); }
    }
  }

  // Sable du sommeil de Morphée : Éos bâille et s'arrête, dégâts doublés.
  endormir(temps, duree) {
    if (this.etat === 'bascule' || this.etat === 'morte' || this.etat === 'attente') return false;
    this.annulerSignal();
    this.etat = 'etourdie';
    this.etourdieJusqua = temps + duree;
    this.setVelocityX(0);
    this.setTint(0x9fb0ff);
    JEU.eclat(this.scene, this.x, this.y - 66, 'Aaah...', '#9fb0ff');
    JEU.Audio.jouer('sable');
    return true;
  }

  annulerSignal() {
    if (this.signal) { this.signal.remove(false); this.signal = null; }
    this.setScale(1, 1);
    this.coq.setScale(0.7);
  }

  update(temps, cible) {
    if (!this.body) return;
    // Le coq est perché sur l'épaule de derrière, sur les cheveux (25/12/2026 ; devant, il
    // cachait le visage du nouveau dessin).
    this.coq.setPosition(this.x + (this.flipX ? 14 : -14), this.y - 40);
    this.coq.setFlipX(this.flipX);
    this.aura.setPosition(this.x, this.y - 30).setVisible(this.etat !== 'morte');
    this.animer(temps);
    if (this.etat === 'attente' || this.etat === 'bascule' || this.etat === 'morte') return;
    this.setFlipX(cible.x < this.x);

    if (this.etat === 'etourdie') {
      if (temps >= this.etourdieJusqua) { this.etat = 'repos'; this.clearTint(); this.prochaineAction = temps + 800; }
      return;
    }
    if (this.etat === 'repos') {
      if (this.body.blocked.down) this.marcher(cible);
      if (temps >= this.prochaineAction) this.choisirAttaque(temps, cible);
    }
  }

  // Pose du dessin (25/12/2026) : yeux fermés quand elle dort ou tombe, bras levé et bouche
  // ouverte quand elle prépare une attaque, marche en quatre temps, sinon elle respire.
  animer(temps) {
    let cle;
    if (this.etat === 'etourdie' || this.etat === 'bascule' || this.etat === 'morte') cle = 'eos-dort';
    else if (this.etat === 'prepare' && this.derniereAttaque !== 'soleil' && this.derniereAttaque !== 'bond') cle = 'eos-bras';
    else if (this.body.blocked.down && Math.abs(this.body.velocity.x) > 5) cle = 'eos-marche' + ((Math.floor(temps / 130) % 4) + 1);
    else if (temps % 4200 < 140) cle = 'eos-clin';
    else cle = Math.floor(temps / 700) % 2 ? 'eos-souffle' : 'eos';
    if (this.texture.key !== cle) this.setTexture(cle);
  }

  // Entre deux attaques, Éos avance vers Lucille d'un pas de reine et s'arrête à bonne distance
  // (60 à 110 px) ; trop près, elle recule. Plus vite en phase 2.
  marcher(cible) {
    const dx = cible.x - this.x, d = Math.abs(dx), sens = dx < 0 ? -1 : 1;
    const vitesse = this.phase === 1 ? 45 : 65;
    let vx = 0;
    if (d > 110) vx = sens * vitesse;
    else if (d < 60) vx = -sens * vitesse * 0.8;
    const L = this.scene.largeurMonde;
    if ((vx < 0 && this.x < 40) || (vx > 0 && this.x > L - 40)) vx = 0;
    this.setVelocityX(vx);
    // Petit balancement quand elle marche.
    this.setAngle(vx ? Math.sin(this.scene.time.now / 120) * 1.5 : 0);
  }

  choisirAttaque(temps, cible) {
    this.setVelocityX(0);
    this.setAngle(0);
    const liste = this.phase === 1 ? ['cri', 'soleil', 'bond'] : ['lancer', 'lancer', 'cri', 'general', 'appel'];
    let choix;
    for (let i = 0; i < 10; i++) {
      choix = Phaser.Utils.Array.GetRandom(liste);
      if (choix === this.derniereAttaque && choix === 'cri') continue;
      if (choix === 'general' && this.reveilsPoses.filter((r) => r.active).length === 0) continue;
      if (choix === 'bond' && Math.abs(cible.x - this.x) < 40) continue;
      if (choix === 'appel' && (this.derniereAttaque === 'appel' || this.scene.supporters().length >= 2)) continue;
      break;
    }
    this.derniereAttaque = choix;
    this.etat = 'prepare';
    const s = this.scene;
    const lancer = (delai, fn) => { this.signal = s.time.delayedCall(delai, () => { this.signal = null; if (this.etat === 'prepare') fn(); }); };

    if (choix === 'cri') {
      // Signal 1,5 s : Éos lève la tête, le coq gonfle.
      s.tweens.add({ targets: this.coq, scale: 1.3, duration: 1400 });
      s.premiereFois('criDuCoq', JEU.TEXTES.boss.criDuCoq);
      lancer(1500, () => this.criDuCoq(temps));
    } else if (choix === 'soleil') {
      s.leverDeSoleil(cible.x);
      JEU.Audio.jouer('soleil');
      lancer(1000, () => this.finir(temps, 3000));
    } else if (choix === 'bond') {
      s.tweens.add({ targets: this, scaleY: 0.8, duration: 700 });
      lancer(800, () => this.bond(temps, cible));
    } else if (choix === 'lancer') {
      this.setTint(0xffe066);
      lancer(1000, () => this.lancerReveils(temps, cible));
    } else if (choix === 'appel') {
      // Éos appelle des supporters marseillais (demande de Nicolas du 12/11/2026).
      this.setTint(0x8fd0ff);
      JEU.eclat(s, this.x, this.y - 70, JEU.TEXTES.boss.appel, '#8fd0ff');
      JEU.Audio.jouer('cocorico');
      lancer(1000, () => { s.appelerSupporters(); this.finir(temps, 2500); });
    } else if (choix === 'general') {
      this.setTint(0xffffff);
      s.tweens.add({ targets: this, scaleX: 1.13, duration: 300, yoyo: true, repeat: 1 });
      lancer(1000, () => this.reveilGeneral(temps));
    }
  }

  finir(temps, delai) {
    this.etat = 'repos';
    this.clearTint();
    this.setScale(1, 1);
    this.coq.setScale(0.7);
    // En phase 2, elle enchaîne plus vite (12/11/2026 : × 0,75 ; adouci le 25/12/2026 : × 0,85).
    this.prochaineAction = temps + (this.phase === 2 ? Math.round(delai * 0.85) : delai);
  }

  criDuCoq(temps) {
    const s = this.scene;
    JEU.eclat(s, this.x, this.y - 70, 'COCORICO !', '#ffe066');
    JEU.Audio.jouer('cocorico');
    s.cameras.main.shake(300, 0.004);
    [-1, 1].forEach((sens) => {
      const o = new JEU.Onde(s, this.x + sens * 14, this.y, sens, 240, 2600, this.phase === 2 ? 35 : 25); // 40 et 30 jusqu'au 25/12/2026
      o.setTexture('cri');
      s.ajouterDanger(o);
    });
    this.finir(temps, 3500);
  }

  bond(temps, cible) {
    const dx = cible.x - this.x;
    this.setScale(1, 1);
    this.setVelocity(Phaser.Math.Clamp(dx / 0.6, -260, 260), -340);
    this.etat = 'attaque';
    const s = this.scene;
    const attendre = () => {
      if (!this.active) return;
      if (this.body.blocked.down && this.body.velocity.y >= 0) {
        s.cameras.main.shake(200, 0.004);
        JEU.Audio.jouer('onde');
        [-1, 1].forEach((sens) => s.ajouterDanger(new JEU.Onde(s, this.x + sens * 12, this.y, sens, 120, 500, 15)));
        this.finir(s.time.now, 3000);
      } else {
        s.time.delayedCall(50, attendre);
      }
    };
    s.time.delayedCall(150, attendre);
  }

  lancerReveils(temps, cible) {
    const s = this.scene, n = Math.random() < 0.5 ? 3 : 2; // 1 ou 3 jusqu'au 12/11/2026
    for (let i = 0; i < n; i++) {
      s.time.delayedCall(i * 400, () => {
        if (!this.active || this.etat === 'bascule' || this.etat === 'morte') return;
        const r = new JEU.ReveilEos(s, this.x, this.y - 45, s.lucille.x + Phaser.Math.Between(-20, 20));
        s.lancerProjectileEnnemi(r);
        JEU.Audio.jouer('lancer');
        this.reveilsPoses.push(r);
      });
    }
    this.finir(temps, 2500 + n * 400);
  }

  reveilGeneral(temps) {
    const s = this.scene;
    JEU.eclat(s, this.x, this.y - 70, 'CLAP', '#ffffff');
    JEU.Audio.jouer('pof');
    this.reveilsPoses.filter((r) => r.active).forEach((r) => r.exploserVraiment());
    this.reveilsPoses = [];
    this.finir(temps, 3000);
  }

  mourir() {}
};

// Réveil lancé par Éos : atterrit, reste posé et sonne ; explose au contact de Lucille
// ou quand Éos frappe des mains (Réveil général). Dégâts 20.
JEU.ReveilEos = class extends JEU.ProjectileEnnemi {
  constructor(scene, x, y, cibleX) {
    super(scene, x, y, 'reveil', 25); // 20 jusqu'au 12/11/2026, 30 jusqu'au 25/12/2026
    this.cibleX = cibleX;
    this.pose = false;
  }

  apresAjout() {
    const dx = this.cibleX - this.x;
    this.setVelocity(Phaser.Math.Clamp(dx / 0.8, -240, 240), -280);
    this.setAngularVelocity(dx < 0 ? -300 : 300);
  }

  // Contact avec le sol : se pose au lieu d'exploser (un mur en vol est ignoré).
  exploser() {
    if (this.explose || this.pose || !this.body) return;
    if (!this.body.blocked.down) return;
    this.pose = true;
    this.setVelocity(0, 0);
    this.setAngularVelocity(0);
    this.setAngle(0);
    this.body.setAllowGravity(false);
    this.setImmovable(true);
    this.scene.tweens.add({ targets: this, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: -1 });
    this.scene.time.delayedCall(8000, () => { if (this.active) this.exploserVraiment(); });
  }

  // Contact avec Lucille.
  toucher() { this.exploserVraiment(); }

  exploserVraiment() {
    if (this.explose) return;
    this.explose = true;
    JEU.eclat(this.scene, this.x, this.y - 8, JEU.TEXTES.interface.coups.reveil, '#ffe066');
    JEU.Audio.jouer('dring');
    this.scene.creerDanger(this.x, this.y - 6, 40, 20, this.degats, 250);
    this.destroy();
  }
};
