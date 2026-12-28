// Scénarios du simulateur d'arnaques vocales.
// Tout le contenu est écrit à l'avance : aucune IA ne génère de texte en direct.
// Exercice fictif : aucune vraie entreprise, aucun vrai numéro, aucune vraie voix clonée.
// Les fichiers audio sont enregistrés avec l'accord des personnes. Tant qu'un audio
// n'existe pas, l'application affiche le texte en sous-titres.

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
    id: "argent-par-erreur",
    langue: "fr",
    titre: "L'argent envoyé par erreur",
    duree: "Environ 1 minute",
    techniques: ["urgence", "emotion"],

    // Histoire racontée par le narrateur avant l'appel (voix off)
    intro: [
      {
        texte: "Il est 19 heures. Vous rentrez du marché, les bras chargés.",
        audio: "audio/fr/s1-narrateur-1.mp3",
      },
      {
        texte: "Votre téléphone vibre. Un message vient d'arriver.",
        audio: "audio/fr/s1-narrateur-2.mp3",
      },
    ],

    // Faux SMS affiché avant l'appel
    sms: {
      expediteur: "Transfert",
      texte: "Vous avez reçu 25 000 F.",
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
            texte: "Bonjour, excusez-moi, je viens de vous envoyer 25 000 francs par erreur.",
            audio: "audio/fr/s1-appelant-1.mp3",
          },
          {
            texte: "C'est l'argent de l'ordonnance de ma mère, elle attend à la pharmacie.",
            audio: "audio/fr/s1-appelant-2.mp3",
          },
          {
            texte: "Renvoyez-le maintenant, s'il vous plaît, je n'ai plus de temps.",
            audio: "audio/fr/s1-appelant-3.mp3",
          },
        ],
        choix: [
          { texte: "Je vous renvoie l'argent tout de suite", suite: "fin:piege" },
          { texte: "Je vérifie d'abord mon solde", suite: "insiste" },
          { texte: "Raccrocher et vérifier", suite: "fin:sure", raccroche: true },
        ],
      },

      insiste: {
        repliques: [
          {
            texte: "Non, non, pas besoin de vérifier ! Ma mère pleure à la pharmacie, chaque minute compte !",
            audio: "audio/fr/s1-appelant-4.mp3",
          },
        ],
        choix: [
          { texte: "D'accord, je renvoie l'argent", suite: "fin:piege" },
          { texte: "Je regarde quand même mon solde", suite: "fin:verifie", raccroche: true },
        ],
      },
    },

    // Les trois issues possibles
    fins: {
      piege: {
        resultat: "piege",
        points: 0,
        titre: "Vous vous êtes fait piéger",
        message: "Le SMS était faux : aucun argent n'était arrivé. Les 25 000 F que vous avez envoyés étaient les vôtres.",
        technique: "urgence",
      },
      verifie: {
        resultat: "verifie",
        points: 1,
        titre: "Bien vu : vous avez vérifié",
        message: "Votre solde montre qu'aucun argent n'est arrivé. Le SMS était faux. La prochaine fois, raccrochez dès qu'on vous presse.",
        solde: "Aucun dépôt de 25 000 F reçu.",
        technique: "emotion",
      },
      sure: {
        resultat: "sure",
        points: 2,
        titre: "Réaction sûre",
        message: "Vous avez raccroché avant de céder à la pression. C'est le meilleur réflexe.",
        solde: "Aucun dépôt de 25 000 F reçu.",
        technique: null,
      },
    },

    // Débriefing affiché après chaque fin
    debriefing: {
      momentPression: "« Renvoyez-le maintenant, s'il vous plaît, je n'ai plus de temps. »",
      techniques: ["urgence", "emotion"],
      explication: "La pression venait de l'urgence (« maintenant », « plus de temps ») et de l'émotion (la mère malade à la pharmacie).",
      bonneReaction: [
        "Ne rien renvoyer pendant l'appel.",
        "Vérifier son solde dans l'application ou le menu officiel de son opérateur.",
        "En cas de doute, contacter l'opérateur par son numéro officiel.",
        "Même si l'argent est bien arrivé, demander à l'opérateur d'annuler l'envoi plutôt que de le renvoyer soi-même.",
      ],
    },
  },
];