// Simulateur d'arnaques vocales : logique de l'application.
// Déroulé : histoire du narrateur, faux SMS, sonnerie, appel, choix, débriefing et score.
// Une voix de synthèse provisoire lit le texte tant que les enregistrements n'existent pas.

// Le scénario en cours, choisi sur l'écran d'accueil
let scenario = SCENARIOS[0];
const $ = (id) => document.getElementById(id);

// Chaque lancement d'appel reçoit un numéro. Quand on raccroche, le numéro change,
// et tout ce qui appartenait à l'ancien appel s'arrête.
let session = 0;
let audioEnCours = null;
let chronoTimer = null;
let sonnerieTimer = null;
let contexteAudio = null;

const CLE_HISTORIQUE = "simulateur-arnaques:historique";

// ---------- Outils ----------

function afficher(idEcran) {
  document.querySelectorAll(".ecran").forEach((ecran) => {
    ecran.classList.toggle("actif", ecran.id === idEcran);
  });
}

// Espaces insécables du français : « ! », « ? », « : » et les guillemets
// ne passent jamais seuls à la ligne
function typo(texte) {
  return texte.replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
}

function attendre(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Temps de lecture d'un sous-titre quand aucune voix n'est disponible
function dureeLecture(texte) {
  return Math.max(2500, texte.length * 65);
}

// Voix de synthèse provisoire : le navigateur lit le texte écrit à l'avance,
// en attendant les vrais enregistrements. Ce n'est la voix clonée de personne.
// Le narrateur et l'appelant ont chacun leur voix : une voix de femme pour le
// narrateur, une voix d'homme pour l'appelant, si l'ordinateur en a une.
const REGLAGES_VOIX = {
  narrateur: { genre: "femme", vitesse: 0.95, hauteur: 1 },
  appelant: { genre: "homme", vitesse: 1.05, hauteur: 0.85 },
};

// Phrase de pression : l'appelant accélère, comme un vrai escroc
const VITESSE_PRESSION = 1.25;

// Prénoms des voix françaises courantes (Windows, Chrome, Edge, Android, Apple)
const PRENOMS_VOIX = {
  homme: ["paul", "henri", "claude", "thomas", "daniel", "nicolas", "antoine", "remy", "rémy", "gerard", "gérard", "jean", "alain", "fabrice", "male", "homme"],
  femme: ["hortense", "julie", "denise", "eloise", "éloïse", "amelie", "amélie", "audrey", "aurelie", "aurélie", "marie", "virginie", "celine", "céline", "google", "female", "femme"],
};

// Voix françaises de l'appareil, en préférant le français de France (fr-FR)
// aux autres variantes (Canada, Belgique, Suisse)
function voixFrancaises() {
  if (!("speechSynthesis" in window)) return [];
  const langue = (v) => v.lang.toLowerCase().replace("_", "-");
  const toutes = window.speechSynthesis.getVoices().filter((v) => langue(v).startsWith("fr"));
  const france = toutes.filter((v) => langue(v) === "fr-fr");
  return france.length > 0 ? france : toutes;
}

function choisirVoix(genre) {
  const voix = voixFrancaises();
  if (voix.length === 0) return null;
  const trouvee = voix.find((v) => PRENOMS_VOIX[genre].some((prenom) => v.name.toLowerCase().includes(prenom)));
  if (trouvee) return trouvee;
  // Aucune voix reconnue : on prend des voix différentes pour le narrateur et l'appelant
  return genre === "homme" ? voix[voix.length - 1] : voix[0];
}

// Les téléphones chargent leurs voix avec un peu de retard : on les attend
// au plus 2 secondes avant de commencer l'exercice.
function voixPretes() {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve();
    if (window.speechSynthesis.getVoices().length > 0) return resolve();
    const fin = setTimeout(resolve, 2000);
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      clearTimeout(fin);
      resolve();
    }, { once: true });
  });
}

function parler(phrase, role, terminer) {
  const texte = phrase.texte;
  if (!("speechSynthesis" in window)) {
    setTimeout(terminer, dureeLecture(texte));
    return;
  }
  const reglages = REGLAGES_VOIX[role] || REGLAGES_VOIX.narrateur;
  const voix = choisirVoix(reglages.genre);

  // Pas de voix française sur cet appareil : plutôt que de lire le français
  // avec un accent étranger, on laisse seulement les sous-titres.
  if (!voix) {
    setTimeout(terminer, dureeLecture(texte));
    return;
  }

  const enonce = new SpeechSynthesisUtterance(texte);
  enonce.lang = voix.lang;
  enonce.voice = voix;

  // Si le narrateur et l'appelant tombent sur la même voix, on grave davantage l'appelant
  const memeVoix = voix && voix === choisirVoix(REGLAGES_VOIX.narrateur.genre);
  enonce.pitch = role === "appelant" && memeVoix ? 0.6 : reglages.hauteur;
  enonce.rate = phrase.pression ? VITESSE_PRESSION : reglages.vitesse;

  enonce.onend = terminer;
  enonce.onerror = () => setTimeout(terminer, dureeLecture(texte));
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(enonce);
}

// Joue une phrase : d'abord le vrai enregistrement s'il existe,
// sinon la voix de synthèse, sinon le temps de lire le sous-titre.
function jouer(phrase, role) {
  return new Promise((resolve) => {
    let fini = false;
    const terminer = () => {
      if (!fini) {
        fini = true;
        resolve();
      }
    };

    const audio = new Audio(phrase.audio);
    audioEnCours = audio;
    audio.addEventListener("ended", terminer);
    audio.addEventListener("error", () => {
      // Pas encore d'enregistrement : la voix de synthèse prend le relais
      if (audioEnCours === audio) parler(phrase, role, terminer);
    });
    audio.play().catch(() => {
      // Lecture refusée : l'événement "error" prend le relais
    });
    // Sécurité : on n'attend jamais trop longtemps
    setTimeout(terminer, dureeLecture(phrase.texte) * 3);
  });
}

function arreterAudio() {
  if (audioEnCours) {
    audioEnCours.pause();
    audioEnCours = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

// ---------- Sonnerie (fabriquée par le navigateur, sans fichier audio) ----------

function bip(debut) {
  const oscillateur1 = contexteAudio.createOscillator();
  const oscillateur2 = contexteAudio.createOscillator();
  const volume = contexteAudio.createGain();
  oscillateur1.frequency.value = 440;
  oscillateur2.frequency.value = 480;
  volume.gain.setValueAtTime(0, debut);
  volume.gain.linearRampToValueAtTime(0.15, debut + 0.05);
  volume.gain.setValueAtTime(0.15, debut + 0.4);
  volume.gain.linearRampToValueAtTime(0, debut + 0.45);
  oscillateur1.connect(volume);
  oscillateur2.connect(volume);
  volume.connect(contexteAudio.destination);
  oscillateur1.start(debut);
  oscillateur2.start(debut);
  oscillateur1.stop(debut + 0.5);
  oscillateur2.stop(debut + 0.5);
}

function sonner() {
  if (contexteAudio) {
    const maintenant = contexteAudio.currentTime;
    bip(maintenant);
    bip(maintenant + 0.6);
  }
  if (navigator.vibrate) navigator.vibrate([400, 200, 400]);
}

function demarrerSonnerie() {
  sonner();
  sonnerieTimer = setInterval(sonner, 3000);
}

function arreterSonnerie() {
  clearInterval(sonnerieTimer);
  sonnerieTimer = null;
  if (navigator.vibrate) navigator.vibrate(0);
}

// ---------- Chronomètre de l'appel ----------

function demarrerChrono() {
  const debut = Date.now();
  $("chrono").textContent = "00:00";
  chronoTimer = setInterval(() => {
    const secondes = Math.floor((Date.now() - debut) / 1000);
    const mm = String(Math.floor(secondes / 60)).padStart(2, "0");
    const ss = String(secondes % 60).padStart(2, "0");
    $("chrono").textContent = `${mm}:${ss}`;
  }, 1000);
}

function arreterChrono() {
  clearInterval(chronoTimer);
  chronoTimer = null;
}

// ---------- Déroulé de l'exercice ----------

async function lancerExercice() {
  session += 1;
  const maSession = session;

  // 1. L'histoire racontée par le narrateur
  afficher("ecran-intro");
  for (const phrase of scenario.intro) {
    $("narration").textContent = typo(phrase.texte);
    await jouer(phrase, "narrateur");
    if (maSession !== session) return;
  }

  // 2. Le faux SMS
  $("sms-expediteur").textContent = scenario.sms.expediteur;
  $("sms-texte").textContent = typo(scenario.sms.texte);
  afficher("ecran-sms");
  if (navigator.vibrate) navigator.vibrate(200);
  await attendre(3000);
  if (maSession !== session) return;

  // 3. L'appel entrant
  $("appelant-affichage").textContent = scenario.appelant.affichage;
  afficher("ecran-sonnerie");
  demarrerSonnerie();
}

async function decrocher() {
  arreterSonnerie();
  const maSession = session;

  $("appel-nom-en-cours").textContent = scenario.appelant.affichage;
  $("sous-titre").textContent = "";
  $("choix").innerHTML = "";
  afficher("ecran-appel");
  demarrerChrono();

  await jouerEtape("debut", maSession);
}

async function jouerEtape(nomEtape, maSession) {
  const etape = scenario.etapes[nomEtape];
  const ondes = $("ondes");
  $("choix").innerHTML = "";

  for (const replique of etape.repliques) {
    $("sous-titre").textContent = typo(replique.texte);
    ondes.classList.add("parle");
    await jouer(replique, "appelant");
    ondes.classList.remove("parle");
    if (maSession !== session) return;
    await attendre(400);
  }

  afficherChoix(etape, maSession);
}

// ---------- Minuteur de pression ----------

const DUREE_MINUTEUR = 10; // secondes pour répondre
const CLE_MINUTEUR = "simulateur-arnaques:minuteur";
let minuteurTimer = null;

function minuteurActive() {
  try {
    return localStorage.getItem(CLE_MINUTEUR) !== "non";
  } catch (erreur) {
    return true;
  }
}

function arreterMinuteur() {
  clearInterval(minuteurTimer);
  minuteurTimer = null;
  $("minuteur").hidden = true;
}

// Lance le compte à rebours. À la fin, l'appelant relance (une seule fois par étape),
// puis les choix restent affichés sans minuteur.
function demarrerMinuteur(etape, maSession, dejaRelance) {
  arreterMinuteur();
  if (!minuteurActive() || dejaRelance) return;
  const zone = $("minuteur");
  const barre = $("minuteur-barre");
  const texte = $("minuteur-texte");
  const debut = Date.now();
  zone.hidden = false;
  zone.classList.remove("presse");
  minuteurTimer = setInterval(() => {
    const reste = Math.max(0, DUREE_MINUTEUR - (Date.now() - debut) / 1000);
    barre.style.width = `${(reste / DUREE_MINUTEUR) * 100}%`;
    texte.textContent = `Répondez vite : ${Math.ceil(reste)} s`;
    zone.classList.toggle("presse", reste <= 4);
    if (reste <= 0) {
      arreterMinuteur();
      if (maSession === session) relancer(etape, maSession);
    }
  }, 100);
}

// Personne n'a répondu : l'appelant met encore plus la pression
async function relancer(etape, maSession) {
  $("choix").innerHTML = "";
  const relance = scenario.relance;
  if (relance) {
    $("sous-titre").textContent = typo(relance.texte);
    $("ondes").classList.add("parle");
    await jouer(relance, "appelant");
    $("ondes").classList.remove("parle");
    if (maSession !== session) return;
  }
  afficherChoix(etape, maSession, true);
}

// Affiche les réponses possibles sous le sous-titre
function afficherChoix(etape, maSession, dejaRelance = false) {
  const zone = $("choix");
  zone.innerHTML = "";
  etape.choix.forEach((choix) => {
    const bouton = document.createElement("button");
    bouton.className = "btn-choix";
    bouton.textContent = typo(choix.texte);
    bouton.addEventListener("click", () => choisir(choix, maSession));
    zone.appendChild(bouton);
  });
  zone.querySelector("button").focus();
  demarrerMinuteur(etape, maSession, dejaRelance);
}

function choisir(choix, maSession) {
  if (maSession !== session) return;
  arreterMinuteur();
  $("choix").innerHTML = "";

  if (choix.suite.startsWith("fin:")) {
    terminerAppel(choix.suite.slice(4));
  } else {
    jouerEtape(choix.suite, maSession);
  }
}

// Arrête tout ce qui tourne pendant l'appel
function couperAppel() {
  session += 1;
  arreterMinuteur();
  arreterSonnerie();
  arreterAudio();
  arreterChrono();
  $("ondes").classList.remove("parle");
  $("choix").innerHTML = "";
}

// Raccrocher à n'importe quel moment est toujours la réaction sûre
function raccrocher() {
  terminerAppel("sure");
}

function terminerAppel(nomFin) {
  couperAppel();
  const fin = scenario.fins[nomFin];
  dernierResultatJoue = fin.resultat;
  $("defi-info").textContent = "";
  const total = enregistrerResultat(fin);
  afficherDebriefing(fin, total);
}

// ---------- Score, gardé sur le téléphone (localStorage) ----------

function lireHistorique() {
  try {
    return JSON.parse(localStorage.getItem(CLE_HISTORIQUE)) || [];
  } catch (erreur) {
    return [];
  }
}

function enregistrerResultat(fin) {
  const historique = lireHistorique();
  historique.push({
    scenario: scenario.id,
    resultat: fin.resultat,
    points: fin.points,
    technique: fin.technique,
    date: new Date().toISOString(),
  });
  try {
    localStorage.setItem(CLE_HISTORIQUE, JSON.stringify(historique));
  } catch (erreur) {
    // Stockage indisponible (navigation privée) : le score n'est simplement pas gardé
  }
  return {
    points: historique.reduce((somme, partie) => somme + partie.points, 0),
    appels: historique.length,
  };
}

// ---------- Débriefing ----------

function element(balise, classe, texte) {
  const el = document.createElement(balise);
  if (classe) el.className = classe;
  if (texte) el.textContent = typo(texte);
  return el;
}

function afficherDebriefing(fin, total) {
  const debrief = scenario.debriefing;
  const ecran = $("ecran-fin");
  ecran.dataset.resultat = fin.resultat;

  $("fin-titre").textContent = typo(fin.titre);
  $("fin-message").textContent = typo(fin.message);

  const zone = $("debriefing");
  zone.innerHTML = "";

  // Le solde, quand la personne l'a vérifié
  if (fin.solde) {
    const solde = element("div", "bloc-solde");
    solde.appendChild(element("p", "bloc-label", "Votre solde"));
    solde.appendChild(element("p", "solde-texte", fin.solde));
    zone.appendChild(solde);
  }

  // Le moment de pression
  const pression = element("div", "bloc");
  pression.appendChild(element("h2", null, "Le moment de pression"));
  pression.appendChild(element("blockquote", null, debrief.momentPression));
  zone.appendChild(pression);

  // Les techniques utilisées
  const techniques = element("div", "bloc");
  techniques.appendChild(element("h2", null, "Les techniques utilisées"));
  techniques.appendChild(element("p", null, debrief.explication));
  const liste = element("ul", "liste-techniques");
  debrief.techniques.forEach((cle) => {
    const technique = TECHNIQUES[cle];
    const item = element("li");
    item.appendChild(element("strong", null, technique.nom));
    item.appendChild(element("span", null, technique.explication));
    liste.appendChild(item);
  });
  techniques.appendChild(liste);
  zone.appendChild(techniques);

  // La bonne réaction
  const reaction = element("div", "bloc");
  reaction.appendChild(element("h2", null, "La bonne réaction"));
  const etapes = element("ol", "liste-reaction");
  debrief.bonneReaction.forEach((texte) => etapes.appendChild(element("li", null, texte)));
  reaction.appendChild(etapes);
  zone.appendChild(reaction);

  // Le score
  const score = element("p", "score");
  const gagnes = fin.points > 1 ? `+${fin.points} points` : `+${fin.points} point`;
  score.textContent = `${gagnes} · Total : ${total.points} point${total.points > 1 ? "s" : ""} en ${total.appels} appel${total.appels > 1 ? "s" : ""}`;
  zone.appendChild(score);

  afficher("ecran-fin");
  ecran.scrollTop = 0;
}

function recommencer() {
  session += 1;
  arreterAudio();
  afficherListeScenarios();
  afficher("ecran-accueil");
}

// ---------- Accueil : la liste des scénarios ----------

const NOMS_RESULTATS = {
  piege: "piégé",
  verifie: "vérifié",
  sure: "réaction sûre",
};

function dernierResultat(idScenario) {
  const parties = lireHistorique().filter((partie) => partie.scenario === idScenario);
  return parties.length > 0 ? parties[parties.length - 1].resultat : null;
}

function afficherListeScenarios() {
  const liste = $("liste-scenarios");
  liste.innerHTML = "";
  SCENARIOS.forEach((s, index) => {
    const bouton = element("button", "fiche-scenario");
    bouton.appendChild(element("span", "fiche-numero", `Appel ${index + 1}`));
    bouton.appendChild(element("span", "fiche-titre", s.titre));
    const resultat = dernierResultat(s.id);
    const infos = resultat ? `${s.duree} · Dernier essai : ${NOMS_RESULTATS[resultat]}` : s.duree;
    bouton.appendChild(element("span", "fiche-duree", infos));
    bouton.addEventListener("click", () => commencer(s));
    liste.appendChild(bouton);
  });
}

function commencer(choisi) {
  scenario = choisi;
  // Le navigateur n'autorise le son qu'après un clic : on prépare la sonnerie ici
  if (!contexteAudio) {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (Contexte) contexteAudio = new Contexte();
  }
  voixPretes().then(lancerExercice);
}

// ---------- Mon bilan : le tableau « Qu'est-ce qui m'a piégé ? » ----------

// Une technique qui vous a piégé compte 2, une technique qui vous a fait hésiter
// (vous avez vérifié au lieu de raccrocher tout de suite) compte 1.
function calculerBilan(historique) {
  const poids = {};
  Object.keys(TECHNIQUES).forEach((cle) => (poids[cle] = 0));
  historique.forEach((partie) => {
    if (!partie.technique || !(partie.technique in poids)) return;
    if (partie.resultat === "piege") poids[partie.technique] += 2;
    if (partie.resultat === "verifie") poids[partie.technique] += 1;
  });
  const max = Math.max(...Object.values(poids));
  const pointFaible = max > 0 ? Object.keys(poids).find((cle) => poids[cle] === max) : null;
  return { poids, max, pointFaible };
}

// Le scénario conseillé pour une technique : un appel qui l'utilise et que vous
// n'avez pas encore réussi (dernier essai différent de « réaction sûre »)
function scenarioPour(technique) {
  const candidats = SCENARIOS.map((s, index) => ({ scenario: s, numero: index + 1 }))
    .filter((c) => c.scenario.techniques.includes(technique));
  const aRefaire = candidats.find((c) => dernierResultat(c.scenario.id) !== "sure");
  return aRefaire || candidats[0] || null;
}

function afficherBilan() {
  const historique = lireHistorique();
  const zone = $("bilan");
  zone.innerHTML = "";
  reinitialiserEffacer();

  if (historique.length === 0) {
    zone.appendChild(element("p", "bilan-vide", "Vous n'avez encore fait aucun appel. Faites au moins un exercice pour voir votre bilan."));
    afficher("ecran-bilan");
    return;
  }

  // Score global
  const total = historique.reduce((somme, partie) => somme + partie.points, 0);
  const score = element("p", "bilan-score");
  const fort = document.createElement("strong");
  fort.textContent = `${total} point${total > 1 ? "s" : ""}`;
  score.appendChild(fort);
  score.appendChild(document.createTextNode(` en ${historique.length} appel${historique.length > 1 ? "s" : ""}`));
  zone.appendChild(score);

  // Point faible et conseil ciblé
  const { poids, max, pointFaible } = calculerBilan(historique);
  const encadre = element("div", pointFaible ? "point-faible" : "point-faible aucun");
  if (pointFaible) {
    const technique = TECHNIQUES[pointFaible];
    encadre.appendChild(element("h3", null, `Votre point faible : ${technique.nom.toLowerCase()}`));
    encadre.appendChild(element("p", null, technique.conseil));
    const exercice = scenarioPour(pointFaible);
    if (exercice) {
      encadre.appendChild(element("p", "exercice", `Exercice conseillé : l'appel ${exercice.numero}, « ${exercice.scenario.titre} ».`));
    }
  } else {
    encadre.appendChild(element("h3", null, "Aucun point faible repéré"));
    encadre.appendChild(element("p", null, "Vous avez raccroché à chaque fois. Continuez à vous entraîner sur les autres appels."));
  }
  zone.appendChild(encadre);

  // Barres : ce qui vous a piégé
  const bloc = element("div", "bloc");
  bloc.appendChild(element("h2", null, "Qu'est-ce qui m'a piégé ?"));
  const barres = element("ul", "barres");
  Object.keys(TECHNIQUES).forEach((cle) => {
    const ligne = element("li", "barre-ligne");
    ligne.appendChild(element("span", null, TECHNIQUES[cle].nom));
    const fond = element("span", "barre-fond");
    const plein = element("span", "barre-plein");
    plein.style.width = max > 0 ? `${(poids[cle] / max) * 100}%` : "0%";
    fond.appendChild(plein);
    ligne.appendChild(fond);
    ligne.appendChild(element("span", "barre-nombre", String(poids[cle])));
    barres.appendChild(ligne);
  });
  bloc.appendChild(barres);
  bloc.appendChild(element("p", "bilan-legende", "Piégé : 2 points pour la technique. Vérifié après avoir hésité : 1 point."));
  zone.appendChild(bloc);

  // Dernier résultat de chaque appel
  const blocAppels = element("div", "bloc");
  blocAppels.appendChild(element("h2", null, "Mes appels"));
  const liste = element("ul", "par-appel");
  SCENARIOS.forEach((s, index) => {
    const resultat = dernierResultat(s.id);
    const li = element("li");
    li.appendChild(element("span", null, `${index + 1}. ${s.titre}`));
    li.appendChild(element("span", resultat ? `resultat-${resultat}` : "resultat-aucun", resultat ? NOMS_RESULTATS[resultat] : "pas encore fait"));
    liste.appendChild(li);
  });
  blocAppels.appendChild(liste);
  zone.appendChild(blocAppels);

  afficher("ecran-bilan");
  $("ecran-bilan").scrollTop = 0;
}

// Effacer en deux clics, sans fenêtre du navigateur : le premier clic demande confirmation
let confirmationEffacer = false;

function reinitialiserEffacer() {
  confirmationEffacer = false;
  $("btn-effacer").textContent = "Effacer mes résultats";
  $("btn-effacer").classList.remove("confirmer");
}

function effacerResultats() {
  if (!confirmationEffacer) {
    confirmationEffacer = true;
    $("btn-effacer").textContent = "Confirmer : tout effacer";
    $("btn-effacer").classList.add("confirmer");
    return;
  }
  try {
    localStorage.removeItem(CLE_HISTORIQUE);
  } catch (erreur) {
    // Stockage indisponible : rien à effacer
  }
  afficherBilan();
}

function retourAccueil() {
  afficherListeScenarios();
  afficher("ecran-accueil");
}

// ---------- Défie un proche ----------

// Lien direct vers un appel : .../simulateur-arnaques/?appel=2
function lienDefi(s) {
  const numero = SCENARIOS.indexOf(s) + 1;
  return `${location.origin}${location.pathname}?appel=${numero}`;
}

let dernierResultatJoue = null;

function messageDefi(s, resultat) {
  const lien = lienDefi(s);
  if (resultat === "piege") {
    return `Je me suis fait piéger par ce faux appel d'entraînement : « ${s.titre} ». Et toi, tu ferais mieux ? ${lien}`;
  }
  return `J'ai résisté à ce faux appel d'entraînement : « ${s.titre} ». Et toi, tu te serais fait avoir ? ${lien}`;
}

async function defierUnProche() {
  const texte = messageDefi(scenario, dernierResultatJoue);
  const info = $("defi-info");
  // Sur téléphone : le menu de partage du système (WhatsApp, SMS, etc.)
  if (navigator.share) {
    try {
      await navigator.share({ title: "Simulateur d'arnaques vocales", text: texte });
      info.textContent = "Défi envoyé !";
      return;
    } catch (erreur) {
      if (erreur.name === "AbortError") return; // la personne a annulé
    }
  }
  // Sur ordinateur : WhatsApp dans un nouvel onglet, et le lien copié
  window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank", "noopener");
  try {
    await navigator.clipboard.writeText(texte);
    info.textContent = "Le message est aussi copié : collez-le où vous voulez.";
  } catch (erreur) {
    info.textContent = "";
  }
}

// Arrivée par le lien d'un défi : on propose directement l'appel choisi
function preparerDefi() {
  const numero = parseInt(new URLSearchParams(location.search).get("appel"), 10);
  const choisi = SCENARIOS[numero - 1];
  if (!choisi) return;
  $("defi-texte").textContent = typo(`Saurez-vous résister à l'appel ${numero} : « ${choisi.titre} » ?`);
  $("defi").hidden = false;
  $("btn-relever").addEventListener("click", () => {
    $("defi").hidden = true;
    commencer(choisi);
  });
}

// ---------- Application installable ----------

// Le service worker garde une copie de l'application pour l'utiliser hors connexion.
// Il ne fonctionne qu'en ligne (https), pas en ouvrant le fichier directement.
function preparerApplication() {
  const enLigne = location.protocol === "https:" || location.hostname === "localhost";
  if ("serviceWorker" in navigator && enLigne) {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // Pas de mode hors connexion : l'application marche quand même en ligne
    });
  }

  // Le bouton « Installer » est toujours visible, sauf si l'application est déjà installée
  const bouton = $("btn-installer");
  const dejaInstallee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  bouton.hidden = dejaInstallee;

  // Chrome et Edge sur Android ou ordinateur : installation en un clic
  let demandeInstallation = null;
  window.addEventListener("beforeinstallprompt", (evenement) => {
    evenement.preventDefault();
    demandeInstallation = evenement;
  });

  bouton.addEventListener("click", async () => {
    if (demandeInstallation) {
      demandeInstallation.prompt();
      const choix = await demandeInstallation.userChoice;
      demandeInstallation = null;
      if (choix.outcome === "accepted") bouton.hidden = true;
      return;
    }
    // Les autres navigateurs : on explique les étapes adaptées au téléphone
    afficherAideInstallation();
  });

  window.addEventListener("appinstalled", () => {
    bouton.hidden = true;
    $("aide-installation").hidden = true;
  });
  $("btn-aide-fermer").addEventListener("click", () => {
    $("aide-installation").hidden = true;
  });
}

// Étapes d'installation selon le téléphone et le navigateur
function etapesInstallation() {
  const ua = navigator.userAgent;
  const iphone = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (iphone) {
    return {
      titre: "Sur iPhone, avec Safari :",
      etapes: [
        "Ouvrez ce lien dans Safari (l'application avec une boussole bleue).",
        "Touchez le bouton Partager : le carré avec une flèche vers le haut, en bas de l'écran.",
        "Faites défiler et touchez « Sur l'écran d'accueil ».",
        "Touchez « Ajouter » en haut à droite. L'icône « Faux appel » apparaît sur votre écran.",
      ],
    };
  }
  if (/SamsungBrowser/i.test(ua)) {
    return {
      titre: "Avec Samsung Internet :",
      etapes: [
        "Touchez le menu ☰ (trois traits), en bas à droite de l'écran.",
        "Touchez « Ajouter une page à » puis « Écran d'accueil ».",
        "Touchez « Ajouter ». L'icône « Faux appel » apparaît sur votre écran.",
      ],
    };
  }
  if (/OPR|Opera/i.test(ua)) {
    return {
      titre: "Avec Opera :",
      etapes: [
        "Touchez le menu ⋮ (trois points).",
        "Touchez « Ajouter à » puis « Écran d'accueil ».",
        "Confirmez. L'icône « Faux appel » apparaît sur votre écran.",
      ],
    };
  }
  if (/Android/i.test(ua)) {
    return {
      titre: "Sur Android :",
      etapes: [
        "Le plus simple : ouvrez ce lien dans Chrome.",
        "Touchez le menu ⋮ (trois points), en haut à droite.",
        "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
        "Confirmez. L'icône « Faux appel » apparaît sur votre écran.",
      ],
    };
  }
  return {
    titre: "Sur ordinateur :",
    etapes: [
      "Ouvrez ce lien dans Chrome ou Edge.",
      "Cliquez sur l'icône d'installation à droite de la barre d'adresse, ou sur le menu ⋮ puis « Installer ».",
      "Pour l'avoir sur votre téléphone, ouvrez le même lien sur le téléphone.",
    ],
  };
}

function afficherAideInstallation() {
  const { titre, etapes } = etapesInstallation();
  $("aide-titre").textContent = titre;
  const liste = $("aide-etapes");
  liste.innerHTML = "";
  etapes.forEach((etape) => liste.appendChild(element("li", null, etape)));
  $("aide-installation").hidden = false;
  $("aide-installation").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Case « Minuteur de pression » de l'accueil, mémorisée dans le navigateur
function preparerReglageMinuteur() {
  const caseMinuteur = $("reglage-minuteur");
  caseMinuteur.checked = minuteurActive();
  caseMinuteur.addEventListener("change", () => {
    try {
      localStorage.setItem(CLE_MINUTEUR, caseMinuteur.checked ? "oui" : "non");
    } catch (erreur) {
      // Stockage indisponible : le réglage vaut pour cette visite seulement
    }
  });
}

// ---------- Démarrage ----------

afficherListeScenarios();
preparerReglageMinuteur();
preparerDefi();
preparerApplication();

$("btn-decrocher").addEventListener("click", decrocher);
$("btn-refuser").addEventListener("click", raccrocher);
$("btn-raccrocher").addEventListener("click", raccrocher);
$("btn-recommencer").addEventListener("click", recommencer);
$("btn-bilan").addEventListener("click", afficherBilan);
$("btn-bilan-retour").addEventListener("click", retourAccueil);
$("btn-effacer").addEventListener("click", effacerResultats);
$("btn-defier").addEventListener("click", defierUnProche);
