// Carte de texte par-dessus le jeu : histoire, explications, dialogues, pause.
// Panneau nuit à coins arrondis, liseré doré, ombre portée ; le nom de qui parle en or.
// Se ferme en touchant l'écran (ou Entrée). La scène se charge de mettre le jeu en pause.
window.JEU = window.JEU || {};

JEU.Carte = class {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.objets = [];
  }

  // opts : { texte, titre?, qui?, sombre?, dessin?, position? ('bas' pour laisser voir la scène),
  // compact? (marges réduites et voile léger : la carte tient sous le sol, la scène reste visible),
  // grand? (titre en 33 px, pour le cadeau), boutons? [{ texte, action, touche? }], apres? } ;
  // cb appelé à la fermeture ; un bouton ferme la carte puis lance son action.
  afficher(opts, cb) {
    const s = this.scene, L = JEU.LARGEUR, H = JEU.HAUTEUR, C = JEU.COULEURS;
    this.active = true;
    JEU.Audio.jouer('carte');

    const voile = s.add.rectangle(L / 2, H / 2, L, H, 0x000000, opts.sombre ? 0.75 : opts.compact ? 0.15 : 0.5)
      .setScrollFactor(0).setDepth(300);
    this.objets.push(voile);

    const largeur = L - 56, interieur = largeur - 40;
    const texte = s.add.text(L / 2, 0, opts.texte, Object.assign({}, JEU.POLICE, {
      lineSpacing: opts.compact ? 3 : 6, align: 'center', wordWrap: { width: interieur }
    })).setOrigin(0.5, 0).setScrollFactor(0).setDepth(302);

    let qui = null;
    if (opts.qui) {
      qui = s.add.text(L / 2, 0, opts.qui, Object.assign({}, JEU.POLICE, { color: C.or }))
        .setOrigin(0.5, 0).setScrollFactor(0).setDepth(302);
    }
    let titre = null;
    if (opts.titre) {
      titre = s.add.text(L / 2, 0, opts.titre, Object.assign({}, JEU.POLICE, { fontSize: opts.grand ? '33px' : '22px', color: C.or }))
        .setOrigin(0.5, 0).setScrollFactor(0).setDepth(302);
      titre.setShadow(2, 2, '#5a1a1a', 0, false, true);
    }
    let dessin = null;
    if (opts.dessin && s.textures.exists(opts.dessin)) {
      dessin = s.add.image(L / 2, 0, opts.dessin).setOrigin(0.5, 0).setScrollFactor(0).setDepth(302).setScale(2);
    }

    const marge = opts.compact ? 9 : 14;
    const boutons = opts.boutons || [];
    let hauteur = texte.height + marge * 2 + (opts.compact ? 4 : 12);
    if (boutons.length) hauteur += 36;
    if (qui) hauteur += qui.height + 8;
    if (titre) hauteur += titre.height + 8;
    if (dessin) hauteur += dessin.displayHeight + 8;
    const haut = opts.position === 'bas' ? H - hauteur - (opts.compact ? 6 : 12) : Math.round(H / 2 - hauteur / 2);
    const gauche = Math.round((L - largeur) / 2);

    const cadre = s.add.graphics().setScrollFactor(0).setDepth(301);
    cadre.fillStyle(0x000000, 0.5);
    cadre.fillRoundedRect(gauche + 4, haut + 4, largeur, hauteur, 6);
    cadre.fillStyle(0x1b1430, 0.97);
    cadre.fillRoundedRect(gauche, haut, largeur, hauteur, 6);
    cadre.lineStyle(2, 0xffe066, 1);
    cadre.strokeRoundedRect(gauche, haut, largeur, hauteur, 6);
    cadre.lineStyle(1, 0xf4e1d2, 0.35);
    cadre.strokeRoundedRect(gauche + 4, haut + 4, largeur - 8, hauteur - 8, 4);
    // Petits losanges d'ornement aux angles.
    cadre.fillStyle(0xffe066, 1);
    [[gauche, haut], [gauche + largeur, haut], [gauche, haut + hauteur], [gauche + largeur, haut + hauteur]].forEach(([x, y]) => {
      cadre.fillTriangle(x - 4, y, x, y - 4, x + 4, y);
      cadre.fillTriangle(x - 4, y, x, y + 4, x + 4, y);
    });
    this.objets.push(cadre);

    let y = haut + marge;
    if (titre) { titre.setY(y); y += titre.height + 8; this.objets.push(titre); }
    if (dessin) { dessin.setY(y); y += dessin.displayHeight + 8; this.objets.push(dessin); }
    if (qui) { qui.setY(y); y += qui.height + 8; this.objets.push(qui); }
    texte.setY(y);
    this.objets.push(texte);
    y += texte.height + 12;

    // Boutons dans la carte : un appui choisit l'action, la carte se ferme, l'action s'exécute.
    this.action = null;
    const touches = [];
    let fermer = null;
    const lb = 170, ecart = 16, total = boutons.length * lb + (boutons.length - 1) * ecart;
    boutons.forEach((b, i) => {
      const bx = L / 2 - total / 2 + i * (lb + ecart) + lb / 2, by = y + 12;
      const fond = s.add.graphics().setScrollFactor(0).setDepth(302);
      fond.fillStyle(0xffffff, 0.12); fond.fillRoundedRect(bx - lb / 2, by - 12, lb, 24, 5);
      fond.lineStyle(1, 0xf4e1d2, 0.9); fond.strokeRoundedRect(bx - lb / 2, by - 12, lb, 24, 5);
      const libelle = s.add.text(bx, by, b.texte, Object.assign({}, JEU.POLICE, { color: C.or })).setOrigin(0.5).setScrollFactor(0).setDepth(303);
      const zone = s.add.zone(bx, by, lb, 24).setScrollFactor(0).setInteractive();
      zone.on('pointerdown', () => { this.action = b.action; });
      this.objets.push(fond, libelle, zone);
      if (b.touche) touches.push([b.touche, () => { if (!this.active || !fermer) return; this.action = b.action; fermer(); }]);
    });

    const fleche = s.add.text(gauche + largeur - 14, haut + hauteur - 12, '>', Object.assign({}, JEU.POLICE, { color: C.or }))
      .setOrigin(0.5).setScrollFactor(0).setDepth(302);
    this.objets.push(fleche);
    s.tweens.add({ targets: fleche, alpha: 0.2, x: fleche.x + 2, duration: 500, yoyo: true, repeat: -1 });

    // Apparition : le panneau se déplie.
    [cadre, texte, qui, titre, dessin, fleche].forEach((o) => { if (o) { o.setAlpha(0); } });
    s.tweens.add({ targets: [cadre, texte, qui, titre, dessin, fleche].filter(Boolean), alpha: 1, duration: 180 });

    // Un court délai évite qu'un doigt déjà posé ne ferme la carte aussitôt.
    fermer = () => {
      s.input.off('pointerdown', fermer);
      s.input.keyboard.off('keydown-ENTER', fermer);
      touches.forEach(([t, fn]) => s.input.keyboard.off('keydown-' + t, fn));
      this.objets.forEach((o) => o.destroy());
      this.objets = [];
      this.active = false;
      const action = this.action;
      this.action = null;
      if (opts.apres) opts.apres();
      if (cb) cb();
      if (action) action();
    };
    s.time.delayedCall(350, () => {
      if (!this.active) return;
      s.input.once('pointerdown', fermer);
      s.input.keyboard.once('keydown-ENTER', fermer);
      touches.forEach(([t, fn]) => s.input.keyboard.on('keydown-' + t, fn));
    });
  }

  // Plusieurs cartes à la suite ; liste d'opts.
  afficherSuite(liste, cb) {
    const suivante = (i) => {
      if (i >= liste.length) { if (cb) cb(); return; }
      this.afficher(liste[i], () => suivante(i + 1));
    };
    suivante(0);
  }
};
