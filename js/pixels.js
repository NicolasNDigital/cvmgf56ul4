// Dessin de textures en pixel art à partir de lignes de caractères.
// Les sprites sont dessinés par le code ; des fichiers dans assets/sprites/ pourront les remplacer.
window.JEU = window.JEU || {};

// lignes : tableau de chaînes, un caractère par pixel ; palette : { caractère: couleur }.
// Le point '.' est transparent. options.contour : couleur d'un liseré d'un pixel autour des
// pixels pleins, dessiné dans les pixels vides voisins (la taille de la texture ne change pas).
JEU.dessinerPixels = function (scene, cle, lignes, palette, options) {
  if (scene.textures.exists(cle)) return;
  const largeur = Math.max.apply(null, lignes.map((l) => l.length));
  const hauteur = lignes.length;
  const plein = (x, y) => {
    if (y < 0 || y >= hauteur || x < 0 || x >= (lignes[y] || '').length) return false;
    const c = lignes[y][x];
    return c !== '.' && palette[c] !== undefined;
  };
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const contour = options && options.contour;
  for (let y = 0; y < hauteur; y++) {
    for (let x = 0; x < largeur; x++) {
      if (plein(x, y)) {
        g.fillStyle(palette[lignes[y][x]], 1);
        g.fillRect(x, y, 1, 1);
      } else if (contour !== undefined && contour !== null &&
        (plein(x - 1, y) || plein(x + 1, y) || plein(x, y - 1) || plein(x, y + 1))) {
        g.fillStyle(contour, 1);
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  g.generateTexture(cle, largeur, hauteur);
  g.destroy();
};

// Couleur de liseré commune aux personnages et aux objets.
JEU.CONTOUR = 0x14101e;
