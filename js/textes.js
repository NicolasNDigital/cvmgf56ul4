// Tous les textes affichés par le jeu, et rien d'autre.
// Source : Lucille/conception/05-TUTORIEL-ET-TEXTES-DU-JEU.md.
// On corrige ici, puis on reporte dans le document 05 (ou l'inverse).
// Aucun tiret cadratin. Le nom du cadeau n'apparaît qu'après la victoire sur Éos
// (décision de Nicolas du 09/11/2026) : avant, on dit « ton cadeau », « le paquet ».

window.JEU = window.JEU || {};

JEU.TEXTES = {
  titre: {
    ligne1: 'LUCILLE',
    ligne2: 'et la déesse du réveil',
    appui: 'Touche l\'écran pour commencer',
    portrait: 'Tourne ton téléphone, Lucille.'
  },

  tutoriel: {
    histoire: [
      'Lucille dort. Profondément. Il est 11 h 30 et c\'est très bien comme ça.',
      'Mais Éos, déesse du réveil, ne supporte pas les grasses matinées.\nElle a volé le cadeau de Noël qui t\'attendait au pied du sapin.',
      'Elle l\'a emporté dans son palais, là où le jour se lève en premier.',
      'Il va falloir aller le chercher, Lucille.\nTu n\'as rien sur toi. Enfin si : ton culot.'
    ],
    deplacer: 'Les flèches pour avancer. Le grand bouton pour sauter.\nRe-appuie en l\'air : double saut.',
    culot: 'Ce réveil sonne. Appuie sur Culot pour lui donner un coup.',
    porte: 'Voilà. C\'est tout ce qu\'il faut savoir pour l\'instant. Va chercher ton cadeau.'
  },

  acquisition: {
    bravo: 'Bravo Lucille !',
    debloque: 'Tu as débloqué une nouvelle attaque dans ta quête.',
    toucher: 'Touche l\'écran',
    rireGras: {
      nom: 'Rire gras',
      texte: 'Tu as tellement ri que les monstres reculent.\nPorte un peu plus loin que le Culot, et repousse ce qu\'il touche.\nNouveau bouton, à côté de Culot.'
    },
    poudreDodo: {
      nom: 'Poudre dodo',
      texte: 'Une pincée, et ça dort.\nLance la poudre loin devant toi. Elle éclate au premier contact.\nNouveau bouton, sous Rire gras.'
    }
  },

  // Niveau 4, l'antichambre : l'entraînement à la Poudre dodo.
  antichambre: {
    dodo: 'Bouton DODO : la Poudre dodo.\nElle part loin devant toi\net passe entre les barreaux.',
    bebe: 'On ne tape pas un bébé.\nUn peu de Poudre dodo, et il dort.',
    grille: 'La grille s\'ouvre.'
  },

  boss: {
    entree: [
      { qui: 'Éos', texte: 'Tiens, tiens. Debout à cette heure-ci, Lucille ? Tu progresses.' },
      { qui: 'Lucille', texte: 'Rends-moi mon cadeau.' },
      { qui: 'Éos', texte: 'Viens le chercher. COCORICO !' }
    ],
    criDuCoq: 'Attention : le Cri du Coq. Saute quand le coq gonfle.',
    bascule: { qui: 'Éos', texte: 'On ne se recouche pas ! Je n\'ai pas fini.' },
    morphee: [
      { qui: 'Morphée', texte: 'Pardon, j\'ai eu du mal à me lever. Morphée, dieu des rêves.' },
      { qui: 'Morphée', texte: 'Elle et moi, ça fait longtemps qu\'on ne s\'entend pas.' },
      { qui: 'Morphée', texte: 'Je l\'endors, tu tapes. On le récupère, ce paquet.' }
    ],
    appel: 'À moi, Marseille !',
    sable: 'Éos bâille : elle ne bouge plus pendant quelques secondes. Frappe !',
    commentaireMorphee: 'Encore un petit effort... et après, dodo'
  },

  pouvoir: {
    nom: 'Sommeil très profond, presque coma',
    annonce: 'Plus de vie. Il reste une solution, Lucille.',
    // Le nom en très grand, sur deux lignes, lettre par lettre.
    lignes: ['SOMMEIL TRÈS PROFOND,', 'PRESQUE COMA'],
    explication: 'Tu t\'écroules, tu dors, tu reprends la moitié de ta vie.\nUne seule fois par niveau.',
    toucher: 'Touche l\'écran',
    debout: 'Debout !',
    consomme: 'Trop fatiguée pour une sieste de plus. On reprend le niveau depuis le début.'
  },

  victoire: {
    dialogue: [
      { qui: 'Éos', texte: 'Bon. Dors, si tu y tiens. Mais pas trop tard.' },
      { qui: 'Morphée', texte: 'Ça, c\'est mon affaire. Ouvre ton paquet, Lucille.' }
    ],
    ouvrir: 'Touche l\'écran pour ouvrir ton cadeau',
    toucher: 'Touche l\'écran',
    couette: {
      nom: 'Couette lestée',
      texte: 'Lourde, chaude, imposante. Avec ça, personne ne te réveillera plus.\nC\'est ton cadeau de Noël, Lucille.'
    },
    final: 'Joyeux Noël, Lucille.\nLa vraie t\'attend. Montre cet écran à Nicolas.'
  },

  interface: {
    barreDeVie: 'Lucille',
    barreDuBoss: 'Éos, déesse du réveil',
    pause: 'Pause. Touche l\'écran pour reprendre',
    recommencerJeu: 'Recommencer le jeu',
    touche: 'touche {t}',
    niveaux: ['Niveau 1 : le couloir', 'Niveau 2 : la rue', 'Niveau 3 : la montée', 'Niveau 4 : l\'antichambre', 'Niveau 5 : le palais d\'Éos'],
    niveauDeTest: 'Niveau de test',
    reprise: 'On reprend le niveau.',
    chargement: 'Un instant, Lucille...',
    sauvegarde: { question: 'Tu en étais au niveau {n}. On continue ?', continuer: 'Continuer', recommencer: 'Recommencer',
      finie: 'Tu as déjà récupéré ton cadeau, Lucille.', revoir: 'Revoir la fin' },
    joyeuxNoel: 'Joyeux Noël',
    boutons: { saut: 'SAUT', culot: 'CULOT', rireGras: 'RIRE', poudreDodo: 'DODO' },
    coups: { culot: 'NON MAIS !', rireGras: 'HA HA HA', reveil: 'DRRRING', poudre: 'POUF', moustique: 'BZZ', supporter: 'Espèce de Fatiguée !!', supporterBattu: 'Peuchère...', pleurs: 'OUIIIN', bebeDort: 'Chut...', bebeFrappe: 'Pas de coup à un bébé !' },
    porteFermee: 'Fermée. Il reste quelqu\'un à faire taire.',
    porteAtteinte: 'Porte atteinte. Niveau de test terminé.',
    // Provisoire, tant que les niveaux suivants n'existent pas.
    finProvisoire: 'Niveau terminé. La suite arrive.'
  }
};
