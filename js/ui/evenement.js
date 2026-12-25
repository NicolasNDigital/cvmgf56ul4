// Les deux grands moments du jeu, par-dessus le niveau (demandes de Nicolas du 11/11/2026) :
// l'acquisition d'une attaque (« Bravo Lucille ! ») et le pouvoir spécial
// « Sommeil très profond, presque coma » (le nom lettre par lettre, en très grand).
// La scène met le jeu en pause avant d'appeler ; cb est appelé à la fin.
window.JEU = window.JEU || {};

JEU.Evenement = {
  // Confettis fixés à l'écran.
  confettis(scene, x, y, objets) {
    const e = scene.add.particles(x, y, 'px', {
      speed: { min: 80, max: 260 }, angle: { min: 200, max: 340 },
      gravityY: 300, lifespan: { min: 1100, max: 2000 },
      scale: { start: 1.6, end: 0.4 }, alpha: { start: 1, end: 0 },
      tint: [0xffe066, 0xfff3c4, 0xc0202a, 0xffffff, 0xff8a94, 0x9fd0ff],
      rotate: { min: 0, max: 360 }, emitting: false
    }).setScrollFactor(0).setDepth(306);
    e.explode(90);
    const s = scene.add.particles(x, y, 'etincelle', {
      speed: { min: 30, max: 120 }, lifespan: { min: 700, max: 1400 },
      scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 },
      tint: 0xfff3c4, blendMode: Phaser.BlendModes.ADD, emitting: false
    }).setScrollFactor(0).setDepth(306);
    s.explode(30);
    objets.push(e, s);
  },

  // La photo du cadeau (choisie par Nicolas le 22/12/2026). Elle n'est demandée qu'à l'entrée
  // du palais d'Éos, jamais avant.
  prechargerPhoto() {
    if (this.imagePhoto) return;
    const img = new Image();
    img.onerror = () => { img.echec = true; };
    img.src = 'assets/images/cadeau.jpg';
    this.imagePhoto = img;
  },

  // Pose la photo par-dessus le canevas, en HTML : dans le canevas (480 × 270, agrandi), elle
  // serait floue et pixélisée ; au-dessus, elle garde la netteté de l'écran du téléphone.
  // (gx, gy) et taille sont en pixels du jeu. Renvoie { retirer } ou null si l'image manque ;
  // secours() est appelé si elle échoue en cours de route.
  photo(scene, gx, gy, taille, secours) {
    this.prechargerPhoto();
    if (this.imagePhoto.echec) return null;
    const el = document.createElement('img');
    el.id = 'photo-cadeau';
    el.alt = '';
    el.src = this.imagePhoto.src;
    document.body.appendChild(el);
    // Recalée à chaque image : Phaser redimensionne le canevas un peu après une rotation.
    let cle = '';
    const placer = () => {
      const r = scene.game.canvas.getBoundingClientRect(), k = r.height / JEU.HAUTEUR, s = taille * k;
      const nouvelle = [r.left, r.top, r.height].join();
      if (nouvelle === cle) return;
      cle = nouvelle;
      Object.assign(el.style, {
        left: (r.left + gx * k) + 'px', top: (r.top + gy * k) + 'px',
        width: s + 'px', height: s + 'px', borderWidth: Math.max(2, Math.round(1.5 * k)) + 'px'
      });
    };
    placer();
    scene.events.on('postupdate', placer);
    const base = 'translate(-50%, -50%) ';
    const entree = el.animate([
      { transform: base + 'scale(0) rotate(-10deg)' },
      { transform: base + 'scale(1.1) rotate(3deg)', offset: 0.7 },
      { transform: base + 'scale(1) rotate(0deg)' }
    ], { duration: 800, delay: 150, easing: 'ease-out', fill: 'both' });
    entree.onfinish = () => {
      if (!el.isConnected) return;
      el.animate([
        { transform: base + 'scale(1) rotate(-1.5deg)' },
        { transform: 'translate(-50%, calc(-50% - 4px)) scale(1.04) rotate(1.5deg)' }
      ], { duration: 1700, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', fill: 'both' });
    };
    let parti = false;
    const enlever = () => { if (parti) return; parti = true; scene.events.off('postupdate', placer); el.remove(); };
    el.onerror = () => { enlever(); if (secours) secours(); };
    scene.events.once('shutdown', enlever);
    return {
      retirer: (duree) => {
        if (parti) return;
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duree || 400, fill: 'forwards' }).onfinish = enlever;
      }
    };
  },

  // Attend un toucher (ou Entrée), après un délai qui évite le doigt déjà posé.
  attendreToucher(scene, delai, cb) {
    scene.time.delayedCall(delai, () => {
      let fait = false;
      const suite = () => {
        if (fait) return;
        fait = true;
        scene.input.off('pointerdown', suite);
        scene.input.keyboard.off('keydown-ENTER', suite);
        cb();
      };
      scene.input.once('pointerdown', suite);
      scene.input.keyboard.once('keydown-ENTER', suite);
    });
  },

  // « Bravo Lucille ! Tu as débloqué une nouvelle attaque dans ta quête. »
  // opts : { nom, texte, dessin, demo ('rireGras' ou 'poudreDodo') }.
  nouvelleAttaque(scene, opts, cb) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, C = JEU.COULEURS, T = JEU.TEXTES.acquisition, G = JEU.Gfx;
    const objets = [], minuteries = [];
    const fixe = (o, p) => { o.setScrollFactor(0).setDepth(p); objets.push(o); return o; };
    const plusTard = (ms, fn) => minuteries.push(scene.time.delayedCall(ms, fn));
    const texte = (x, y, t, taille, couleur) => {
      const o = fixe(scene.add.text(x, y, t, Object.assign({}, JEU.POLICE, { fontSize: taille, color: couleur || C.creme, align: 'center', lineSpacing: 5, wordWrap: { width: L - 70 } })).setOrigin(0.5), 304);
      o.setShadow(taille === '11px' ? 1 : 2, taille === '11px' ? 1 : 2, taille === '11px' ? '#000000' : '#5a1a1a', 0, false, true);
      return o;
    };
    scene.carteUI.active = true;

    // 1. Le jeu se fige, l'écran blanchit puis s'assombrit, la fanfare joue.
    scene.cameras.main.flash(350, 255, 255, 255);
    JEU.Audio.jouer('fanfare');
    const voile = fixe(scene.add.rectangle(L / 2, H / 2, L, H, 0x0e0a1c, 0), 300);
    scene.tweens.add({ targets: voile, fillAlpha: 0.86, duration: 350 });
    const rayons = G.rayons(scene, L / 2, 150, 130, 0xffe066, 0, 301);
    objets.push(rayons);
    rayons.setAlpha(0);
    scene.tweens.killTweensOf(rayons);
    scene.tweens.add({ targets: rayons, alpha: 0.16, duration: 600, delay: 200 });
    scene.tweens.add({ targets: rayons, angle: 360, duration: 14000, repeat: -1 });

    // 2. « Bravo Lucille ! » qui rebondit, sous une gerbe d'étoiles et de confettis.
    const bravo = texte(L / 2, 36, T.bravo, '33px', C.or).setScale(0);
    scene.tweens.add({ targets: bravo, scale: 1, duration: 550, delay: 250, ease: 'Back.out',
      onComplete: () => scene.tweens.add({ targets: bravo, scale: 1.06, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' }) });
    plusTard(300, () => { this.confettis(scene, L / 2, 60, objets); scene.cameras.main.shake(150, 0.003); });
    plusTard(900, () => { this.confettis(scene, 90, 90, objets); this.confettis(scene, L - 90, 90, objets); });

    // 3. La phrase de Nicolas.
    const phrase = texte(L / 2, 64, T.debloque, '11px').setAlpha(0);
    scene.tweens.add({ targets: phrase, alpha: 1, duration: 400, delay: 800 });

    // 4. Le nom de l'attaque, en grand, avec son icône ; Lucille la fait une fois devant un halo.
    const halo = fixe(scene.add.image(L / 2, 142, 'halo-ffe9a8-40').setBlendMode(Phaser.BlendModes.ADD).setScale(0).setAlpha(0.9), 302);
    const lucille = fixe(scene.add.image(L / 2 - 24, 176, 'lucille').setOrigin(0.5, 1).setScale(2).setAlpha(0), 303);
    const nom = texte(L / 2, 92, opts.nom, '22px', C.or).setAlpha(0).setScale(2.5);
    plusTard(1400, () => {
      JEU.Audio.jouer('ramasser');
      scene.tweens.add({ targets: nom, alpha: 1, scale: 1, duration: 350, ease: 'Back.out' });
      scene.tweens.add({ targets: halo, scale: 1.7, duration: 500, ease: 'Sine.out',
        onComplete: () => scene.tweens.add({ targets: halo, scale: 1.9, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }) });
      scene.tweens.add({ targets: lucille, alpha: 1, duration: 300 });
      if (opts.dessin && scene.textures.exists(opts.dessin)) {
        [-1, 1].forEach((cote) => {
          const icone = fixe(scene.add.image(L / 2 + cote * (nom.width / 2 + 22), 92, opts.dessin).setScale(0), 304);
          scene.tweens.add({ targets: icone, scale: 1.5, duration: 400, ease: 'Back.out' });
          scene.tweens.add({ targets: icone, y: 89, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        });
      }
    });
    const demo = () => {
      if (opts.demo === 'rireGras') {
        JEU.Audio.jouer('rire');
        scene.tweens.add({ targets: lucille, angle: -10, duration: 120, yoyo: true });
        const ha = texte(L / 2 + 44, 122, JEU.TEXTES.interface.coups.rireGras, '22px', '#ffffff');
        scene.tweens.add({ targets: ha, y: 108, alpha: 0, scale: 1.5, duration: 700, onComplete: () => ha.setVisible(false) });
        for (let i = 0; i < 3; i++) {
          const c = fixe(scene.add.circle(L / 2 - 4, 140, 8).setStrokeStyle(2, 0xffffff, 0.9), 303);
          scene.tweens.add({ targets: c, radius: 44 + i * 14, x: L / 2 + 50 + i * 14, alpha: 0, duration: 520, delay: i * 110, onComplete: () => c.setVisible(false) });
        }
      } else {
        JEU.Audio.jouer('poudre');
        scene.tweens.add({ targets: lucille, angle: 8, duration: 100, yoyo: true });
        const p = fixe(scene.add.image(L / 2 - 8, 146, 'poudre').setScale(2), 303);
        scene.tweens.add({ targets: p, x: L / 2 + 86, duration: 520, ease: 'Linear' });
        scene.tweens.add({ targets: p, y: 124, duration: 260, yoyo: true, ease: 'Sine.out', onComplete: () => {
          p.setVisible(false);
          JEU.Audio.jouer('pouf');
          JEU.nueeDePoudre(scene, L / 2 + 86, 146, 303, true);
          const pouf = texte(L / 2 + 86, 126, JEU.TEXTES.interface.coups.poudre, '22px', '#cfe6ff');
          scene.tweens.add({ targets: pouf, y: 112, alpha: 0, duration: 600, onComplete: () => pouf.setVisible(false) });
        } });
      }
    };
    plusTard(2000, () => { demo(); minuteries.push(scene.time.addEvent({ delay: 2200, loop: true, callback: demo })); });

    // 5. La description, puis « Touche l'écran ».
    const description = texte(L / 2, 212, opts.texte, '11px').setAlpha(0);
    scene.tweens.add({ targets: description, alpha: 1, duration: 400, delay: 2300 });
    const toucher = texte(L / 2, 256, T.toucher, '11px', C.or).setAlpha(0);
    plusTard(2800, () => scene.tweens.add({ targets: toucher, alpha: { from: 0.2, to: 1 }, duration: 550, yoyo: true, repeat: -1 }));

    this.attendreToucher(scene, 2800, () => {
      minuteries.forEach((m) => m.remove(false));
      objets.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); });
      scene.carteUI.active = false;
      JEU.Audio.jouer('carte');
      if (cb) cb();
    });
  },

  // « Sommeil très profond, presque coma ». premiere : avec l'explication et un toucher ;
  // les fois suivantes, la même chose en plus court, sans toucher.
  pouvoir(scene, premiere, cb) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, C = JEU.COULEURS, T = JEU.TEXTES.pouvoir, l = scene.lucille;
    const objets = [];
    const fixe = (o, p) => { o.setScrollFactor(0).setDepth(p); objets.push(o); return o; };
    const texte = (x, y, t, taille, couleur) => fixe(scene.add.text(x, y, t, Object.assign({}, JEU.POLICE,
      { fontSize: taille, color: couleur || C.creme, align: 'center', lineSpacing: 6, wordWrap: { width: L - 60 } })).setOrigin(0.5), 304);
    scene.carteUI.active = true;

    // 1. Lucille vacille, l'écran passe au bleu nuit, la musique s'éteint sur une note grave.
    l.setAlpha(1);
    scene.tweens.add({ targets: l, angle: { from: -9, to: 9 }, duration: 160, yoyo: true, repeat: 2, onComplete: () => l.setAngle(0) });
    JEU.Audio.etouffer(true);
    JEU.Audio.jouer('coma');
    const voile = fixe(scene.add.rectangle(L / 2, H / 2, L, H, 0x0a0a2c, 0), 300);
    scene.tweens.add({ targets: voile, fillAlpha: 0.9, duration: premiere ? 700 : 350 });
    // Quelques étoiles dans la nuit.
    const r = JEU.Gfx.alea(21);
    for (let i = 0; i < 40; i++) {
      const e = fixe(scene.add.image(Math.floor(r(L)), Math.floor(r(H)), r() < 0.25 ? 'etoile' : 'px').setAlpha(0).setScale(r(0.5, 1)), 301);
      scene.tweens.add({ targets: e, alpha: r(0.3, 0.9), duration: 500, delay: 300 + r(600),
        onComplete: () => scene.tweens.add({ targets: e, alpha: 0.1, duration: r(700, 1800), yoyo: true, repeat: -1 }) });
    }

    // 2. L'annonce.
    let debut = 300;
    if (premiere) {
      const annonce = texte(L / 2, 44, T.annonce, '11px').setAlpha(0);
      scene.tweens.add({ targets: annonce, alpha: 1, duration: 400, delay: 500 });
      debut = 1500;
    }

    // 3. Le nom, lettre par lettre, en très grand, sur deux lignes ; l'écran tremble à la fin.
    const yNom = premiere ? 96 : 110;
    const tailles = ['33px', '44px'];
    const lignes = T.lignes.map((ligne, i) => {
      const o = fixe(scene.add.text(L / 2, yNom + i * 46, ligne, Object.assign({}, JEU.POLICE,
        { fontSize: tailles[i] || '33px', color: i === 0 ? '#cfd8ff' : C.or })).setOrigin(0.5), 304);
      // Si la police de secours est plus large, on réduit pour tenir dans l'écran.
      if (o.width > L - 24) o.setFontSize(i === 0 ? '22px' : '33px');
      o.setShadow(3, 3, '#05051a', 0, false, true);
      const x0 = Math.round(L / 2 - o.width / 2);
      o.setOrigin(0, 0.5).setX(x0).setText('');
      return o;
    });
    const pas = premiere ? 55 : 30;
    let delai = debut;
    T.lignes.forEach((ligne, i) => {
      for (let k = 1; k <= ligne.length; k++) {
        const n = k;
        scene.time.delayedCall(delai, () => {
          if (!lignes[i].active) return;
          lignes[i].setText(ligne.slice(0, n));
          if (ligne[n - 1] !== ' ') JEU.Audio.jouer('lettre');
        });
        delai += pas;
      }
      delai += premiere ? 250 : 120;
    });
    const finNom = delai;
    scene.time.delayedCall(finNom, () => {
      scene.cameras.main.shake(350, 0.012);
      JEU.Audio.jouer('boum');
      const eclair = fixe(scene.add.rectangle(L / 2, H / 2, L, H, 0xcfd8ff, 0.5), 305);
      scene.tweens.add({ targets: eclair, alpha: 0, duration: 350 });
      scene.tweens.add({ targets: lignes, scale: { from: 1.12, to: 1 }, duration: 300, ease: 'Back.out' });
      // Des « z » qui montent de part et d'autre.
      for (let i = 0; i < 6; i++) {
        const z = texte(40 + (i % 2) * (L - 80) + Phaser.Math.Between(-16, 16), 210, 'z', i % 3 ? '22px' : '33px', '#9fb0ff').setAlpha(0);
        scene.tweens.add({ targets: z, y: 60 + Phaser.Math.Between(-20, 20), alpha: { from: 0.9, to: 0 }, duration: 2200, delay: i * 350, repeat: -1 });
      }
    });

    const fin = () => {
      objets.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); });
      scene.carteUI.active = false;
      JEU.Audio.etouffer(false);
      if (cb) cb();
    };

    if (premiere) {
      // 4. L'explication, puis « Touche l'écran ».
      const explication = texte(L / 2, 196, T.explication, '11px').setAlpha(0);
      scene.tweens.add({ targets: explication, alpha: 1, duration: 400, delay: finNom + 500 });
      const toucher = texte(L / 2, 246, T.toucher, '11px', C.or).setAlpha(0);
      scene.time.delayedCall(finNom + 1100, () => { if (toucher.active) scene.tweens.add({ targets: toucher, alpha: { from: 0.2, to: 1 }, duration: 550, yoyo: true, repeat: -1 }); });
      this.attendreToucher(scene, finNom + 1100, fin);
    } else {
      scene.time.delayedCall(finNom + 1300, fin);
    }
  },

  // La révélation du cadeau (demande de Nicolas du 12/11/2026 : « beaucoup plus triomphant »).
  // Lucille ouvre elle-même le paquet : un toucher, roulement de tambour, le paquet tremble
  // et laisse filer de la lumière, puis tout éclate : éclair, ondes, grands rayons qui
  // tournent, feu d'artifice, pluie de confettis, la couette immense, son nom en très grand.
  // C'est le premier endroit du jeu où le cadeau est montré et nommé.
  cadeau(scene, cb) {
    const L = JEU.LARGEUR, H = JEU.HAUTEUR, C = JEU.COULEURS, T = JEU.TEXTES.victoire, G = JEU.Gfx, cam = scene.cameras.main;
    const objets = [];
    const fixe = (o, p) => { o.setScrollFactor(0).setDepth(p); objets.push(o); return o; };
    const texte = (x, y, t, taille, couleur) => fixe(scene.add.text(x, y, t, Object.assign({}, JEU.POLICE,
      { fontSize: taille, color: couleur || C.creme, align: 'center', lineSpacing: 5, wordWrap: { width: L - 50 } })).setOrigin(0.5), 310);
    scene.carteUI.active = true;
    const cx = L / 2, cy = 128;

    // 1. Le paquet, en grand, au milieu de l'écran : à Lucille de l'ouvrir.
    const voile = fixe(scene.add.rectangle(cx, H / 2, L, H, 0x0a0718, 0), 300);
    scene.tweens.add({ targets: voile, fillAlpha: 0.78, duration: 500 });
    const halo = fixe(scene.add.image(cx, cy, 'halo-ffe066-30').setBlendMode(Phaser.BlendModes.ADD).setScale(0).setAlpha(0.9), 302);
    scene.tweens.add({ targets: halo, scale: 3.2, duration: 600, ease: 'Sine.out',
      onComplete: () => scene.tweens.add({ targets: halo, scale: 3.8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' }) });
    const paquet = fixe(scene.add.image(cx, cy, 'paquet').setScale(0), 304);
    scene.tweens.add({ targets: paquet, scale: 4, duration: 600, ease: 'Back.out',
      onComplete: () => scene.tweens.add({ targets: paquet, scale: 4.3, y: cy - 3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' }) });
    const invite = texte(cx, 236, T.ouvrir, '11px', C.or).setAlpha(0);
    scene.time.delayedCall(700, () => scene.tweens.add({ targets: invite, alpha: { from: 0.25, to: 1 }, duration: 500, yoyo: true, repeat: -1 }));

    const eclater = () => {
      // 3. Tout éclate.
      scene.tweens.killTweensOf(paquet); paquet.setVisible(false);
      cam.flash(700, 255, 250, 220);
      cam.shake(500, 0.014);
      JEU.Audio.jouer('boum');
      JEU.Audio.jouer('triomphe');
      scene.time.delayedCall(1900, () => JEU.Audio.musique('triomphe'));
      scene.tweens.add({ targets: voile, fillAlpha: 0.9, duration: 300 });
      // Ondes de choc.
      for (let i = 0; i < 4; i++) {
        const o = fixe(scene.add.circle(cx, cy, 10).setStrokeStyle(4 - i * 0.5, i % 2 ? 0xffffff : 0xffe066, 0.9), 303);
        scene.tweens.add({ targets: o, radius: 300, alpha: 0, duration: 900, delay: i * 160, ease: 'Sine.out' });
      }
      // Deux grandes roues de rayons qui tournent en sens contraires.
      [[200, 0.34, 9000, 1], [150, 0.22, 6000, -1]].forEach(([r, a, d, sens]) => {
        const roue = G.rayons(scene, cx, cy, r, 0xffe066, 0, 301);
        objets.push(roue);
        scene.tweens.killTweensOf(roue);
        roue.setAlpha(0).setScale(0.2);
        scene.tweens.add({ targets: roue, alpha: a, scale: 1.25, duration: 700, ease: 'Sine.out' });
        scene.tweens.add({ targets: roue, angle: sens * 360, duration: d, repeat: -1 });
      });
      scene.tweens.killTweensOf(halo);
      scene.tweens.add({ targets: halo, scale: 6.5, duration: 500, ease: 'Sine.out',
        onComplete: () => scene.tweens.add({ targets: halo, scale: 7.5, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' }) });
      // Confettis : trois gerbes, puis une pluie qui ne s'arrête pas.
      this.confettis(scene, cx, cy, objets);
      scene.time.delayedCall(250, () => { this.confettis(scene, 70, 150, objets); this.confettis(scene, L - 70, 150, objets); });
      const pluie = scene.add.particles(0, 0, 'px', {
        x: { min: 0, max: L }, y: -6, lifespan: 4200, speedY: { min: 40, max: 90 }, speedX: { min: -20, max: 20 }, gravityY: 12,
        scale: { min: 1, max: 1.8 }, rotate: { min: 0, max: 360 }, frequency: 35, quantity: 1,
        tint: [0xffe066, 0xfff3c4, 0xc0202a, 0xffffff, 0xff8a94, 0x9fd0ff, 0x6ad06a]
      }).setScrollFactor(0).setDepth(308);
      objets.push(pluie);
      // Feu d'artifice : une fusée monte, éclate en étoile de couleur.
      const couleurs = [0xffe066, 0xff8a94, 0x9fd0ff, 0x6ad06a, 0xffffff, 0xffb040];
      const fusee = () => {
        const x = Phaser.Math.Between(40, L - 40), y = Phaser.Math.Between(24, 110), c = Phaser.Utils.Array.GetRandom(couleurs);
        const trait = fixe(scene.add.rectangle(x, H, 2, 6, c, 0.9), 305);
        scene.tweens.add({ targets: trait, y: y, duration: 380, ease: 'Sine.out', onComplete: () => {
          trait.setVisible(false);
          JEU.Audio.jouer('feu');
          const b = scene.add.particles(x, y, 'px', {
            speed: { min: 30, max: 120 }, lifespan: { min: 600, max: 1000 }, gravityY: 70,
            scale: { start: 1.4, end: 0 }, alpha: { start: 1, end: 0 }, tint: [c, 0xffffff], blendMode: Phaser.BlendModes.ADD, emitting: false
          }).setScrollFactor(0).setDepth(305);
          b.explode(30);
          objets.push(b);
          const e = fixe(scene.add.image(x, y, 'etincelle').setTint(c).setBlendMode(Phaser.BlendModes.ADD).setScale(1), 306);
          scene.tweens.add({ targets: e, scale: 4, alpha: 0, angle: 90, duration: 350 });
        } });
      };
      for (let i = 0; i < 5; i++) scene.time.delayedCall(150 + i * 170, fusee);
      objets.push({ destroy() {}, minuterie: scene.time.addEvent({ delay: 420, loop: true, callback: fusee }) });

      // 4. La couette : la vraie photo, qui jaillit et flotte (demande de Nicolas du 22/12/2026) ;
      // à défaut, la couette en pixel art. Des étincelles tournent autour.
      const couettePixel = () => {
        const couette = fixe(scene.add.image(cx, cy + 6, 'couette').setScale(0), 307);
        scene.tweens.add({ targets: couette, scale: 5, duration: 800, delay: 150, ease: 'Back.out', onComplete: () => {
          scene.tweens.add({ targets: couette, y: cy, scale: 5.3, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
          scene.tweens.add({ targets: couette, angle: { from: -3, to: 3 }, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        } });
      };
      const photo = this.photo(scene, cx, cy + 5, 138, couettePixel);
      if (!photo) couettePixel();
      const tour = [];
      for (let i = 0; i < 10; i++) tour.push(fixe(scene.add.image(cx, cy, i % 2 ? 'etincelle' : 'etoile').setTint(i % 2 ? 0xfff3c4 : 0xffe066).setBlendMode(Phaser.BlendModes.ADD), 308));
      scene.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 5000, repeat: -1, onUpdate: (tw) => {
        const a0 = tw.getValue();
        tour.forEach((e, i) => { if (!e.active) return; const a = a0 + (i / tour.length) * Math.PI * 2; e.setPosition(cx + Math.cos(a) * 112, cy + 6 + Math.sin(a) * 52).setScale(0.8 + 0.4 * Math.sin(a * 3)); });
      } });

      // 5. Son nom, en très grand, qui s'abat sur l'écran ; un reflet passe dessus.
      const ombre = texte(cx + 3, 39, T.couette.nom, '44px', '#5a1020').setAlpha(0).setScale(3);
      const nom = texte(cx, 36, T.couette.nom, '44px', C.or).setAlpha(0).setScale(3);
      nom.setDepth(311);
      scene.time.delayedCall(900, () => {
        scene.tweens.add({ targets: [ombre, nom], alpha: 1, scale: 1, duration: 320, ease: 'Back.out', onComplete: () => {
          cam.shake(250, 0.01);
          JEU.Audio.jouer('boum');
          this.confettis(scene, cx, 40, objets);
          scene.tweens.add({ targets: [ombre, nom], scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
          const reflet = fixe(scene.add.rectangle(cx - 190, 36, 14, 44, 0xffffff, 0.4).setAngle(20).setBlendMode(Phaser.BlendModes.ADD), 312);
          scene.tweens.add({ targets: reflet, x: cx + 190, duration: 1300, repeat: -1, repeatDelay: 1500 });
        } });
      });
      const description = texte(cx, 226, T.couette.texte, '11px').setAlpha(0);
      description.setShadow(1, 1, '#000000', 0, false, true);
      // Un bandeau sombre sous le texte, pour qu'il reste lisible par-dessus les rayons.
      const bandeau = fixe(scene.add.rectangle(cx, 226, L, description.height + 14, 0x0a0718, 0.72), 309).setAlpha(0);
      scene.tweens.add({ targets: [description, bandeau], alpha: 1, duration: 500, delay: 2200 });
      const toucher = texte(cx, 258, T.toucher, '11px', C.or).setAlpha(0);
      scene.time.delayedCall(4200, () => scene.tweens.add({ targets: toucher, alpha: { from: 0.2, to: 1 }, duration: 550, yoyo: true, repeat: -1 }));
      this.attendreToucher(scene, 4200, () => {
        objets.forEach((o) => { if (o.minuterie) o.minuterie.remove(false); });
        if (photo) photo.retirer(1100);
        scene.carteUI.active = false;
        if (cb) cb();
      });
    };

    this.attendreToucher(scene, 900, () => {
      // 2. Roulement de tambour : le paquet tremble de plus en plus, la lumière s'échappe.
      scene.tweens.killTweensOf(invite); invite.setVisible(false);
      scene.tweens.killTweensOf(paquet);
      JEU.Audio.jouer('roulement');
      scene.tweens.add({ targets: paquet, angle: { from: -7, to: 7 }, duration: 55, yoyo: true, repeat: 13 });
      scene.tweens.add({ targets: paquet, scale: 5, duration: 1500, ease: 'Sine.in' });
      for (let i = 0; i < 8; i++) {
        const r = fixe(scene.add.rectangle(cx, cy, 3, 10, 0xfff3c4, 0.9).setOrigin(0.5, 1).setAngle(i * 45 + 20).setBlendMode(Phaser.BlendModes.ADD), 303);
        scene.tweens.add({ targets: r, height: 150, alpha: 0.5, duration: 1300, delay: 150 + i * 60, ease: 'Sine.in' });
        scene.tweens.add({ targets: r, angle: r.angle + 40, duration: 1500 });
      }
      [0, 400, 750, 1000, 1200, 1350].forEach((d, i) => scene.time.delayedCall(d, () => cam.shake(120, 0.002 + i * 0.0015)));
      scene.time.delayedCall(1550, eclater);
    });
  }
};
