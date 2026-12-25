// Sol peint d'un seul tenant (quatrième passe graphique, 29/11/2026, Proposition).
// Au lieu de répéter une tuile de 16 × 16, tout le sol d'un niveau est peint pixel par pixel
// dans quelques grandes textures : planches de longueurs variées, pavés arrondis, neige sur le
// trottoir, nuages festonnés, marbre veiné. Chaque pixel connaît sa profondeur sous la surface
// et sa distance aux bords, ce qui donne les biseaux, les coins arrondis et le liseré.
// Les corps physiques restent les tuiles de la carte (invisibles), rien ne change au jeu.
window.JEU = window.JEU || {};

JEU.Sol = {
  BLOC: 1024, // largeur d'une texture de sol ; un niveau en prend plusieurs

  // Bruit déterministe : même sol d'une partie à l'autre.
  h(x, y, s) {
    let n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  },
  // Bruit lissé (valeurs aux nœuds d'une grille, interpolées).
  b(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = this.h(xi, yi, s), c = this.h(xi + 1, yi, s), d = this.h(xi, yi + 1, s), e = this.h(xi + 1, yi + 1, s);
    return (a + (c - a) * u) + ((d + (e - d) * u) - (a + (c - a) * u)) * v;
  },
  // Couleur 0xRRGGBB multipliée par f (f > 1 éclaircit).
  t(c, f) {
    const r = Math.min(255, ((c >> 16) & 255) * f), g = Math.min(255, ((c >> 8) & 255) * f), b = Math.min(255, (c & 255) * f);
    return (r << 16) | (g << 8) | b;
  },
  // Mélange de deux couleurs, k de 0 (a) à 1 (b).
  m(a, b, k) {
    const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
    return ((ar + (((b >> 16) & 255) - ar) * k) << 16) | ((ag + (((b >> 8) & 255) - ag) * k) << 8) | (ab + ((b & 255) - ab) * k);
  },

  // options (écran final) : y (décalage vertical), teinte, profondeur.
  dessiner(scene, nom, carte, options) {
    const o = options || {};
    const T = JEU.TUILE, W = carte[0].length, H = carte.length;
    const style = this.styles[nom] || this.styles.nuit;
    // Hors de la carte, on fait comme si le sol continuait (pas de bord aux limites du monde).
    const plein = (i, j) => {
      if (j >= H) return true;
      if (j < 0) return false;
      if (i < 0) i = 0; if (i >= W) i = W - 1;
      return carte[j][i] === '#';
    };
    // Pour chaque case pleine : nombre de cases pleines au-dessus et en dessous (contiguës),
    // début et fin de la rangée horizontale.
    const dessus = [], dessous = [], debut = [], fin = [];
    for (let j = 0; j < H; j++) {
      dessus.push(new Int16Array(W)); dessous.push(new Int16Array(W)); debut.push(new Int16Array(W)); fin.push(new Int16Array(W));
    }
    for (let i = 0; i < W; i++) {
      for (let j = 0; j < H; j++) if (plein(i, j)) dessus[j][i] = plein(i, j - 1) ? dessus[j - 1][i] + 1 : 0;
      for (let j = H - 1; j >= 0; j--) if (plein(i, j)) dessous[j][i] = (j === H - 1) ? 50 : (plein(i, j + 1) ? dessous[j + 1][i] + 1 : 0);
    }
    for (let j = 0; j < H; j++) {
      let d = null;
      for (let i = 0; i < W; i++) { if (plein(i, j)) { if (d === null) d = (i === 0) ? -50 : i; debut[j][i] = d; } else d = null; }
      let f = null;
      for (let i = W - 1; i >= 0; i--) { if (plein(i, j)) { if (f === null) f = (i === W - 1) ? W + 50 : i; fin[j][i] = f; } else f = null; }
    }

    // Une marche posée sur le sol ne coupe pas le dessus du sol : dans une même rangée, on
    // prend la plus petite profondeur de la rangée (le sol passe sous la marche).
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        if (!plein(i, j) || (i > 0 && plein(i - 1, j))) continue;
        let k = i, mini = 99;
        while (k < W && plein(k, j)) { mini = Math.min(mini, dessus[j][k]); k++; }
        for (let q = i; q < k; q++) dessus[j][q] = mini;
      }
    }

    const p = { x: 0, y: 0, dy: 0, dG: 0, dD: 0, dB: 0, libre: false };
    const largeurPx = W * T, hauteurPx = H * T;
    for (let x0 = 0; x0 < largeurPx; x0 += this.BLOC) {
      const lw = Math.min(this.BLOC, largeurPx - x0), cle = 'sol-' + scene.sys.settings.key + '-' + nom + '-' + x0;
      if (scene.textures.exists(cle)) scene.textures.remove(cle);
      const tex = scene.textures.createCanvas(cle, lw, hauteurPx), ctx = tex.getContext();
      const img = ctx.createImageData(lw, hauteurPx), px = img.data;
      for (let j = 0; j < H; j++) {
        for (let i = Math.floor(x0 / T); i < Math.ceil((x0 + lw) / T); i++) {
          if (carte[j][i] !== '#') continue;
          const prof = dessus[j][i], bas = dessous[j][i], g0 = debut[j][i] * T, d0 = (fin[j][i] + 1) * T - 1;
          for (let yy = 0; yy < T; yy++) {
            const wy = j * T + yy;
            p.y = wy; p.dy = prof * T + yy; p.dB = bas * T + (T - 1 - yy); p.libre = bas < 3;
            for (let xx = 0; xx < T; xx++) {
              const wx = i * T + xx;
              p.x = wx; p.dG = wx - g0; p.dD = d0 - wx;
              let c = style(p, this);
              if (c < 0) continue;
              // Coins arrondis, liseré sur les bords libres, lumière venant de la gauche.
              const coinHaut = p.dy < 2 && (p.dG + p.dy < 2 || p.dD + p.dy < 2);
              const coinBas = p.libre && p.dB < 2 && (p.dG + p.dB < 2 || p.dD + p.dB < 2);
              if (coinHaut || coinBas) continue;
              if (p.dG === 0 || p.dD === 0 || (p.libre && p.dB === 0)) c = style.contour;
              else if (p.dG === 1 && p.dy > 0) c = this.t(c, 1.18);
              else if (p.dD === 1 || (p.libre && p.dB === 1)) c = this.t(c, 0.72);
              // Plus on descend, plus c'est sombre.
              if (p.dy > 8 && style.sombre) c = this.m(c, style.sombre, Math.min(0.55, (p.dy - 8) / 140));
              const k = (wy * lw + (wx - x0)) * 4;
              px[k] = (c >> 16) & 255; px[k + 1] = (c >> 8) & 255; px[k + 2] = c & 255; px[k + 3] = 255;
            }
          }
        }
      }
      ctx.putImageData(img, 0, 0);
      tex.refresh();
      const im = scene.add.image(x0, o.y || 0, cle).setOrigin(0).setDepth(o.profondeur || 0);
      if (o.teinte) im.setTint(o.teinte);
    }
  },

  // Un style par décor : p décrit le pixel, S est JEU.Sol (bruit, teintes). Renvoie 0xRRGGBB,
  // ou -1 pour un pixel transparent. style.contour : liseré ; style.sombre : couleur du fond.
  styles: {}
};

(function () {
  const st = JEU.Sol.styles;

  // Planches de longueurs variées, décalées d'une rangée à l'autre, avec veines et nœuds.
  const planche = (S, x, y, hauteur, longueur, base, graine) => {
    const rang = Math.floor(y / hauteur), v = y - rang * hauteur;
    const dec = Math.floor(S.h(rang, 0, graine) * longueur);
    const n = Math.floor((x + dec) / longueur), u = (x + dec) - n * longueur;
    if (v === hauteur - 1) return S.t(base, 0.5);
    if (u === 0) return S.t(base, 0.55);
    let c = S.t(base, 0.84 + S.h(n, rang, graine + 1) * 0.3);
    const veine = S.b(x / 9, (y * 3 + n * 7) / 2.2, graine + 2);
    if (veine > 0.68) c = S.t(c, 0.88); else if (veine < 0.2) c = S.t(c, 1.07);
    if (v === 0) c = S.t(c, 1.12);
    if (S.h(n, rang, graine + 3) < 0.18) { // un nœud dans la planche
      const kx = Math.floor(S.h(n, rang, graine + 4) * (longueur - 6)) + 3, ky = hauteur >> 1;
      const d = Math.abs(u - kx) + Math.abs(v - ky) * 2;
      if (d < 2) c = S.t(base, 0.55); else if (d < 3) c = S.t(base, 0.75);
    }
    return c;
  };

  // La chambre : parquet vu de biais en haut, puis les lames en coupe.
  st.chambre = function (p, S) {
    const dy = p.dy;
    if (dy === 0) return 0xe2bd8e;
    if (dy < 6) {
      const r = dy < 3 ? 0 : 1, l = 26 + r * 4, dec = r * 13;
      const n = Math.floor((p.x + dec) / l), u = (p.x + dec) % l;
      if (u === 0) return 0x6b4428;
      let c = S.t(0xbb8b5c, 0.9 + S.h(n, r, 5) * 0.2);
      if ((p.x + dy * 3) % 47 < 3) c = S.t(c, 1.15); // reflet de la fenêtre
      return dy === 2 || dy === 5 ? S.t(c, 0.82) : c;
    }
    if (dy === 6) return 0x3a2214;
    if (dy === 7) return 0x52321e;
    return planche(S, p.x, dy - 8, 6, 44, 0x8a5c3a, 11);
  };
  st.chambre.contour = 0x2a1810; st.chambre.sombre = 0x1c1018;

  // Le couloir : damier de tomettes vu de biais, puis pierre de taille.
  st.couloir = function (p, S) {
    const dy = p.dy;
    if (dy === 0) return 0xf4ece0;
    if (dy < 7) {
      const r = Math.floor((dy - 1) / 2), l = 7 + r, dec = r * 3;
      const n = Math.floor((p.x + dec) / l), u = (p.x + dec) % l;
      let c = (n + r) % 2 ? 0xe9dcc8 : 0xa8503c;
      if (u === 0) c = S.t(c, 0.8);
      if ((p.x - dy * 4) % 53 < 4) c = S.t(c, 1.18); // brillant du carrelage ciré
      return c;
    }
    if (dy === 7) return 0x3a2a26;
    const y = dy - 8, rang = Math.floor(y / 12), v = y - rang * 12;
    const dec = (rang % 2) * 15, n = Math.floor((p.x + dec) / 30), u = (p.x + dec) - n * 30;
    if (v === 11 || u === 0) return 0x4e403a;
    let c = S.t(0x9a8a7e, 0.86 + S.h(n, rang, 21) * 0.24);
    if (v === 0 || u === 1) c = S.t(c, 1.14); else if (v === 10 || u === 29) c = S.t(c, 0.82);
    const grain = S.h(p.x, y, 22);
    if (grain < 0.06) c = S.t(c, 0.85); else if (grain > 0.95) c = S.t(c, 1.1);
    return c;
  };
  st.couloir.contour = 0x2a2026; st.couloir.sombre = 0x1a1220;

  // La rue : neige sur le trottoir, bordure de granit, puis pavés arrondis.
  st.rue = function (p, S) {
    const dy = p.dy;
    const neige = 2 + (S.b(p.x / 6, 0, 31) > 0.55 ? 1 : 0) + (S.h(p.x >> 2, 0, 32) > 0.9 ? 2 : 0);
    if (dy < neige) return dy === 0 ? 0xffffff : (S.h(p.x, dy, 33) > 0.9 ? 0xdfe6ff : 0xf0f3ff);
    if (dy === neige) return 0xb4bfdc;
    if (dy < 11) {
      const n = Math.floor(p.x / 34), u = p.x % 34;
      if (u === 0) return 0x50545e;
      let c = S.t(0x9ea3b0, 0.9 + S.h(n, 0, 34) * 0.16);
      if (dy === 10) c = 0x4a4e58; else if (dy === 9) c = S.t(c, 0.8);
      if (S.h(p.x, dy, 35) < 0.08) c = S.t(c, 0.88);
      return c;
    }
    if (dy === 11) return 0x2c2f38;
    // Pavés de 9 × 7, décalés d'une demi-largeur une rangée sur deux.
    const y = dy - 12, rang = Math.floor(y / 7), v = y - rang * 7;
    const dec = (rang % 2) * 4, n = Math.floor((p.x + dec) / 9), u = (p.x + dec) - n * 9;
    const coin = (u === 0 || u === 8) && (v === 0 || v === 6);
    if (v === 6 || u === 8 || coin) return 0x2a2c34;
    let c = S.t([0x666b78, 0x5e6270, 0x6e6a72, 0x5a6070][Math.floor(S.h(n, rang, 36) * 4)], 0.9 + S.h(n, rang, 37) * 0.2);
    if (v === 0 || u === 0) c = S.t(c, 1.28); else if (v === 5 || u === 7) c = S.t(c, 0.74);
    if (v === 1 && u === 1) c = S.t(c, 1.4); // le reflet du réverbère
    return c;
  };
  st.rue.contour = 0x1e2028; st.rue.sombre = 0x161424;

  // Les nuages : dessus festonné, boules de nuage, dessous bleuté.
  const nuage = (p, S, dy0) => {
    const dy = p.dy - dy0;
    // Bosses du dessus : des arcs de 12 px de large, de hauteur variable.
    if (dy0 === 0) {
      const n = Math.floor(p.x / 12), u = (p.x % 12) - 5.5, hb = 2 + Math.floor(S.h(n, 0, 41) * 2);
      const creux = hb - Math.round(hb * Math.sqrt(Math.max(0, 1 - (u * u) / 36)));
      if (dy < creux) return -1;
      if (dy === creux) return 0xffffff;
    }
    // Dessous des nuages en l'air : festons inversés.
    if (p.libre) {
      const n = Math.floor((p.x + 6) / 12), u = ((p.x + 6) % 12) - 5.5;
      const creux = 3 - Math.round(3 * Math.sqrt(Math.max(0, 1 - (u * u) / 36)));
      if (p.dB < creux) return -1;
      if (p.dB < creux + 3) return S.m(0xb4c2ea, 0x98a8dc, (creux + 3 - p.dB) / 4);
    }
    // Boules de nuage en quinconce, cerclées d'un bleu très pâle.
    const rang = Math.floor((dy + 4) / 10), dec = (rang % 2) * 7;
    const cx = Math.floor((p.x + dec) / 14) * 14 + 7 - dec, cy = rang * 10 + 1;
    const d = Math.hypot(p.x - cx, (dy - cy) * 1.2);
    const fond = S.m(0xffffff, 0xc4cdee, Math.min(1, dy / 70));
    // Seul le haut de chaque boule est cerclé : on lit des bosses de nuage, pas des écailles.
    if (d > 6.2 && d < 7.6 && dy > 3 && dy < cy) return S.t(fond, 0.92);
    if (d < 6.2 && dy < cy - 2 && p.x < cx) return S.m(fond, 0xffffff, 0.7);
    return fond;
  };
  st.nuages = function (p, S) { return nuage(p, S, 0); };
  st.nuages.contour = 0x8c9ccc; st.nuages.sombre = 0x7a88c0;

  // Marbre veiné, poli, avec un reflet en biais.
  const marbre = (p, S, base, veine) => {
    const n = S.b(p.x / 14, p.y / 6, 51) + S.b(p.x / 5, p.y / 3, 52) * 0.4;
    let c = base;
    // Veines fines et peu contrastées : plus fortes, on les prenait pour des fissures.
    if (Math.abs(n - 0.72) < 0.025) c = S.m(base, veine, 0.6); else if (Math.abs(n - 0.72) < 0.06) c = S.m(base, veine, 0.25);
    if ((p.x + p.dy * 2) % 64 < 5) c = S.t(c, 1.06);
    return c;
  };

  // L'antichambre : liseré d'or, dalle de marbre clair, nuage dessous.
  st.antichambre = function (p, S) {
    const dy = p.dy;
    if (dy === 0) return 0xfff3c4;
    if (dy === 1) return 0xffe066;
    if (dy === 2) return 0xb8801e;
    if (dy < 11) {
      if (p.x % 48 === 0) return 0xd2c6b4;
      let c = marbre(p, S, 0xf2ece2, 0xbfb2a2);
      if (dy === 10) c = S.t(c, 0.82);
      return c;
    }
    if (dy === 11) return 0xd9a33a;
    if (dy === 12) return 0x8a5e14;
    return nuage(p, S, 13);
  };
  st.antichambre.contour = 0x7a5a2a; st.antichambre.sombre = 0x8a96c8;

  // Le palais : dalle de marbre à liseré d'or, frise de grecques, puis pierre pourpre et or.
  st.palais = function (p, S) {
    const dy = p.dy;
    if (dy === 0) return 0xfff8dc;
    if (dy === 1) return 0xffe066;
    if (dy === 2) return 0xb8801e;
    if (dy < 10) {
      if (p.x % 32 === 0) return 0xcbb894;
      let c = marbre(p, S, 0xf6ead2, 0xc8b08a);
      if (dy === 9) c = S.t(c, 0.8);
      return c;
    }
    if (dy === 10) return 0xffe066;
    if (dy < 16) { // frise de grecques dorées sur fond pourpre
      const u = p.x % 8, v = dy - 11;
      const motif = ['xxxx.x..', '...x.x..', '.x.x.x..', '.xxx.xxx', '........'];
      return motif[v][u] === 'x' ? 0xe0a83a : 0x5a1e2a;
    }
    if (dy === 16) return 0xb8801e;
    // Grands blocs de pierre pourpre, chacun marqué d'un losange d'or.
    const y = dy - 17, rang = Math.floor(y / 16), v = y - rang * 16;
    const dec = (rang % 2) * 16, n = Math.floor((p.x + dec) / 32), u = (p.x + dec) - n * 32;
    if (v === 15 || u === 0) return 0x2a0e18;
    let c = S.t(0x6a2a36, 0.88 + S.h(n, rang, 53) * 0.2);
    if (v === 0 || u === 1) c = S.t(c, 1.25); else if (v === 14 || u === 31) c = S.t(c, 0.7);
    const l = Math.abs(u - 16) + Math.abs(v - 7);
    if (l < 3) c = l === 0 ? 0xfff3c4 : 0xd9a33a; else if (l === 3) c = S.t(c, 0.7);
    return c;
  };
  st.palais.contour = 0x3a1a10; st.palais.sombre = 0x1e0a14;

  // Niveau de test : pierre sombre.
  st.nuit = function (p, S) {
    if (p.dy === 0) return 0x9a8aae;
    const rang = Math.floor(p.dy / 8), dec = (rang % 2) * 8, n = Math.floor((p.x + dec) / 16), u = (p.x + dec) % 16;
    if (p.dy % 8 === 7 || u === 0) return 0x2a2038;
    return S.t(0x4a3b5c, 0.85 + S.h(n, rang, 61) * 0.3);
  };
  st.nuit.contour = 0x1a1424; st.nuit.sombre = 0x0e0a1c;
})();
