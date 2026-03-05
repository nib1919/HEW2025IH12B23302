Cannot read properties of null

-- テーブル作成 ---------------------------------
-- カテゴリ
CREATE TABLE categories (
    categoryID INTEGER PRIMARY KEY AUTOINCREMENT,
    categoryName TEXT NOT NULL
);
  
-- タグ
CREATE TABLE tags (
    tagID INTEGER PRIMARY KEY AUTOINCREMENT,
    tagName TEXT NOT NULL
);
 
-- プロダクト
CREATE TABLE products (
    pID INTEGER PRIMARY KEY AUTOINCREMENT,
    tagID INTEGER,
    pName TEXT NOT NULL,
    price INTEGER NOT NULL,
    pDescription TEXT,
    country TEXT,
    image TEXT,
    FOREIGN KEY (tagID) REFERENCES tags(tagID)
);

-- ユーザーテーブル
CREATE TABLE IF NOT EXISTS users (
    userID INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

-- カートテーブル
CREATE TABLE IF NOT EXISTS carts (
    cartID INTEGER PRIMARY KEY AUTOINCREMENT,
    userID INTEGER NOT NULL,
    pID INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userID) REFERENCES users(userID),
    FOREIGN KEY (pID) REFERENCES products(pID)
);

-- 検索機能 --
WHERE name LIKE '%検索ワード%'
WHERE category = ? AND name LIKE ?
ORDER BY price ASC
WHERE name LIKE ? OR description LIKE ?



-- サンプルレコード
INSERT INTO products (tagID, pName, price, pDescription, country, image)
VALUES
(1, 'うまい棒チーズ味　30本', 388, '日本を代表する駄菓子。コーンポタージュ味のサクサクスナック。', 'Japan', 'umaibo_cheese.webp'),
(1, 'ベビースターラーメン', 29, '「ラーメンをそのまま食べる」という発想から生まれた、味付けフライ麺風のスナック菓子', 'Japan', 'babystar_ramen.webp'),
(1, '江戸駄菓子ふ菓子　8本', 270, '小麦粉の香り豊かに焼き上げた麩に、含蜜糖、黒砂糖、砂糖を使用したふ菓子。', 'Japan', 'Edodagasi_Fugashi.webp');

-- おすすめ
INSERT INTO recommendations (productID, slot, month)
VALUES
(1, 1, '2025-12'),
(2, 2, '2025-12'),
(3, 3, '2025-12');


-- update
UPDATE products
SET pDescription =
'「うまい棒 チーズ味」は、子どもから大人まで幅広く愛される定番の駄菓子です。
濃厚でコクのあるチーズの風味がふわっと広がり、一口食べるとクセになる人気商品。
サクサクとした軽い食感で、おやつにも小腹満たしにもぴったりです。
30本セットなので、シェアにもまとめ買いにも便利なサイズとなっています。'
WHERE pID = 1;

ALTER TABLE users ADD COLUMN gacha_count INTEGER DEFAULT 0;

pip install Flask Flask-Mail Werkzeug MarkupSafe
