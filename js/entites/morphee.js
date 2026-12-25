// Morphée, dieu des rêves : l'allié de la phase 2. Dirigé par le jeu, flotte à gauche.
// Sable du sommeil toutes les 10 s, Rêve réparateur toutes les 20 s, Oreiller qui intercepte.
window.JEU = window.JEU || {};

JEU.Morphee = class extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'morphee');
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(6);
    this.x0 = x; this.y0 = y;
    this.actif = false;
    this.prochainSable = 0;
    this.prochainReve = 0;
    this.prochainMot = 0;
  }

  activer(temps) {
    this.actif = true;
    this.prochainSable = temps + 3000;
    this.prochainReve = temps + 12000;
    this.prochainMot = temps + 8000;
  }

  decaler(ms) { this.prochainSable += ms; this.prochainReve += ms; this.prochainMot += ms; }

  update(temps, cible) {
    this.y = this.y0 + Math.sin(temps / 400) * 4;
    if (!this.actif) return;
    const s = this.scene;
    if (temps >= this.prochainSable) {
      this.prochainSable = temps + 11000; // 10 s jusqu'au 12/11/2026, 13 s jusqu'au 25/12/2026
      this.sable(temps);
    }
    if (temps >= this.prochainReve) {
      this.prochainReve = temps + 20000;
      this.reve(cible);
    }
    if (temps >= this.prochainMot) {
      this.prochainMot = temps + 15000;
      s.afficherPancarte(this.x + 10, this.y - 50, JEU.TEXTES.boss.commentaireMorphee, 2500);
    }
  }

  sable(temps) {
    const s = this.scene, eos = s.eos;
    if (!eos.endormir(temps, 2500)) return;
    for (let i = 0; i < 8; i++) {
      const g = s.add.rectangle(this.x + 10, this.y - 30, 2, 2, 0xffe066, 1).setDepth(8);
      s.tweens.add({ targets: g, x: eos.x + Phaser.Math.Between(-10, 10), y: eos.y - 40 + Phaser.Math.Between(-10, 10),
        duration: 500 + i * 40, onComplete: () => g.destroy() });
    }
    s.premiereFois('sable', JEU.TEXTES.boss.sable);
  }

  reve(cible) {
    const s = this.scene;
    const b = s.physics.add.image(this.x + 14, this.y - 30, 'bulle-reve').setDepth(8);
    b.body.setAllowGravity(false);
    const chevauchement = s.physics.add.overlap(s.lucille, b, () => {
      chevauchement.destroy();
      s.soignerLucille(15);
      JEU.eclat(s, b.x, b.y - 10, '+15', '#9fb0ff');
      b.destroy();
    });
    s.time.delayedCall(8000, () => { if (b.active) b.destroy(); });
    this.bulle = b;
    this.cibleBulle = cible;
    s.time.addEvent({ delay: 50, repeat: 160, callback: () => {
      if (!b.active) return;
      const v = new Phaser.Math.Vector2(cible.x - b.x, cible.y - 20 - b.y);
      if (v.length() > 2) { v.normalize().scale(45); b.setVelocity(v.x, v.y); }
    } });
  }

  // Un réveil d'Éos vise Lucille alors qu'elle est tout près de Morphée : un oreiller l'intercepte.
  oreiller(reveil) {
    const s = this.scene;
    const o = s.add.image(reveil.x, reveil.y, 'oreiller').setDepth(9);
    s.tweens.add({ targets: o, y: o.y - 10, alpha: 0, duration: 400, onComplete: () => o.destroy() });
    JEU.eclat(s, reveil.x, reveil.y - 10, 'POF', '#dcd6f0');
    reveil.explose = true;
    reveil.destroy();
  }
};
