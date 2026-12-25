// Son : effets et musiques joués par le code (Web Audio), sans fichier ni droits.
// Le contexte audio ne démarre qu'après un premier toucher (règle des navigateurs).
window.JEU = window.JEU || {};

JEU.Audio = {
  ctx: null,
  actif: true,
  musiqueEnCours: null,
  minuterie: null,

  init() {
    try { this.actif = localStorage.getItem('lucille-son') !== 'non'; } catch (e) { this.actif = true; }
  },

  demarrer() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      this.ctx = new C();
      this.maitre = this.ctx.createGain();
      this.maitre.gain.value = this.actif ? 1 : 0;
      this.maitre.connect(this.ctx.destination);
      this.gainEffets = this.ctx.createGain(); this.gainEffets.gain.value = 0.35; this.gainEffets.connect(this.maitre);
      this.gainMusique = this.ctx.createGain(); this.gainMusique.gain.value = 0.16; this.gainMusique.connect(this.maitre);
      if (this.musiqueVoulue) this.musique(this.musiqueVoulue);
    } catch (e) { this.ctx = null; }
  },

  basculer() {
    this.actif = !this.actif;
    try { localStorage.setItem('lucille-son', this.actif ? 'oui' : 'non'); } catch (e) { /* tant pis */ }
    if (this.maitre) this.maitre.gain.value = this.actif ? 1 : 0;
    return this.actif;
  },

  freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); },

  // Un son simple : forme d'onde, fréquence de départ et d'arrivée, durée, volume.
  ton(type, f0, f1, duree, vol, depart, sortie) {
    const c = this.ctx; if (!c) return;
    const t = depart || c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + duree);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g); g.connect(sortie || this.gainEffets);
    o.start(t); o.stop(t + duree + 0.02);
  },

  bruit(duree, vol, frequenceFiltre, depart) {
    const c = this.ctx; if (!c) return;
    const t = depart || c.currentTime;
    const n = Math.floor(c.sampleRate * duree);
    const tampon = c.createBuffer(1, n, c.sampleRate);
    const d = tampon.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = tampon;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = frequenceFiltre || 1200;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.gainEffets);
    s.start(t);
  },

  jouer(nom) {
    if (!this.ctx || !this.actif) return;
    const t = this.ctx.currentTime, F = (m) => this.freq(m);
    switch (nom) {
      case 'saut': this.ton('square', 300, 620, 0.12, 0.25); break;
      case 'double-saut': this.ton('square', 520, 1040, 0.1, 0.22); this.ton('triangle', 1040, 1560, 0.12, 0.15, t + 0.06); break;
      case 'culot': this.bruit(0.08, 0.5, 900); this.ton('square', 180, 90, 0.1, 0.3); break;
      case 'rire': [0, 0.09, 0.18].forEach((d, i) => this.ton('square', F(67 - i * 2), F(64 - i * 2), 0.08, 0.3, t + d)); break;
      case 'lancer': this.bruit(0.25, 0.3, 2500); this.ton('triangle', 500, 900, 0.2, 0.15); break;
      // Poudre dodo : un souffle doux au lancer, un « pouf » feutré et des paillettes à l'éclatement.
      case 'poudre': this.bruit(0.22, 0.16, 5000); this.ton('sine', 700, 1100, 0.18, 0.12); break;
      case 'pouf': this.bruit(0.3, 0.3, 700); this.ton('sine', F(72), F(60), 0.3, 0.2); for (let i = 0; i < 7; i++) this.ton('sine', 2200 + Math.random() * 2200, 1800, 0.07, 0.07, t + 0.04 + i * 0.045); break;
      // Les deux grands moments : la fanfare de l'attaque débloquée, le pouvoir spécial.
      case 'fanfare': [[67, 0.1], [67, 0.1], [67, 0.1], [72, 0.3], [69, 0.15], [72, 0.15], [76, 0.2], [79, 0.5]].reduce((d, [m, l]) => { this.ton('square', F(m), F(m), l, 0.3, t + d); this.ton('triangle', F(m - 12), F(m - 12), l, 0.25, t + d); return d + l; }, 0);
        [72, 76, 79, 84].forEach((m) => this.ton('sine', F(m), F(m), 1.2, 0.14, t + 1.3)); break;
      case 'coma': this.ton('sine', 220, 55, 1.6, 0.4); this.ton('triangle', 110, 41, 1.8, 0.3); break;
      case 'lettre': this.ton('square', 150, 110, 0.05, 0.22); break;
      case 'boum': this.ton('sine', 90, 30, 0.9, 0.6); this.bruit(0.5, 0.5, 250); break;
      case 'vie': this.ton('triangle', 260, 1040, 2.2, 0.22); break;
      case 'debout': [60, 64, 67, 72].forEach((m, i) => this.ton('square', F(m), F(m), 0.12, 0.28, t + i * 0.07)); break;
      // Moustique, bébé, grille.
      // Supporter marseillais : un cri rauque en trois temps, puis la charge.
      case 'supporter': [[196, 0.14], [233, 0.12], [262, 0.3]].reduce((d, [f, l]) => { this.ton('sawtooth', f, f * 0.94, l, 0.32, t + d); this.ton('square', f / 2, f / 2, l, 0.18, t + d); return d + l + 0.03; }, 0); this.bruit(0.5, 0.18, 1400); break;
      case 'moustique': this.ton('sawtooth', 640, 600, 0.16, 0.1); break;
      case 'piqure': this.ton('square', 1200, 900, 0.06, 0.2); break;
      case 'pleurs': this.ton('triangle', 700, 520, 0.22, 0.22); this.ton('triangle', 760, 500, 0.3, 0.22, t + 0.24); break;
      case 'berceuse': [76, 72, 74, 67].forEach((m, i) => this.ton('sine', F(m), F(m), 0.3, 0.25, t + i * 0.22)); break;
      case 'grille': this.bruit(0.4, 0.3, 900); this.ton('triangle', F(55), F(67), 0.4, 0.25); break;
      case 'dring': for (let i = 0; i < 6; i++) this.ton('square', 1800, 1700, 0.04, 0.25, t + i * 0.05); break;
      case 'degats': this.ton('sawtooth', 220, 90, 0.25, 0.35); this.bruit(0.1, 0.3, 600); break;
      case 'coup': this.ton('square', 400, 300, 0.05, 0.2); break;
      case 'pof': this.bruit(0.12, 0.4, 500); break;
      case 'carte': this.ton('square', F(76), F(76), 0.05, 0.15); break;
      case 'ramasser': [72, 76, 79, 84].forEach((m, i) => this.ton('square', F(m), F(m), 0.12, 0.25, t + i * 0.09)); break;
      case 'porte': this.ton('triangle', F(60), F(67), 0.3, 0.25); break;
      case 'dodo': [69, 65, 62, 57].forEach((m, i) => this.ton('sine', F(m), F(m), 0.35, 0.3, t + i * 0.3)); break;
      case 'reveil-coma': [57, 64, 69].forEach((m, i) => this.ton('triangle', F(m), F(m), 0.2, 0.3, t + i * 0.15)); break;
      case 'cocorico': [[76, 0.12], [80, 0.12], [88, 0.3], [83, 0.4]].reduce((d, [m, l]) => { this.ton('sawtooth', F(m), F(m), l, 0.35, t + d); return d + l; }, 0); break;
      case 'onde': this.ton('sawtooth', 80, 40, 0.5, 0.3); this.bruit(0.3, 0.3, 300); break;
      case 'sable': for (let i = 0; i < 10; i++) this.ton('sine', 2000 + Math.random() * 2000, 1500, 0.05, 0.08, t + i * 0.04); break;
      case 'tomber': this.ton('square', 600, 120, 0.4, 0.3); break;
      case 'bascule': this.ton('sawtooth', 120, 60, 0.9, 0.4); this.bruit(0.6, 0.5, 400); break;
      case 'victoire': [72, 76, 79, 84, 79, 84].forEach((m, i) => this.ton('square', F(m), F(m), 0.18, 0.3, t + i * 0.13)); break;
      case 'cadeau': [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => this.ton('triangle', F(m), F(m), 0.25, 0.3, t + i * 0.07)); [84, 88, 91, 96].forEach((m) => this.ton('sine', F(m), F(m), 1.2, 0.18, t + 0.55)); for (let i = 0; i < 12; i++) this.ton('sine', 2400 + Math.random() * 2400, 2000, 0.06, 0.08, t + 0.5 + i * 0.05); break;
      // La révélation du cadeau : roulement de tambour qui accélère, grande fanfare, feu d'artifice.
      case 'roulement': for (let i = 0, d = 0; d < 1.5; i++) { this.bruit(0.05, 0.16 + d * 0.22, 1800, t + d); d += Math.max(0.035, 0.11 - i * 0.004); } this.ton('sine', 110, 440, 1.5, 0.12); break;
      case 'triomphe': [[60, 0.14], [60, 0.14], [60, 0.14], [64, 0.14], [67, 0.28], [64, 0.14], [67, 0.14], [72, 0.7]].reduce((d, [m, l]) => {
        this.ton('square', F(m + 12), F(m + 12), l, 0.32, t + d); this.ton('sawtooth', F(m), F(m), l, 0.2, t + d); this.ton('triangle', F(m - 12), F(m - 12), l, 0.3, t + d); return d + l; }, 0);
        [72, 76, 79, 84, 88].forEach((m) => this.ton('sine', F(m), F(m), 1.6, 0.14, t + 1.2)); break;
      case 'feu': this.bruit(0.25, 0.22, 2600); this.ton('sine', 900 + Math.random() * 600, 300, 0.25, 0.1); for (let i = 0; i < 5; i++) this.ton('sine', 2000 + Math.random() * 2500, 1500, 0.05, 0.05, t + 0.08 + i * 0.05); break;
      case 'paquet': this.ton('triangle', 300, 420, 0.12, 0.2); this.bruit(0.08, 0.2, 2000); break;
      case 'soleil': this.ton('sine', 400, 1600, 0.9, 0.2); break;
      case 'vapeur': this.bruit(0.4, 0.35, 3000); break;
      case 'bzzz': this.ton('sawtooth', 110, 110, 0.4, 0.25); break;
      default: break;
    }
  },

  // Morceaux : pas en secondes par croche, mélodie en croches, basse en noires (0 = silence).
  MORCEAUX: {
    niveau: { pas: 0.22, onde: 'square', ondeBasse: 'triangle',
      melodie: [72, 74, 76, 72, 76, 72, 76, 79, 77, 76, 74, 72, 74, 0, 72, 0, 72, 74, 76, 72, 76, 72, 76, 79, 81, 79, 77, 76, 74, 0, 72, 0,
        76, 77, 79, 76, 79, 76, 79, 83, 81, 79, 77, 76, 77, 0, 76, 0, 74, 76, 77, 74, 77, 74, 77, 81, 79, 77, 76, 74, 72, 0, 0, 0],
      basse: [48, 55, 48, 55, 53, 60, 53, 60, 50, 57, 50, 57, 55, 55, 48, 48, 52, 59, 52, 59, 53, 60, 53, 60, 50, 57, 50, 57, 55, 55, 48, 48] },
    boss: { pas: 0.17, onde: 'sawtooth', ondeBasse: 'square',
      melodie: [69, 0, 69, 72, 71, 69, 67, 69, 69, 0, 69, 72, 74, 72, 71, 69, 65, 0, 65, 69, 67, 65, 64, 65, 64, 0, 64, 67, 71, 69, 67, 64,
        69, 0, 69, 72, 71, 69, 67, 69, 76, 0, 76, 74, 72, 71, 69, 67, 65, 0, 65, 69, 67, 65, 64, 65, 64, 64, 67, 67, 71, 71, 76, 0],
      basse: [45, 45, 45, 45, 41, 41, 43, 43, 45, 45, 45, 45, 40, 40, 43, 43, 45, 45, 45, 45, 41, 41, 43, 43, 45, 45, 45, 45, 40, 43, 45, 45] },
    // Marche triomphale de la révélation du cadeau (12/11/2026).
    triomphe: { pas: 0.15, onde: 'square', ondeBasse: 'triangle',
      melodie: [72, 76, 79, 84, 79, 76, 72, 76, 77, 81, 84, 89, 84, 81, 77, 81, 79, 83, 86, 91, 86, 83, 79, 83, 84, 0, 84, 84, 88, 0, 84, 0,
        84, 83, 81, 79, 81, 83, 84, 0, 81, 79, 77, 76, 77, 79, 81, 0, 79, 77, 76, 74, 76, 77, 79, 83, 84, 0, 88, 0, 91, 0, 96, 0],
      basse: [48, 55, 48, 55, 53, 60, 53, 60, 55, 62, 55, 62, 48, 55, 48, 55, 53, 60, 53, 60, 50, 57, 50, 57, 55, 62, 55, 59, 48, 55, 60, 60] },
    fin: { pas: 0.42, onde: 'sine', ondeBasse: 'triangle',
      melodie: [69, 69, 72, 0, 69, 69, 72, 0, 69, 72, 77, 76, 74, 74, 72, 0, 67, 67, 74, 72, 70, 69, 67, 0, 65, 69, 72, 70, 69, 0, 0, 0],
      basse: [53, 60, 53, 60, 58, 65, 53, 60, 55, 62, 53, 60, 58, 60, 53, 53] }
  },

  musique(nom) {
    this.musiqueVoulue = nom;
    if (!this.ctx) return;
    if (this.musiqueEnCours === nom) return;
    this.arreterMusique();
    if (!nom) return;
    const m = this.MORCEAUX[nom];
    if (!m) return;
    this.musiqueEnCours = nom;
    let index = 0, prochain = this.ctx.currentTime + 0.1;
    const n = m.melodie.length;
    this.minuterie = setInterval(() => {
      if (!this.ctx) return;
      while (prochain < this.ctx.currentTime + 0.4) {
        const note = m.melodie[index % n];
        if (note) this.ton(m.onde, this.freq(note), this.freq(note), m.pas * 0.9, 0.5, prochain, this.gainMusique);
        if (index % 2 === 0) {
          const b = m.basse[(index / 2) % m.basse.length];
          if (b) this.ton(m.ondeBasse, this.freq(b), this.freq(b), m.pas * 1.6, 0.45, prochain, this.gainMusique);
        }
        prochain += m.pas;
        index += 1;
      }
    }, 100);
  },

  // Bourdonnement du moustique : force de 0 (loin) à 1 (tout près).
  bourdonner(force) {
    if (!this.ctx || !this.actif) return;
    const f = Math.max(0, Math.min(1, force));
    this.ton('sawtooth', 600 + f * 120, 580 + f * 100, 0.14, 0.03 + f * 0.16);
  },

  // Musique étouffée pendant le pouvoir spécial, puis rendue.
  etouffer(oui) {
    if (!this.ctx || !this.gainMusique) return;
    const g = this.gainMusique.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(oui ? 0.0001 : 0.16, t + (oui ? 0.6 : 1.2));
  },

  arreterMusique() {
    if (this.minuterie) { clearInterval(this.minuterie); this.minuterie = null; }
    this.musiqueEnCours = null;
  },

  // Petit bouton son, en haut à droite, dans n'importe quelle scène.
  bouton(scene, x, y) {
    const fond = scene.add.circle(x, y, 9, 0x000000, 0.3).setStrokeStyle(1, 0xffffff, 0.7).setScrollFactor(0).setDepth(100);
    const texte = scene.add.text(x, y, this.actif ? '♪' : 'x', JEU.POLICE).setOrigin(0.5).setScrollFactor(0).setDepth(101);
    const zone = scene.add.zone(x, y, 28, 28).setScrollFactor(0).setInteractive();
    zone.on('pointerdown', () => { this.demarrer(); texte.setText(this.basculer() ? '♪' : 'x'); });
    return { fond, texte, zone };
  }
};

JEU.Audio.init();
