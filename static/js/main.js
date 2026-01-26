/* ==========================================================
   1. ハンバーガーメニュー
   ----------------------------------------------------------
   メニューボタンを押すとドロップダウンが開閉する。
   画面のどこかをクリックすると閉じる。
========================================================== */

const menuBtn = document.getElementById("menuBtn");
const dropdown = document.getElementById("dropdownMenu");

menuBtn.addEventListener("click", () => {
  dropdown.style.display =
    dropdown.style.display === "flex" ? "none" : "flex";
});

document.addEventListener("click", (e) => {
  if (!menuBtn.contains(e.target) && !dropdown.contains(e.target)) {
    dropdown.style.display = "none";
  }
});


/* ==========================================================
   2. 無限カルーセル（50vw × 3枚 × 2セット）
   ----------------------------------------------------------
   ・CSS の animation を使って横にスライド
   ・バナー上にマウスを乗せるとスライドが一時停止
========================================================== */

const carousel = document.getElementById("carousel");

/* --- ホバーでスライド停止 --- */
carousel.addEventListener("mouseenter", () => {
  carousel.style.animationPlayState = "paused";
});

/* --- ホバー解除で再開 --- */
carousel.addEventListener("mouseleave", () => {
  carousel.style.animationPlayState = "running";
});


/* ==========================================================
   ※ 注意：
   このカルーセルは CSS の keyframes（slide）で
   アニメーションしているため、
   JavaScript 側では速度や遷移を直接制御していない。

   速度を変更したい場合は style.css 内の:

      animation: slide 20s linear infinite;

   の "20s" を変更すること。
========================================================== */