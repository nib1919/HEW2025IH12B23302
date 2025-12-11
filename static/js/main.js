// const userMenu = document.getElementById("userMenu");
// const trigger = document.querySelector(".hamburger");

// trigger.addEventListener("click", () => {
//   userMenu.style.display = 
//     userMenu.style.display === "flex" ? "none" : "flex";
// });

const menuBtn = document.getElementById("menuBtn");
const dropdown = document.getElementById("dropdownMenu");

menuBtn.addEventListener("click", () => {

const wrapper = document.querySelector(".banner-wrapper");
let slides = document.querySelectorAll(".banner");

// 複製して無限ループを実現（前後に clone）
const firstClone = slides[0].cloneNode(true);
const lastClone = slides[slides.length - 1].cloneNode(true);

wrapper.appendChild(firstClone);
wrapper.insertBefore(lastClone, slides[0]);

// clone 後に再取得
slides = document.querySelectorAll(".banner");

let index = 1;  // 最初は clone 後の「本物1枚目」位置
const slideWidth = 62; // 60vw + margin の合計

wrapper.style.transform = `translateX(-${index * slideWidth}vw)`;


/* ----- ナビゲーション点（ドット） ----- */

const dotsContainer = document.querySelector(".banner-dots");
const realSlideCount = slides.length - 2; // クローン抜きの枚数

for (let i = 0; i < realSlideCount; i++) {
  const dot = document.createElement("span");
  dot.classList.add("dot");
  if (i === 0) dot.classList.add("active");
  dotsContainer.appendChild(dot);
}

const dots = document.querySelectorAll(".dot");

function updateDots() {
  dots.forEach(dot => dot.classList.remove("active"));
  dots[(index - 1 + realSlideCount) % realSlideCount].classList.add("active");
}


/* ----- 自動スライド ----- */

function slide() {
  index++;
  wrapper.style.transition = "transform 0.6s ease";
  wrapper.style.transform = `translateX(-${index * slideWidth}vw)`;

  updateDots();
}

let interval = setInterval(slide, 2000);


/* ----- 無限ループの切替処理 ----- */
wrapper.addEventListener("transitionend", () => {
  if (slides[index].isSameNode(firstClone)) {
    wrapper.style.transition = "none";
    index = 1; // 最初の本物へ
    wrapper.style.transform = `translateX(-${index * slideWidth}vw)`;
  }

  if (slides[index].isSameNode(lastClone)) {
    wrapper.style.transition = "none";
    index = realSlideCount; // 最後の本物へ
    wrapper.style.transform = `translateX(-${index * slideWidth}vw)`;
  }
});


/* ----- ドットクリックで移動 ----- */
dots.forEach((dot, i) => {
  dot.addEventListener("click", () => {
    index = i + 1;
    wrapper.style.transition = "transform 0.6s ease";
    wrapper.style.transform = `translateX(-${index * slideWidth}vw)`;
    updateDots();

    clearInterval(interval);
    interval = setInterval(slide, 2000);
  });
    dropdown.style.display = 
        dropdown.style.display === "flex" ? "none" : "flex";
});


document.addEventListener("click", (e) => {
    if (!menuBtn.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.style.display = "none";
    }
});
