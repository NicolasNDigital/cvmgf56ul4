// Effets ajoutés le 12/11/2026 (demande de Nicolas : des graphismes « encore plus wow ») :
// ombres au sol, éclats d'impact et de défaite, ouverture et fermeture en iris, rémanences,
// premier plan en parallaxe, neige, rais de lumière ; puis profondeur du sol, oiseaux, brasiers,
// nuages qui dérivent. Tout est dessiné par le code.
// (Une lueur sur toute l'image a été essayée et écartée : elle voilait les décors et les textes.)
window.JEU = window.JEU || {};

JEU.Fx = {
  textures(scene) {
    if (!scene.textures.exists('ombre')) {
      const g = scene.make.graphics({ add: false });
      g.fillStyle(0x000000, 0.18); g.fillEllipse(12, 4, 24, 8);
      g.fillStyle(0x000000, 0.22); g.fillEllipse(12, 4, 16, 5);
      g.generateTexture('ombre', 24, 8);
      g.clear();
      // Croissant du coup de Culot.
      g.lineStyle(4, 0xffffff, 1);
      g.beginPath(); g.arc(4, 16, 14, -1.05, 1.05); g.strokePath();
      g.lineStyle(2, 0xffffff, 0.6);
      g.beginPath(); g.arc(0, 16, 14, -0.8, 0.8); g.strokePath();
      g.generateTexture('croissant', 22, 32);
      g.destroy();
    }
  },

  // Étoile d'impact quand un coup porte.
  impact(scene, x, y, couleur) {
    const e = scene.add.image(x, y, 'etincelle').setDepth(22).setTint(couleur || 0xffffff).setBlendMode(Phaser.BlendModes.ADD).setScale(0.6);
    scene.tweens.add({ targets: e, scale: 2.2, angle: 90, alpha: 0, duration: 160, onComplete: () => e.destroy() });
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2, d = 8 + Math.random() * 10;
      const p = scene.add.rectangle(x, y, 2, 2, couleur || 0xfff3c4, 1).setDepth(22);
      scene.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, duration: 220, onComplete: () => p.destroy() });
    }
  },

  // Un monstre battu : anneau, fumée, éclats qui retombent, étoiles ; un bref arrêt sur image.
  eclatMonstre(scene, x, y) {
    const anneau = scene.add.circle(x, y, 4).setStrokeStyle(2, 0xffffff, 0.9).setDepth(22);
    scene.tweens.add({ targets: anneau, radius: 22, alpha: 0, duration: 260, onComplete: () => anneau.destroy() });
    for (let i = 0; i < 4; i++) {
      const f = scene.add.circle(x + Phaser.Math.Between(-6, 6), y + Phaser.Math.Between(-4, 4), 3, 0xf4f0ff, 0.7).setDepth(21);
      scene.tweens.add({ targets: f, radius: 9 + i * 2, y: f.y - 10 - i * 3, alpha: 0, duration: 380 + i * 60, onComplete: () => f.destroy() });
    }
    const e = scene.add.particles(x, y, 'px', {
      speed: { min: 50, max: 150 }, angle: { min: 200, max: 340 }, gravityY: 420, lifespan: { min: 350, max: 650 },
      scale: { start: 1.2, end: 0.3 }, alpha: { start: 1, end: 0 }, tint: [0xffffff, 0xffe066, 0xfff3c4, 0xff8a94], emitting: false
    }).setDepth(22);
    e.explode(12);
    const s = scene.add.particles(x, y, 'etincelle', {
      speed: { min: 20, max: 70 }, lifespan: 450, scale: { start: 0.8, end: 0 }, alpha: { start: 1, end: 0 },
      tint: 0xffe066, blendMode: Phaser.BlendModes.ADD, emitting: false
    }).setDepth(22);
    s.explode(5);
    scene.time.delayedCall(800, () => { e.destroy(); s.destroy(); });
    scene.cameras.main.shake(70, 0.0025);
    // Arrêt sur image de 45 ms, sauf si une carte est déjà à l'écran.
    if (!scene.enPause && scene.physics && !scene.fini) {
      scene.physics.pause();
      scene.time.delayedCall(45, () => { if (!scene.enPause && !scene.fini) scene.physics.resume(); });
    }
  },

  // Rémanence : une silhouette dorée qui s'efface (double saut).
  remanence(scene, sprite, teinte) {
    const im = scene.add.image(sprite.x, sprite.y, sprite.texture.key).setOrigin(sprite.originX, sprite.originY)
      .setFlipX(sprite.flipX).setAngle(sprite.angle).setDepth(sprite.depth - 1).setTintFill(teinte || 0xffe066).setAlpha(0.55);
    scene.tweens.add({ targets: im, alpha: 0, scale: 1.15, duration: 300, onComplete: () => im.destroy() });
  },

  // Iris : un disque de nuit qui s'ouvre (ouvrir = true) ou se ferme autour d'un point de l'écran.
  iris(scene, ouvrir, x, y, duree, cb) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, max = Math.hypot(L, H);
    const g = scene.add.graphics().setScrollFactor(0).setDepth(400);
    const dessiner = (r) => {
      g.clear();
      g.fillStyle(0x0e0a1c, 1);
      // Quatre bandes autour du carré qui contient le disque, puis les coins du disque en paliers.
      g.fillRect(0, 0, L, Math.max(0, y - r)); g.fillRect(0, y + r, L, Math.max(0, H - y - r));
      g.fillRect(0, y - r, Math.max(0, x - r), 2 * r); g.fillRect(x + r, y - r, Math.max(0, L - x - r), 2 * r);
      const pas = 2;
      for (let dy = -r; dy < r; dy += pas) {
        const demi = Math.sqrt(Math.max(0, r * r - (dy + pas / 2) * (dy + pas / 2)));
        g.fillRect(x - r, y + dy, r - demi, pas);
        g.fillRect(x + demi, y + dy, r - demi, pas);
      }
    };
    dessiner(ouvrir ? 0 : max);
    scene.tweens.addCounter({ from: ouvrir ? 0 : max, to: ouvrir ? max : 0, duration: duree, ease: ouvrir ? 'Sine.in' : 'Sine.out',
      onUpdate: (tw) => dessiner(Math.round(tw.getValue())),
      onComplete: () => { if (ouvrir) g.destroy(); if (cb) cb(); } });
    return g;
  },

  // Le sol s'assombrit vers le bas de l'écran : on sent son épaisseur.
  profondeur(scene) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, haut = JEU.Fond.SOL + 6, h = H - haut;
    if (!scene.textures.exists('profondeur')) {
      const t = scene.textures.createCanvas('profondeur', 4, h), ctx = t.getContext();
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(0.5, 'rgba(10,6,24,0.28)'); g.addColorStop(1, 'rgba(10,6,24,0.62)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 4, h); t.refresh();
    }
    return scene.add.image(0, haut, 'profondeur').setOrigin(0).setDisplaySize(L, h).setScrollFactor(0).setDepth(0.4);
  },

  // Un vol d'oiseaux traverse le ciel de temps en temps, loin derrière. Depuis le 25/12/2026,
  // de vrais petits oiseaux (tête, bec, queue) qui battent des ailes en trois temps, au lieu de
  // V sombres qui se retournaient et passaient pour des chauves-souris.
  oiseaux(scene, couleur) {
    JEU.creerTexturesOiseaux(scene);
    const L = JEU.LARGEUR;
    const vol = () => {
      const n = Phaser.Math.Between(3, 6), y0 = Phaser.Math.Between(20, 90), sens = Math.random() < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const o = scene.add.image(sens > 0 ? -20 - i * 12 : L + 20 + i * 12, y0 + (i % 2) * 7 + i * 2, 'oiseau-1')
          .setScrollFactor(0).setDepth(-12).setTint(couleur).setAlpha(0.9).setFlipX(sens < 0);
        // Trois battements (haut, milieu, bas, milieu), puis un temps de vol plané.
        let n = i;
        const ev = scene.time.addEvent({ delay: 95 + i * 7, loop: true, callback: () => {
          if (!o.active) { ev.remove(); return; }
          n++;
          const k = n % 12;
          o.setTexture(k < 8 ? ['oiseau-1', 'oiseau-2', 'oiseau-3', 'oiseau-2'][k % 4] : 'oiseau-2');
        } });
        scene.tweens.add({ targets: o, x: sens > 0 ? L + 30 : -30, y: o.y - 18, duration: 9000 + i * 300, onComplete: () => { scene.tweens.killTweensOf(o); o.destroy(); } });
      }
    };
    scene.time.delayedCall(1500, vol);
    scene.time.addEvent({ delay: 11000, loop: true, callback: vol });
  },

  // Brasier doré : une vasque sur son pied, des flammes qui dansent, une lueur qui vacille.
  brasier(scene, x, sol) {
    const g = scene.add.graphics().setDepth(0.6);
    g.fillStyle(0x9a6a14, 1); g.fillRect(x - 2, sol - 20, 4, 20); g.fillRect(x - 6, sol - 3, 12, 3);
    g.fillStyle(0xffe066, 1); g.fillRect(x - 1, sol - 20, 1, 18);
    g.fillStyle(0xb8801e, 1); g.fillPoints([{ x: x - 9, y: sol - 27 }, { x: x + 9, y: sol - 27 }, { x: x + 5, y: sol - 20 }, { x: x - 5, y: sol - 20 }], true);
    g.fillStyle(0xffe066, 1); g.fillRect(x - 10, sol - 28, 20, 2);
    g.fillStyle(0xfff3c4, 1); g.fillRect(x - 9, sol - 28, 6, 1);
    const lueur = scene.add.image(x, sol - 34, 'halo-ffe9a8-40').setBlendMode(Phaser.BlendModes.ADD).setDepth(0.7).setAlpha(0.55).setTint(0xffb040);
    scene.tweens.add({ targets: lueur, alpha: 0.3, scale: 0.85, duration: 240, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    scene.add.particles(x, sol - 29, 'px', {
      x: { min: -6, max: 6 }, lifespan: { min: 320, max: 620 }, speedY: { min: -48, max: -22 }, speedX: { min: -6, max: 6 },
      scale: { start: 1.7, end: 0.2 }, alpha: { start: 1, end: 0 }, frequency: 55,
      color: [0xfff3c4, 0xffe066, 0xffa030, 0xe04020], blendMode: Phaser.BlendModes.ADD
    }).setDepth(0.8);
  },

  // Rais de lumière obliques, loin derrière le jeu, qui respirent lentement.
  rais(scene, couleur, force) {
    const cle = 'rais-' + couleur.toString(16);
    if (!scene.textures.exists(cle)) {
      const g = scene.make.graphics({ add: false });
      [[60, 46, 0.5], [170, 22, 0.35], [250, 70, 0.6], [390, 34, 0.4], [470, 54, 0.5]].forEach(([x, w, a]) => {
        g.fillStyle(couleur, a);
        g.fillPoints([{ x: x, y: 0 }, { x: x + w, y: 0 }, { x: x + w - 150, y: 200 }, { x: x - 150, y: 200 }], true);
      });
      g.generateTexture(cle, 560, 200);
      g.destroy();
    }
    const im = scene.add.image(-20, 0, cle).setOrigin(0).setScrollFactor(0).setDepth(-6).setBlendMode(Phaser.BlendModes.ADD).setAlpha((force || 0.2) * 0.6);
    scene.tweens.add({ targets: im, alpha: force || 0.2, x: -50, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return im;
  },

  // Premier plan par décor : passe devant les personnages (profondeur 58), plus vite que le sol.
  premierPlan(scene, nom, f) {
    // Interrupteur d'essai : JEU.sansPremierPlan = true dans la console coupe ces couches,
    // pour comparer la fluidité sur un téléphone lent.
    if (JEU.sansPremierPlan) return;
    const G = JEU.Gfx, L = JEU.LARGEUR, SOL = JEU.Fond.SOL;
    const devant = (cle, hauteur, y, fn) => JEU.Fond.couche(scene, f, cle, 1.25, 58, y, hauteur, fn);
    if (nom === 'couloir') {
      // Suspensions : abat-jour rouge sombre, lueur chaude dessous.
      devant('couloir-devant', 64, 0, (g, w) => {
        for (let x = 90; x < w; x += 230) {
          g.fillStyle(0x14101e, 1); g.fillRect(x, 0, 1, 16);
          G.haloPaliers(g, x, 30, 30, 0xffe9a8, 0.22, 5);
          g.fillStyle(0x6a1018, 1); g.fillPoints([{ x: x - 5, y: 16 }, { x: x + 6, y: 16 }, { x: x + 11, y: 26 }, { x: x - 10, y: 26 }], true);
          g.fillStyle(0xffe066, 1); g.fillRect(x - 10, 26, 21, 1);
          g.fillStyle(0xfff3c4, 1); g.fillRect(x - 2, 27, 5, 2);
        }
      });
    } else if (nom === 'rue') {
      this.oiseaux(scene, 0x5a6480);
      // Il neige, et une guirlande de Noël passe au premier plan.
      scene.add.particles(0, 0, 'flocon', {
        x: { min: -20, max: L + 20 }, y: -4, lifespan: 8200, speedY: { min: 16, max: 28 }, speedX: { min: -10, max: 4 },
        scale: { min: 0.6, max: 1.3 }, alpha: { start: 0.95, end: 0.5 }, frequency: 110, quantity: 1
      }).setScrollFactor(0).setDepth(57);
      const guirlande = devant('rue-devant', 40, 0, (g, w) => {
        const couleurs = [0xff5a5a, 0xffe066, 0x6ad06a, 0x6ab0ff];
        let k = 0;
        for (let x0 = -40; x0 < w; x0 += 130) {
          for (let i = 0; i <= 130; i += 2) {
            const y = 3 + Math.sin((i / 130) * Math.PI) * 15;
            g.fillStyle(0x14101e, 1); g.fillRect(x0 + i, y, 2, 1);
            if (i % 12 === 6) {
              const c = couleurs[k++ % 4];
              G.haloPaliers(g, x0 + i + 1, y + 4, 7, c, 0.3, 3);
              g.fillStyle(c, 1); g.fillRect(x0 + i, y + 2, 3, 4);
              g.fillStyle(0xffffff, 0.8); g.fillRect(x0 + i, y + 2, 1, 2);
            }
          }
        }
      });
      scene.tweens.add({ targets: guirlande, alpha: 0.75, duration: 700, yoyo: true, repeat: -1 });
    } else if (nom === 'nuages' || nom === 'antichambre') {
      // Des voiles de nuage passent devant, en haut et sous le sol ; des rais de soleil derrière.
      this.rais(scene, 0xfff0b0, 0.16);
      this.oiseaux(scene, nom === 'nuages' ? 0x6a7aa8 : 0x7a88b0);
      // La lumière du soleil déborde un peu sur le premier plan.
      G.soleil(scene, nom === 'nuages' ? 400 : 380, nom === 'nuages' ? 60 : 120, 110, '#fff0b0', 0.05, { profondeur: 56, alpha: 0.2 });
      if (nom === 'antichambre') for (let x = 110; x < scene.largeurMonde - 60; x += 256) this.brasier(scene, x, SOL);
      const brume = devant(nom + '-devant', JEU.HAUTEUR, 0, (g, w, h) => {
        const r = G.alea(nom.length * 13);
        for (let x = 30; x < w; x += 210) {
          G.nuage(g, x + r(60), -10 + r(8), 110 + r(60), 22, 0xffffff, 0.5);
          G.nuage(g, x + 90 + r(60), 214 + r(26), 120 + r(60), 26, 0xffffff, 0.4);
        }
      });
      brume.setAlpha(0.45);
      scene.tweens.add({ targets: brume, alpha: 0.3, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      f.couches[f.couches.length - 1].derive = 10;
    } else if (nom === 'palais') {
      this.rais(scene, 0xffe9a8, 0.14);
      [88, 200, 312].forEach((x) => this.brasier(scene, x, SOL));
      G.motes(scene, 0xfff3c4, { frequence: 420, vy: -10, profondeur: 58, texture: 'etincelle', echelle: 0.6 });
    } else if (nom === 'chambre') {
      this.rais(scene, 0x9fb0ff, 0.08);
    }
  }
};
