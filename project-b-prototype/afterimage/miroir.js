// =====================================================
// Classe Miroir
// Lit l'image de la webcam pixel par pixel (12.1) et la redessine
// avec des points : plus un pixel est clair, plus le point est grand.
// La souris est une "lumière d'attention" : autour d'elle, les points
// deviennent chauds et plus grands (effet projecteur, 12.1).
// =====================================================

class Miroir {
  constructor(cam, pas) {
    this.cam = cam;
    this.pas = pas;           // on lit un pixel sur "pas" (sinon trop de points)
    this.colonnes = 0;
    this.lignes = 0;
    this.luminosites = [];    // la luminosité de chaque point, ligne par ligne
    this.opacite = 255;
  }

  // lit les pixels de la webcam et range leur luminosité dans un tableau
  update() {
    this.cam.loadPixels();
    if (this.cam.pixels.length == 0) {
      return; // la caméra n'est pas encore prête
    }
    this.colonnes = round(this.cam.width / this.pas);
    this.lignes = round(this.cam.height / this.pas);
    this.luminosites = [];
    for (let y = 0; y < this.lignes; y++) {
      for (let x = 0; x < this.colonnes; x++) {
        let px = x * this.pas;
        let py = y * this.pas;
        let index = (px + py * this.cam.width) * 4; // la formule du cours 12.1
        let r = this.cam.pixels[index + 0];
        let g = this.cam.pixels[index + 1];
        let b = this.cam.pixels[index + 2];
        this.luminosites.push((r + g + b) / 3);
      }
    }
  }

  // taille d'une case à l'écran pour que le miroir remplisse la hauteur
  tailleCase() {
    return (height * 0.8) / this.lignes;
  }

  // position à l'écran du point (x, y) — en miroir, comme un vrai miroir
  ecranX(x) {
    let t = this.tailleCase();
    let largeur = this.colonnes * t;
    return width / 2 + largeur / 2 - x * t;
  }
  ecranY(y) {
    let t = this.tailleCase();
    let hauteur = this.lignes * t;
    return height / 2 - hauteur / 2 + y * t;
  }

  display() {
    if (this.luminosites.length == 0) {
      return;
    }
    let t = this.tailleCase();
    noStroke();
    for (let y = 0; y < this.lignes; y++) {
      for (let x = 0; x < this.colonnes; x++) {
        let lum = this.luminosites[x + y * this.colonnes];
        let sx = this.ecranX(x);
        let sy = this.ecranY(y);
        let d = dist(sx, sy, mouseX, mouseY);
        let taille = map(lum, 0, 255, 0, t * 1.1);
        if (d < 150) {
          // la lumière d'attention : chaud et un peu plus grand
          let force = map(d, 0, 150, 1, 0);
          taille = taille * (1 + force * 0.6);
          fill(255, 255 - force * 60, 255 - force * 140, this.opacite);
        } else {
          fill(255, this.opacite * 0.85);
        }
        if (lum > 15) { // le noir reste "rien" (et ça va plus vite)
          circle(sx, sy, taille);
        }
      }
    }
  }

  // une copie figée de l'instant présent (un point sur deux, pour alléger)
  instantane() {
    let copie = [];
    for (let y = 0; y < this.lignes; y += 2) {
      for (let x = 0; x < this.colonnes; x += 2) {
        copie.push(this.luminosites[x + y * this.colonnes]);
      }
    }
    return copie;
  }
}
