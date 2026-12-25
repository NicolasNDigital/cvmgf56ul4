// Dessin de Lucille (refait le 25/12/2026) : robe longue rouge, grand chapeau noir,
// cheveux henné, peau blanche (apparence donnée par Nicolas le 08/11/2026).
// Vue de trois quarts, tournée vers la droite, lumière venant de la gauche.
// Le personnage est composé de calques (cheveux de dos, robe, buste, tête, chapeau, bras,
// chaussures) pour que chaque pose ne change que ce qui bouge. La robe est calculée ligne
// par ligne (bords, plis, reflets) pour se balancer à la marche et s'évaser au saut.
window.JEU = window.JEU || {};

JEU.LucilleDessin = (function () {
  // Taille de la texture ; le corps physique reste 10 × 30. Y0 : lignes ajoutées en haut
  // pour la calotte du chapeau (25/12/2026), les calques gardent leurs numéros de ligne.
  const L = 24, H = 36, Y0 = 2;

  const palette = {
    N: 0x16121e, n: 0x2c2638, m: 0x4c4462,               // chapeau
    K: 0xa8182a, k: 0xe04050,                            // ruban du chapeau et ceinture
    H: 0x1f100c, h: 0x3b1d14, j: 0x5e2c1c, i: 0x8c4228,  // cheveux bruns, reflets henné (brune, précisé le 25/12/2026)
    P: 0xf9e7da, Q: 0xe8c3b3, p: 0xf3a0a4,               // peau, ombre, joues
    E: 0x4a2a2a, B: 0x22142a, w: 0xfff8f0, L: 0xc8283c, l: 0xe86070,  // yeux, bouche
    s: 0xff8c94, r: 0xe44a5c, R: 0xc3202e, D: 0x901624, d: 0x5c0c1a, // robe
    G: 0xffd060, S: 0x1e1624, z: 0x4e4060                // boucle, chaussures
  };

  // Un calque : liste de [colonne de départ, ligne, texte].
  const chapeau = [
    [9, -2, 'nnNNNN'],
    [8, -1, 'mnNNNNNN'],
    [8, 0, 'mnNNNNNN'],
    [8, 1, 'mnNNNNNN'],
    [6, 2, 'kKkKKKKKKK'],
    [5, 3, 'kKKkKKKKKKK'],
    [4, 4, 'mnnNNNNNNNNNNNNn'],
    [2, 5, 'mmnNNNNNNNNNNNNNNNNn'],
    [2, 6, 'n'], [21, 6, 'N']
  ];
  const tete = [
    [5, 6, 'HHhhhhhhhhhhhH'],
    [4, 7, 'HhjiijhhhHPPPPh'],
    [4, 8, 'HhjjhhhPPPPPPPh'],
    [4, 9, 'HhjhhhPBwPPBwPh'],
    [4, 10, 'HhhjhhPBEPPBEPh'],
    [4, 11, 'HhhjihQpPPPPpPH'],
    [4, 12, 'HhjihhQPPLlPPQH'],
    [3, 13, 'HhjihhhhQPPPPQ'],
    [3, 14, 'HhjhhhhhhQQP']
  ];
  const cheveuxDos = [
    [3, 15, 'HjhhhH'],
    [3, 16, 'HhjhhH'],
    [3, 17, 'HhhjhH'],
    [3, 18, 'HhhjiH'],
    [4, 19, 'HhjhH'],
    [4, 20, 'HjhhH'],
    [4, 21, 'HhjH'],
    [5, 22, 'HjH'],
    [6, 23, 'H']
  ];
  const buste = [
    [10, 15, 'rRRPPRR'],
    [10, 16, 'rRRRPRR'],
    [10, 17, 'rsRRRRD'],
    [10, 18, 'rsRRRRD'],
    [10, 19, 'kKKKGKD']
  ];
  const manche = [
    [15, 15, 'rrRD'],
    [15, 16, 'rRRRD'],
    [16, 17, 'RRD']
  ];
  const bras = {
    repos: [[16, 18, 'PQ'], [16, 19, 'PQ'], [16, 20, 'PQ'], [16, 21, 'PP']],
    avant: [[17, 18, 'PQ'], [17, 19, 'PQ'], [18, 20, 'PQ'], [18, 21, 'PP']],
    arriere: [[16, 18, 'PQ'], [15, 19, 'PQ'], [14, 20, 'PQ'], [14, 21, 'PP']],
    culot: [[19, 17, 'PPPQ'], [20, 18, 'QPP']],
    leve: [[18, 14, 'PQ'], [19, 13, 'PQ'], [20, 12, 'PQ'], [20, 11, 'PP']]
  };

  // La robe, de la taille (ligne 20) à l'ourlet (ligne 32). b : balancement de l'ourlet
  // (pixels vers la droite), e : évasement en plus de chaque côté, h : ourlet relevé.
  function robe(b, e, h) {
    const lignes = [];
    const haut = 20, bas = 32 - (h || 0), n = bas - haut;
    for (let y = haut; y <= bas; y++) {
      const t = (y - haut) / n, t2 = t * t;
      const g = Math.round(9 - 6 * t + b * t2 - e * t2);
      const d = Math.round(16 + 4 * t + b * t2 + e * t2);
      const w = d - g;
      const pli1 = g + Math.round(w * 0.4), pli2 = g + Math.round(w * 0.74);
      let s = '';
      for (let x = g; x <= d; x++) {
        let c = 'R';
        if (y === bas) c = (x <= g + 1 ? 'r' : x >= d - 1 ? 'd' : 'D');
        else if (x === g) c = 'r';
        else if (x === g + 1) c = t < 0.6 ? 's' : 'r';
        else if (x === g + 2 && t > 0.3) c = 'r';
        else if (x === d) c = 'd';
        else if (x === d - 1) c = 'D';
        else if (x === pli1 && t > 0.3) c = 'D';
        else if (x === pli2 && t > 0.2) c = 'D';
        else if (x === pli1 + 1 && t > 0.6) c = 'r';
        s += c;
      }
      lignes.push([g, y, s]);
    }
    return lignes;
  }

  const chaussures = {
    repos: [[8, 33, 'zS'], [14, 33, 'zS']],
    ecart: [[6, 33, 'zS'], [16, 33, 'zS']],
    serre: [[11, 33, 'zSS']],
    saut: [[9, 33, 'zS'], [13, 33, 'zS']]
  };

  // Assemble les calques dans une grille ; dy décale le haut du corps (respiration, pas).
  function composer(calques) {
    const g = [];
    for (let y = 0; y < H; y++) g.push(new Array(L).fill('.'));
    calques.forEach(([liste, dx, dy]) => {
      liste.forEach(([x0, y0, texte]) => {
        for (let k = 0; k < texte.length; k++) {
          const x = x0 + k + (dx || 0), y = y0 + (dy || 0) + Y0;
          if (texte[k] !== '.' && x >= 0 && x < L && y >= 0 && y < H) g[y][x] = texte[k];
        }
      });
    });
    return g.map((l) => l.join(''));
  }

  // Remplace des pixels d'un calque : [[x, y, caractère], ...].
  function retoucher(liste, retouches) {
    const copie = liste.map(([x, y, t]) => [x, y, t]);
    retouches.forEach(([x, y, c]) => {
      const ligne = copie.find(([x0, y0, t]) => y0 === y && x >= x0 && x < x0 + t.length);
      if (ligne) ligne[2] = ligne[2].slice(0, x - ligne[0]) + c + ligne[2].slice(x - ligne[0] + 1);
    });
    return copie;
  }

  // Une pose : o = { robe: [b, e, h], bras, chaussures, dy, cheveux (décalage des pointes), tete }.
  function pose(o) {
    const dy = o.dy || 0;
    const ch = o.cheveux || 0;
    const dos = cheveuxDos.map(([x, y, t]) => [x + (y >= 18 ? ch : 0) + (y >= 21 ? ch : 0), y, t]);
    return composer([
      [dos, 0, dy],
      [robe.apply(null, o.robe || [0, 0, 0]), 0, 0],
      [chaussures[o.chaussures || 'repos'], 0, 0],
      [buste, 0, dy],
      [o.tete || tete, 0, dy],
      [chapeau, 0, dy],
      [manche, 0, dy],
      [bras[o.bras || 'repos'], 0, dy]
    ]);
  }

  const yeuxFermes = retoucher(tete, [[11, 9, 'P'], [12, 9, 'P'], [15, 9, 'P'], [16, 9, 'P'],
    [11, 10, 'B'], [12, 10, 'B'], [15, 10, 'B'], [16, 10, 'B']]);
  const rire = retoucher(yeuxFermes, [[13, 12, 'B'], [14, 12, 'B'], [13, 13, 'L'], [14, 13, 'L']]);

  const poses = {
    'lucille': pose({}),
    'lucille-souffle': pose({ dy: 1, robe: [0, 0, 0] }),
    'lucille-clin': pose({ tete: yeuxFermes }),
    'lucille-marche1': pose({ robe: [1, 1, 0], bras: 'arriere', chaussures: 'ecart', dy: 1, cheveux: -1 }),
    'lucille-marche2': pose({ robe: [-1, 0, 0], bras: 'repos', chaussures: 'serre', cheveux: -1 }),
    'lucille-marche3': pose({ robe: [1, 1, 0], bras: 'avant', chaussures: 'ecart', dy: 1, cheveux: 0 }),
    'lucille-marche4': pose({ robe: [-1, 0, 0], bras: 'repos', chaussures: 'serre', cheveux: 0 }),
    'lucille-saut': pose({ robe: [-1, -1, 1], bras: 'avant', chaussures: 'saut', cheveux: -1 }),
    'lucille-chute': pose({ robe: [0, 2, 2], bras: 'avant', chaussures: 'saut', cheveux: 1 }),
    'lucille-culot': pose({ robe: [1, 0, 0], bras: 'culot', chaussures: 'ecart', cheveux: -1 }),
    'lucille-rire': pose({ tete: rire, bras: 'arriere' }),
    'lucille-lance': pose({ robe: [1, 1, 0], bras: 'leve', chaussures: 'ecart', cheveux: -1 })
  };

  return { L: L, H: H, palette: palette, poses: poses };
})();
