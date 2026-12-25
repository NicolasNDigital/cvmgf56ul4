// Dessin d'Éos (refait le 25/12/2026, demande de Nicolas : « aussi jolie que Lucille »).
// Proposition. Déesse de l'aurore : diadème de rayons, longue chevelure dorée en mèches, robe
// couleur de l'aube qui passe de la première lueur au pêche puis au rose vers l'ourlet
// (l'aurore « aux doigts de rose »), galon et ceinture d'or, médaillon rouge. Vue de trois quarts tournée vers la
// droite, lumière venant de la gauche, dessinée à sa vraie taille (34 × 56) au lieu d'un
// petit dessin agrandi 1,5 fois. Même construction en calques que js/entites/lucille-dessin.js.
window.JEU = window.JEU || {};

JEU.EosDessin = (function () {
  const L = 34, H = 56;

  const palette = {
    J: 0xffe066, j: 0xfff6cc, Y: 0xf2b830, y: 0xb87a18,               // or
    G: 0xd0202a, g: 0xff6a6a,                                          // médaillon
    c: 0x8a4410, b: 0xc8741e, a: 0xeca23e, A: 0xffd070, i: 0xfff0b8,   // chevelure dorée
    P: 0xfbe8dc, Q: 0xeec4b0, p: 0xf4a0a0,                             // peau
    B: 0x3a2030, E: 0xc87a2a, w: 0xfffaf0, L: 0xe0506a, l: 0xf590a4, u: 0xb07040, // yeux, bouche, sourcils
    h: 0xffe8c8, O: 0xffcf9e, o: 0xe09a68, q: 0xa86a44,                // robe, haut : première lueur
    k: 0xffc8a8, C: 0xfca07c, x: 0xd8704e, X: 0x9a4430,                // robe, milieu : pêche
    m: 0xffb0c4, R: 0xee6a8c, r: 0xc04468, z: 0x82284a,                // robe rose
    s: 0xfff0d8                                                        // reflet
  };

  const couronne = [
    [15, 1, 'j'], [15, 2, 'J'], [14, 3, 'jJY'], [14, 4, 'JJY'], [14, 5, 'JJY'], [13, 6, 'jJJJY'],
    [11, 4, 'j'], [10, 5, 'jY'], [10, 6, 'JJY'],
    [19, 4, 'j'], [19, 5, 'JY'], [18, 6, 'JJY'],
    [9, 7, 'yJJJJJJJJJJJy'],
    [8, 8, 'yYJJJjJGJJJYy']
  ];
  const tete = [
    [10, 4, 'baAAab'],
    [8, 5, 'baAiiAAab'],
    [7, 6, 'baAiAAAAAab'],
    [6, 7, 'baAAAAAAAAAAb'],
    [6, 8, 'ba'], [20, 8, 'ba'],
    [5, 9, 'baAabaab'], [13, 9, 'PPPPPPPP'], [21, 9, 'a'],
    [5, 10, 'baiAbaAb'], [13, 10, 'PuuPPuuP'], [21, 10, 'A'],
    [5, 11, 'baAabaAb'], [13, 11, 'PBwPPBwP'], [21, 11, 'a'],
    [5, 12, 'bAaabAab'], [13, 12, 'PBEPPBEP'], [21, 12, 'b'],
    [4, 13, 'cbAaabAab'], [13, 13, 'QpPPPPpP'], [21, 13, 'a'],
    [4, 14, 'caAaabaAb'], [13, 14, 'QPPLlPPQ'], [21, 14, 'b'],
    [4, 15, 'caaAabaAbb'], [14, 15, 'QPPPPQ'],
    [4, 16, 'caaAabAab'], [15, 16, 'QQP']
  ];
  // Chevelure du dos : deux grandes mèches ondulées, chacune avec son reflet continu qui
  // serpente, une raie sombre entre les deux ; les pointes se séparent en bas.
  const cheveuxDos = (function () {
    const out = [];
    for (let y = 17; y <= 31; y++) {
      const x0 = y < 21 || y > 27 ? 4 : 3, larg = y < 21 || y > 27 ? 8 : 9;
      const onde = Math.round(Math.sin((y - 17) / 2.6));
      const l = ['c'];
      for (let k = 1; k < larg; k++) l.push('a');
      const sep = larg - 4;
      l[sep] = 'b'; l[larg - 1] = 'b';
      l[Math.max(1, Math.min(sep - 1, 2 + onde))] = (y % 5 === 1) ? 'i' : 'A';
      l[Math.max(sep + 1, Math.min(larg - 2, sep + 1 + (onde > 0 ? 1 : 0)))] = 'A';
      out.push([x0, y, l.join('')]);
    }
    out.push([4, 32, 'caA.cab'], [5, 33, 'cb..c']);
    return out;
  })();
  const buste = [
    [12, 17, 'hOOYPPYOOo'],
    [12, 18, 'hOOOYYOOOo'],
    [12, 19, 'hsOOOOOOOo'],
    [12, 20, 'hsOOOOOOoo'],
    [12, 21, 'hsOOOOOOoq'],
    [13, 22, 'hOOOOOOq'],
    [13, 23, 'yYJJGJYy'],
    // Écharpe rose en travers du buste, de l'épaule à la hanche.
    [12, 17, 'mR'], [13, 18, 'mR'], [14, 19, 'mR'], [15, 20, 'mRr'], [16, 21, 'mRr'], [17, 22, 'mR']
  ];
  const epaule = [[19, 17, 'OOOo'], [20, 18, 'OOoq']];
  const bras = {
    repos: [[21, 19, 'PQ'], [21, 20, 'PQ'], [21, 21, 'PQ'], [21, 22, 'JY'], [21, 23, 'PQ'], [21, 24, 'PQ'], [21, 25, 'PQ'], [21, 26, 'PP']],
    avant: [[21, 19, 'PQ'], [22, 20, 'PQ'], [22, 21, 'PQ'], [23, 22, 'JY'], [23, 23, 'PQ'], [24, 24, 'PQ'], [24, 25, 'PP']],
    arriere: [[21, 19, 'PQ'], [20, 20, 'PQ'], [20, 21, 'PQ'], [19, 22, 'JY'], [19, 23, 'PQ'], [18, 24, 'PQ'], [18, 25, 'PP']],
    leve: [[22, 16, 'PQ'], [22, 15, 'PQ'], [23, 14, 'JY'], [23, 13, 'PQ'], [24, 12, 'PQ'], [24, 11, 'PP'], [24, 10, 'Pj']]
  };

  // La robe, de la taille (ligne 24) à l'ourlet (ligne 54) : safran en haut, corail, rose
  // en bas ; galon d'or à l'ourlet. b : balancement, e : évasement, h : ourlet relevé.
  const tons = [['h', 'O', 'o', 'q'], ['k', 'C', 'x', 'X'], ['m', 'R', 'r', 'z']];
  function robe(b, e, h) {
    const lignes = [];
    const haut = 24, bas = 54 - (h || 0), n = bas - haut;
    for (let y = haut; y <= bas; y++) {
      const t = (y - haut) / n, t2 = t * t;
      const g = Math.round(13 - 9 * t - 1.5 * t2 + b * t2 - e * t2);
      const d = Math.round(20 + 6 * t + b * t2 + e * t2);
      const w = d - g;
      // Passage d'un ton à l'autre : une ligne en damier de part et d'autre de la limite.
      const f = t * 3, i0 = Math.min(2, Math.floor(f)), frac = f - i0;
      const famille = (x) => {
        if (frac > 0.88 && i0 < 2 && (x + y) % 2 === 0) return tons[i0 + 1];
        if (frac < 0.12 && i0 > 0 && (x + y) % 2 === 0) return tons[i0 - 1];
        return tons[i0];
      };
      const pli1 = g + Math.round(w * 0.36), pli2 = g + Math.round(w * 0.7);
      let s = '';
      for (let x = g; x <= d; x++) {
        const [clair, base, ombre, fonce] = famille(x);
        let c = base;
        if (y >= bas - 1) c = x === g ? 'J' : x >= d - 1 ? 'y' : (y === bas ? 'Y' : ((x - g) % 3 === 1 ? 'j' : 'J'));
        else if (x === g) c = clair;
        else if (x === g + 1) c = t < 0.5 ? 's' : clair;
        else if (x === g + 2 && t > 0.25) c = clair;
        else if (x === d) c = fonce;
        else if (x === d - 1) c = ombre;
        else if (x === pli1 && t > 0.25) c = ombre;
        else if (x === pli2 && t > 0.15) c = ombre;
        else if (x === pli1 + 1 && t > 0.5) c = clair;
        s += c;
      }
      lignes.push([g, y, s]);
    }
    return lignes;
  }
  const pieds = {
    repos: [[12, 55, 'yY'], [18, 55, 'yY']],
    ecart: [[10, 55, 'yY'], [20, 55, 'yY']],
    serre: [[15, 55, 'yYY']]
  };

  function composer(calques) {
    const g = [];
    for (let y = 0; y < H; y++) g.push(new Array(L).fill('.'));
    calques.forEach(([liste, dx, dy]) => {
      liste.forEach(([x0, y0, texte]) => {
        for (let k = 0; k < texte.length; k++) {
          const x = x0 + k + (dx || 0), y = y0 + (dy || 0);
          if (texte[k] !== '.' && x >= 0 && x < L && y >= 0 && y < H) g[y][x] = texte[k];
        }
      });
    });
    return g.map((l) => l.join(''));
  }
  function retoucher(liste, retouches) {
    const copie = liste.map(([x, y, t]) => [x, y, t]);
    retouches.forEach(([x, y, c]) => {
      const ligne = copie.find(([x0, y0, t]) => y0 === y && x >= x0 && x < x0 + t.length);
      if (ligne) ligne[2] = ligne[2].slice(0, x - ligne[0]) + c + ligne[2].slice(x - ligne[0] + 1);
    });
    return copie;
  }

  function pose(o) {
    const dy = o.dy || 0, ch = o.cheveux || 0;
    const dos = cheveuxDos.map(([x, y, t]) => [x + (y >= 24 ? ch : 0) + (y >= 29 ? ch : 0), y, t]);
    return composer([
      [dos, 0, dy],
      [robe.apply(null, o.robe || [0, 0, 0]), 0, 0],
      [pieds[o.pieds || 'repos'], 0, 0],
      [buste, 0, dy],
      [o.tete || tete, 0, dy],
      [couronne, 0, dy],
      [epaule, 0, dy],
      [bras[o.bras || 'repos'], 0, dy]
    ]);
  }

  const yeuxFermes = retoucher(tete, [[14, 11, 'P'], [15, 11, 'P'], [18, 11, 'P'], [19, 11, 'P'],
    [14, 12, 'B'], [15, 12, 'B'], [18, 12, 'B'], [19, 12, 'B']]);
  // Bouche ouverte (Cri du Coq, appel) : elle crie.
  const crie = retoucher(tete, [[16, 14, 'B'], [17, 14, 'B'], [16, 15, 'L'], [17, 15, 'L']]);

  const poses = {
    'eos': pose({}),
    'eos-souffle': pose({ dy: 1 }),
    'eos-clin': pose({ tete: yeuxFermes }),
    'eos-dort': pose({ tete: yeuxFermes, bras: 'arriere', dy: 1 }),
    'eos-marche1': pose({ robe: [1, 1, 0], bras: 'arriere', pieds: 'ecart', dy: 1, cheveux: -1 }),
    'eos-marche2': pose({ robe: [-1, 0, 0], bras: 'repos', pieds: 'serre', cheveux: -1 }),
    'eos-marche3': pose({ robe: [1, 1, 0], bras: 'avant', pieds: 'ecart', dy: 1 }),
    'eos-marche4': pose({ robe: [-1, 0, 0], bras: 'repos', pieds: 'serre' }),
    'eos-bras': pose({ tete: crie, bras: 'leve', robe: [0, 1, 0], cheveux: -1 })
  };

  return { L: L, H: H, palette: palette, poses: poses };
})();
