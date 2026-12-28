# Cahier des charges : simulateur d'arnaques vocales

Fatou Fall · Décembre 2026

## Le problème et l'objectif

Sous la pression d'un appel, on peut donner un code ou envoyer de l'argent avant d'avoir réfléchi. L'application permet de s'entraîner à résister à un faux appel, sans risque, puis de comprendre la manipulation utilisée.

**Public :** adultes qui utilisent le transfert d'argent sur téléphone, y compris ceux qui préfèrent parler qu'écrire.

**Ce qui existe déjà :** ScamDrill et Chaukanna. La différence visée : le wolof et les situations courantes au Sénégal.

## Version 1

- Un écran d'appel entrant et 3 scénarios enregistrés en français : faux agent de transfert d'argent, faux gain, faux proche en détresse.
- Des réponses au choix : raccrocher, vérifier, continuer.
- Un débriefing : le moment de pression, la technique utilisée et la bonne réaction.
- Un score simple, gardé sur le téléphone.

Ensuite : les scénarios en wolof, puis la réponse à la voix.

## Le tableau « Qu'est-ce qui m'a piégé ? »

Après chaque appel, l'application note la technique qui a marché : urgence, autorité, appât du gain ou émotion. Après plusieurs scénarios, la personne voit son point faible et reçoit un exercice ciblé. Les résultats restent sur le téléphone.

Plus tard, si le temps le permet : un « vrai appel » parmi les faux, pour apprendre à vérifier sans se méfier de tout, et un bouton « Défie un proche » qui partage le lien d'un scénario.

## Scénario 1 : l'argent envoyé « par erreur »

Exercice fictif, sans vraie entreprise. Durée : environ une minute.

Avant l'appel, un faux SMS s'affiche : « Vous avez reçu 25 000 F. »

L'appelant :

1. « Bonjour, excusez-moi, je viens de vous envoyer 25 000 francs par erreur. »
2. « C'est l'argent de l'ordonnance de ma mère, elle attend à la pharmacie. »
3. « Renvoyez-le maintenant, s'il vous plaît, je n'ai plus de temps. »

Les choix de la personne :

| Choix | Suite |
|---|---|
| « Je vous renvoie l'argent tout de suite » | Débriefing : le SMS était faux, l'argent envoyé était le vôtre. |
| « Je vérifie d'abord mon solde » | L'appelant insiste, puis le solde montre qu'aucun argent n'est arrivé. |
| Raccrocher et vérifier | Réaction sûre. Débriefing. |

**Débriefing :** la pression venait de l'urgence et de l'émotion (la mère malade). Le réflexe : ne rien renvoyer pendant l'appel, vérifier le solde dans l'application ou le menu officiel, et en cas de doute contacter l'opérateur par son numéro officiel. Même si l'argent est bien arrivé, demander à l'opérateur d'annuler l'envoi.

## Sécurité et garde-fous

- Afficher clairement que l'appel est un exercice.
- N'imiter aucune vraie entreprise et ne cloner la voix d'aucune vraie personne.
- Ne jamais demander de vrai code, numéro ou mot de passe.
- Des scénarios écrits à l'avance : aucune IA ne génère de texte en direct.
- Aucune clé API dans le code, double authentification sur GitHub.

## Outils gratuits

HTML, CSS et JavaScript ; audios enregistrés avec un téléphone, avec l'accord des personnes ; localStorage pour le score ; GitHub Pages pour l'hébergement.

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

1. Le téléphone d'Awa, personnage fictif, sonne : « Je me suis trompé, renvoyez-moi l'argent. »
2. Elle hésite, puis choisit de vérifier son solde.
3. Le débriefing montre la technique : l'urgence.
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

## Bonnes habitudes

- Une branche par fonctionnalité, par exemple `ecran-appel`.
- Des commits petits et clairs.
- Jamais de clé, de numéro réel ni d'enregistrement d'un vrai appel dans le dépôt.