// Project B Prototype — The Nothingness
// Classe testée : Souvenir (voir souvenir.js)

let souvenirs = [];
let commence = false; // écran d'accueil "Are you ready for nothing?"

// 4'33" de John Cage : 273 secondes de silence.
// La musique est bien là, dans le code... mais on ne l'entend pas.
const DUREE_433 = 273 * 1000; // en millisecondes
let silence;                  // un oscillateur joué à volume 0
let debut = 0;

function setup() {
  createCanvas(800, 500);
  noCursor();

  // Titres volontairement flous : quelque chose pour moi, rien pour les autres
  // (a melody = Swan Lake, a scent = le parfum de ma mère, his words = la lettre de mon père,
  //  a borrowed pen = le stylo muji de Pat, an eternal rose = la rose en lego, home = mes clefs)
  souvenirs.push(new Souvenir("a melody", 200, 90));
  souvenirs.push(new Souvenir("a scent", 580, 130));
  souvenirs.push(new Souvenir("his words", 230, 250));
  souvenirs.push(new Souvenir("a borrowed pen", 590, 300));
  souvenirs.push(new Souvenir("an eternal rose", 220, 410));
  souvenirs.push(new Souvenir("home", 580, 440));

  // le son est optionnel : si p5.sound ne marche pas, le visuel continue
  if (typeof p5.Oscillator === "function") {
    silence = new p5.Oscillator("sine");
    silence.amp(0); // volume 0 : du silence
  }
}

function draw() {
  background(0);

  if (!commence) {
    ecranAccueil();
    return;
  }

  // après 4'33", le silence est terminé : il ne reste que "nothing."
  if (millis() - debut > DUREE_433) {
    fin();
    return;
  }

  for (let s of souvenirs) {
    s.update(mouseX, mouseY);
    s.display();
  }

  dessinerCygne(mouseX, mouseY);
}

function ecranAccueil() {
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(16);
  text("Are you ready for nothing?", width / 2, height / 2);
  dessinerCygne(mouseX, mouseY);
}

function fin() {
  if (silence) {
    silence.stop();
  }
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(14);
  text("nothing.", width / 2, height / 2);
}

// Placeholder du cygne : une forme très simple
function dessinerCygne(x, y) {
  push();
  translate(x, y);
  noFill();
  stroke(255);
  strokeWeight(1.5);
  circle(0, 0, 14);          // corps
  line(4, -4, 8, -14);       // cou
  circle(9, -16, 4);         // tête
  pop();
}

function mousePressed() {
  if (!commence) {
    if (silence) {
      userStartAudio();
      silence.start(); // 4'33" commence
    }
    debut = millis();
    commence = true;
  }
}
