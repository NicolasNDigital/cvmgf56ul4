// Configuration de Phaser et liste des scènes. Le jeu démarre quand la police pixel
// est chargée (ou après 1,5 s si elle ne vient pas : la police de secours prend le relais).
window.JEU = window.JEU || {};

JEU.LARGEUR = 480;
JEU.HAUTEUR = 270;
JEU.TUILE = 16;

// Pixelify Sans (licence OFL, voir assets/CREDITS.md) : 11 px est une taille nette,
// les titres prennent des multiples (22, 33, 44) pour rester nets.
JEU.POLICE = { fontFamily: '"PixelifySans", monospace', fontSize: '11px', color: '#f4e1d2' };
JEU.COULEURS = { creme: '#f4e1d2', or: '#ffe066', rouge: '#c0202a', nuit: '#1b1430', bleu: '#9fb0ff' };

window.addEventListener('load', function () {
  const lancer = () => {
    if (JEU.jeu) return;
    JEU.jeu = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'jeu',
      width: JEU.LARGEUR,
      height: JEU.HAUTEUR,
      pixelArt: true,
      roundPixels: true,
      backgroundColor: '#0e0a1c',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      physics: {
        default: 'arcade',
        arcade: { gravity: { y: 900 }, debug: false }
      },
      input: { activePointers: 4 },
      scene: [JEU.SceneTitre, JEU.SceneTutoriel, JEU.SceneNiveau1, JEU.SceneNiveau2, JEU.SceneNiveau3, JEU.SceneNiveau4, JEU.SceneBoss, JEU.SceneFin, JEU.SceneTest]
    });
  };
  if (document.fonts && document.fonts.load) {
    document.fonts.load('11px "PixelifySans"').then(lancer, lancer);
    setTimeout(lancer, 1500);
  } else {
    lancer();
  }
});
