// =====================================================
// Classe Fenetre
// La fenêtre qui s'ouvre quand on clique sur un souvenir.
// Elle montre un titre et une description, écrits à la main
// (deux images), et une croix pour revenir aux mots flottants.
// =====================================================

class Fenetre {
  constructor(imgTitre, imgDescription) {
    this.imgTitre = imgTitre;
    this.imgDescription = imgDescription;
    this.opacite = 0;   // pour une apparition en fondu
    this.largeur = 620;
    this.hauteur = 560;
    this.rayonCroix = 18;
  }

  // remet le fondu à zéro à chaque ouverture
  ouvrir() {
    this.opacite = 0;
  }

  update() {
    if (this.opacite < 255) {
      this.opacite += 10;
    }
  }

  // position de la croix (coin en haut à droite de la fenêtre)
  croixX() {
    return width / 2 + this.largeur / 2 - 30;
  }
  croixY() {
    return height / 2 - this.hauteur / 2 + 30;
  }

  // la souris est-elle sur la croix ? (comme le "Circle Button" du cours)
  clicSurCroix(mx, my) {
    let d = dist(mx, my, this.croixX(), this.croixY());
    if (d < this.rayonCroix) {
      return true;
    }
    return false;
  }

  display() {
    // 1. on assombrit les mots figés derrière
    noStroke();
    fill(0, this.opacite * 0.75);
    rect(0, 0, width, height);

    // 2. le cadre de la fenêtre
    push();
    translate(width / 2, height / 2);
    rectMode(CENTER);
    fill(0, this.opacite);
    stroke(255, this.opacite * 0.6);
    strokeWeight(1);
    rect(0, 0, this.largeur, this.hauteur);

    // 3. le titre (en haut), réduit si trop large
    imageMode(CENTER);
    tint(255, this.opacite);
    let lMax = this.largeur - 100;
    let echelleTitre = 1;
    if (this.imgTitre.width > lMax) {
      echelleTitre = lMax / this.imgTitre.width;
    }
    let lTitre = this.imgTitre.width * echelleTitre;
    let hTitre = this.imgTitre.height * echelleTitre;
    let yTitre = -this.hauteur / 2 + 50 + hTitre / 2;
    image(this.imgTitre, 0, yTitre, lTitre, hTitre);

    // 4. la description (en dessous), réduite si trop grande
    let hMax = this.hauteur - (hTitre + 50) - 80;
    let echelleDesc = 1;
    if (this.imgDescription.width > lMax) {
      echelleDesc = lMax / this.imgDescription.width;
    }
    if (this.imgDescription.height * echelleDesc > hMax) {
      echelleDesc = hMax / this.imgDescription.height;
    }
    let lDesc = this.imgDescription.width * echelleDesc;
    let hDesc = this.imgDescription.height * echelleDesc;
    let yDesc = yTitre + hTitre / 2 + 30 + hDesc / 2;
    image(this.imgDescription, 0, yDesc, lDesc, hDesc);
    pop();

    // 5. la croix pour revenir (plus claire sous la souris)
    let c = 150;
    if (this.clicSurCroix(mouseX, mouseY) == true) {
      c = 255;
    }
    push();
    translate(this.croixX(), this.croixY());
    stroke(c, this.opacite);
    strokeWeight(2);
    line(-8, -8, 8, 8);
    line(-8, 8, 8, -8);
    pop();
  }
}
