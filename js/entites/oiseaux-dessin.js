// Dessins des oiseaux (refaits le 25/12/2026, demande de Nicolas : « les oiseaux et chauves
// souris il faut qu'ils soient plus beaux et reconnaissables » ; les « chauves-souris »
// étaient les vols d'oiseaux du décor, des V sombres qui battaient en se retournant).
// Proposition. Tournés vers la droite.
window.JEU = window.JEU || {};

JEU.creerTexturesOiseaux = function (scene) {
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

  // Pigeon de ville, 20 × 14 : gris bleu, cou vert et violet chatoyant, œil orange, bec
  // sombre et sa cire blanche, deux barres noires sur l'aile, bout des ailes et de la queue
  // noirs, pattes roses repliées.
  const palP = {
    G: 0x9aa6bc, g: 0xc4ccdc, D: 0x6c7890, K: 0x2b2b3a, N: 0x3fbf8a, V: 0x8a5cb8,
    E: 0xff8a20, e: 0x1a1a22, b: 0x3a3a46, c: 0xeef0f6, p: 0xe8808e, W: 0xe4e8f2
  };
  const corps = [
    // tête ronde, œil, bec
    [15, 3, 'GGG'], [14, 4, 'GGGEG'], [14, 5, 'GGGeGc'], [20, 5, ''], [14, 6, 'NGGGGcb'],
    [13, 7, 'NNVNG'],
    // jabot chatoyant, ventre clair, dos plus sombre
    [5, 8, 'DDGGGGGGVVNNg'],
    [3, 9, 'DDDGGGGGGGGGggg'],
    [0, 10, 'KKDDGGGGGGgggggg'],
    [0, 11, 'KKKDDgggggggggg'],
    [3, 12, 'DD...gWWWg'],
    [9, 13, 'p.p']
  ];
  // L'aile, plus claire que le corps, porte les deux barres noires du pigeon.
  const ailes = {
    haut: [
      [3, 0, 'K.K'], [3, 1, 'KKKK'], [4, 2, 'KKKgg'], [5, 3, 'gGKggg'], [6, 4, 'gGKgGg'],
      [7, 5, 'GKGKgg'], [8, 6, 'GKGKg'], [8, 7, 'DGGGg']
    ],
    milieu: [
      [0, 5, 'K.KKgggggg'], [0, 6, 'KKKKgGgKgGg'], [1, 7, 'KKKDGKGKGg']
    ],
    bas: [
      [7, 9, 'gGKgGKg'], [6, 10, 'gGKgGK'], [5, 11, 'KgKGKg'], [4, 12, 'KKKKg'], [3, 13, 'K.KK']
    ],
    // Ailes repliées pour piquer.
    plie: [
      [2, 8, 'KKgggggg'], [1, 9, 'KKKgGKGKG'], [0, 10, 'KKKKDDGG']
    ]
  };
  const pigeon = (aile) => grille(21, 14, corps.concat(ailes[aile]));
  JEU.dessinerPixels(scene, 'pigeon', pigeon('haut'), palP, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'pigeon-2', pigeon('milieu'), palP, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'pigeon-3', pigeon('bas'), palP, { contour: JEU.CONTOUR });
  JEU.dessinerPixels(scene, 'pigeon-pique', pigeon('plie'), palP, { contour: JEU.CONTOUR });

  // Petit oiseau du décor, 9 × 7, en trois battements : tête, bec, queue, ventre clair.
  // Dessiné en gris très clair pour prendre la teinte du décor.
  const palO = { W: 0xffffff, s: 0xb8bcc8, d: 0x8a8e9c, y: 0xffe0a0 };
  const petit = [[2, 3, 'dWWWWWW'], [0, 4, 'dd.sWWWWy'], [4, 5, 'ss']];
  const ailesPetit = {
    haut: [[2, 0, 'd'], [2, 1, 'dd'], [3, 2, 'dWW']],
    milieu: [[1, 2, 'ddWW']],
    bas: [[4, 5, 'WWs'], [3, 6, 'dd']]
  };
  ['haut', 'milieu', 'bas'].forEach((a, i) => {
    JEU.dessinerPixels(scene, 'oiseau-' + (i + 1), grille(9, 7, petit.concat(ailesPetit[a])), palO);
  });
};
