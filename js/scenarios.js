// Scénarios du simulateur d'arnaques vocales.
// Tout le contenu est écrit à l'avance : aucune IA ne génère de texte en direct.
// Exercice fictif : aucune vraie entreprise, aucun vrai numéro, aucune vraie voix clonée.
// Les fichiers audio sont enregistrés avec l'accord des personnes. Tant qu'un audio
// n'existe pas, une voix de synthèse lit le texte, toujours affiché en sous-titres.
// « pression: true » marque les phrases où l'appelant met la pression : il parle plus vite.

const TECHNIQUES = {
  urgence: {
    nom: "L'urgence",
    explication: "On vous presse pour que vous agissiez avant de réfléchir.",
  },
  autorite: {
    nom: "L'autorité",
    explication: "On se fait passer pour quelqu'un d'officiel pour que vous obéissiez.",
  },
  gain: {
    nom: "L'appât du gain",
    explication: "On vous promet de l'argent ou un cadeau pour baisser votre garde.",
  },
  emotion: {
    nom: "L'émotion",
    explication: "On joue sur la pitié, la peur ou l'amour pour vous faire céder.",
  },
};

const SCENARIOS = [
  // ---------- Scénario 1 ----------
  {
    id: "faux-agent-facture",
    langue: "fr",
    titre: "Le faux agent et la facture internet",
    duree: "Environ 1 minute",
    techniques: ["autorite", "urgence"],

    // Histoire racontée par le narrateur avant l'appel (voix off)
    intro: [
      {
        texte: "Il est 19 heures. Vous êtes chez vous, la journée est finie.",
        audio: "audio/fr/s1-narrateur-1.mp3",
      },
      {
        texte: "Votre téléphone vibre. Un message vient d'arriver.",
        audio: "audio/fr/s1-narrateur-2.mp3",
      },
    ],

    // Faux SMS affiché avant l'appel
    sms: {
      expediteur: "Info facture",
      texte: "Rappel : votre facture internet est impayée. Coupure prévue aujourd'hui.",
    },

    // Ce qui s'affiche sur l'écran d'appel entrant (jamais un vrai numéro)
    appelant: {
      affichage: "Numéro masqué",
    },

    // L'appel, découpé en moments
    etapes: {
      debut: {
        repliques: [
          {
            texte: "Bonsoir, je suis monsieur Ndiaye, du service client de votre opérateur.",
            audio: "audio/fr/s1-appelant-1.mp3",
          },
          {
            texte: "Votre facture internet n'est pas payée. Votre connexion sera coupée ce soir.",
            audio: "audio/fr/s1-appelant-2.mp3",
          },
          {
            texte: "Pour éviter la coupure, donnez-moi le numéro de la personne qui paie la facture du wifi.",
            audio: "audio/fr/s1-appelant-3.mp3",
            pression: true,
          },
        ],
        choix: [
          { texte: "D'accord, je vous donne son numéro", suite: "fin:piege" },
          { texte: "Je préfère rappeler le service client moi-même", suite: "insiste" },
          { texte: "Raccrocher et vérifier", suite: "fin:sure", raccroche: true },
        ],
      },

      insiste: {
        repliques: [
          {
            texte: "Si vous ne me donnez pas ce numéro, je ne pourrai plus rien faire. La coupure est dans dix minutes !",
            audio: "audio/fr/s1-appelant-4.mp3",
            pression: true,
          },
        ],
        choix: [
          { texte: "Bon, je vous donne son numéro", suite: "fin:piege" },
          { texte: "Je raccroche et j'appelle le numéro écrit sur ma facture", suite: "fin:verifie", raccroche: true },
        ],
      },
    },

    // Les trois issues possibles
    fins: {
      piege: {
        resultat: "piege",
        points: 0,
        titre: "Vous vous êtes fait piéger",
        message: "Il n'y avait aucune facture impayée. Avec ce numéro, l'escroc va appeler la personne qui paie la facture et lui réclamer de l'argent ou un code, en se servant de votre appel pour paraître crédible.",
        technique: "autorite",
      },
      verifie: {
        resultat: "verifie",
        points: 1,
        titre: "Bien vu : vous avez vérifié",
        message: "En rappelant le numéro officiel écrit sur votre facture, vous apprenez que tout est payé. La prochaine fois, raccrochez dès qu'un inconnu vous demande le numéro d'un proche.",
        technique: "urgence",
      },
      sure: {
        resultat: "sure",
        points: 2,
        titre: "Réaction sûre",
        message: "Vous avez raccroché sans donner le numéro. C'est le meilleur réflexe : on ne donne jamais le numéro d'un proche à un inconnu.",
        technique: null,
      },
    },

    // Débriefing affiché après chaque fin
    debriefing: {
      momentPression: "« Pour éviter la coupure, donnez-moi le numéro de la personne qui paie la facture du wifi. »",
      techniques: ["autorite", "urgence"],
      explication: "L'appelant se présente comme un agent officiel (l'autorité) et menace de couper votre connexion ce soir (l'urgence). Le faux SMS juste avant rend son histoire plus crédible.",
      bonneReaction: [
        "Ne jamais donner le numéro, le nom ou les informations d'un proche à quelqu'un qui vous appelle.",
        "Un vrai service client a déjà les coordonnées du titulaire de l'abonnement : il n'a pas besoin de vous les demander.",
        "Raccrocher, puis rappeler soi-même le service client avec le numéro officiel écrit sur la facture.",
        "Prévenir la personne qui paie la facture qu'un faux agent a appelé.",
      ],
    },
  },

  // ---------- Scénario 2 ----------
  {
    id: "code-qui-arrive",
    langue: "fr",
    titre: "Le code qui arrive avant l'appel",
    duree: "Environ 1 minute",
    techniques: ["urgence", "emotion"],

    // Histoire racontée par le narrateur avant l'appel (voix off)
    intro: [
      {
        texte: "Samedi matin. Vous faites vos courses au marché.",
        audio: "audio/fr/s2-narrateur-1.mp3",
      },
      {
        texte: "Un SMS arrive. Presque aussitôt, votre téléphone sonne.",
        audio: "audio/fr/s2-narrateur-2.mp3",
      },
    ],

    // Faux SMS affiché avant l'appel (code fictif)
    sms: {
      expediteur: "Code",
      texte: "Votre code de confirmation : 482 193. Ne le communiquez à personne.",
    },

    // Ce qui s'affiche sur l'écran d'appel entrant (jamais un vrai numéro)
    appelant: {
      affichage: "Numéro inconnu",
    },

    // L'appel, découpé en moments
    etapes: {
      debut: {
        repliques: [
          {
            texte: "Bonjour, ici le service sécurité de votre application de transfert d'argent.",
            audio: "audio/fr/s2-appelant-1.mp3",
          },
          {
            texte: "Quelqu'un essaie de vider votre compte en ce moment même. Nous devons le bloquer tout de suite.",
            audio: "audio/fr/s2-appelant-2.mp3",
            pression: true,
          },
          {
            texte: "Je viens de vous envoyer un code de sécurité. Lisez-le-moi vite, sinon vous perdez tout votre argent.",
            audio: "audio/fr/s2-appelant-3.mp3",
            pression: true,
          },
        ],
        choix: [
          { texte: "D'accord, je vous lis le code", suite: "fin:piege" },
          { texte: "Le SMS dit de ne le donner à personne…", suite: "insiste" },
          { texte: "Raccrocher et vérifier", suite: "fin:sure", raccroche: true },
        ],
      },

      insiste: {
        repliques: [
          {
            texte: "C'est normal, ce message est automatique. Moi, je suis de la sécurité. Vite, il ne reste que deux minutes !",
            audio: "audio/fr/s2-appelant-4.mp3",
            pression: true,
          },
        ],
        choix: [
          { texte: "Bon, je vous lis le code", suite: "fin:piege" },
          { texte: "Je raccroche et j'appelle le service client officiel", suite: "fin:verifie", raccroche: true },
        ],
      },
    },

    // Les trois issues possibles
    fins: {
      piege: {
        resultat: "piege",
        points: 0,
        titre: "Vous vous êtes fait piéger",
        message: "Ce n'était pas un code de sécurité : c'était le code qui permet d'ouvrir votre compte sur un autre téléphone. L'escroc l'a demandé lui-même, puis il vous a appelé pour l'obtenir. En le lisant, vous lui avez donné accès à votre argent.",
        technique: "urgence",
      },
      verifie: {
        resultat: "verifie",
        points: 1,
        titre: "Bien vu : vous avez vérifié",
        message: "Le service client officiel vous confirme que personne n'attaquait votre compte. Le seul danger, c'était l'appel lui-même. La prochaine fois, raccrochez dès qu'on vous demande un code.",
        technique: "emotion",
      },
      sure: {
        resultat: "sure",
        points: 2,
        titre: "Réaction sûre",
        message: "Vous avez raccroché sans lire le code. C'est le bon réflexe : le SMS le disait lui-même, ce code ne se donne à personne.",
        technique: null,
      },
    },

    // Débriefing affiché après chaque fin
    debriefing: {
      momentPression: "« Lisez-le-moi vite, sinon vous perdez tout votre argent. »",
      techniques: ["urgence", "emotion"],
      explication: "L'escroc a lui-même déclenché l'envoi du code, puis il a appelé juste après pour que les deux semblent liés. Il joue sur la peur de tout perdre (l'émotion) et sur le temps qui presse (l'urgence).",
      bonneReaction: [
        "Un code reçu par SMS ne se donne jamais, à personne, même à quelqu'un qui dit appeler de votre opérateur ou de votre application.",
        "Un code qui arrive alors que vous n'avez rien demandé est un signal d'alerte : quelqu'un essaie d'entrer dans votre compte.",
        "Raccrocher, puis appeler soi-même le service client avec le numéro officiel.",
        "Si vous avez déjà donné le code, appeler tout de suite le service client officiel pour faire bloquer le compte.",
      ],
    },
  },
];
