# Simulateur d'arnaques vocales

> S'entraîner à résister aux arnaques par téléphone, en français puis en wolof.

**▶ Essayer le simulateur : https://fatoufall737.github.io/simulateur-arnaques/**

⚠️ **Ceci est un exercice.** Aucun appel n'est réel, aucune vraie entreprise n'est imitée, et le simulateur ne demande jamais de code, de numéro ou de mot de passe.

## Le problème

Sous la pression d'un appel, on peut donner un code, un numéro ou de l'argent avant d'avoir réfléchi. Les arnaques par téléphone reposent toujours sur les mêmes leviers : **l'urgence, l'autorité, l'appât du gain et l'émotion**. On les reconnaît facilement à froid, beaucoup moins quand le téléphone sonne et qu'une voix vous presse.

## L'idée

Le simulateur vous fait vivre un faux appel, sans risque :

1. Une voix off raconte la situation, puis un faux SMS arrive.
2. Le téléphone sonne. Vous décrochez.
3. L'appelant vous raconte une histoire et vous met la pression.
4. Vous choisissez : **raccrocher**, **vérifier** ou **céder**.
5. Un débriefing vous montre le moment de pression, les techniques utilisées et la bonne réaction.

C'est un exercice d'évacuation incendie, pas un détecteur de fumée : on s'entraîne à l'avance pour avoir les bons réflexes le jour du vrai appel.

## Scénarios

| Scénario | Techniques | État |
|---|---|---|
| Le faux agent et la facture internet | Autorité + urgence | ✅ En ligne |
| Le faux gain | Appât du gain | 🚧 À venir |
| Le faux proche en détresse | Émotion | 🚧 À venir |

Le scénario 1 vient d'une arnaque réelle observée au Sénégal : un faux agent du service client appelle, souvent en numéro masqué, annonce une facture internet impayée et réclame le numéro de la personne qui paie l'abonnement.

## Ce que le simulateur n'est pas

Il ne détecte pas les vrais appels d'arnaque et n'a accès ni aux appels ni aux numéros de la personne. Un site web ne peut pas lire le journal d'appels d'un téléphone, et c'est une bonne chose pour la vie privée.

## Sécurité

- Scénarios écrits à l'avance : aucune IA ne génère de texte en direct.
- Voix enregistrées avec le consentement des personnes ; aucune voix réelle clonée. En attendant les enregistrements, une voix de synthèse du navigateur lit le texte.
- Aucune vraie entreprise imitée ; l'interface est celle d'un smartphone générique.
- Les réponses se font avec des boutons : la personne ne tape jamais de code ni de numéro.
- Le score reste dans le navigateur de la personne ; rien n'est envoyé nulle part.
- Aucune clé, aucun numéro réel, aucun enregistrement de vrai appel dans ce dépôt.

## Technologies

- HTML, CSS et JavaScript, sans framework.
- **Web Speech API** pour la voix de synthèse provisoire, avec une voix distincte pour le narrateur et l'appelant.
- **Web Audio API** pour la sonnerie, générée par le navigateur sans fichier audio.
- **localStorage** pour le score, gardé sur l'appareil.
- **GitHub Pages** pour l'hébergement.

## Organisation du code

- `js/scenarios.js` : le contenu des scénarios (histoire, répliques, choix, fins, débriefing). Ajouter un scénario ne demande pas de toucher au code.
- `js/app.js` : le déroulé de l'appel, les voix, la sonnerie, le débriefing et le score.
- `docs/cahier-des-charges.md` : le cahier des charges du projet.

## État du projet

Le scénario 1 est en ligne et fonctionne de bout en bout. Prochaines étapes : les scénarios 2 et 3, le tableau « Qu'est-ce qui m'a piégé ? », des tests avec de vraies personnes, puis la version en wolof.

## Autrice

**Fatou Fall**, Sonatel Academy (P1 IA)
[Portfolio](https://fatoufall737.github.io) · [LinkedIn](https://www.linkedin.com/in/fatou-fall-b60616310)

## Licence

MIT