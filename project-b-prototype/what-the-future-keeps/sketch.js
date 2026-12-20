// Project B — "What the future keeps"
//
// On écrit une lettre au futur, mot par mot.
// Le temps efface les mots un à un : il faut les tenir avec la souris
// pour les garder. On ne peut en tenir qu'un à la fois, il faut choisir.
// Avec "Entrée", on scelle la capsule : seuls les mots gardés partent
// vers le futur.
//
// Interactions :
//   - clavier : écrire (espace = mot suivant, retour arrière = effacer)
//   - souris : maintenir appuyé sur un mot pour le garder
//   - Entrée : sceller la capsule
//
// Classes : Mot et Poussiere (voir mot.js)

let mots = [];
let lettres = [];      // les lettres du mot qu'on est en train de taper
let motEnCours = "";   // ces lettres mises bout à bout
let curseurX;
let curseurY;
let taille = 28;
let marge = 80;
let phase = "intro";   // "intro" → "ecriture" → "scelle"
let annee = 2026;
let introOpacite = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  curseurX = marge;
  curseurY = marge * 2;
}

function draw() {
  background(0);

  if (phase == "intro") {
    dessinerIntro();
  } else if (phase == "ecriture") {
    dessinerEcriture();
  } else if (phase == "scelle") {
    dessinerCapsule();
  }
}

// ---------- 1. l'intro ----------
function dessinerIntro() {
  if (introOpacite < 255) {
    introOpacite += 2;
  }
  textFont("Courier");
  textAlign(CENTER, CENTER);
  noStroke();
  fill(255, introOpacite);
  textSize(36);
  text("Dear future,", width / 2, height / 2 - 40);
  fill(255, introOpacite * 0.5);
  textSize(16);
  text("write what you want to be remembered.", width / 2, height / 2 + 20);
  text("time will erase it. hold a word to keep it.", width / 2, height / 2 + 45);
  text("press enter to seal the capsule.", width / 2, height / 2 + 70);
  let clignote = map(sin(frameCount * 0.05), -1, 1, 40, 200);
  fill(255, clignote);
  text("start typing...", width / 2, height / 2 + 140);
}

// ---------- 2. l'écriture ----------
function dessinerEcriture() {
  // le temps passe : plus il reste peu de mots, plus les années défilent
  annee += 0.05;

  // "Dear future," en haut de la lettre
  textFont("Courier");
  textAlign(LEFT, BASELINE);
  noStroke();
  fill(255, 120);
  textSize(taille);
  text("Dear future,", marge, marge);

  // l'année, en haut à droite
  textAlign(RIGHT, BASELINE);
  textSize(14);
  fill(255, 90);
  text(round(annee), width - marge / 2, marge / 2);

  // les mots
  for (let i = 0; i < mots.length; i++) {
    mots[i].update();
    mots[i].display();
  }
  for (let i = mots.length - 1; i >= 0; i--) {
    if (mots[i].isDone == true && mots[i].poussieres.length == 0) {
      mots.splice(i, 1);
    }
  }

  // le mot en cours et le curseur qui clignote
  textAlign(LEFT, BASELINE);
  textSize(taille);
  fill(255);
  text(motEnCours, curseurX, curseurY);
  if (sin(frameCount * 0.1) > 0) {
    let cx = curseurX + motEnCours.length * taille * 0.6;
    rect(cx + 2, curseurY - taille * 0.8, 2, taille);
  }
}

// ---------- 3. la capsule scellée ----------
function dessinerCapsule() {
  annee = lerp(annee, 3026, 0.02);

  textFont("Courier");
  textAlign(CENTER, BASELINE);
  noStroke();
  fill(255, 90);
  textSize(14);
  text(round(annee), width / 2, marge);

  let gardes = 0;
  for (let i = 0; i < mots.length; i++) {
    if (mots[i].etat == "garde") {
      mots[i].voler();
      mots[i].display();
      gardes++;
    }
  }

  textAlign(CENTER, BASELINE);
  textSize(16);
  if (gardes == 0) {
    fill(255, 150);
    text("nothing was kept.", width / 2, height - marge);
  } else {
    fill(255, 150);
    text("this is what the future received.", width / 2, height - marge);
  }
  fill(255, 80);
  textSize(12);
  text("press any key to write again", width / 2, height - marge / 2);
}

// ---------- le clavier ----------
function keyPressed() {
  if (phase == "intro") {
    phase = "ecriture";
    return; // la première touche sert juste à commencer
  }

  if (phase == "scelle") {
    recommencer();
    return;
  }

  if (key == "Enter") {
    finirMot();
    sceller();
  } else if (key == "Backspace") {
    // comme dans l'exemple du prof (8.1) : on enlève la dernière lettre
    lettres.splice(lettres.length - 1, 1);
    assembler();
  } else if (key == " ") {
    finirMot();
  } else if (key.length == 1) {
    lettres.push(key);
    assembler();
  }
  // empêche le navigateur de réagir aux touches (ex. : la barre d'espace fait défiler la page)
  return false;
}

// met les lettres bout à bout pour former le mot
function assembler() {
  motEnCours = "";
  for (let i = 0; i < lettres.length; i++) {
    motEnCours = motEnCours + lettres[i];
  }
}

// le mot tapé devient un objet Mot, puis le curseur avance
function finirMot() {
  if (motEnCours.length == 0) {
    return;
  }
  let largeur = motEnCours.length * taille * 0.6;
  // retour à la ligne si on dépasse le bord
  if (curseurX + largeur > width - marge) {
    curseurX = marge;
    curseurY += taille * 1.8;
  }
  mots.push(new Mot(motEnCours, curseurX, curseurY, taille));
  curseurX += largeur + taille * 0.6;
  lettres = [];
  motEnCours = "";

  // si on arrive en bas, on repart en haut (les vieux mots s'effacent de toute façon)
  if (curseurY > height - marge) {
    curseurY = marge * 2;
  }
}

// seuls les mots gardés partent dans la capsule, alignés au centre
function sceller() {
  phase = "scelle";
  let gardes = [];
  for (let i = 0; i < mots.length; i++) {
    if (mots[i].etat == "garde") {
      gardes.push(mots[i]);
    }
  }
  let hauteurTotale = gardes.length * taille * 1.6;
  for (let i = 0; i < gardes.length; i++) {
    gardes[i].cibleX = width / 2 - gardes[i].largeur / 2;
    gardes[i].cibleY = height / 2 - hauteurTotale / 2 + i * taille * 1.6 + taille;
  }
}

function recommencer() {
  mots = [];
  lettres = [];
  motEnCours = "";
  curseurX = marge;
  curseurY = marge * 2;
  annee = 2026;
  phase = "ecriture";
}
