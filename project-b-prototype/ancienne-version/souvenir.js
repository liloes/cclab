// =====================================================
// Classe Souvenir
// Un souvenir existe toujours, mais reste "rien" (particules
// dispersées, presque invisibles) tant que le cygne ne s'approche pas.
// Quand le cygne est proche, les particules se rassemblent
// et forment le mot : le souvenir devient "quelque chose".
// =====================================================

class Souvenir {
  constructor(mot, x, y) {
    this.mot = mot;
    this.x = x;
    this.y = y;
    this.rayon = 140;        // distance à laquelle le cygne révèle le souvenir
    this.revelation = 0;     // 0 = rien, 1 = quelque chose
    // chaque souvenir "respire" à son propre rythme (mode passif)
    this.phase = random(TWO_PI);
    this.vitesse = random(0.004, 0.008);
    this.particules = [];
    this.creerParticules();
  }

  // Dessine le mot sur un calque caché, puis parcourt ses pixels :
  // chaque pixel blanc devient la "maison" d'une particule.
  creerParticules() {
    let w = 420;
    let h = 80;
    let calque = createGraphics(w, h);
    calque.pixelDensity(1);
    calque.background(0);
    calque.fill(255);
    calque.textSize(28);
    calque.textAlign(CENTER, CENTER);
    calque.text(this.mot, w / 2, h / 2);
    calque.loadPixels();

    let pas = 3; // plus petit = plus de particules
    for (let py = 0; py < h; py += pas) {
      for (let px = 0; px < w; px += pas) {
        let index = (px + py * w) * 4;
        if (calque.pixels[index] > 128) {
          let maisonX = this.x + px - w / 2;
          let maisonY = this.y + py - h / 2;
          this.particules.push(new Particule(maisonX, maisonY));
        }
      }
    }
    calque.remove();
  }

  update(cygneX, cygneY) {
    // 1. mode passif : le souvenir apparaît et disparaît lentement tout seul
    //    (seulement au sommet de la vague sin, donc il reste "rien" la plupart du temps)
    let vague = sin(frameCount * this.vitesse + this.phase);
    let cibleAuto = constrain(map(vague, 0.7, 1, 0, 1), 0, 1);

    // 2. mode actif : le cygne révèle le souvenir quand il s'approche
    let d = dist(cygneX, cygneY, this.x, this.y);
    let cibleCygne = 0;
    if (d < this.rayon) {
      cibleCygne = 1;
    }

    // on garde la plus forte des deux
    let cible = max(cibleAuto, cibleCygne);

    // transition douce entre "rien" et "quelque chose"
    this.revelation = lerp(this.revelation, cible, 0.03);

    for (let p of this.particules) {
      p.update(this.revelation);
    }
  }

  display() {
    for (let p of this.particules) {
      p.display(this.revelation);
    }
  }
}

// =====================================================
// Classe Particule
// Chaque particule a une "maison" (sa place dans le mot)
// et une position dispersée qui dérive avec noise().
// =====================================================

class Particule {
  constructor(maisonX, maisonY) {
    this.maisonX = maisonX;
    this.maisonY = maisonY;
    this.angle = random(TWO_PI);
    this.distance = random(40, 220);
    this.noiseOffset = random(1000);
    this.x = maisonX + cos(this.angle) * this.distance;
    this.y = maisonY + sin(this.angle) * this.distance;
  }

  update(revelation) {
    // position dispersée : dérive lente autour de la maison
    this.noiseOffset += 0.004;
    let a = this.angle + noise(this.noiseOffset) * TWO_PI;
    let dispX = this.maisonX + cos(a) * this.distance;
    let dispY = this.maisonY + sin(a) * this.distance;

    // plus la révélation est forte, plus on se rapproche de la maison
    let cibleX = lerp(dispX, this.maisonX, revelation);
    let cibleY = lerp(dispY, this.maisonY, revelation);

    this.x = lerp(this.x, cibleX, 0.08);
    this.y = lerp(this.y, cibleY, 0.08);
  }

  display(revelation) {
    noStroke();
    let opacite = map(revelation, 0, 1, 12, 255);
    let taille = map(revelation, 0, 1, 1, 2.2);
    fill(255, opacite);
    circle(this.x, this.y, taille);
  }
}
