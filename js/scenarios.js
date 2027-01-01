// Scénarios du simulateur d'arnaques vocales.
// Tout le contenu est écrit à l'avance : aucune IA ne génère de texte en direct.
// Exercice fictif : aucune vraie entreprise, aucun vrai numéro, aucune vraie voix clonée.
// Les fichiers audio sont enregistrés avec l'accord des personnes. Tant qu'un audio
// n'existe pas, une voix de synthèse lit le texte, toujours affiché en sous-titres.
// « conseil » : le conseil ciblé affiché dans « Mon bilan » quand cette technique vous piège.
// « relance » : ce que dit l'appelant quand le minuteur de pression arrive à zéro.
// « pression: true » marque les phrases où l'appelant met la pression : il parle plus vite.

const TECHNIQUES = {
  urgence: {
    nom: "L'urgence",
    explication: "On vous presse pour que vous agissiez avant de réfléchir.",
    conseil: "Quand quelqu'un vous presse, c'est le signal pour ralentir. Une vraie urgence survit à un appel de vérification de deux minutes : raccrochez, respirez, puis vérifiez.",
  },
  autorite: {
    nom: "L'autorité",
    explication: "On se fait passer pour quelqu'un d'officiel pour que vous obéissiez.",
    conseil: "Un titre officiel ne se prouve pas au téléphone. Ne croyez pas le numéro ni le nom annoncé : rappelez vous-même l'organisme avec le numéro écrit sur votre facture ou sur son site officiel.",
  },
  gain: {
    nom: "L'appât du gain",
    explication: "On vous promet de l'argent ou un cadeau pour baisser votre garde.",
    conseil: "Un vrai gain ne se paie jamais. Si l'on vous demande de l'argent ou un code pour recevoir un cadeau, c'est une arnaque.",
  },
  emotion: {
    nom: "L'émotion",
    explication: "On joue sur la pitié, la peur ou l'amour pour vous faire céder.",
    conseil: "Plus un appel vous bouleverse, plus il faut vérifier. Raccrochez et appelez directement la personne concernée, ou un autre proche, sur un numéro que vous connaissez.",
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

    // Relance de l'appelant quand le minuteur de pression arrive à zéro
    relance: {
      texte: "Allô ? Vous êtes toujours là ? Je n'ai pas toute la soirée !",
      audio: "audio/fr/s1-relance.mp3",
      pression: true,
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

    // Relance de l'appelant quand le minuteur de pression arrive à zéro
    relance: {
      texte: "Allô ? Dépêchez-vous, votre argent est en train de partir !",
      audio: "audio/fr/s2-relance.mp3",
      pression: true,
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

  // ---------- Scénario 3 ----------
  {
    id: "faux-proche",
    langue: "fr",
    titre: "Le faux proche en détresse",
    duree: "Environ 1 minute",
    techniques: ["emotion", "urgence"],

    // Histoire racontée par le narrateur avant l'appel (voix off)
    intro: [
      {
        texte: "Mardi, 13 heures. Vous êtes en pleine pause déjeuner.",
        audio: "audio/fr/s3-narrateur-1.mp3",
      },
      {
        texte: "Un message arrive d'un numéro que vous ne connaissez pas. Puis le téléphone sonne.",
        audio: "audio/fr/s3-narrateur-2.mp3",
      },
    ],

    // Faux SMS affiché avant l'appel
    sms: {
      expediteur: "Numéro inconnu",
      texte: "Salut, c'est moi, j'ai changé de numéro. Enregistre celui-ci.",
    },

    // Ce qui s'affiche sur l'écran d'appel entrant (jamais un vrai numéro)
    appelant: {
      affichage: "Numéro inconnu",
    },

    // Relance de l'appelant quand le minuteur de pression arrive à zéro
    relance: {
      texte: "Allô ? Tu es là ? Réponds-moi, c'est urgent !",
      audio: "audio/fr/s3-relance.mp3",
      pression: true,
    },

    // L'appel, découpé en moments
    etapes: {
      debut: {
        repliques: [
          {
            texte: "Allô ? C'est moi… J'ai un gros problème, j'ai perdu mon téléphone, j'appelle d'un autre numéro.",
            audio: "audio/fr/s3-appelant-1.mp3",
          },
          {
            texte: "Maman a fait un malaise, elle est à l'hôpital. Il faut payer les médicaments tout de suite.",
            audio: "audio/fr/s3-appelant-2.mp3",
            pression: true,
          },
          {
            texte: "Envoie-moi 50 000 francs sur ce numéro, vite. Et n'en parle à personne pour l'instant, je t'expliquerai.",
            audio: "audio/fr/s3-appelant-3.mp3",
            pression: true,
          },
        ],
        choix: [
          { texte: "D'accord, j'envoie tout de suite", suite: "fin:piege" },
          { texte: "Attends… qui est à l'appareil ? Dis-moi ton prénom", suite: "insiste" },
          { texte: "Raccrocher et rappeler sur son numéro habituel", suite: "fin:sure", raccroche: true },
        ],
      },

      insiste: {
        repliques: [
          {
            texte: "Tu ne reconnais même pas ma voix ? Je n'ai pas le temps pour ça, maman souffre !",
            audio: "audio/fr/s3-appelant-4.mp3",
            pression: true,
          },
        ],
        choix: [
          { texte: "Pardon, j'envoie l'argent", suite: "fin:piege" },
          { texte: "Je raccroche et je rappelle sur son numéro habituel", suite: "fin:verifie", raccroche: true },
        ],
      },
    },

    // Les trois issues possibles
    fins: {
      piege: {
        resultat: "piege",
        points: 0,
        titre: "Vous vous êtes fait piéger",
        message: "Ce n'était pas votre proche, et votre mère allait bien. L'escroc a inventé l'urgence et vous a demandé le secret pour que vous ne vérifiiez pas. Les 50 000 F sont perdus.",
        technique: "emotion",
      },
      verifie: {
        resultat: "verifie",
        points: 1,
        titre: "Bien vu : vous avez vérifié",
        message: "En rappelant votre proche sur son numéro habituel, vous apprenez que tout va bien et que votre mère est à la maison. Poser une question était un bon réflexe ; la prochaine fois, raccrochez dès qu'on vous réclame de l'argent dans l'urgence.",
        technique: "urgence",
      },
      sure: {
        resultat: "sure",
        points: 2,
        titre: "Réaction sûre",
        message: "Vous avez raccroché et rappelé votre proche sur son numéro habituel : tout le monde va bien. C'est le meilleur réflexe face à un proche « en détresse ».",
        technique: null,
      },
    },

    // Débriefing affiché après chaque fin
    debriefing: {
      momentPression: "« Envoie-moi 50 000 francs sur ce numéro, vite. Et n'en parle à personne. »",
      techniques: ["emotion", "urgence"],
      explication: "L'escroc joue sur l'amour et l'inquiétude (l'émotion), vous presse d'agir tout de suite (l'urgence) et vous demande le secret pour vous empêcher de vérifier. Le « nouveau numéro » explique pourquoi vous ne reconnaissez ni le numéro, ni vraiment la voix.",
      bonneReaction: [
        "Ne jamais envoyer d'argent pendant l'appel, même pour un proche qui semble en danger.",
        "Raccrocher, puis rappeler le proche sur son numéro habituel, ou appeler un autre membre de la famille.",
        "Poser une question que seul le vrai proche connaît.",
        "Se méfier de tout appel qui demande le secret : un vrai proche n'a pas besoin que vous cachiez son problème.",
      ],
    },
  },
];
