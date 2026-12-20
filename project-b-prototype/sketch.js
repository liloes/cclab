// tableaux "parallèles" : la case i de chaque tableau parle du même objet
let fichiers = ["souvenir", "a-melody", "a-scent", "home"];
let titres = ["titre-stylo", "titre-melody", "titre-scent", "titre-home"];
let descriptions = ["desc-stylo", "desc-melody", "desc-scent", "desc-home"];

let souvenirs = [];
let fenetres = [];
let titre;
let phase = "titre"; // "titre" puis "souvenirs"
let fenetreOuverte = -1; // -1 = aucune fenêtre ouverte, sinon l'index du souvenir
let bruit;

async function setup() {
  createCanvas(windowWidth, windowHeight);

  // le bruit blanc
  bruit = await loadSound("assets/bruit-blanc.wav");

  // le titre : un Souvenir fixe, au centre
  let imgTitre = await loadImage("assets/titre.png");
  titre = new Souvenir(imgTitre, true);
  titre.minuteur = 60; // il apparaît après ~1 seconde de noir

  // les souvenirs, et la fenêtre qui va avec chacun
  for (let i = 0; i < fichiers.length; i++) {
    let img = await loadImage("assets/" + fichiers[i] + ".png");
    souvenirs.push(new Souvenir(img, false));

    let imgT = await loadImage("assets/" + titres[i] + ".png");
    let imgD = await loadImage("assets/" + descriptions[i] + ".png");
    fenetres.push(new Fenetre(imgT, imgD));
  }
}

function draw() {
  background(0); // le néant

  if (phase == "titre") {
    titre.update([]);
    titre.display();
    // quand le titre est reparti dans le rien, on passe aux souvenirs
    if (titre.cycles >= 1) {
      phase = "souvenirs";
    }
  } else {
    for (let i = 0; i < souvenirs.length; i++) {
      // pause : on ne met à jour les souvenirs que si aucune fenêtre n'est ouverte
      if (fenetreOuverte == -1) {
        souvenirs[i].update(souvenirs);
      }
      souvenirs[i].display();
    }

    // la fenêtre ouverte, par-dessus tout le reste
    if (fenetreOuverte != -1) {
      fenetres[fenetreOuverte].update();
      fenetres[fenetreOuverte].display();
    }
  }
}

function mousePressed() {
  if (phase != "souvenirs") {
    return;
  }

  if (fenetreOuverte == -1) {
    // aucune fenêtre : a-t-on cliqué sur un souvenir ?
    for (let i = 0; i < souvenirs.length; i++) {
      if (souvenirs[i].estClique(mouseX, mouseY) == true) {
        fenetreOuverte = i;
        fenetres[i].ouvrir();
      }
    }
  } else {
    // une fenêtre est ouverte : la croix ramène aux mots flottants
    if (fenetres[fenetreOuverte].clicSurCroix(mouseX, mouseY) == true) {
      fenetreOuverte = -1;
    }
  }
}

function keyPressed() {
  // "m" pour la musique : allumer ou éteindre le bruit blanc
  if (key == "m" || key == "M") {
    if (bruit.isPlaying() == true) {
      bruit.stop();
    } else {
      bruit.loop();
    }
  }
}
