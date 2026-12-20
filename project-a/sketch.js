/*
Template for IMA's Creative Coding Lab 

Project A: Generative Creatures
CCLaboratories Biodiversity Atlas 
*/

let x;
let y;
let R = 100;
let vNumber = 200;
let smoothness = 0.5;
let growSpeed = 0.3;
let shrinkSpeed = 2;

function setup() {
  createCanvas(800, 500);
}

function draw() {
  background(0);

  let d = dist(mouseX, mouseY, width / 2, height / 2);

  if (d < R) {
    R = R - shrinkSpeed;
  } else {
    R = R + growSpeed;
  }

  R = constrain(R, 20, 600);

  noStroke();

  drawBlob(width / 2, height / 2, R);
  drawLight(mouseX, mouseY);
}

function drawBlob(cx, cy, size) {
  push();
  fill(230);
  translate(cx, cy);
  rotate(sin(frameCount * 0.01));

  beginShape();

  let breath = sin(frameCount * 0.05) * 10;

  for (let i = 0; i < TWO_PI; i += TWO_PI / vNumber) {
    let offset = noise(
      smoothness * sin(i),
      smoothness * cos(i),
      frameCount * 0.01
    );

    offset = map(offset, 0, 1, -size * 0.2, size * 0.2);

    let radius = size + offset + breath;

    x = radius * cos(i);
    y = radius * sin(i);

    splineVertex(x, y);
  }

  endShape(CLOSE);
  pop();
}

function drawLight(lx, ly) {
  noStroke();

  // Outer glow
  fill(255, 240, 180, 30);
  circle(lx, ly, 80);

  // Middle glow
  fill(255, 240, 180, 80);
  circle(lx, ly, 45);

  // Bright center
  fill(255, 240, 180, 220);
  circle(lx, ly, 15);
}
