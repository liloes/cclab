// =====================================================
// Classe Souvenir
// Un mot écrit à la main (une image) qui vit en cycle :
//   attente (rien) → apparition → visible → disparition → attente…
// À chaque nouveau cycle, il réapparaît à un endroit aléatoire.
// Le mot est fait de particules, et il flotte doucement.
// =====================================================

class Souvenir {
  constructor(img, fixe = false) {
    this.img = img;
    this.fixe = fixe;     // true = toujours au centre de l'écran (pour le titre)
    this.cycles = 0;      // combien de fois il est apparu puis reparti
    this.particules = [];
    this.creerParticules();

    this.revelation = 0;   // 0 = rien, 1 = quelque chose
    this.cible = 0;        // vers quoi la révélation se dirige

    // états du cycle de vie
    this.etat = "attente";
    this.minuteur = int(random(30, 600)); // délai avant la 1re apparition (en frames)

    // flottement
    this.noiseX = random(1000);
    this.noiseY = random(1000);
    this.phase = random(TWO_PI);

    this.x = width / 2;
    this.y = height / 2;
  }

  // Parcourt les pixels de l'image : chaque pixel d'encre
  // devient une particule, placée par rapport au centre du mot.
  creerParticules() {
    this.img.loadPixels();
    let pas = 2; // plus petit = plus de particules
    for (let y = 0; y < this.img.height; y += pas) {
      for (let x = 0; x < this.img.width; x += pas) {
        let index = (x + y * this.img.width) * 4;
        let alpha = this.img.pixels[index + 3]; // l'encre est opaque, le fond transparent
        if (alpha > 128) {
          let decalageX = x - this.img.width / 2;
          let decalageY = y - this.img.height / 2;
          this.particules.push(new Particule(decalageX, decalageY));
        }
      }
    }
  }

  // Choisit un endroit aléatoire où le mot va apparaître,
  // en évitant les autres souvenirs déjà présents à l'écran.
  choisirPosition(autres) {
    if (this.fixe) {
      this.x = width / 2;
      this.y = height / 2;
      for (let p of this.particules) {
        p.disperser(this.x, this.y);
      }
      return;
    }
    let margeX = this.img.width / 2 + 40;
    let margeY = this.img.height / 2 + 40;
    for (let essai = 0; essai < 50; essai++) {
      this.x = random(margeX, width - margeX);
      this.y = random(margeY, height - margeY);
      if (!this.chevauche(autres)) {
        break; // place libre trouvée
      }
    }
    for (let p of this.particules) {
      p.disperser(this.x, this.y);
    }
  }

  // Vérifie si ce souvenir serait par-dessus un autre souvenir visible
  chevauche(autres) {
    for (let autre of autres) {
      if (autre == this || autre.etat == "attente") {
        continue;
      }
      let ecartX = abs(this.x - autre.x);
      let ecartY = abs(this.y - autre.y);
      let minX = (this.img.width + autre.img.width) / 2 + 100;
      let minY = (this.img.height + autre.img.height) / 2 + 60;
      if (ecartX < minX && ecartY < minY) {
        return true;
      }
    }
    return false;
  }

  update(autres) {
    // ---- 1. le cycle de vie ----
    if (this.etat == "attente") {
      this.cible = 0;
      this.minuteur--;
      if (this.minuteur <= 0) {
        this.choisirPosition(autres);
        this.etat = "apparition";
      }
    } else if (this.etat == "apparition") {
      this.cible = 1;
      if (this.revelation > 0.97) {
        this.etat = "visible";
        this.minuteur = int(random(180, 420));
      }
    } else if (this.etat == "visible") {
      this.minuteur--;
      if (this.minuteur <= 0) {
        this.etat = "disparition";
      }
    } else if (this.etat == "disparition") {
      this.cible = 0;
      if (this.revelation < 0.02) {
        this.etat = "attente";
        this.cycles++;
        this.minuteur = int(random(60, 360));
      }
    }

    // transition lente et progressive
    this.revelation = lerp(this.revelation, this.cible, 0.015);

    // ---- 2. le flottement ----
    let flotteX = map(noise(this.noiseX + frameCount * 0.002), 0, 1, -40, 40);
    let flotteY = map(noise(this.noiseY + frameCount * 0.002), 0, 1, -25, 25);
    flotteY += sin(frameCount * 0.02 + this.phase) * 5; // petite respiration verticale
    let centreX = this.x + flotteX;
    let centreY = this.y + flotteY;

    for (let p of this.particules) {
      p.update(centreX, centreY, this.revelation);
    }
  }

  display() {
    if (this.revelation < 0.005) {
      return; // c'est "rien" : on ne dessine rien
    }
    for (let p of this.particules) {
      p.display(this.revelation);
    }
  }
}

// =====================================================
// Classe Particule
// Chaque particule connaît sa place dans le mot (son décalage
// par rapport au centre) et une position dispersée qui dérive.
// =====================================================

class Particule {
  constructor(decalageX, decalageY) {
    this.decalageX = decalageX;
    this.decalageY = decalageY;
    this.angle = random(TWO_PI);
    this.distance = random(30, 160);
    this.noiseOffset = random(1000);
    this.x = 0;
    this.y = 0;
  }

  // place la particule directement en position dispersée
  disperser(centreX, centreY) {
    this.x = centreX + this.decalageX + cos(this.angle) * this.distance;
    this.y = centreY + this.decalageY + sin(this.angle) * this.distance;
  }

  update(centreX, centreY, revelation) {
    // position dispersée : dérive lente avec noise()
    this.noiseOffset += 0.004;
    let a = this.angle + noise(this.noiseOffset) * PI;
    let dispX = centreX + this.decalageX + cos(a) * this.distance;
    let dispY = centreY + this.decalageY + sin(a) * this.distance;

    // sa place dans le mot, avec un léger tremblement
    let maisonX = centreX + this.decalageX + sin(frameCount * 0.05 + this.angle) * 0.4;
    let maisonY = centreY + this.decalageY;

    // plus la révélation est forte, plus la particule rejoint le mot
    let cibleX = lerp(dispX, maisonX, revelation);
    let cibleY = lerp(dispY, maisonY, revelation);

    this.x = lerp(this.x, cibleX, 0.08);
    this.y = lerp(this.y, cibleY, 0.08);
  }

  display(revelation) {
    let opacite = 255 * pow(revelation, 1.5);
    let taille = map(revelation, 0, 1, 1, 2.4);
    noStroke();
    fill(255, opacite);
    circle(this.x, this.y, taille);
  }
}
