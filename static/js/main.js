/* ==========================================================
   1. ハンバーガーメニュー
   ----------------------------------------------------------
   メニューボタンを押すとドロップダウンが開閉する。
   画面のどこかをクリックすると閉じる。
========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menuBtn');
  const dropdown = document.getElementById('dropdownMenu');

  if (!menuBtn || !dropdown) return;

  // 菜单按钮点击
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // 防止立刻被 document click 关掉
    dropdown.classList.toggle('is-open');
  });

  // 点击 dropdown 内部，不关闭
  dropdown.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // 点击空白处关闭
  document.addEventListener('click', () => {
    dropdown.classList.remove('is-open');
  });
});

/* ==========================================================
   2. 無限カルーセル（50vw × 3枚 × 2セット）
   ----------------------------------------------------------
   ・CSS の animation を使って横にスライド
   ・バナー上にマウスを乗せるとスライドが一時停止
========================================================== */

const track = document.querySelector('.banner-track');
const area = document.querySelector('.banner-area');

if (track && area) {
  area.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });
  area.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
}

/* ==========================================================
   ※ 注意：
   このカルーセルは CSS の keyframes（slide）で
   アニメーションしているため、
   JavaScript 側では速度や遷移を直接制御していない。

   速度を変更したい場合は style.css 内の:

      animation: slide 20s linear infinite;

   の "20s" を変更すること。
========================================================== */

/* ==========================================================
   3. 検索候補の自動表示
   ----------------------------------------------------------
   検索ボックスに入力した文字列に応じて
   検索候補を自動表示する。
========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const keywordInput = document.getElementById('keyword');
  const searchBtn = document.getElementById('searchBtn');
  const list = document.getElementById('productList');

  if (!keywordInput || !searchBtn || !list) return;

  keywordInput.addEventListener('input', search);
  searchBtn.addEventListener('click', search);

  function search() {
    const keyword = keywordInput.value.trim();

    // キーワードが空の場合は結果をクリア
    if (keyword === '') {
      list.innerHTML = '';
      return;
    }

    fetch(`/api/search?keyword=${encodeURIComponent(keyword)}`)
      .then((res) => res.json())
      .then((products) => {
        list.innerHTML = '';

        if (products.length === 0) {
          list.innerHTML = '<p>商品が見つかりません</p>';
          return;
        }

        products.forEach((product) => {
          list.innerHTML += `
            <div class="product">
              <h3>${product.name}</h3>
              <p>価格: ${product.price}円</p>
            </div>
          `;
        });
      })
      .catch((error) => {
        console.error('検索エラー:', error);
        list.innerHTML = '<p>検索中にエラーが発生しました</p>';
      });
  }
});
