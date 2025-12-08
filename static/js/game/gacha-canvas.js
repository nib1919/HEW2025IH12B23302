/* ============================================================
   GACHA MACHINE — HTML5 CANVAS VERSION (with debug)
   ============================================================ */

const startBtn = document.getElementById("gacha-start");
startBtn.addEventListener("click", () => {
    console.log("Button clicked.");
    if (!game.busy) startGacha();
});


// Canvas
const canvas = document.getElementById("gacha-canvas");
const ctx = canvas.getContext("2d");

// Debug — verify canvas is alive
console.log("Canvas JS loaded.");
ctx.fillStyle = "rgba(255,0,0,0.5)";
ctx.fillRect(0, 0, 120, 120);

// Load asset paths from HTML
const assets = document.getElementById("gacha-assets");

const imgMachine = new Image();
const imgCoin = new Image();

// Capsule image objects (string paths)
const imgCapsules = {
  blue: assets.dataset.blue,
  red: assets.dataset.red,
  green: assets.dataset.green,
  gold: assets.dataset.gold
};

// Assign src + debug logs for machine
imgMachine.onload = () => console.log("Machine LOADED:", imgMachine.src);
imgMachine.onerror = () => console.log("Machine FAIL:", imgMachine.src);
imgMachine.src = assets.dataset.machine;

// Assign src + debug logs for coin
imgCoin.onload = () => console.log("Coin LOADED:", imgCoin.src);
imgCoin.onerror = () => console.log("Coin FAIL:", imgCoin.src);
imgCoin.src = assets.dataset.coin;

// Debug load test for capsule images
Object.values(imgCapsules).forEach(src => {
  const testImg = new Image();
  testImg.onload = () => console.log("Capsule LOADED:", src);
  testImg.onerror = () => console.log("Capsule FAIL:", src);
  testImg.src = src;
});

// Sounds
const bgm = document.getElementById("bgm");
const sfxInsert = document.getElementById("sfx-insert");
const sfxDrop = document.getElementById("sfx-drop");
const sfxRare = document.getElementById("sfx-rare");

// Start BGM after first click
document.body.addEventListener("click", () => {
  bgm.volume = 0.3;
  bgm.play();
}, { once: true });

/* ============================================================
   GAME STATE
   ============================================================ */
let game = {
  coinY: -200,
  droppingCoin: false,
  capsule: null,
  busy: false
};

/* ============================================================
   CAPSULE CLASS
   ============================================================ */
class Capsule {
  constructor(src, rare = false) {
    this.img = new Image();
    this.img.src = src;

    this.x = canvas.width / 2 - 25;
    this.y = 420;
    this.vx = 4;
    this.vy = 1;
    this.angle = 0;
    this.rare = rare;
    this.opened = false;

    this.img.onload = () => console.log("Capsule instance loaded:", src);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.angle += 0.15;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x + 25, this.y + 25);
    ctx.rotate(this.angle);
    ctx.drawImage(this.img, -25, -25, 50, 50);
    ctx.restore();
  }
}

/* ============================================================
   MAIN LOOP
   ============================================================ */
function loop() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Debug red square to confirm drawing
  ctx.fillStyle = "rgba(255,0,0,0.2)";
  ctx.fillRect(0, 0, 120, 120);

  // Draw machine
  ctx.drawImage(imgMachine, 60, 0, 360, 500);

  // Draw coin
  ctx.drawImage(imgCoin, canvas.width/2 - 20, game.coinY, 40, 40);

  // Coin animation
  if (game.droppingCoin) {
    game.coinY += 4;

    if (game.coinY >= 250) {
      console.log("Coin drop finished → spawning capsule");
      game.droppingCoin = false;
      spawnCapsule();
    }
  }

  // Capsule animation
  if (game.capsule) {
    game.capsule.update();
    game.capsule.draw();

    if (!game.capsule.opened && game.capsule.y > 560) {
      console.log("Capsule auto-open triggered");
      openCapsule();
    }
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

/* ============================================================
   CLICK TO START
   ============================================================ */
canvas.addEventListener("click", () => {
  console.log("Canvas clicked.");
  if (game.busy) return;
  startGacha();
});

/* ============================================================
   GAME LOGIC
   ============================================================ */
function startGacha() {
  console.log("Starting gacha…");

  game.busy = true;
  game.coinY = -200;
  game.droppingCoin = true;

  sfxInsert.play();
}

function spawnCapsule() {
  const isRare = Math.random() < 0.2;
  const imgSrc = isRare ? imgCapsules.gold : normalCapsule();

  console.log("Spawning capsule:", imgSrc, "Rare:", isRare);

  game.capsule = new Capsule(imgSrc, isRare);
  isRare ? sfxRare.play() : sfxDrop.play();
}

function normalCapsule() {
  const arr = [imgCapsules.blue, imgCapsules.red, imgCapsules.green];
  const selected = arr[Math.floor(Math.random() * arr.length)];
  console.log("Normal capsule selected:", selected);
  return selected;
}

function openCapsule() {
  if (!game.capsule || game.capsule.opened) return;

  console.log("Opening capsule… rare:", game.capsule.rare);
  game.capsule.opened = true;

  const rewards = ["a", "b", "c", "d"];
  const item = rewards[Math.floor(Math.random() * rewards.length)];

  alert(game.capsule.rare
    ? `🌟レアアイテム(${item})GET！🌟`
    : `カプセルを開けました！（${item}）`
  );

  game.capsule = null;
  game.busy = false;
}
