// Dessins de l'éboueur et du voisin qui bricole (refaits le 25/12/2026 : Nicolas ne les
// reconnaissait pas). Proposition. Tournés vers la droite ; le personnage est au milieu
// de l'image pour que le retournement ne déplace pas son corps physique.
window.JEU = window.JEU || {};

JEU.DessinsRue = (function () {
  // Assemble des morceaux [colonne, ligne, texte] dans une grille largeur × hauteur.
  function grille(largeur, hauteur, morceaux) {
    const g = [];
    for (let y = 0; y < hauteur; y++) g.push(new Array(largeur).fill('.'));
    morceaux.forEach(([x0, y0, t]) => {
      for (let k = 0; k < t.length; k++) {
        const x = x0 + k;
        if (t[k] !== '.' && x >= 0 && x < largeur && y0 >= 0 && y0 < hauteur) g[y0][x] = t[k];
      }
    });
    return g.map((l) => l.join(''));
  }

  // Éboueur : tenue orange fluo à bandes réfléchissantes, casquette, gants, moustache ;
  // il pousse une grosse poubelle verte à roulettes d'où dépasse une peau de banane.
  const palEboueur = {
    O: 0xff7a1a, o: 0xc85410, q: 0xffa850, k: 0x8a3a08,   // tenue, visière
    W: 0xf4f8ff, w: 0xa8b4c8,                             // bandes réfléchissantes
    P: 0xf0c8a8, p: 0xd8a888, B: 0x2b1b2f, M: 0x5a3b2a,   // visage, moustache
    G: 0x3a3a44, S: 0x1a1a1a,                             // gants, bottes
    V: 0x2f9a40, v: 0x1f6a2c, L: 0x62c870, N: 0x1c5a26, n: 0x3a3a40, R: 0x222228, r: 0x6a6a74, // poubelle
    J: 0xffe066, j: 0xb08a20, D: 0x26262e, d: 0x4a4a56    // banane, sac
  };
  const homme = [
    [11, 4, 'oOqOOo'],
    [10, 5, 'oOqOOOOkkk'],
    [10, 6, 'MPPPPPPP'],
    [10, 7, 'MPPPPPBP'],
    [10, 8, 'MPPPPPPPp'],
    [10, 9, 'MPPPMMMM'],
    [11, 10, 'pPPPPp'],
    [10, 11, 'oOOOOOOOo'],
    [9, 12, 'oOqOOOOOOo'],
    [9, 13, 'oOqOOOOOOOOOG'],
    [9, 14, 'WWWWWWWWWwwwG'],
    [9, 15, 'oOqOOOOOOo'],
    [9, 16, 'WWWWWWWWWw'],
    [9, 17, 'oOqOOOOOOo'],
    [10, 18, 'oOOOOOOo']
  ];
  const jambes = {
    ecart: [[10, 19, 'oOO..OOo'], [10, 20, 'oOO..OOo'], [10, 21, 'oOO..OOo'], [10, 22, 'WWW..WWW'], [10, 23, 'oOO..OOo'],
      [10, 24, 'oOO..OOo'], [9, 25, 'SSSS..SSSS'], [9, 26, 'SSSS..SSSS']],
    serre: [[10, 19, 'oOOOOOOo'], [11, 20, 'oOOOOo'], [11, 21, 'oOOOOo'], [11, 22, 'WWWWWW'], [11, 23, 'oOOOOo'],
      [11, 24, 'oOOOOo'], [10, 25, 'SSSSSSSS'], [10, 26, 'SSSSSSSS']]
  };
  const poubelle = [
    [24, 10, 'J.J'], [24, 11, 'jJ'],
    [21, 12, 'nNNNNNNNN'],
    [22, 13, 'NLNNNNNN'],
    [22, 14, 'vVLVVVVv'], [22, 15, 'vVLVVVVv'], [22, 16, 'vvvvvvvv'], [22, 17, 'vVLVVVVv'],
    [22, 18, 'vVLVWWVv'], [22, 19, 'vVLVWWVv'], [22, 20, 'vVLVVVVv'], [22, 21, 'vvvvvvvv'],
    [22, 22, 'vVLVVVVv'], [22, 23, 'vVLVVVVv'], [22, 24, 'vVVVVVVv'],
    [21, 24, 'RR'], [20, 25, 'RrrR'], [21, 26, 'RR'], [23, 25, 'vvvvvvv'], [24, 26, 'R'], [28, 26, 'R']
  ];
  // Lancer : le bras se lève avec un sac-poubelle noué.
  const brasLeve = [
    [21, 0, 'dJd'], [20, 1, 'DDdDD'], [19, 2, 'DDDDdDD'], [19, 3, 'DdDDDDD'], [20, 4, 'DDDDD'],
    [20, 5, 'G'], [20, 6, 'O'], [20, 7, 'O'], [20, 8, 'O'], [19, 9, 'OO'], [18, 10, 'OO'],
    // le bras ne tient plus la poubelle : on efface la main sur la poignée
    [9, 13, 'oOqOOOOOOo'], [9, 14, 'WWWWWWWWWw']
  ];
  const L1 = 30, H1 = 27;
  const sansMain = (liste) => liste.map(([x, y, t]) => (y === 13 || y === 14 ? [x, y, t.slice(0, 10)] : [x, y, t]));
  const eboueur = {
    'eboueur': grille(L1, H1, homme.concat(jambes.ecart, poubelle)),
    'eboueur-2': grille(L1, H1, homme.concat(jambes.serre, poubelle)),
    'eboueur-lance': grille(L1, H1, sansMain(homme).concat(jambes.ecart, poubelle, brasLeve))
  };

  // Voisin qui bricole : marcel blanc et petit ventre, moustache, lunettes de chantier
  // sur le front, jean, pantoufles ; grosse perceuse jaune à mèche d'acier ; escabeau et
  // caisse à outils derrière lui.
  const palVoisin = {
    T: 0xf8f8f2, t: 0xc8c8d4, P: 0xf0c8a8, p: 0xd8a888, w: 0xfff0e0, B: 0x2b1b2f, M: 0x4a3020,
    g: 0x2a2a30, G: 0x7fd8f0,                              // lunettes de chantier
    J: 0x3a64a8, j: 0x284a80, K: 0x6a4428, S: 0x9a2a30, s: 0x6a1a20, // jean, ceinture, pantoufles
    Y: 0xffc61a, y: 0xc08a10, X: 0x26262c, D: 0xdde4ee, d: 0x7a8494, // perceuse, mèche
    A: 0xb8c4d4, a: 0x76849a, R: 0xd02a2a, r: 0x901818, E: 0xffe066 // escabeau, caisse à outils
  };
  const voisinCorps = [
    [11, 3, 'pwPPPp'],
    [10, 4, 'gGGgGGgg'],
    [10, 5, 'MPPPPPPP'],
    [10, 6, 'MPPPPPBP'],
    [10, 7, 'MPPPPPPPp'],
    [10, 8, 'MPPPMMMM'],
    [11, 9, 'pPPPPp'],
    [9, 10, 'PPTPPPTPP'],
    [9, 11, 'PTTTTTTTP'],
    [9, 12, 'PTtTTTTTTT'],
    [9, 13, 'pTtTTTTTTTT'],
    [9, 14, 'pTtTTTTTTTT'],
    [10, 15, 'TtTTTTTTt'],
    [10, 16, 'KKKKKKKKK'],
    [10, 17, 'jJJJJJJJj'],
    [10, 18, 'jJJj.jJJj'], [10, 19, 'jJJj.jJJj'], [10, 20, 'jJJj.jJJj'], [10, 21, 'jJJj.jJJj'],
    [10, 22, 'jJJj.jJJj'], [10, 23, 'jJJj.jJJj'],
    [9, 24, 'sSSSS.sSSSS']
  ];
  const escabeau = [
    [4, 6, 'aAAa'], [4, 7, 'A..A'], [3, 8, 'A...A'], [3, 9, 'aAAAa'], [3, 10, 'A...A'],
    [3, 11, 'A....A'], [2, 12, 'A....A'], [2, 13, 'aAAAAa'], [2, 14, 'A.....A'], [2, 15, 'A.....A'],
    [1, 16, 'A.....A'], [1, 17, 'aAAAAAa'], [1, 18, 'A......A'], [1, 19, 'A......A'], [0, 20, 'A......A'],
    [0, 21, 'aAAAAAAa'], [0, 22, 'A.......A'], [0, 23, 'A.......A'], [0, 24, 'A.......A'],
    // caisse à outils rouge, un marteau dépasse
    [3, 19, '.XX'], [2, 20, 'dXdd'], [1, 21, 'RRRRRR'], [1, 22, 'RrEERR'], [1, 23, 'RRRRRR'], [1, 24, 'rrrrrr']
  ];
  // La perceuse tenue à deux mains devant le ventre ; mèche = motif qui tourne.
  function perceuse(meche, dy) {
    const m = dy || 0;
    return [
      [19, 11 + m, 'yYYYYY'],
      [18, 12 + m, 'PYYYYYYX' + meche],
      [18, 13 + m, 'PyYYYYyX'],
      [19, 14 + m, 'PXXy'],
      [20, 15 + m, 'XX'],
      [19, 16 + m, 'yYYy']
    ];
  }
  const L2 = 30, H2 = 25;
  const voisin = {
    'voisin': grille(L2, H2, escabeau.concat(voisinCorps, perceuse('Dd', 1))),
    'voisin-perce1': grille(L2, H2, escabeau.concat(voisinCorps, perceuse('DdDd'))),
    'voisin-perce2': grille(L2, H2, escabeau.concat(voisinCorps, perceuse('dDdD')))
  };

  return {
    eboueur: { poses: eboueur, palette: palEboueur, largeur: L1, hauteur: H1 },
    voisin: { poses: voisin, palette: palVoisin, largeur: L2, hauteur: H2 },
    sac: { lignes: ['...jJ...', '..DdDD..', '.DDDdDD.', 'DDdDDDDD', 'DDDDDdDD', 'DdDDDDDD', '.DDDDDD.', '..DDDD..'], palette: palEboueur }
  };
})();
