// Tutoriel : la chambre. Quatre cartes d'histoire, puis se déplacer, sauter,
// donner un coup de Culot au réveil qui sonne devant la porte.
// Mise en scène : Lucille dort, le paquet scintille au pied du sapin ; un rayon entre par la
// fenêtre, le soulève, puis l'emporte. On ne sait pas ce qu'il contient.
window.JEU = window.JEU || {};

JEU.SceneTutoriel = class extends JEU.SceneNiveau {
  constructor() { super('Tutoriel'); }

  carte() {
    return [
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '.............##...............',
      '...L...1.....##....2..T....P..',
      '##############################',
      '##############################',
      '##############################',
      '##############################',
      '##############################',
      '##############################'
    ];
  }

  decor() { return 'chambre'; }
  suivant() { return 'Niveau1'; }
  porteOuverteAuDepart() { return false; }

  creerElement(ch, x, bas) {
    const T = JEU.TEXTES.tutoriel;
    if (ch === '1') {
      this.creerDeclencheur(x, bas - 16, 16, 32, () => this.afficherPancarte(x + 40, bas - 40, T.deplacer, 5000));
      return true;
    }
    if (ch === '2') {
      this.creerDeclencheur(x, bas - 16, 16, 32, () => this.afficherPancarte(x + 30, bas - 44, T.culot, 6000));
      return true;
    }
    return false;
  }

  auDebut() {
    const SOL = 176;
    // Le lit (redessiné le 29/11/2026) : tête et pied de lit en bois tourné, matelas, oreiller,
    // couverture ordinaire à carreaux bleu pâle ; une table de nuit et sa lampe allumée.
    JEU.SceneTutoriel.texturesChambre(this);
    this.add.image(8, SOL, 'lit').setOrigin(0, 1).setDepth(0);
    this.add.image(84, SOL, 'table-de-nuit').setOrigin(0, 1).setDepth(0);
    const lampe = this.add.image(92, SOL - 18, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setDepth(0).setAlpha(0.55).setScale(1.6);
    this.tweens.add({ targets: lampe, alpha: 0.7, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.lucille.setVisible(false);
    const dormeuse = this.add.image(54, SOL - 16, 'lucille-clin').setOrigin(0.5, 1).setAngle(-90).setDepth(1);
    const couverture = this.add.image(53, SOL - 10, 'drap-lit').setOrigin(0.5, 1).setDepth(2);
    // Des « Z » qui montent pendant qu'elle dort.
    const zs = this.time.addEvent({ delay: 900, loop: true, callback: () => {
      const z = this.add.text(30, SOL - 34, 'z', Object.assign({}, JEU.POLICE, { color: '#9fb0ff' })).setOrigin(0.5).setDepth(3);
      this.tweens.add({ targets: z, y: z.y - 26, x: z.x - 8, alpha: 0, scale: 1.5, duration: 1400, onComplete: () => z.destroy() });
    } });

    // Le paquet, au pied du sapin, qui brille doucement.
    const paquet = this.add.image(326, SOL - 4, 'paquet').setOrigin(0.5, 1).setDepth(2);
    const lueur = this.add.image(326, SOL - 16, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setAlpha(0.6);
    this.tweens.add({ targets: lueur, alpha: 0.9, scale: 1.2, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // Avant les cartes, on montre le paquet (retour de Nicolas du 10/11/2026 : la carte le cachait,
    // on ne comprenait qu'il y avait un cadeau qu'à sa disparition) : il scintille une bonne seconde.
    // Les cartes sont compactes et tiennent sous le sol : le lit, le sapin, le paquet et la fenêtre
    // restent visibles pendant tout le récit.
    const scintiller = this.add.particles(326, SOL - 16, 'etincelle', {
      x: { min: -16, max: 16 }, y: { min: -16, max: 12 }, lifespan: 600, speedY: { min: -24, max: -6 },
      scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 70, tint: 0xfff3c4, blendMode: Phaser.BlendModes.ADD
    }).setDepth(3);
    this.tweens.add({ targets: paquet, scale: 1.25, duration: 300, yoyo: true, repeat: 1, delay: 350, ease: 'Sine.inOut' });
    this.time.delayedCall(350, () => JEU.Audio.jouer('ramasser'));

    // Le vol en deux temps (demande de Nicolas du 11/11/2026). Pendant la carte « Elle a volé le
    // cadeau », le rayon d'Éos entre par la fenêtre et soulève le paquet ; à la carte suivante,
    // « Elle l'a emporté dans son palais », le paquet file par la fenêtre.
    let rayon = null, emporte = false;
    const soulever = () => {
      scintiller.stop();
      rayon = this.add.graphics().setDepth(1).setAlpha(0);
      rayon.fillStyle(0xfff3c4, 0.45);
      rayon.fillPoints([{ x: 178, y: 46 }, { x: 222, y: 46 }, { x: 346, y: SOL - 2 }, { x: 306, y: SOL - 2 }], true);
      rayon.fillStyle(0xffffff, 0.35);
      rayon.fillPoints([{ x: 190, y: 46 }, { x: 210, y: 46 }, { x: 334, y: SOL - 2 }, { x: 318, y: SOL - 2 }], true);
      this.tweens.add({ targets: rayon, alpha: 1, duration: 500 });
      JEU.Audio.jouer('soleil');
      this.tweens.add({ targets: paquet, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 6, delay: 300 });
      this.time.delayedCall(900, () => {
        if (emporte) return;
        JEU.Audio.jouer('paquet');
        this.tweens.add({ targets: paquet, x: 236, y: 112, scale: 0.7, duration: 1200, ease: 'Sine.inOut', onComplete: () => {
          if (!emporte) this.tweens.add({ targets: paquet, y: 108, angle: { from: -6, to: 6 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        } });
        this.tweens.add({ targets: lueur, x: 236, y: 104, duration: 1200, ease: 'Sine.inOut' });
      });
    };
    const emporter = () => {
      emporte = true;
      this.tweens.killTweensOf(paquet);
      this.tweens.killTweensOf(lueur);
      JEU.Audio.jouer('paquet');
      this.cameras.main.flash(300, 255, 243, 196);
      this.tweens.add({ targets: [paquet, lueur], x: 200, y: 60, scale: 0.15, duration: 800, ease: 'Sine.in' });
      this.tweens.add({ targets: paquet, angle: 540, alpha: 0, duration: 800, ease: 'Sine.in', onComplete: () => { paquet.destroy(); lueur.destroy(); } });
      if (rayon) { const r = rayon; this.tweens.add({ targets: r, alpha: 0, duration: 600, delay: 600, onComplete: () => r.destroy() }); }
    };

    const T = JEU.TEXTES.tutoriel.histoire;
    const carte = (texte, apres) => ({ texte, position: 'bas', compact: true, apres });
    this.mettreEnPause();
    this.carteUI.active = true;
    this.time.delayedCall(1500, () => {
      this.carteUI.afficherSuite([
        carte(T[0], soulever),
        carte(T[1], emporter),
        carte(T[2]),
        carte(T[3], () => {
          zs.remove(false);
          scintiller.destroy();
          dormeuse.destroy();
          couverture.setScale(1, 0.6);
          this.lucille.setVisible(true);
          this.lucille.poussiere();
        })
      ], () => this.reprendre());
    });
  }

  pendantUpdate() {
    if (!this.porteOuverte && this.ennemis.countActive(true) === 0) {
      this.ouvrirPorte();
      this.afficherPancarte(this.porteImage.x - 30, this.porteImage.y - 44, JEU.TEXTES.tutoriel.porte, 6000);
    }
  }
};

// Le lit, sa couverture et la table de nuit, en pixel art (29/11/2026).
JEU.SceneTutoriel.texturesChambre = function (scene) {
  const lit = [
    '.BB.....................................................................',
    'BbbB....................................................................',
    'BbbB....................................................................',
    '.BB.....................................................................',
    '.Bb.....................................................................',
    '.Bb.....................................................................',
    '.BbHHHHH................................................................',
    '.BbHhhhH................................................................',
    '.BbHhhhH................................................................',
    '.BbHhHHH................................................................',
    '.BbHhhhH.............................................................BB.',
    '.BbHhhhH.OOOOOOOOO..................................................BbbB',
    '.BbHhhhHOWWWWWWWWWO.................................................BbbB',
    '.BbHhhhHOWWWWWWWWWO..................................................BB.',
    '.BbHhhhHOwwwwwwwwwO..................................................Bb.',
    '.BbHhhhMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMBb.',
    '.BbHHHHmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmBb.',
    '.BbFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFBb.',
    '.BbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffBb.',
    '.BbfFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFfBb.',
    '.BbfFffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffFfBb.',
    '.BbffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffBb.',
    '.BbFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFBb.',
    '.Bb..................................................................Bb.',
    '.Bb..................................................................Bb.',
    '.Bb..................................................................Bb.'
  ];
  JEU.dessinerPixels(scene, 'lit', lit, {
    B: 0x6b3f22, b: 0x8a5a36, H: 0x5a3420, h: 0x7a4a2a, O: 0xb8c4dc, W: 0xffffff, w: 0xdfe6f4,
    M: 0xf4e1d2, m: 0xd4c0b0, F: 0x7a4a2a, f: 0x5a3420
  }, { contour: JEU.CONTOUR });
  // Couverture ordinaire (pas le cadeau) : carreaux bleu pâle, revers blanc, plis.
  const drap = [];
  for (let y = 0; y < 10; y++) {
    let l = '';
    for (let x = 0; x < 42; x++) {
      if (y === 0) l += x < 2 || x > 39 ? '.' : 'R';
      else if (y === 1) l += x < 1 || x > 40 ? '.' : 'r';
      else if (y === 9) l += 'o';
      else l += (x % 8 === 0 || y === 5) ? 'q' : ((x + y) % 11 === 0 ? 'p' : 'Q');
    }
    drap.push(l);
  }
  JEU.dessinerPixels(scene, 'drap-lit', drap, { R: 0xffffff, r: 0xdfe6f4, Q: 0xbcd0f0, q: 0x9fb4e0, p: 0xd8e4f8, o: 0x8a9ccc }, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'table-de-nuit', [
    '......YYYYY.....',
    '.....YyyyyyY....',
    '....YyyyyyyyY...',
    '...YYYYYYYYYYY..',
    '.......kk.......',
    '.......kk.......',
    '.......kk.......',
    '......kkkk......',
    'TTTTTTTTTTTTTTTT',
    'tDDDDDDDDDDDDDDt',
    'tDddddddddddddDt',
    'tDddddddoodddDDt',
    'tDddddddddddddDt',
    'tDDDDDDDDDDDDDDt',
    'tDddddddddddddDt',
    'tDddddddoodddDDt',
    'tDddddddddddddDt',
    'tDDDDDDDDDDDDDDt',
    't..............t',
    't..............t'
  ], { Y: 0xffe9a8, y: 0xfff3c4, k: 0x3a2a26, T: 0x9a6a44, t: 0x5a3420, D: 0x6b3f22, d: 0x8a5a36, o: 0xffe066 }, { contour: JEU.CONTOUR });
};

