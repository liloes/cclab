let cam;
let miroir;
let capsules = [];
let grains = [];
let phase = "intro";
let annee = 2026;
let maxCapsules = 7;
let capsuleOuverte = -1;
let flash = 0;

let notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
let noteSuivante = 0;

let bourdon;

function setup() {
  createCanvas(windowWidth, windowHeight);
}

function draw() {
  background(0);

  if (phase == "intro") {
    dessinerIntro();
  } else if (phase == "miroir") {
    dessinerMiroir();
  } else if (phase == "envoi") {
    dessinerEnvoi();
  }

  if (flash > 0) {
    noStroke();
    fill(255, flash);
    rect(0, 0, width, height);
    flash -= 15;
  }
}

function dessinerIntro() {
  textFont("Courier");
  textAlign(CENTER, CENTER);
  noStroke();
  let respiration = map(sin(frameCount * 0.03), -1, 1, 120, 255);
  fill(255, respiration);
  textSize(44);
  text("AFTERIMAGE", width / 2, height / 2 - 70);
  fill(255, 180);
  textSize(16);
  text("Dear future, this is a mirror that remembers.", width / 2, height / 2 - 10);
  fill(255, 110);
  textSize(13);
  text("SPACE  keep this moment", width / 2, height / 2 + 40);
  text("MOUSE  listen to a memory  ·  CLICK  open it", width / 2, height / 2 + 62);
  text("ENTER  send everything to the future", width / 2, height / 2 + 84);
  fill(255, respiration);
  text("click to look into the mirror", width / 2, height / 2 + 150);
}

function dessinerMiroir() {
  annee += 0.01;

  let tremolo = map(sin(frameCount * 0.02), -1, 1, 0.02, 0.06);
  bourdon.amp(tremolo, 0.1);

  miroir.update();
  if (capsuleOuverte == -1) {
    miroir.opacite = lerp(miroir.opacite, 255, 0.1);
  } else {
    miroir.opacite = lerp(miroir.opacite, 40, 0.1);
  }
  miroir.display();

  mettreAJourCapsules();
  dessinerInterface();
}

function dessinerEnvoi() {
  annee = lerp(annee, 3026, 0.015);
  bourdon.amp(0, 1);

  for (let i = 0; i < grains.length; i++) {
    grains[i].update();
    grains[i].display();
  }
  for (let i = grains.length - 1; i >= 0; i--) {
    if (grains[i].isDone == true) {
      grains.splice(i, 1);
    }
  }

  mettreAJourCapsules();

  textFont("Courier");
  textAlign(CENTER, CENTER);
  noStroke();
  fill(255, 120);
  textSize(14);
  text(round(annee), width / 2, 40);

  if (grains.length < 50) {
    fill(255, 200);
    textSize(20);
    if (capsules.length == 0) {
      text("Dear future, I kept nothing.", width / 2, height / 2);
    } else {
      text("Dear future,", width / 2, height / 2 - 15);
      text("this is all I could keep.", width / 2, height / 2 + 15);
    }
    fill(255, 90);
    textSize(12);
    text("press any key to look again", width / 2, height - 40);
  }
}

function mettreAJourCapsules() {
  for (let i = 0; i < capsules.length; i++) {
    capsules[i].update(capsules.length, i);
    if (i != capsuleOuverte) {
      capsules[i].display();
    }
  }
  if (capsuleOuverte != -1) {
    capsules[capsuleOuverte].display();
  }
  for (let i = capsules.length - 1; i >= 0; i--) {
    if (capsules[i].isDone == true) {
      capsules.splice(i, 1);
      if (capsuleOuverte >= capsules.length) {
        capsuleOuverte = -1;
      }
    }
  }
}

function dessinerInterface() {
  textFont("Courier");
  noStroke();
  fill(255, 110);
  textSize(14);
  textAlign(RIGHT, TOP);
  text(round(annee), width - 30, 25);
  textAlign(LEFT, TOP);
  let presents = 0;
  for (let i = 0; i < capsules.length; i++) {
    if (capsules[i].oublie == false) {
      presents++;
    }
  }
  text("kept: " + presents + " / " + maxCapsules, 30, 25);
  textAlign(CENTER, BOTTOM);
  fill(255, 70);
  textSize(12);
  if (capsuleOuverte == -1) {
    text("SPACE keep  ·  CLICK a memory  ·  ENTER send", width / 2, height - 20);
  } else {
    text("click anywhere to close this memory", width / 2, height - 20);
  }
}

function garderInstant() {
  if (miroir.luminosites.length == 0) {
    return;
  }
  let presents = 0;
  for (let i = 0; i < capsules.length; i++) {
    if (capsules[i].oublie == false) {
      presents++;
    }
  }
  if (presents >= maxCapsules) {
    let trouve = false;
    for (let i = 0; i < capsules.length; i++) {
      if (trouve == false && capsules[i].oublie == false) {
        capsules[i].oublie = true;
        trouve = true;
      }
    }
  }

  let largeurMiroir = miroir.colonnes * miroir.tailleCase();
  let c = new Capsule(
    miroir.instantane(),
    round(miroir.colonnes / 2),
    round(miroir.lignes / 2),
    annee,
    notes[noteSuivante],
    width / 2,
    height / 2,
    largeurMiroir
  );
  capsules.push(c);
  noteSuivante++;
  if (noteSuivante >= notes.length) {
    noteSuivante = 0;
  }
  flash = 180;
}

function envoyer() {
  phase = "envoi";
  capsuleOuverte = -1;
  for (let i = 0; i < capsules.length; i++) {
    capsules[i].ouverte = false;
  }
  let t = miroir.tailleCase();
  for (let y = 0; y < miroir.lignes; y += 2) {
    for (let x = 0; x < miroir.colonnes; x += 2) {
      let lum = miroir.luminosites[x + y * miroir.colonnes];
      if (lum > 60) {
        let taille = map(lum, 0, 255, 0, t * 1.5);
        grains.push(new Grain(miroir.ecranX(x), miroir.ecranY(y), taille));
      }
    }
  }
}

function recommencer() {
  for (let i = 0; i < capsules.length; i++) {
    capsules[i].osc.stop();
  }
  capsules = [];
  grains = [];
  annee = 2026;
  noteSuivante = 0;
  phase = "miroir";
}

function mousePressed() {
  if (phase == "intro") {
    userStartAudio();
    cam = createCapture(VIDEO);
    cam.hide();
    miroir = new Miroir(cam, 8);
    bourdon = new p5.Oscillator("sine");
    bourdon.freq(110);
    bourdon.amp(0);
    bourdon.start();
    phase = "miroir";
    return;
  }

  if (phase == "miroir") {
    if (capsuleOuverte != -1) {
      capsules[capsuleOuverte].ouverte = false;
      capsuleOuverte = -1;
    } else {
      for (let i = 0; i < capsules.length; i++) {
        if (capsules[i].survole == true && capsules[i].oublie == false) {
          capsuleOuverte = i;
        }
      }
      if (capsuleOuverte != -1) {
        capsules[capsuleOuverte].ouverte = true;
      }
    }
  }
}

function keyPressed() {
  if (phase == "miroir") {
    if (key == " " && capsuleOuverte == -1) {
      garderInstant();
    } else if (key == "Enter") {
      envoyer();
    }
  } else if (phase == "envoi" && grains.length < 50) {
    recommencer();
  }
  return false;
}
