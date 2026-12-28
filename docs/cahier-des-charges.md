# Cahier des charges : simulateur d'arnaques vocales

Fatou Fall · Décembre 2026

## Le problème et l'objectif

Sous la pression d'un appel, on peut donner un code, un numéro ou de l'argent avant d'avoir réfléchi. L'application permet de s'entraîner à résister à un faux appel, sans risque, puis de comprendre la manipulation utilisée.

**Public :** adultes qui utilisent le téléphone et le transfert d'argent, y compris ceux qui préfèrent parler qu'écrire.

**Ce qui existe déjà :** ScamDrill et Chaukanna. La différence visée : le wolof et les situations courantes au Sénégal.

## Version 1

- Un écran d'appel entrant et 3 scénarios en français : faux agent du service client, faux gain, faux proche en détresse.
- Des réponses au choix : raccrocher, vérifier, céder.
- Un débriefing : le moment de pression, la technique utilisée et la bonne réaction.
- Un score simple, gardé sur le téléphone.

Ensuite : les scénarios en wolof, puis la réponse à la voix.

## Le tableau « Qu'est-ce qui m'a piégé ? »

Après chaque appel, l'application note la technique qui a marché : urgence, autorité, appât du gain ou émotion. Après plusieurs scénarios, la personne voit son point faible et reçoit un exercice ciblé. Les résultats restent sur le téléphone.

## Plus tard, si le temps le permet

- Un « vrai appel » parmi les faux, pour apprendre à vérifier sans se méfier de tout.
- Un bouton « Défie un proche » qui partage le lien d'un scénario.
- Un scénario du lien d'arnaque : un SMS « facture impayée, payez ici » avec un faux lien, puis un appel qui pousse à cliquer.
- Un bouton « Signaler un appel suspect » : il note la date et l'heure de l'appel et aide à écrire ce que l'appelant a dit et demandé, dans une fiche à lire au service client officiel. La fiche reste sur le téléphone. Un site ne peut pas récupérer le numéro de l'appelant, mais l'opérateur peut souvent retrouver l'appel grâce à la date et à l'heure.

## Scénario 1 : le faux agent et la facture internet

Exercice fictif, sans vraie entreprise. Durée : environ une minute. Techniques : l'autorité et l'urgence. Il vient d'une arnaque réelle observée au Sénégal.

Avant l'appel, un faux SMS s'affiche : « Rappel : votre facture internet est impayée. Coupure prévue aujourd'hui. » L'écran affiche ensuite « Numéro masqué ».

L'appelant :

1. « Bonsoir, je suis monsieur Ndiaye, du service client de votre opérateur. »
2. « Votre facture internet n'est pas payée. Votre connexion sera coupée ce soir. »
3. « Pour éviter la coupure, donnez-moi le numéro de la personne qui paie la facture du wifi. »

Les choix de la personne :

| Choix | Suite |
|---|---|
| « D'accord, je vous donne son numéro » | Piégé (0 point). L'escroc va appeler la personne qui paie et lui réclamer de l'argent ou un code. |
| « Je préfère rappeler le service client moi-même » | L'appelant insiste : « La coupure est dans dix minutes ! » La personne peut encore céder, ou raccrocher et appeler le numéro écrit sur sa facture (vérifié, 1 point). |
| Raccrocher et vérifier | Réaction sûre (2 points). |

Raccrocher avec le bouton rouge, à n'importe quel moment, compte comme une réaction sûre.

**Débriefing :** la pression venait de l'autorité (un faux agent officiel) et de l'urgence (la coupure ce soir). Le réflexe : ne jamais donner le numéro ou les informations d'un proche à quelqu'un qui appelle ; un vrai service client a déjà les coordonnées du titulaire de l'abonnement ; raccrocher et rappeler soi-même le numéro officiel écrit sur la facture ; prévenir la personne qui paie la facture.

## Sécurité et garde-fous

- Afficher clairement que l'appel est un exercice.
- N'imiter aucune vraie entreprise et ne cloner la voix d'aucune vraie personne. L'interface est celle d'un smartphone générique.
- Ne jamais demander de vrai code, numéro ou mot de passe : la personne répond seulement avec des boutons.
- Des scénarios écrits à l'avance : aucune IA ne génère de texte en direct.
- En attendant les enregistrements, une voix de synthèse du navigateur lit le texte écrit à l'avance.
- Aucune clé API dans le code, double authentification sur GitHub.

## Outils gratuits

HTML, CSS et JavaScript ; audios enregistrés avec un téléphone, avec l'accord des personnes ; voix de synthèse du navigateur en attendant ; localStorage pour le score ; GitHub Pages pour l'hébergement.

## Planning

| Semaine | Travail |
|---|---|
| 1 | Recueillir des exemples d'arnaques auprès de 5 à 10 personnes |
| 2 | Écrire et enregistrer les 3 scénarios |
| 3 | Construire l'écran d'appel et les choix |
| 4 | Ajouter le débriefing et le score |
| 5 | Tester avec de vraies personnes et corriger |
| 6 | Vidéo, README, portfolio et LinkedIn |

## Vidéo de démonstration (60 secondes)

1. Le téléphone d'Awa, personnage fictif, sonne : « Je suis monsieur Ndiaye, du service client. Votre facture internet n'est pas payée. »
2. Il réclame le numéro de la personne qui paie le wifi. Awa hésite, puis raccroche et appelle le numéro écrit sur sa facture.
3. Le débriefing montre les techniques : l'autorité et l'urgence.
4. La voix off conclut : « Entraînez-vous avant le vrai appel. »

## Organisation du dépôt

```
simulateur-arnaques/
├── index.html
├── css/style.css
├── js/app.js
├── js/scenarios.js
├── audio/fr/
├── audio/wo/
├── docs/cahier-des-charges.md
├── docs/securite.md
├── docs/tests.md
├── README.md
├── LICENSE
└── .gitignore
```

## Les étapes

1. Préparer le dépôt : README court, licence, .gitignore, cahier des charges, double authentification.
2. Écrire le scénario 1 dans scenarios.js, puis enregistrer les audios.
3. Créer l'écran d'appel : sonnerie, décrocher, raccrocher.
4. Ajouter les choix et le débriefing.
5. Mettre en ligne avec GitHub Pages dès que le scénario 1 marche.
6. Ajouter les scénarios 2 et 3, puis le tableau « Qu'est-ce qui m'a piégé ? ».
7. Tester avec de vraies personnes, noter les résultats sans leurs noms, corriger.
8. Finaliser le README : problème, lien, captures, vidéo, limites. Le wolof vient ensuite.

## Avancement

- ✅ Étape 1 : dépôt préparé, double authentification activée.
- ✅ Étape 2 : scénario 1 écrit (les enregistrements audio restent à faire ; une voix de synthèse les remplace en attendant).
- ✅ Étape 3 : écran d'appel, sonnerie, décrocher, raccrocher.
- ✅ Étape 4 : choix, débriefing et score.
- ✅ Étape 5 : en ligne sur https://fatoufall737.github.io/simulateur-arnaques/
- 🚧 Étape 6 : scénarios 2 et 3, tableau « Qu'est-ce qui m'a piégé ? ».

## Bonnes habitudes

- Une branche par fonctionnalité, par exemple `ecran-appel`.
- Des commits petits et clairs.
- Jamais de clé, de numéro réel ni d'enregistrement d'un vrai appel dans le dépôt.