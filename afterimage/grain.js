class Grain {
  constructor(x, y, taille) {
    this.x = x;
    this.y = y;
    this.taille = taille;
    this.speedX = random(-0.5, 0.5);
    this.speedY = random(-2, -0.3);
    this.strength = random(150, 255);
    this.seed = random(1000);
    this.isDone = false;
  }

  update() {
    this.x += this.speedX + map(noise(this.seed, frameCount * 0.01), 0, 1, -1, 1);
    this.y += this.speedY;
    this.strength -= 1.5;
    if (this.strength <= 0) {
      this.isDone = true;
    }
  }

  display() {
    noStroke();
    fill(255, this.strength);
    circle(this.x, this.y, this.taille);
  }
}
