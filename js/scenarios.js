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
];