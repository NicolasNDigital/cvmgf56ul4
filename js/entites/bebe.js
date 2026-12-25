// Bébé qui pleure (25/12/2026, demande de Nicolas : il remplace la cafetière du niveau 1,
// « avec des pleurs comme un manga »). Proposition. Le même dessin sert au bébé du niveau 4.
// Un bébé assis dans son couffin d'osier, poings levés, yeux plissés en « > < », bouche
// grande ouverte, deux rivières de larmes sur les joues ; quand il hurle, ses larmes jaillissent
// en deux fontaines de chaque côté, comme dans un manga.
window.JEU = window.JEU || {};

JEU.creerTexturesBebe = function (scene) {
  const pal = {
    P: 0xf8dcc8, Q: 0xe8b8a0, p: 0xf4a0a0, K: 0x2b1b2f, R: 0xc8304a, r: 0xff8a9a,
    B: 0x5aa8ff, W: 0xe8f6ff, h: 0xc89a5a,
    U: 0xffe9a0, u: 0xe0bc60,                 // pyjama jaune pâle (bleu, il se confondait avec les larmes)
    H: 0x9a6a3a, i: 0xd8b070, M: 0x5a4030,
    n: 0xffb0c8, N: 0xe07a9a, w: 0xfff4f8, T: 0xffe066, t: 0xff8aa0
  };
  const grille = (morceaux) => {
    const g = [];
    for (let y = 0; y < 22; y++) g.push(new Array(26).fill('.'));
    morceaux.forEach(([x0, y0, s]) => { for (let k = 0; k < s.length; k++) if (s[k] !== '.') g[y0][x0 + k] = s[k]; });
    return g.map((l) => l.join(''));
  };
  const tete = [
    [12, 0, 'h'], [12, 1, 'hh'],
    [9, 2, 'PPPPPPPP'], [8, 3, 'PPPPPPPPPP'], [7, 4, 'PPPPPPPPPPPP']
  ];
  const couffin = [
    [1, 14, 'HiHH'], [5, 14, 'wnwnwnwnwnwnwnwn'], [21, 14, 'HHiH'],
    [1, 15, 'HiHi'], [5, 15, 'nnnNnnnnnnnnNnnn'], [21, 15, 'iHiH'],
    [1, 16, 'HHiHiHiHiHiHiHiHiHiHiHiH'], [1, 17, 'HiHiHiHiHiHiHiHiHiHiHiHH'],
    [2, 18, 'HHiHiHiHiHiHiHiHiHiHiHH'], [3, 19, 'HHHHHHHHHHHHHHHHHHHH'],
    [4, 20, 'M................M'], [3, 21, 'MMMMMMMMMMMMMMMMMMMM']
  ];
  // Il pleure : yeux en « > < », larmes en rivières, bouche ouverte, poings levés.
  const pleure = [
    [7, 5, 'PPKPPPPPPKPP'], [7, 6, 'PPPKKPPKKPPP'], [7, 7, 'PPKPPPPPPKPP'],
    [7, 8, 'pBWPPKKPPWBp'], [7, 9, 'pBWPKKKKPWBp'], [7, 10, 'QBWPKRrKPWBQ'], [7, 11, 'QBWPPKKPPWBQ'],
    [8, 12, 'BWQPPPPQWB'], [6, 13, 'UUBWUUUUWBUU'],
    [3, 7, 'PP'], [3, 8, 'QP'], [4, 9, 'U'], [5, 10, 'U'], [5, 11, 'u'], [6, 12, 'U'],
    [21, 7, 'PP'], [21, 8, 'PQ'], [21, 9, 'U'], [20, 10, 'U'], [20, 11, 'u'], [19, 12, 'U']
  ];
  // Il hurle : bouche encore plus grande, poings plus haut.
  const hurle = [
    [7, 5, 'PPKPPPPPPKPP'], [7, 6, 'PPPKKPPKKPPP'], [7, 7, 'PPKPPPPPPKPP'],
    [7, 8, 'pBWPKKKKPWBp'], [7, 9, 'pBWKKKKKKWBp'], [7, 10, 'QBWKKRrKKWBQ'], [7, 11, 'QBWPKKKKPWBQ'],
    [8, 12, 'BWQPPPPQWB'], [6, 13, 'UUBWUUUUWBUU'],
    [2, 4, 'PP'], [2, 5, 'QP'], [3, 6, 'U'], [3, 7, 'U'], [4, 8, 'u'], [4, 9, 'u'], [5, 10, 'U'], [5, 11, 'U'], [6, 12, 'U'],
    [22, 4, 'PP'], [22, 5, 'PQ'], [22, 6, 'U'], [22, 7, 'U'], [21, 8, 'u'], [21, 9, 'u'], [20, 10, 'U'], [20, 11, 'U'], [19, 12, 'U']
  ];
  // Il dort : yeux clos et paisibles, tétine, joues roses, bras sous la couverture.
  const dort = [
    [7, 5, 'PPPPPPPPPPPP'], [7, 6, 'PPKKKPPKKKPP'], [7, 7, 'PPPPPPPPPPPP'],
    [7, 8, 'QppPPPPPPppQ'], [7, 9, 'QPPPtTTtPPPQ'], [7, 10, 'QPPPPttPPPPQ'], [7, 11, 'QPPPPPPPPPPQ'],
    [8, 12, 'QQPPPPPPQQ'], [6, 13, 'UUUUUUUUUUUU']
  ];
  JEU.dessinerPixels(scene, 'bebe', grille(tete.concat(pleure, couffin)), pal, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'bebe-2', grille(tete.concat(hurle, couffin)), pal, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'bebe-dort', grille(tete.concat(dort, couffin)), pal, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'larme', ['.B.', 'BWB', 'BBB', '.B.'], pal);
};

// Fontaines de larmes façon manga : deux jets en cloche qui partent des yeux, un de chaque
// côté, pendant duree ms. x, y : entre les deux yeux.
JEU.larmesManga = function (scene, x, y, duree) {
  [-1, 1].forEach((cote) => {
    const em = scene.add.particles(x + cote * 4, y, 'larme', {
      speedX: cote < 0 ? { min: -95, max: -75 } : { min: 75, max: 95 },
      speedY: { min: -160, max: -140 }, gravityY: 520, lifespan: 750,
      frequency: 12, quantity: 1, rotate: { min: -20, max: 20 }, scale: { start: 1, end: 0.6 }
    }).setDepth(7);
    scene.time.delayedCall(duree, () => { if (em.active) em.stop(); });
    scene.time.delayedCall(duree + 900, () => { if (em.active) em.destroy(); });
  });
  // Éclaboussures au sol, là où les larmes retombent.
  for (let i = 0; i < 6; i++) {
    scene.time.delayedCall(250 + i * 140, () => {
      [-1, 1].forEach((cote) => {
        const fx = x + cote * Phaser.Math.Between(22, 50), fy = y + 15;
        const f = scene.add.ellipse(fx, fy, 4, 1, 0x9fd0ff, 0.9).setDepth(4);
        scene.tweens.add({ targets: f, scaleX: 3, scaleY: 2, alpha: 0, duration: 380, onComplete: () => f.destroy() });
      });
    });
  }
};

// Petites larmes qui coulent des joues entre deux crises (décor).
JEU.larmesQuiCoulent = function (scene, x, y) {
  [-1, 1].forEach((cote) => {
    const l = scene.add.image(x + cote * 5, y, 'larme').setDepth(6).setScale(0.7);
    scene.tweens.add({ targets: l, y: y + 9, x: l.x + cote * 2, alpha: 0, duration: 420, onComplete: () => l.destroy() });
  });
};

// Niveau 1 : le bébé qui pleure remplace la cafetière. Toutes les 3 s, il se crispe (0,6 s),
// puis hurle 1 s : deux fontaines de larmes retombent de chaque côté du couffin et font mal.
// On ne frappe pas un bébé (« Pas de coup à un bébé ! », comme au niveau 4) : on passe
// entre deux crises, ou on saute par-dessus.
JEU.BebeQuiPleure = class extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'bebe');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(5);
    this.endormi = false;
    this.dernierCoup = -1;
    this.degats = 10;
    this.periode = 3000;
    this.prochainCri = 0;
    this.crispe = false;
    this.prochaineLarme = 0;
  }

  apresAjout() { this.body.setSize(22, 16).setOffset(2, 6); }

  update(temps, cible) {
    if (!this.active) return;
    const s = this.scene;
    if (Math.abs(cible.x - this.x) > 320) return;
    if (this.prochainCri === 0) this.prochainCri = temps + 1500;
    // Il se crispe : il tremble et prend sa respiration.
    if (!this.crispe && temps >= this.prochainCri - 600) {
      this.crispe = true;
      this.setTexture('bebe-2');
      s.tweens.add({ targets: this, x: this.x + 1, duration: 45, yoyo: true, repeat: 6 });
    }
    if (temps >= this.prochainCri) {
      this.prochainCri = temps + this.periode;
      this.crier(temps);
    }
    // Entre deux crises : il sanglote (deux images), des larmes coulent.
    if (temps >= this.finCri && !this.crispe) this.setTexture(Math.floor(temps / 260) % 2 ? 'bebe' : 'bebe-2');
    if (temps >= this.prochaineLarme && temps >= this.finCri) {
      this.prochaineLarme = temps + 380;
      JEU.larmesQuiCoulent(s, this.x, this.y - 10);
    }
  }

  crier(temps) {
    const s = this.scene;
    this.crispe = false;
    this.finCri = temps + 1000;
    this.setTexture('bebe-2');
    JEU.Audio.jouer('pleurs');
    JEU.eclat(s, this.x, this.y - 30, JEU.TEXTES.interface.coups.pleurs, '#9fd0ff');
    s.tweens.add({ targets: this, scaleY: 1.12, duration: 90, yoyo: true, repeat: 3 });
    JEU.larmesManga(s, this.x, this.y - 14, 1000);
    // Là où les larmes retombent, de chaque côté du couffin.
    [-1, 1].forEach((cote) => s.creerDanger(this.x + cote * 36, this.y - 10, 40, 20, this.degats, 1000));
  }

  pasDeCoup(idCoup) {
    if (idCoup === this.dernierCoup) return;
    this.dernierCoup = idCoup;
    JEU.eclat(this.scene, this.x, this.y - 30, JEU.TEXTES.interface.coups.bebeFrappe, '#ffe066');
  }
};
