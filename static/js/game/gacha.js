// =========================
//  パス（Flask → JS）取得
// =========================
const pathData = document.getElementById("gacha-path").dataset;

const capsuleImages = [
  pathData.blue,
  pathData.red,
  pathData.green,
  pathData.gold
];

// =========================
//  サウンド取得
// =========================
const bgm = document.getElementById("bgm");
const sfxInsert = document.getElementById("sfx-insert");
const sfxDrop = document.getElementById("sfx-drop");
const sfxRare = document.getElementById("sfx-rare");

// =========================
//  要素
// =========================
const coin = document.getElementById("coin");
const outlet = document.getElementById("outlet");
const insertBtn = document.getElementById("insertBtn");

// =========================
//  状態管理
// =========================
let isBusy = false;

// =========================
//  BGM 初期設定
// =========================
bgm.volume = 0.25;

bgm.play().catch(() => {
  document.body.addEventListener("click", () => {
    bgm.play();
  }, { once: true });
});

// =========================
//  イベント登録
// =========================
insertBtn.addEventListener("click", startGacha);

function startGacha() {
  if (isBusy) return;
  isBusy = true;

  sfxInsert.play();

  coin.style.opacity = "1";
  coin.style.top = "100px";

  setTimeout(() => {
    coin.style.opacity = "0";
    coin.style.top = "-100px";
    dropCapsule();
  }, 800);
}

function dropCapsule() {
  const isRare = Math.random() < 0.2;

  const imgSrc = isRare
    ? pathData.gold
    : capsuleImages[Math.floor(Math.random() * 3)];

  const capsule = document.createElement("img");
  capsule.src = imgSrc;
  capsule.className = "capsule";
  outlet.appendChild(capsule);

  if (isRare) sfxRare.play();
  else sfxDrop.play();

  setTimeout(() => {
    capsule.style.transform =
      "translateX(100px) translateY(30px) rotate(720deg)";
  }, 100);

  let opened = false;
  capsule.addEventListener("click", () => {
    if (!opened) {
      opened = true;
      openCapsule(capsule, isRare);
    }
  });

  setTimeout(() => {
    if (!opened) openCapsule(capsule, isRare);
  }, 3000);
}

function openCapsule(capsule, isRare) {
  capsule.style.transition = "transform 0.5s ease";
  capsule.style.transform += " scale(0)";

  setTimeout(() => capsule.remove(), 600);

  const textList = ["a", "b", "c", "d"];
  const text = textList[Math.floor(Math.random() * textList.length)];

  alert(
    isRare
      ? `🌟レアアイテム(${text})GET！🌟`
      : `カプセルを開けました！（${text}）`
  );

  isBusy = false;
}