// Graphismes : dégradés, halos, vignette, particules, fonds en parallaxe par décor,
// tuiles et portes. Tout est dessiné par le code au démarrage de la scène, rien n'est chargé.
window.JEU = window.JEU || {};

JEU.Gfx = {
  // Générateur pseudo-aléatoire à graine : un décor identique d'une partie à l'autre.
  alea(graine) {
    let s = (graine >>> 0) || 1;
    return function (a, b) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const u = s / 4294967296;
      if (a === undefined) return u;
      if (b === undefined) return u * a;
      return a + u * (b - a);
    };
  },

  // Dégradé vertical dans une texture canvas ; arrets = [[0..1, '#rrggbb'], ...].
  degrade(scene, cle, hauteur, arrets) {
    if (scene.textures.exists(cle)) return cle;
    const t = scene.textures.createCanvas(cle, 4, hauteur);
    const ctx = t.getContext();
    const g = ctx.createLinearGradient(0, 0, 0, hauteur);
    arrets.forEach(([p, c]) => g.addColorStop(p, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, hauteur);
    t.refresh();
    return cle;
  },

  // Ciel : le dégradé étiré sur tout l'écran, fixé à la caméra.
  ciel(scene, cle, arrets) {
    this.degrade(scene, cle, JEU.HAUTEUR, arrets);
    return scene.add.image(0, 0, cle).setOrigin(0).setDisplaySize(JEU.LARGEUR, JEU.HAUTEUR)
      .setScrollFactor(0).setDepth(-40);
  },

  // Halo radial doux ('#rrggbb'), pour les soleils et les lueurs, à utiliser en mode additif.
  halo(scene, cle, rayon, couleur) {
    if (scene.textures.exists(cle)) return cle;
    const d = rayon * 2;
    const t = scene.textures.createCanvas(cle, d, d);
    const ctx = t.getContext();
    const g = ctx.createRadialGradient(rayon, rayon, 0, rayon, rayon, rayon);
    g.addColorStop(0, couleur + 'ff');
    g.addColorStop(0.35, couleur + '99');
    g.addColorStop(0.7, couleur + '33');
    g.addColorStop(1, couleur + '00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, d, d);
    t.refresh();
    return cle;
  },

  // Soleil ou lune : halo additif qui respire, avec un disque au centre.
  soleil(scene, x, y, rayon, couleur, defilement, options) {
    const o = options || {};
    const cle = 'halo-' + couleur.slice(1) + '-' + rayon;
    this.halo(scene, cle, rayon, couleur);
    const h = scene.add.image(x, y, cle).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(defilement)
      .setDepth(o.profondeur !== undefined ? o.profondeur : -35).setAlpha(o.alpha !== undefined ? o.alpha : 0.9);
    scene.tweens.add({ targets: h, scale: 1.08, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    let disque = null;
    if (o.disque) {
      disque = scene.add.circle(x, y, o.disque, Phaser.Display.Color.HexStringToColor(couleur).color, 1)
        .setScrollFactor(defilement).setDepth((o.profondeur !== undefined ? o.profondeur : -35) + 1);
    }
    return { halo: h, disque };
  },

  // Rayons tournants (12 triangles), pour le grand soleil du palais et le titre.
  rayons(scene, x, y, rayon, couleur, defilement, profondeur) {
    // Douze rayons qui s'effacent vers le bout (29/11/2026 : avant, des triangles pleins).
    const cle = 'rayons-doux-' + rayon + '-' + couleur;
    if (!scene.textures.exists(cle)) {
      const t = scene.textures.createCanvas(cle, rayon * 2, rayon * 2), ctx = t.getContext();
      const c = Phaser.Display.Color.IntegerToColor(couleur);
      const grad = ctx.createRadialGradient(rayon, rayon, 0, rayon, rayon, rayon);
      grad.addColorStop(0, 'rgba(' + c.red + ',' + c.green + ',' + c.blue + ',1)');
      grad.addColorStop(0.45, 'rgba(' + c.red + ',' + c.green + ',' + c.blue + ',0.55)');
      grad.addColorStop(1, 'rgba(' + c.red + ',' + c.green + ',' + c.blue + ',0)');
      ctx.fillStyle = grad;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, l = i % 2 ? 0.07 : 0.11;
        ctx.beginPath();
        ctx.moveTo(rayon, rayon);
        ctx.lineTo(rayon + Math.cos(a - l) * rayon, rayon + Math.sin(a - l) * rayon);
        ctx.lineTo(rayon + Math.cos(a + l) * rayon, rayon + Math.sin(a + l) * rayon);
        ctx.closePath();
        ctx.fill();
      }
      t.refresh();
    }
    const r = scene.add.image(x, y, cle).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.3)
      .setScrollFactor(defilement).setDepth(profondeur);
    scene.tweens.add({ targets: r, angle: 360, duration: 60000, repeat: -1 });
    return r;
  },

  // Assombrit doucement les bords de l'écran.
  vignette(scene, force) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, cle = 'vignette';
    if (!scene.textures.exists(cle)) {
      const t = scene.textures.createCanvas(cle, L, H);
      const ctx = t.getContext();
      const g = ctx.createRadialGradient(L / 2, H / 2, H * 0.3, L / 2, H / 2, L * 0.68);
      g.addColorStop(0, 'rgba(10,6,20,0)');
      g.addColorStop(1, 'rgba(10,6,20,1)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, L, H);
      t.refresh();
    }
    return scene.add.image(0, 0, cle).setOrigin(0).setScrollFactor(0).setDepth(89).setAlpha(force || 0.55);
  },

  // Petites textures partagées : point, étoile, flocon, cœur.
  textures(scene) {
    JEU.dessinerPixels(scene, 'px', ['WW', 'WW'], { W: 0xffffff });
    JEU.dessinerPixels(scene, 'etoile', ['..W..', '..W..', 'WWWWW', '..W..', '..W..'], { W: 0xffffff });
    JEU.dessinerPixels(scene, 'flocon', ['.W.', 'WWW', '.W.'], { W: 0xffffff });
    JEU.dessinerPixels(scene, 'coeur', ['.RR.RR.', 'RrRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], { R: 0xe03040, r: 0xff8a94 });
    JEU.dessinerPixels(scene, 'etincelle', ['...W...', '...W...', '..WWW..', 'WWWWWWW', '..WWW..', '...W...', '...W...'], { W: 0xffffff });
    // Halos utilisés par les scènes (porte ouverte, récompense, paquet).
    this.halo(scene, 'halo-ffe066-30', 30, '#ffe066');
    this.halo(scene, 'halo-ffe9a8-40', 40, '#ffe9a8');
  },

  // Étoiles qui scintillent, loin derrière.
  etoiles(scene, nombre, yMax, defilement, graine) {
    const r = this.alea(graine || 7), L = JEU.LARGEUR;
    const portee = L + defilement * Math.max(0, (scene.largeurMonde || L) - L);
    for (let i = 0; i < nombre; i++) {
      const grande = r() < 0.15;
      const e = scene.add.image(Math.floor(r(portee)), Math.floor(r(yMax)), grande ? 'etoile' : 'px')
        .setScrollFactor(defilement).setDepth(-38).setAlpha(r(0.3, 0.9)).setScale(grande ? 1 : r(0.5, 1));
      if (grande) e.setTint(0xfff3c4);
      scene.tweens.add({ targets: e, alpha: r(0.1, 0.4), duration: r(900, 2600), yoyo: true, repeat: -1, delay: r(1500) });
    }
  },

  // Poussières lumineuses qui montent lentement, fixées à la caméra.
  motes(scene, teinte, options) {
    const o = options || {}, L = JEU.LARGEUR, H = JEU.HAUTEUR;
    this.textures(scene);
    const e = scene.add.particles(0, 0, o.texture || 'px', {
      x: { min: 0, max: L }, y: { min: o.yMin !== undefined ? o.yMin : 0, max: o.yMax !== undefined ? o.yMax : H },
      lifespan: { min: 2500, max: 5500 },
      speedY: { min: o.vy !== undefined ? o.vy - 6 : -14, max: o.vy !== undefined ? o.vy + 6 : -4 },
      speedX: { min: -8, max: 8 },
      scale: { start: o.echelle || 1, end: 0.2 },
      alpha: { start: 0, end: 0.9, ease: 'Sine.out' },
      frequency: o.frequence || 260,
      quantity: 1,
      tint: teinte,
      blendMode: o.additif === false ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD
    }).setScrollFactor(0).setDepth(o.profondeur !== undefined ? o.profondeur : -4);
    return e;
  },

  // Neige qui tombe dans un rectangle (fenêtre de l'écran final) ou sur tout l'écran.
  neige(scene, x, y, largeur, hauteur, profondeur) {
    this.textures(scene);
    const vitesse = 18;
    return scene.add.particles(0, 0, 'flocon', {
      x: { min: x, max: x + largeur }, y: y,
      lifespan: (hauteur / vitesse) * 1000,
      speedY: { min: vitesse - 4, max: vitesse + 6 },
      speedX: { min: -5, max: 5 },
      scale: { min: 0.6, max: 1.1 },
      alpha: { start: 0.9, end: 0.5 },
      frequency: 90,
      quantity: 1
    }).setScrollFactor(0).setDepth(profondeur);
  },

  // Éclat de fête : confettis dorés et rouges qui jaillissent d'un point.
  eclatCadeau(scene, x, y) {
    this.textures(scene);
    const e = scene.add.particles(x, y, 'px', {
      speed: { min: 60, max: 220 }, angle: { min: 200, max: 340 },
      gravityY: 260, lifespan: { min: 900, max: 1600 },
      scale: { start: 1.6, end: 0.4 }, alpha: { start: 1, end: 0 },
      tint: [0xffe066, 0xfff3c4, 0xc0202a, 0xffffff, 0xff8a94],
      rotate: { min: 0, max: 360 },
      emitting: false
    }).setDepth(30);
    e.explode(70);
    const s = scene.add.particles(x, y, 'etincelle', {
      speed: { min: 20, max: 90 }, lifespan: { min: 600, max: 1200 },
      scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 },
      tint: 0xfff3c4, blendMode: Phaser.BlendModes.ADD, emitting: false
    }).setDepth(31);
    s.explode(24);
    scene.time.delayedCall(2500, () => { e.destroy(); s.destroy(); });
  },

  // Halo en paliers, dessiné dans un Graphics (les dégradés n'y passent pas en mode Canvas).
  haloPaliers(g, x, y, rayon, couleur, alpha, paliers) {
    const n = paliers || 6;
    for (let i = n; i >= 1; i--) {
      g.fillStyle(couleur, alpha / n);
      g.fillCircle(x, y, (rayon * i) / n);
    }
  },

  // Nuage dodu en trois tons (29/11/2026) : ombre bleutée dessous, corps, reflets en haut à
  // gauche. Toujours opaque : des cercles translucides superposés faisaient des bandes ; la
  // transparence se règle sur la couche entière (alpha du tileSprite). alpha est ignoré.
  nuage(g, x, y, largeur, hauteur, couleur, alpha, ombre) {
    const sombre = ombre !== undefined ? ombre : 0xc8d4f0;
    const n = Math.max(3, Math.round(largeur / (hauteur * 0.8)));
    const boules = [];
    for (let i = 0; i < n; i++) {
      const cx = x + (i + 0.5) * (largeur / n);
      const r = hauteur * (0.45 + 0.25 * Math.sin((i / (n - 1)) * Math.PI));
      boules.push([cx, y + hauteur - r, r]);
    }
    // Une seconde rangée de petites boules en haut, pour un contour moins régulier.
    for (let i = 1; i < n - 1; i += 2) {
      const [cx, cy, r] = boules[i];
      boules.push([cx + r * 0.6, cy - r * 0.35, r * 0.62]);
    }
    const socleX = x + hauteur * 0.3, socleL = largeur - hauteur * 0.6;
    g.fillStyle(sombre, 1);
    boules.forEach(([cx, cy, r]) => g.fillCircle(cx, cy, r));
    g.fillRect(socleX, y + hauteur * 0.55, socleL, hauteur * 0.45);
    g.fillStyle(couleur, 1);
    boules.forEach(([cx, cy, r]) => g.fillCircle(cx - 1, cy - 2, r - 1));
    g.fillRect(socleX, y + hauteur * 0.5, socleL, hauteur * 0.3);
    g.fillStyle(0xffffff, 1);
    boules.forEach(([cx, cy, r]) => g.fillCircle(cx - r * 0.35, cy - r * 0.4, r * 0.38));
  },

  // Petit sapin de Noël : étages verts, tronc, étoile ; renvoie les positions des guirlandes.
  sapin(g, x, bas, hauteur) {
    const etages = 4, lumieres = [];
    g.fillStyle(0x4a2e1a, 1);
    g.fillRect(x - 3, bas - 8, 6, 8);
    for (let i = 0; i < etages; i++) {
      const h = hauteur / etages, y1 = bas - 8 - i * h * 0.78, demi = (hauteur * 0.36) * (1 - i / (etages + 0.6));
      g.fillStyle(i % 2 ? 0x2f7a3a : 0x25642f, 1);
      g.fillTriangle(x - demi, y1, x + demi, y1, x, y1 - h * 1.25);
      lumieres.push([x - demi * 0.5, y1 - h * 0.35], [x + demi * 0.55, y1 - h * 0.25], [x + demi * 0.1, y1 - h * 0.75]);
    }
    g.fillStyle(0xffe066, 1);
    const sommet = bas - 8 - (etages - 1) * (hauteur / etages) * 0.78 - (hauteur / etages) * 1.25;
    g.fillRect(x - 2, sommet - 3, 4, 4);
    g.fillRect(x - 1, sommet - 4, 2, 6);
    g.fillRect(x - 3, sommet - 2, 6, 2);
    return lumieres;
  },

  // Guirlande : petites lumières qui clignotent aux positions données.
  guirlande(scene, positions, profondeur, decalageX, decalageY) {
    const couleurs = [0xff4a4a, 0xffe066, 0x4ad0ff, 0xff8ad0, 0x8aff8a];
    positions.forEach((p, i) => {
      const l = scene.add.rectangle(p[0] + (decalageX || 0), p[1] + (decalageY || 0), 2, 2, couleurs[i % couleurs.length], 1).setDepth(profondeur);
      scene.tweens.add({ targets: l, alpha: 0.15, duration: 400 + (i % 4) * 160, yoyo: true, repeat: -1, delay: i * 90 });
    });
  }
};

// ---------------------------------------------------------------------------------
// Fonds en parallaxe : des couches fixées à la caméra qui défilent plus ou moins vite.
JEU.Fond = {
  SOL: 176, // haut du sol dans tous les niveaux (ligne 11 de la carte)

  creer(scene, nom) {
    JEU.Gfx.textures(scene);
    const f = {
      couches: [],
      update() {
        const sx = scene.cameras.main.scrollX;
        // Une couche peut dériver toute seule (derive, en px par seconde) : nuages, brume.
        const t = scene.time.now / 1000;
        this.couches.forEach((c) => { c.sprite.tilePositionX = sx * c.facteur + (c.derive ? t * c.derive : 0); });
      }
    };
    const gen = this.decors[nom] || this.decors.nuit;
    gen(scene, f);
    return f;
  },

  // Couche dessinée par fn(g, largeur, hauteur) dans une texture assez large pour ne jamais se répéter.
  couche(scene, f, cle, facteur, profondeur, y, hauteur, fn) {
    const L = JEU.LARGEUR;
    const w = Math.ceil(L + facteur * Math.max(0, (scene.largeurMonde || L) - L)) + 4;
    const cleW = cle + '-' + w;
    if (!scene.textures.exists(cleW)) {
      const g = scene.make.graphics({ add: false });
      fn(g, w, hauteur);
      g.generateTexture(cleW, w, hauteur);
      g.destroy();
    }
    const s = scene.add.tileSprite(0, y, L, hauteur, cleW).setOrigin(0).setScrollFactor(0).setDepth(profondeur);
    f.couches.push({ sprite: s, facteur, derive: 0 });
    return s;
  },

  decors: {
    // Niveau de test : nuit étoilée.
    nuit(scene) {
      JEU.Gfx.ciel(scene, 'ciel-nuit', [[0, '#0e0a1c'], [0.6, '#1b1430'], [1, '#2a1f4a']]);
      JEU.Gfx.etoiles(scene, 50, JEU.HAUTEUR * 0.7, 0.1, 3);
    },

    // La chambre de Lucille (tutoriel) : papier peint, fenêtre, affiche, étagère, sapin.
    chambre(scene, f) {
      const G = JEU.Gfx, SOL = JEU.Fond.SOL;
      G.ciel(scene, 'ciel-chambre', [[0, '#2a1f3d'], [1, '#3a2a52']]);
      f.lumieres = [];
      JEU.Fond.couche(scene, f, 'chambre-mur', 0, -30, 0, SOL, (g, w, h) => {
        // Papier peint (29/11/2026) : bandes, petites fleurs de lys en quinconce, frise en haut.
        for (let x = 0; x < w; x += 16) {
          g.fillStyle((x / 16) % 2 ? 0x3d2d56 : 0x3a2a52, 1);
          g.fillRect(x, 0, 16, h);
        }
        for (let y = 20, k = 0; y < h - 44; y += 18, k++) {
          for (let x = (k % 2) * 16 + 8; x < w; x += 32) {
            // Petite rosace : quatre pétales et un cœur plus clair.
            g.fillStyle(0x4a3a68, 1);
            g.fillRect(x - 1, y - 3, 2, 2); g.fillRect(x - 1, y + 1, 2, 2);
            g.fillRect(x - 3, y - 1, 2, 2); g.fillRect(x + 1, y - 1, 2, 2);
            g.fillStyle(0x5c4a80, 1); g.fillRect(x - 1, y - 1, 2, 2);
          }
        }
        g.fillStyle(0x2a1f3d, 1); g.fillRect(0, 0, w, 6);
        g.fillStyle(0x6a4a3a, 1); g.fillRect(0, 6, w, 2);
        g.fillStyle(0x8a6a50, 1); g.fillRect(0, 6, w, 1);
        // Lambris : panneaux de bois sous une cimaise.
        const lam = h - 38;
        g.fillStyle(0x4a3226, 1); g.fillRect(0, lam, w, h - lam);
        g.fillStyle(0x8a6248, 1); g.fillRect(0, lam, w, 2);
        g.fillStyle(0x2e1e16, 1); g.fillRect(0, lam + 2, w, 1);
        for (let x = 4; x < w; x += 28) {
          g.fillStyle(0x3a261c, 1); g.fillRect(x, lam + 7, 22, h - lam - 15);
          g.fillStyle(0x5a3e2e, 1); g.fillRect(x + 1, lam + 8, 20, h - lam - 17);
          g.fillStyle(0x6a4a36, 1); g.fillRect(x + 1, lam + 8, 20, 1); g.fillRect(x + 1, lam + 8, 1, h - lam - 17);
        }
        // Plinthe.
        g.fillStyle(0x5a4030, 1); g.fillRect(0, h - 6, w, 6);
        g.fillStyle(0x7a5a46, 1); g.fillRect(0, h - 6, w, 1);
        // Guirlande lumineuse en festons le long de la frise (ampoules allumées par la scène).
        f.ampoules = [];
        for (let x = 0; x < w; x += 2) {
          const y = 12 + Math.round(Math.sin((x / 64) * Math.PI) ** 2 * 10);
          g.fillStyle(0x1a1424, 1); g.fillRect(x, y, 2, 1);
          if (x % 16 === 8) f.ampoules.push([x + 1, y + 2]);
        }
        // Un cadre photo.
        g.fillStyle(0xc9a24a, 1); g.fillRect(242, 54, 18, 22);
        g.fillStyle(0xf4e1d2, 1); g.fillRect(244, 56, 14, 18);
        g.fillStyle(0x9fb0ff, 1); g.fillRect(245, 57, 12, 9);
        g.fillStyle(0x3fa34d, 1); g.fillRect(245, 66, 12, 4);
        g.fillStyle(0xc0202a, 1); g.fillRect(250, 62, 3, 7);
        g.fillStyle(0x14101e, 1); g.fillRect(250, 60, 3, 2);
        // Fenêtre : ciel d'aube par bandes, croisillons, rideaux.
        const fx = 176, fy = 44, fw = 48, fh = 56;
        const bandes = [0x1b1430, 0x3a2258, 0x6a3a6b, 0xa8507a, 0xe08a6a, 0xf7c07a];
        bandes.forEach((c, i) => { g.fillStyle(c, 1); g.fillRect(fx, fy + (i * fh) / bandes.length, fw, fh / bandes.length + 1); });
        g.fillStyle(0xfff3c4, 1); g.fillCircle(fx + 36, fy + 12, 5);
        g.fillStyle(0x1b1430, 1); g.fillCircle(fx + 33, fy + 10, 4);
        g.fillStyle(0xf4e1d2, 1);
        g.fillRect(fx - 2, fy - 2, fw + 4, 2); g.fillRect(fx - 2, fy + fh, fw + 4, 3);
        g.fillRect(fx - 2, fy, 2, fh); g.fillRect(fx + fw, fy, 2, fh);
        g.fillRect(fx + fw / 2 - 1, fy, 2, fh); g.fillRect(fx, fy + fh / 2 - 1, fw, 2);
        g.fillStyle(0x8e1620, 1);
        g.fillRect(fx - 12, fy - 6, 12, fh + 14); g.fillRect(fx + fw, fy - 6, 12, fh + 14);
        g.fillStyle(0x6a1018, 1);
        for (let i = 0; i < 3; i++) { g.fillRect(fx - 10 + i * 4, fy - 4, 1, fh + 10); g.fillRect(fx + fw + 2 + i * 4, fy - 4, 1, fh + 10); }
        g.fillStyle(0xc9a24a, 1); g.fillRect(fx - 14, fy - 8, fw + 28, 3);
        // Affiche : une lune et des étoiles.
        g.fillStyle(0x14101e, 1); g.fillRect(108, 60, 30, 38);
        g.fillStyle(0x24305a, 1); g.fillRect(110, 62, 26, 34);
        g.fillStyle(0xfff3c4, 1); g.fillCircle(124, 76, 7);
        g.fillStyle(0x24305a, 1); g.fillCircle(121, 74, 6);
        g.fillStyle(0xffffff, 1); [[114, 66], [131, 68], [116, 90], [130, 88]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
        // Étagère avec des livres.
        g.fillStyle(0x5a4030, 1); g.fillRect(372, 96, 70, 4);
        [[0x3a6fb0, 6], [0xc0202a, 5], [0x3fa34d, 7], [0xffe066, 4], [0x8e1620, 6], [0x6a7fb5, 5]].reduce((x, [c, l]) => {
          g.fillStyle(c, 1); g.fillRect(x, 96 - 14 - (l % 3), l, 14 + (l % 3)); return x + l + 1;
        }, 376);
        // Sapin de Noël dans le coin, guirlandes ajoutées par la scène.
        f.lumieres = G.sapin(g, 300, h - 4, 76);
      });
      G.guirlande(scene, f.lumieres, -29);
      // Ampoules de la guirlande du mur : un point chaud et un petit halo qui palpitent.
      const tons = [0xffd27a, 0xff8a6a, 0xffe9a8, 0x9fd0ff];
      f.ampoules.forEach((a, i) => {
        if (a[0] > JEU.LARGEUR + 8) return;
        const c = tons[i % tons.length];
        const l = scene.add.circle(a[0], a[1], 4, c, 0.18).setDepth(-29).setBlendMode(Phaser.BlendModes.ADD);
        scene.add.rectangle(a[0], a[1], 2, 3, c, 1).setDepth(-29);
        scene.tweens.add({ targets: l, alpha: 0.45, scale: 1.3, duration: 900 + (i % 5) * 170, yoyo: true, repeat: -1, delay: i * 60, ease: 'Sine.inOut' });
      });
      G.motes(scene, 0xfff3c4, { frequence: 420, yMin: 40, yMax: 170 });
    },

    // Niveau 1 : le couloir puis la cuisine, à l'aube ; des rais de lumière entrent par les fenêtres.
    couloir(scene, f) {
      const G = JEU.Gfx, SOL = JEU.Fond.SOL;
      G.ciel(scene, 'ciel-couloir', [[0, '#2e2142'], [1, '#3e2c54']]);
      JEU.Fond.couche(scene, f, 'couloir-mur', 0.3, -30, 0, SOL, (g, w, h) => {
        const r = G.alea(11);
        for (let x = 0; x < w; x += 12) { g.fillStyle((x / 12) % 2 ? 0x463358 : 0x3e2c54, 1); g.fillRect(x, 0, 12, h); }
        // Lambris et moulure.
        g.fillStyle(0x4a3626, 1); g.fillRect(0, 128, w, h - 128);
        g.fillStyle(0x6b4f36, 1); g.fillRect(0, 128, w, 3);
        g.fillStyle(0x3a2a1c, 1); for (let x = 0; x < w; x += 18) g.fillRect(x, 134, 1, h - 140);
        g.fillStyle(0x6b4f36, 1); g.fillRect(0, h - 5, w, 5);
        // Fenêtres et rais de lumière.
        const cuisine = w - 220;
        for (let x = 70; x < cuisine - 60; x += 150) {
          const fy = 46, fw = 36, fh = 46;
          const bandes = [0x3a2258, 0x8a3a62, 0xe07a5a, 0xf7c07a];
          bandes.forEach((c, i) => { g.fillStyle(c, 1); g.fillRect(x, fy + (i * fh) / 4, fw, fh / 4 + 1); });
          g.fillStyle(0xf4e1d2, 1);
          g.fillRect(x - 2, fy - 2, fw + 4, 2); g.fillRect(x - 2, fy + fh, fw + 4, 3);
          g.fillRect(x - 2, fy, 2, fh); g.fillRect(x + fw, fy, 2, fh);
          g.fillRect(x + fw / 2 - 1, fy, 2, fh); g.fillRect(x, fy + fh / 2 - 1, fw, 2);
          g.fillStyle(0xfff3c4, 0.1);
          g.fillPoints([{ x: x, y: fy }, { x: x + fw, y: fy }, { x: x + fw - 44, y: h }, { x: x - 70, y: h }], true);
          g.fillStyle(0xfff3c4, 0.07);
          g.fillPoints([{ x: x + 6, y: fy }, { x: x + fw - 6, y: fy }, { x: x + fw - 36, y: h }, { x: x - 50, y: h }], true);
          // Un cadre entre deux fenêtres.
          const cx = x + 90;
          if (cx < cuisine - 30) {
            g.fillStyle(0xc9a24a, 1); g.fillRect(cx, 60, 24, 20);
            g.fillStyle(r() < 0.5 ? 0x24305a : 0x2f7a3a, 1); g.fillRect(cx + 2, 62, 20, 16);
            g.fillStyle(0xfff3c4, 1); g.fillCircle(cx + 16, 68, 3);
          }
        }
        // La cuisine, au bout : carrelage, plan de travail, placards, frigo, horloge.
        g.fillStyle(0xd8d0c8, 1); g.fillRect(cuisine, 0, w - cuisine, h);
        g.fillStyle(0xc4bcb4, 1);
        for (let y = 0; y < h; y += 12) for (let x = cuisine + ((y / 12) % 2) * 6; x < w; x += 12) g.fillRect(x, y, 11, 11);
        g.fillStyle(0x6a5a55, 1); g.fillRect(cuisine + 20, 120, 110, h - 120);
        g.fillStyle(0xf4e1d2, 1); g.fillRect(cuisine + 18, 118, 114, 4);
        g.fillStyle(0x4a3a36, 1); for (let x = cuisine + 24; x < cuisine + 126; x += 26) g.fillRect(x, 128, 22, 40);
        g.fillStyle(0xffe066, 1); for (let x = cuisine + 24; x < cuisine + 126; x += 26) g.fillRect(x + 18, 146, 2, 4);
        g.fillStyle(0x6a5a55, 1); g.fillRect(cuisine + 20, 30, 110, 40);
        g.fillStyle(0x4a3a36, 1); for (let x = cuisine + 24; x < cuisine + 126; x += 26) g.fillRect(x, 34, 22, 32);
        g.fillStyle(0xd0d4dc, 1); g.fillRect(cuisine + 150, 70, 40, h - 70);
        g.fillStyle(0xb8bcc8, 1); g.fillRect(cuisine + 150, 110, 40, 2); g.fillRect(cuisine + 184, 80, 2, 24); g.fillRect(cuisine + 184, 118, 2, 30);
        g.fillStyle(0xf4e1d2, 1); g.fillCircle(cuisine + 80, 20, 9);
        g.fillStyle(0x2b2b33, 1); g.fillRect(cuisine + 79, 14, 2, 6); g.fillRect(cuisine + 80, 19, 5, 2);
      });
      G.motes(scene, 0xfff3c4, { frequence: 320 });
    },

    // Niveau 2 : la rue à l'aube ; ligne d'immeubles au loin, façades, réverbères, guirlandes.
    rue(scene, f) {
      const G = JEU.Gfx, SOL = JEU.Fond.SOL;
      G.ciel(scene, 'ciel-rue', [[0, '#120c24'], [0.3, '#3a2258'], [0.58, '#8a3a62'], [0.78, '#e07a5a'], [1, '#f7c07a']]);
      G.etoiles(scene, 50, JEU.HAUTEUR * 0.45, 0.05, 21);
      G.soleil(scene, 430, SOL - 2, 90, '#ffd27a', 0.05);
      // Immeubles lointains.
      JEU.Fond.couche(scene, f, 'rue-loin', 0.15, -30, 0, SOL, (g, w, h) => {
        const r = G.alea(31);
        let x = 0;
        while (x < w) {
          const bw = Math.floor(r(22, 54)), bh = Math.floor(r(50, 125));
          g.fillStyle(0x241a3c, 1); g.fillRect(x, h - bh, bw, bh);
          if (r() < 0.35) g.fillRect(x + Math.floor(bw / 2) - 1, h - bh - 9, 2, 9);
          if (r() < 0.25) { g.fillStyle(0x1c1430, 1); g.fillRect(x + 3, h - bh - 6, bw - 6, 6); }
          g.fillStyle(0xffd27a, 1);
          for (let yy = h - bh + 6; yy < h - 10; yy += 8) for (let xx = x + 4; xx < x + bw - 4; xx += 6) if (r() < 0.3) g.fillRect(xx, yy, 2, 3);
          x += bw + Math.floor(r(1, 8));
        }
      });
      // Façades proches, réverbères, guirlandes de Noël.
      JEU.Fond.couche(scene, f, 'rue-pres', 0.45, -20, 0, SOL, (g, w, h) => {
        const r = G.alea(41);
        let x = -10;
        const lampes = [];
        while (x < w) {
          const bw = Math.floor(r(70, 120)), bh = Math.floor(r(110, 160));
          const teinte = [0x2e2a4a, 0x3a3356, 0x33294a, 0x2a3450][Math.floor(r(4))];
          g.fillStyle(teinte, 1); g.fillRect(x, h - bh, bw, bh);
          g.fillStyle(0x1c1430, 1); g.fillRect(x - 2, h - bh - 4, bw + 4, 4);
          // Fenêtres à carreaux.
          for (let yy = h - bh + 12; yy < h - 46; yy += 26) {
            for (let xx = x + 10; xx < x + bw - 16; xx += 22) {
              const allume = r() < 0.6;
              g.fillStyle(allume ? 0xffe9a8 : 0x1c1830, 1); g.fillRect(xx, yy, 12, 16);
              g.fillStyle(0x14101e, 1); g.fillRect(xx + 5, yy, 2, 16); g.fillRect(xx, yy + 7, 12, 2);
              if (allume && r() < 0.4) { g.fillStyle(0x3fa34d, 1); g.fillRect(xx + 2, yy + 10, 3, 5); g.fillStyle(0xffe066, 1); g.fillRect(xx + 3, yy + 9, 1, 1); }
            }
          }
          // Porte, store rayé, enseigne.
          g.fillStyle(0x3d2414, 1); g.fillRect(x + 8, h - 34, 16, 34);
          g.fillStyle(0xffe066, 1); g.fillRect(x + 20, h - 18, 2, 2);
          const sx = x + 34, sw = bw - 44;
          if (sw > 20) {
            g.fillStyle(0x1c1830, 1); g.fillRect(sx, h - 36, sw, 30);
            g.fillStyle(0xffe9a8, 0.7); g.fillRect(sx + 3, h - 33, sw - 6, 24);
            for (let i = 0; i < sw; i += 8) { g.fillStyle(i % 16 ? 0xf4e1d2 : 0xc0202a, 1); g.fillRect(sx + i, h - 42, Math.min(8, sw - i), 7); }
            g.fillStyle(0x8e1620, 1); g.fillRect(sx, h - 36, sw, 1);
          }
          x += bw + Math.floor(r(2, 6));
          if (r() < 0.7) lampes.push(x - 2);
          x += 10;
        }
        // Réverbères avec halo, guirlande entre eux.
        lampes.forEach((lx, i) => {
          G.haloPaliers(g, lx, 86, 34, 0xffd27a, 0.5, 6);
          g.fillStyle(0x14101e, 1); g.fillRect(lx - 1, 86, 3, h - 86); g.fillRect(lx - 5, h - 4, 11, 4);
          g.fillRect(lx - 5, 80, 11, 4); g.fillStyle(0xffe9a8, 1); g.fillRect(lx - 3, 84, 7, 4);
          if (i < lampes.length - 1) {
            const nx = lampes[i + 1];
            const couleurs = [0xff4a4a, 0xffe066, 0x4ad0ff, 0xff8ad0, 0x8aff8a];
            for (let t = 0; t <= 1; t += 0.06) {
              const px = lx + (nx - lx) * t, py = 84 + Math.sin(t * Math.PI) * 14;
              g.fillStyle(0x14101e, 1); g.fillRect(px, py, 1, 1);
              g.fillStyle(couleurs[Math.floor(t * 16) % couleurs.length], 1); g.fillRect(px, py + 1, 2, 2);
            }
          }
        });
      });
      G.motes(scene, 0xffd27a, { frequence: 380, yMin: 60 });
    },

    // Niveau 3 : la montée vers le palais, dans le ciel ; montagnes, nuages, palais au loin.
    nuages(scene, f) {
      const G = JEU.Gfx, SOL = JEU.Fond.SOL;
      G.ciel(scene, 'ciel-nuages', [[0, '#3f6fc8'], [0.45, '#8cc0f0'], [0.8, '#ffe0b0'], [1, '#ffc890']]);
      G.soleil(scene, 400, 60, 100, '#fff0b0', 0.05, { alpha: 1 });
      JEU.Fond.couche(scene, f, 'nuages-loin', 0.1, -30, 0, SOL, (g, w, h) => {
        const r = G.alea(51);
        // Montagnes bleutées.
        g.fillStyle(0x7a9ad8, 0.75);
        const pts = [{ x: 0, y: h }];
        for (let x = 0; x <= w; x += 60) pts.push({ x, y: h - 30 - r(40) });
        pts.push({ x: w, y: h });
        g.fillPoints(pts, true);
        g.fillStyle(0x6a88c8, 0.8);
        const pts2 = [{ x: 0, y: h }];
        for (let x = 0; x <= w; x += 45) pts2.push({ x, y: h - 10 - r(28) });
        pts2.push({ x: w, y: h });
        g.fillPoints(pts2, true);
        // Le palais d'Éos, tout au bout, dans une brume dorée.
        const px = w - 150;
        G.haloPaliers(g, px + 50, h - 70, 80, 0xffe9a8, 0.6, 5);
        g.fillStyle(0xe8c070, 0.9);
        for (let i = 0; i < 6; i++) g.fillRect(px + i * 18, h - 70, 6, 40);
        g.fillRect(px - 6, h - 76, 110, 6);
        g.fillTriangle(px - 6, h - 76, px + 104, h - 76, px + 49, h - 104);
        g.fillRect(px - 10, h - 32, 118, 6);
        g.fillStyle(0xfff3c4, 0.9); g.fillCircle(px + 49, h - 88, 5);
      });
      JEU.Fond.couche(scene, f, 'nuages-moyen', 0.3, -24, 0, SOL, (g, w, h) => {
        const r = G.alea(61);
        for (let x = 0; x < w; x += 170) G.nuage(g, x + r(40), 60 + r(60), 110 + r(50), 26, 0xf4f7ff, 1, 0xb8c8ec);
      }).setAlpha(0.6);
      f.couches[f.couches.length - 1].derive = 4;
      JEU.Fond.couche(scene, f, 'nuages-pres', 0.65, -18, 0, SOL, (g, w, h) => {
        const r = G.alea(71);
        for (let x = 0; x < w; x += 230) G.nuage(g, x + r(80), 20 + r(90), 70 + r(40), 18, 0xffffff, 0.9, 0xd8e2f8);
      });
      f.couches[f.couches.length - 1].derive = 9;
      // Une mer de nuages tout en bas, qu'on aperçoit au fond des trous (29/11/2026).
      JEU.Fond.couche(scene, f, 'nuages-mer', 0.5, -19, SOL, JEU.HAUTEUR - SOL, (g, w, h) => {
        const r = G.alea(77);
        g.fillStyle(0x9fb4e6, 1); g.fillRect(0, 0, w, h);
        g.fillStyle(0x8aa0d8, 1); g.fillRect(0, h * 0.6, w, h * 0.4);
        for (let x = -20; x < w; x += 46) G.nuage(g, x + r(20), 10 + r(30), 60 + r(30), 20, 0xf4f7ff, 1, 0xb8c8ec);
      });
      G.motes(scene, 0xffffff, { texture: 'etoile', frequence: 500, vy: -8, echelle: 0.8 });
    },

    // Niveau 4 : l'antichambre du palais, entre les nuages et le marbre ; ciel du matin,
    // nuages au loin, colonnes de marbre espacées, tentures dorées, nuages au pied des colonnes.
    antichambre(scene, f) {
      const G = JEU.Gfx, SOL = JEU.Fond.SOL;
      G.ciel(scene, 'ciel-antichambre', [[0, '#5a8ad8'], [0.5, '#a8d0f4'], [0.8, '#ffe4b8'], [1, '#ffcf90']]);
      G.soleil(scene, 380, 120, 110, '#fff0b0', 0.04, { alpha: 0.9 });
      JEU.Fond.couche(scene, f, 'anti-loin', 0.12, -30, 0, SOL, (g, w, h) => {
        const r = G.alea(83);
        for (let x = 0; x < w; x += 120) G.nuage(g, x + r(50), 70 + r(70), 100 + r(60), 24, 0xf4f7ff, 1, 0xc0d0f0);
      }).setAlpha(0.65);
      f.couches[f.couches.length - 1].derive = 4;
      JEU.Fond.couche(scene, f, 'anti-colonnes', 0.45, -22, 0, SOL, (g, w, h) => {
        const r = G.alea(91);
        // Linteau doré, tout en haut.
        g.fillStyle(0xd4a73a, 1); g.fillRect(0, 0, w, 10);
        g.fillStyle(0xffe066, 1); g.fillRect(0, 10, w, 2);
        g.fillStyle(0xb8862a, 1);
        for (let x = 0; x < w; x += 12) { g.fillRect(x + 2, 3, 6, 2); g.fillRect(x + 2, 3, 2, 5); }
        for (let x = 40; x < w; x += 150) {
          // Colonne de marbre.
          g.fillStyle(0xe4dcd0, 1); g.fillRect(x, 12, 18, h - 12);
          g.fillStyle(0xfaf4e8, 1); g.fillRect(x + 3, 12, 7, h - 12);
          g.fillStyle(0xc8bca8, 1); g.fillRect(x + 14, 12, 2, h - 12);
          g.fillStyle(0xffe066, 1); g.fillRect(x - 3, 12, 24, 6);
          g.fillStyle(0xb8801e, 1); g.fillRect(x - 3, 18, 24, 2);
          // Tenture dorée entre deux colonnes, une fois sur deux.
          if ((x / 150) % 2 < 1) {
            g.fillStyle(0xe0a030, 0.85);
            g.fillPoints([{ x: x + 21, y: 12 }, { x: x + 150, y: 12 }, { x: x + 150, y: 30 }, { x: x + 86, y: 58 }, { x: x + 21, y: 30 }], true);
            g.fillStyle(0xffe066, 0.9);
            g.fillPoints([{ x: x + 21, y: 28 }, { x: x + 86, y: 56 }, { x: x + 150, y: 28 }, { x: x + 150, y: 31 }, { x: x + 86, y: 59 }, { x: x + 21, y: 31 }], true);
          }
          // Un nuage au pied de la colonne.
          G.nuage(g, x - 26 + r(10), h - 22, 70, 20, 0xffffff, 0.95, 0xd8e2f8);
        }
      });
      JEU.Fond.couche(scene, f, 'anti-pres', 0.75, -18, 0, SOL, (g, w, h) => {
        const r = G.alea(97);
        for (let x = 60; x < w; x += 260) G.nuage(g, x + r(90), h - 14 - r(10), 80 + r(40), 16, 0xffffff, 0.85, 0xd8e2f8);
      });
      f.couches[f.couches.length - 1].derive = 8;
      G.motes(scene, 0xffe066, { frequence: 320, vy: -12 });
    },

    // Niveau 5 : le palais d'Éos ; colonnes, frise, grand soleil (ajouté par la scène du boss).
    palais(scene, f) {
      const G = JEU.Gfx, SOL = JEU.Fond.SOL;
      G.ciel(scene, 'ciel-palais', [[0, '#fff0c0'], [0.45, '#ffc070'], [1, '#d06040']]);
      JEU.Fond.couche(scene, f, 'palais-colonnes', 0.5, -20, 0, SOL, (g, w, h) => {
        // Frise au plafond.
        g.fillStyle(0x9a6a14, 1); g.fillRect(0, 0, w, 22);
        g.fillStyle(0xd4a73a, 1); g.fillRect(0, 20, w, 2);
        g.fillStyle(0xb8862a, 1);
        for (let x = 0; x < w; x += 12) { g.fillRect(x, 8, 8, 2); g.fillRect(x, 8, 2, 8); g.fillRect(x + 4, 12, 4, 2); }
        // Colonnes.
        for (let x = 30; x < w; x += 96) {
          g.fillStyle(0xd8c4a0, 1); g.fillRect(x, 22, 16, h - 22);
          g.fillStyle(0xf4e4c0, 1); g.fillRect(x + 3, 22, 6, h - 22);
          g.fillStyle(0xc0a880, 1); g.fillRect(x + 12, 22, 2, h - 22);
          g.fillStyle(0xffe066, 1); g.fillRect(x - 3, 22, 22, 6); g.fillRect(x - 3, h - 8, 22, 8);
          g.fillStyle(0xb8801e, 1); g.fillRect(x - 3, 28, 22, 2);
        }
        // Balustrade basse entre les colonnes.
        g.fillStyle(0xf4e4c0, 0.8); g.fillRect(0, 126, w, 4);
        for (let x = 4; x < w; x += 10) g.fillRect(x, 130, 3, 24);
        g.fillRect(0, 154, w, 4);
      });
      G.motes(scene, 0xffe066, { frequence: 220, vy: -16 });
    }
  }
};

// ---------------------------------------------------------------------------------
// Tuiles du sol par décor ('nom-tuile' avec le dessus, 'nom-tuile-pleine' dessous) et portes.
JEU.creerTexturesDecor = function (scene, nom) {
  const motif = (fn) => {
    const lignes = [];
    for (let y = 0; y < 16; y++) { let l = ''; for (let x = 0; x < 16; x++) l += fn(x, y); lignes.push(l); }
    return lignes;
  };
  const r = JEU.Gfx.alea(nom.length * 17);
  const noeuds = {}; for (let i = 0; i < 6; i++) noeuds[Math.floor(r(16)) + ',' + Math.floor(r(16))] = true;
  const T = {
    nuit: {
      pal: { H: 0x7a6a8f, h: 0x9a8aae, M: 0x4a3b5c, m: 0x3a2d48 },
      haut: (x, y) => (y === 0 ? 'H' : y === 1 ? ((x % 5) ? 'H' : 'h') : ((x * 7 + y * 3) % 11 === 0 ? 'm' : 'M')),
      plein: (x, y) => ((x * 7 + y * 3) % 11 === 0 ? 'm' : 'M')
    },
    chambre: { // parquet
      pal: { H: 0xb08866, h: 0x8f6344, M: 0x7a5236, m: 0x4a3020 },
      haut: (x, y) => (y === 0 ? 'H' : y === 1 ? 'h' : (y % 5 === 1 || (y > 1 && y < 6 && x === 3) || (y > 6 && y < 11 && x === 11) || (y > 11 && x === 6)) ? 'm' : (noeuds[x + ',' + y] ? 'h' : 'M')),
      plein: (x, y) => ((y % 5 === 1 || (y > 1 && y < 6 && x === 3) || (y > 6 && y < 11 && x === 11) || (y > 11 && x === 6)) ? 'm' : 'M')
    },
    couloir: { // carrelage
      pal: { H: 0xcfc4b8, h: 0x9a8a7e, M: 0x8a7a70, m: 0x5a4e48 },
      haut: (x, y) => (y === 0 ? 'H' : (x % 8 === 7 || y % 8 === 7) ? 'm' : ((Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? 'h' : 'M')),
      plein: (x, y) => ((x % 8 === 7 || y % 8 === 7) ? 'm' : ((Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? 'h' : 'M'))
    },
    rue: { // trottoir puis pavés
      pal: { H: 0xb8bcc8, h: 0x8a8f9a, M: 0x5a5f6a, m: 0x3e424c, p: 0x6a7080 },
      haut: (x, y) => (y === 0 ? 'H' : y < 4 ? ((x % 8 === 7 || y === 3) ? 'm' : 'h') : (((x + (Math.floor(y / 4) % 2) * 2) % 4 === 3 || y % 4 === 3) ? 'm' : ((x + y) % 4 === 0 ? 'p' : 'M'))),
      plein: (x, y) => ((((x + (Math.floor(y / 4) % 2) * 2) % 4 === 3) || y % 4 === 3) ? 'm' : ((x + y) % 4 === 0 ? 'p' : 'M'))
    },
    nuages: { // nuage : dessus blanc et bosselé, dessous bleuté
      pal: { H: 0xffffff, h: 0xf0f3fb, M: 0xd6dcef, m: 0xb8c2e0 },
      haut: (x, y) => (y === 0 ? ((x % 7 === 3 || x % 7 === 4) ? '.' : 'H') : y < 3 ? 'H' : y < 8 ? 'h' : y < 14 ? 'M' : ((x % 5 === 2) ? 'M' : 'm')),
      plein: (x, y) => (y < 2 ? 'h' : y < 12 ? 'M' : (((x + y) % 5 === 0) ? 'm' : 'M'))
    },
    antichambre: { // marbre clair veiné, liseré d'or, nuage dessous
      pal: { H: 0xffe066, h: 0xfff3c4, M: 0xf2ece2, v: 0xd4cabc, m: 0xc8d2ea, n: 0xe4eaf8 },
      haut: (x, y) => (y === 0 ? 'H' : y === 1 ? 'h' : y < 11 ? (((x * 3 + y * 5) % 13 === 0 || (x + y * 2) % 17 === 0) ? 'v' : 'M') : y === 11 ? 'H' : ((x + y) % 5 === 0 ? 'm' : 'n')),
      plein: (x, y) => ((x + y) % 5 === 0 ? 'm' : 'n')
    },
    palais: { // marbre et or
      pal: { H: 0xffe066, h: 0xfff3c4, M: 0xf0e0c0, v: 0xd8c8a8, o: 0xb8801e, m: 0x9a6a14 },
      haut: (x, y) => (y === 0 ? 'H' : y === 1 ? 'h' : y < 10 ? (((x * 3 + y * 5) % 13 === 0 || (x + y * 2) % 17 === 0) ? 'v' : 'M') : y === 10 ? 'H' : ((x % 4 === 0 && y % 4 === 3) || (x % 4 === 2 && y % 4 === 1) ? 'm' : 'o')),
      plein: (x, y) => ((x % 4 === 0 && y % 4 === 3) || (x % 4 === 2 && y % 4 === 1) ? 'm' : 'o')
    }
  };
  const t = T[nom] || T.nuit;
  JEU.dessinerPixels(scene, nom + '-tuile', motif(t.haut), t.pal);
  JEU.dessinerPixels(scene, nom + '-tuile-pleine', motif(t.plein), t.pal);

  // Portes : bois à panneaux, poignée dorée ; ouverte, l'embrasure est pleine de lumière.
  if (!scene.textures.exists('porte-fermee')) {
    const porte = (ouverte) => {
      const lignes = [];
      for (let y = 0; y < 32; y++) {
        let l = '';
        for (let x = 0; x < 16; x++) {
          let c;
          if (x === 0 || x === 15 || y === 0 || y === 1) c = 'C';
          else if (ouverte) c = (x < 4 || y < 4) ? 'B' : (x === 4 || y === 4) ? 'c' : ((x + y) % 6 === 0 ? 'l' : 'L');
          else if (y === 18 && (x === 12 || x === 13)) c = 'O';
          else if ((y >= 4 && y <= 13 && (x === 3 || x === 12 || y === 4 || y === 13)) || (y >= 17 && y <= 28 && (x === 3 || x === 12 || y === 17 || y === 28))) c = 'c';
          else if ((y > 4 && y < 13 && x > 3 && x < 12) || (y > 17 && y < 28 && x > 3 && x < 12)) c = 'b';
          else c = 'B';
          l += c;
        }
        lignes.push(l);
      }
      return lignes;
    };
    const pal = { C: 0x3d2414, B: 0x6b3f22, b: 0x7a4a2a, c: 0x4a2c16, O: 0xffe066, L: 0xfff3c4, l: 0xffe9a8 };
    JEU.dessinerPixels(scene, 'porte-fermee', porte(false), pal, { contour: 0x2a1810 });
    JEU.dessinerPixels(scene, 'porte-ouverte', porte(true), pal, { contour: 0x2a1810 });
  }
};
