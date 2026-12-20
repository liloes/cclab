// Project B Prototype — The Nothingness
// 1. Écran noir : le titre "The Nothingness" apparaît au centre, puis disparaît.
// 2. Ensuite, des souvenirs écrits à la main apparaissent progressivement,
//    à des endroits aléatoires, flottent, puis retournent au rien.
// Classes : Souvenir et Particule (voir souvenir.js)

let fichiers = ["souvenir", "a-melody", "a-scent", "home"];
let souvenirs = [];
let titre;
let phase = "titre"; // "titre" puis "souvenirs"

async function setup() {
  createCanvas(windowWidth, windowHeight);

  // le titre : un Souvenir fixe, au centre
  let imgTitre = await loadImage("../assets/titre.png");
  titre = new Souvenir(imgTitre, true);
  titre.minuteur = 60; // il apparaît après ~1 seconde de noir

  // les souvenirs
  for (let nom of fichiers) {
    let img = await loadImage("../assets/" + nom + ".png");
    souvenirs.push(new Souvenir(img));
  }
}

function draw() {
  background(0); // le néant

  if (phase == "titre") {
    titre.update([]);
    titre.display();
    // quand le titre est reparti dans le rien, on passe aux souvenirs
    if (titre.cycles >= 1) {
      phase = "souvenirs";
    }
  } else {
    for (let s of souvenirs) {
      s.update(souvenirs);
      s.display();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
