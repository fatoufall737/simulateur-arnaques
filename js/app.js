// Simulateur d'arnaques vocales : logique de l'application.
// Étape 3 : histoire du narrateur, faux SMS, sonnerie, décrocher et raccrocher,
// avec une voix de synthèse provisoire tant que les enregistrements n'existent pas.
// Les choix et le débriefing complet arrivent à l'étape 4.

const scenario = SCENARIOS[0];
const $ = (id) => document.getElementById(id);

// Chaque lancement d'appel reçoit un numéro. Quand on raccroche, le numéro change,
// et tout ce qui appartenait à l'ancien appel s'arrête.
let session = 0;
let audioEnCours = null;
let chronoTimer = null;
let sonnerieTimer = null;
let contexteAudio = null;

// ---------- Outils ----------

function afficher(idEcran) {
  document.querySelectorAll(".ecran").forEach((ecran) => {
    ecran.classList.toggle("actif", ecran.id === idEcran);
  });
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
const REGLAGES_VOIX = {
  narrateur: { vitesse: 0.95, hauteur: 1 },
  appelant: { vitesse: 1.1, hauteur: 0.9 },
};

function voixFrancaise() {
  if (!("speechSynthesis" in window)) return null;
  const voix = window.speechSynthesis.getVoices();
  return voix.find((v) => v.lang === "fr-FR") || voix.find((v) => v.lang.startsWith("fr")) || null;
}

// Charge la liste des voix à l'avance (Chrome la remplit après un court délai)
if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => window.speechSynthesis.getVoices());
}

function parler(texte, role, terminer) {
  if (!("speechSynthesis" in window)) {
    setTimeout(terminer, dureeLecture(texte));
    return;
  }
  const enonce = new SpeechSynthesisUtterance(texte);
  const reglages = REGLAGES_VOIX[role] || REGLAGES_VOIX.narrateur;
  enonce.lang = "fr-FR";
  const voix = voixFrancaise();
  if (voix) enonce.voice = voix;
  enonce.rate = reglages.vitesse;
  enonce.pitch = reglages.hauteur;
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
      if (audioEnCours === audio) parler(phrase.texte, role, terminer);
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
    $("narration").textContent = phrase.texte;
    await jouer(phrase, "narrateur");
    if (maSession !== session) return;
  }

  // 2. Le faux SMS
  $("sms-expediteur").textContent = scenario.sms.expediteur;
  $("sms-texte").textContent = scenario.sms.texte;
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

  for (const replique of etape.repliques) {
    $("sous-titre").textContent = replique.texte;
    ondes.classList.add("parle");
    await jouer(replique, "appelant");
    ondes.classList.remove("parle");
    if (maSession !== session) return;
    await attendre(400);
  }

  // Étape 4 : les choix s'afficheront ici.
  // Pour l'instant, l'appelant attend votre réponse : vous pouvez raccrocher.
}

function raccrocher() {
  session += 1;
  arreterSonnerie();
  arreterAudio();
  arreterChrono();
  $("ondes").classList.remove("parle");

  // Étape 4 : ici viendra le débriefing complet.
  $("fin-titre").textContent = "Vous avez raccroché";
  $("fin-message").textContent = "Le débriefing arrive à l'étape suivante.";
  $("debriefing").innerHTML = "";
  afficher("ecran-fin");
}

function recommencer() {
  session += 1;
  arreterAudio();
  afficher("ecran-accueil");
}

// ---------- Démarrage ----------

$("accueil-titre").textContent = scenario.titre;
$("accueil-duree").textContent = scenario.duree;

$("btn-commencer").addEventListener("click", () => {
  // Le navigateur n'autorise le son qu'après un clic : on prépare la sonnerie ici
  if (!contexteAudio) {
    const Contexte = window.AudioContext || window.webkitAudioContext;
    if (Contexte) contexteAudio = new Contexte();
  }
  lancerExercice();
});
$("btn-decrocher").addEventListener("click", decrocher);
$("btn-refuser").addEventListener("click", raccrocher);
$("btn-raccrocher").addEventListener("click", raccrocher);
$("btn-recommencer").addEventListener("click", recommencer);