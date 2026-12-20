// =====================================================
// Classe Souvenir
// Un mot écrit à la main (une image) qui vit en cycle :
//   attente (rien) → apparition → visible → disparition → attente…
// À chaque nouveau cycle, il réapparaît à un endroit aléatoire.
// Il flotte doucement, et laisse échapper de la poussière
// quand il apparaît et quand il disparaît.
// =====================================================

class Souvenir {
  constructor(img, fixe) {
    this.img = img;
    this.fixe = fixe;         // true = toujours au centre (pour le titre)
    this.x = width / 2;
    this.y = height / 2;
    this.opacite = 0;         // 0 = rien, 255 = quelque chose
    this.etat = "attente";
    this.minuteur = random(30, 600); // délai avant la 1re apparition (en frames)
    this.cycles = 0;          // combien de fois il est apparu puis reparti
    this.poussieres = [];     // la poussière qui s'échappe du mot

    // pour le flottement
    this.noiseX = random(1000);
    this.noiseY = random(1000);
    this.flotteX = 0;
    this.flotteY = 0;
    this.angle = 0;
    this.survole = false;    // true quand la souris est sur le mot
  }

  // Choisit un endroit aléatoire où le mot va apparaître,
  // en évitant les autres souvenirs déjà présents à l'écran.
  choisirPosition(autres) {
    if (this.fixe == true) {
      this.x = width / 2;
      this.y = height / 2;
    } else {
      let margeX = this.img.width / 2 + 40;
      let margeY = this.img.height / 2 + 40;
      let placeLibre = false;
      let essais = 0;
      while (placeLibre == false && essais < 50) {
        this.x = random(margeX, width - margeX);
        this.y = random(margeY, height - margeY);
        if (this.chevauche(autres) == false) {
          placeLibre = true;
        }
        essais++;
      }
    }
  }

  // Est-ce que ce souvenir serait trop près d'un autre souvenir visible ?
  chevauche(autres) {
    for (let i = 0; i < autres.length; i++) {
      let autre = autres[i];
      if (autre != this && autre.etat != "attente") {
        let d = dist(this.x, this.y, autre.x, autre.y);
        let distanceMin = (this.img.width + autre.img.width) / 2 + 60;
        if (d < distanceMin) {
          return true;
        }
      }
    }
    return false;
  }

  update(autres) {
    // ---- 1. le cycle de vie ----
    if (this.etat == "attente") {
      this.minuteur--;
      if (this.minuteur <= 0) {
        this.choisirPosition(autres);
        this.etat = "apparition";
      }
    } else if (this.etat == "apparition") {
      this.opacite += 1.5; // apparition lente et progressive
      this.lacherPoussiere();
      if (this.opacite >= 255) {
        this.opacite = 255;
        this.etat = "visible";
        this.minuteur = random(180, 420);
      }
    } else if (this.etat == "visible") {
      this.minuteur--;
      if (this.minuteur <= 0) {
        this.etat = "disparition";
      }
    } else if (this.etat == "disparition") {
      this.opacite -= 1.5;
      this.lacherPoussiere();
      if (this.opacite <= 0) {
        this.opacite = 0;
        this.etat = "attente";
        this.cycles++;
        this.minuteur = random(60, 360);
      }
    }

    // ---- 2. le flottement ----
    this.flotteX = map(noise(this.noiseX + frameCount * 0.002), 0, 1, -40, 40);
    this.flotteY = map(noise(this.noiseY + frameCount * 0.002), 0, 1, -25, 25);
    this.flotteY += sin(frameCount * 0.02) * 5; // petite respiration verticale
    this.angle = map(noise(this.noiseX + frameCount * 0.003), 0, 1, -3, 3);

    // la souris est-elle sur le mot ?
    this.survole = this.estClique(mouseX, mouseY);

    // ---- 3. la poussière ----
    for (let i = 0; i < this.poussieres.length; i++) {
      this.poussieres[i].update();
    }
    // on parcourt le tableau à l'envers pour enlever la poussière disparue
    for (let i = this.poussieres.length - 1; i >= 0; i--) {
      if (this.poussieres[i].isDone == true) {
        this.poussieres.splice(i, 1);
      }
    }
  }

  // Crée quelques grains de poussière à des endroits aléatoires du mot
  lacherPoussiere() {
    for (let i = 0; i < 3; i++) {
      let px = this.x + this.flotteX + random(-this.img.width / 2, this.img.width / 2);
      let py = this.y + this.flotteY + random(-this.img.height / 2, this.img.height / 2);
      this.poussieres.push(new Poussiere(px, py));
    }
  }

  // Est-ce que la souris (mx, my) est sur le mot ?
  // On compare avec les bords de l'image (comme un rectangle).
  estClique(mx, my) {
    if (this.opacite < 80) {
      return false; // presque invisible : c'est encore "rien"
    }
    let cx = this.x + this.flotteX;
    let cy = this.y + this.flotteY;
    let gauche = cx - this.img.width / 2;
    let droite = cx + this.img.width / 2;
    let haut = cy - this.img.height / 2;
    let bas = cy + this.img.height / 2;
    if (mx > gauche && mx < droite && my > haut && my < bas) {
      return true;
    }
    return false;
  }

  display() {
    // la poussière
    for (let i = 0; i < this.poussieres.length; i++) {
      this.poussieres[i].display();
    }

    // le mot
    if (this.opacite > 0) {
      push();
      translate(this.x + this.flotteX, this.y + this.flotteY);
      rotate(radians(this.angle)); // il tangue un tout petit peu
      if (this.survole == true) {
        scale(1.08); // le mot grossit un peu sous la souris : on peut cliquer
      }
      imageMode(CENTER);
      tint(255, this.opacite);
      image(this.img, 0, 0);
      pop();
    }
  }
}

// =====================================================
// Classe Poussiere
// Un grain qui dérive lentement et s'efface
// (sur le modèle de la classe Smoke vue en cours).
// =====================================================

class Poussiere {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speedX = random(-0.6, 0.6);
    this.speedY = random(-0.8, -0.2); // monte doucement
    this.strength = random(80, 180);
    this.taille = random(1, 3);
    this.isDone = false;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.strength > 0) {
      this.strength -= 2;
    } else {
      this.isDone = true;
    }
  }

  display() {
    noStroke();
    fill(255, this.strength);
    circle(this.x, this.y, this.taille);
  }
}
