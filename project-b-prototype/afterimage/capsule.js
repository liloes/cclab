// =====================================================
// Classe Capsule
// Un instant gardé : le visage figé, en petits points.
// Il quitte le miroir, rétrécit et rejoint les autres capsules
// qui tournent en orbite comme une constellation (sin / cos, 3.2).
// Chaque capsule chante une note (p5.Oscillator, 11.2) :
// plus la souris est proche, plus on l'entend.
// =====================================================

class Capsule {
  constructor(points, colonnes, lignes, annee, note, departX, departY, departTaille) {
    this.points = points;
    this.colonnes = colonnes;
    this.lignes = lignes;
    this.annee = round(annee);

    // position et taille : au départ, la taille du miroir
    this.x = departX;
    this.y = departY;
    this.taille = departTaille;   // largeur à l'écran
    this.angle = frameCount * 0.002; // même orbite pour toutes : elles restent bien espacées
    this.opacite = 255;
    this.survole = false;
    this.ouverte = false;         // agrandie au centre
    this.oublie = false;          // en train d'être oubliée
    this.isDone = false;

    // le son
    this.note = note;
    this.osc = new p5.Oscillator("sine");
    this.osc.freq(this.note);
    this.osc.amp(0);
    this.osc.start();
  }

  update(nombre, index) {
    // l'orbite : les capsules se répartissent sur une ellipse en haut de l'écran
    this.angle += 0.002;
    let a = this.angle + (TWO_PI / nombre) * index;
    let cibleX = width / 2 + cos(a) * width * 0.38;
    let cibleY = height * 0.5 + sin(a) * height * 0.36;
    let cibleTaille = 90;

    if (this.ouverte == true) {
      cibleX = width / 2;
      cibleY = height / 2;
      cibleTaille = height * 0.75 * (this.colonnes / this.lignes);
    }

    this.x = lerp(this.x, cibleX, 0.04);
    this.y = lerp(this.y, cibleY, 0.04);
    this.taille = lerp(this.taille, cibleTaille, 0.05);

    // survol : la souris est-elle proche ? (dist, comme le "Circle Button" de 10.1)
    let d = dist(mouseX, mouseY, this.x, this.y);
    this.survole = d < this.taille / 2;

    // le son : plus on est proche, plus la note est forte
    let volume = map(d, 0, 300, 0.12, 0);
    volume = constrain(volume, 0, 0.12);
    if (this.ouverte == true) {
      volume = 0.15;
    }

    // l'oubli : la capsule s'efface puis disparaît
    if (this.oublie == true) {
      this.opacite -= 3;
      volume = 0;
      if (this.opacite <= 0) {
        this.osc.stop();
        this.isDone = true;
      }
    }
    this.osc.amp(volume, 0.1);
  }

  display() {
    let pasEcran = this.taille / this.colonnes;
    let hauteur = pasEcran * this.lignes;

    push();
    translate(this.x, this.y);
    noStroke();
    if (this.survole == true || this.ouverte == true) {
      fill(255, 230, 190, this.opacite);
    } else {
      fill(210, 222, 255, this.opacite);
    }
    // le visage figé, toujours en miroir (index = x + y * colonnes, comme en 12.1)
    for (let y = 0; y < this.lignes; y++) {
      for (let x = 0; x < this.colonnes; x++) {
        let lum = this.points[x + y * this.colonnes];
        let px = this.taille / 2 - x * pasEcran;
        let py = -hauteur / 2 + y * pasEcran;
        if (lum > 40) { // on ne dessine que la lumière : le noir reste "rien"
          let t = map(lum, 0, 255, 0, pasEcran * 1.2);
          circle(px, py, t);
        }
      }
    }

    // l'année où cet instant a été gardé
    fill(255, this.opacite * 0.6);
    textFont("Courier");
    textAlign(CENTER, TOP);
    textSize(12);
    if (this.ouverte == true) {
      textSize(18);
    }
    text(this.annee, 0, hauteur / 2 + 8);
    pop();
  }
}
