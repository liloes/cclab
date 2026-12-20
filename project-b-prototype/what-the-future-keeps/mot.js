// =====================================================
// Classe Mot
// Un mot écrit pour le futur. Après un moment, le temps
// commence à l'effacer : ses lettres dérivent et il perd
// son opacité. Si on le tient avec la souris, il revient.
// Tenu assez longtemps, il est "gardé" pour toujours.
// =====================================================

class Mot {
  constructor(texte, x, y, taille) {
    this.texte = texte;
    this.x = x;
    this.y = y;
    this.taille = taille;
    this.largeur = texte.length * taille * 0.6; // police à chasse fixe (Courier)
    this.opacite = 255;
    this.etat = "ecrit";         // "ecrit" → "efface" → (disparu) ou "garde"
    this.minuteur = random(240, 480); // temps avant que l'effacement commence
    this.tenu = 0;               // combien de temps on l'a tenu avec la souris
    this.seed = random(1000);
    this.derive = 0;             // à quel point les lettres se sont éloignées
    this.poussieres = [];
    this.isDone = false;

    // pour l'envol final vers la capsule
    this.cibleX = x;
    this.cibleY = y;
  }

  // la souris est-elle sur le mot ? (comparaison avec un rectangle)
  estSous(mx, my) {
    if (mx > this.x && mx < this.x + this.largeur &&
        my > this.y - this.taille && my < this.y + this.taille * 0.3) {
      return true;
    }
    return false;
  }

  update() {
    let estTenu = mouseIsPressed == true && this.estSous(mouseX, mouseY);

    if (this.etat == "ecrit") {
      this.minuteur--;
      if (this.minuteur <= 0) {
        this.etat = "efface";
      }
    } else if (this.etat == "efface") {
      if (estTenu == true) {
        // on le retient : il revient doucement
        this.opacite = lerp(this.opacite, 255, 0.1);
        this.derive = lerp(this.derive, 0, 0.1);
        this.tenu++;
        if (this.tenu > 90) {
          this.etat = "garde"; // tenu ~1,5 seconde : on le garde
        }
      } else {
        // le temps l'efface
        this.opacite -= 0.4;
        this.derive += 0.05;
        if (random(1) < 0.3) {
          this.poussieres.push(new Poussiere(this.x + random(this.largeur), this.y - random(this.taille)));
        }
        if (this.opacite <= 0) {
          this.opacite = 0;
          this.isDone = true;
        }
      }
    } else if (this.etat == "garde") {
      this.opacite = lerp(this.opacite, 255, 0.1);
      this.derive = lerp(this.derive, 0, 0.1);
    }

    // la poussière qui s'échappe
    for (let i = 0; i < this.poussieres.length; i++) {
      this.poussieres[i].update();
    }
    for (let i = this.poussieres.length - 1; i >= 0; i--) {
      if (this.poussieres[i].isDone == true) {
        this.poussieres.splice(i, 1);
      }
    }
  }

  // l'envol vers la capsule (à la fin)
  voler() {
    this.x = lerp(this.x, this.cibleX, 0.05);
    this.y = lerp(this.y, this.cibleY, 0.05);
  }

  display() {
    for (let i = 0; i < this.poussieres.length; i++) {
      this.poussieres[i].display();
    }

    textFont("Courier");
    textSize(this.taille);
    textAlign(LEFT, BASELINE);
    noStroke();

    // les mots gardés brillent un peu plus (légèrement dorés)
    if (this.etat == "garde") {
      fill(255, 240, 200, this.opacite);
    } else {
      fill(255, this.opacite);
    }

    // chaque lettre est dessinée seule, pour pouvoir dériver
    for (let i = 0; i < this.texte.length; i++) {
      let lx = this.x + i * this.taille * 0.6;
      let dx = map(noise(this.seed + i, frameCount * 0.01), 0, 1, -1, 1) * this.derive * 3;
      let dy = map(noise(this.seed + i + 100, frameCount * 0.01), 0, 1, -1, 1) * this.derive * 3;
      dy -= this.derive * noise(this.seed + i + 200) * 2; // certaines lettres montent plus vite
      text(this.texte[i], lx + dx, this.y + dy);
    }

    // petit soulignement pendant qu'on le tient
    if (this.etat == "efface" && mouseIsPressed == true && this.estSous(mouseX, mouseY)) {
      stroke(255, 150);
      let progression = map(this.tenu, 0, 90, 0, this.largeur);
      line(this.x, this.y + 6, this.x + progression, this.y + 6);
    }
  }
}

// =====================================================
// Classe Poussiere (sur le modèle de la classe Smoke vue en cours)
// =====================================================

class Poussiere {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speedX = random(-0.5, 0.5);
    this.speedY = random(-1, -0.2);
    this.strength = random(80, 160);
    this.taille = random(1, 2.5);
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
