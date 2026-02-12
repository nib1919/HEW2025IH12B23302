from flask import (
    Flask, render_template, request, abort, redirect,
    url_for, flash, session, jsonify
)
import sqlite3
import datetime
import os
import random

from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from flask_mail import Mail, Message
from flask import request


# =========================================================
#  Flask アプリ設定
# =========================================================
app = Flask(__name__)
app.secret_key = "secret-key"  # セッション用キー（本番では環境変数にする）


# =========================================================
#  Flask-Mail 設定（注文確認メール送信用）
#  ※本番運用ではパスワード等は.env/環境変数で管理推奨
# =========================================================
app.config["MAIL_SERVER"] = "smtp.gmail.com"
app.config["MAIL_PORT"] = 587
app.config["MAIL_USE_TLS"] = True
app.config["MAIL_USERNAME"] = "noywwsabu@gmail.com"
app.config["MAIL_PASSWORD"] = "dhiozismlhyrdvvp"
app.config["MAIL_DEFAULT_SENDER"] = "noywwsabu@gmail.com"

mail = Mail(app)


# =========================================================
#  SQLite DB 設定
# =========================================================
DB_PATH = os.path.join(os.path.dirname(__file__), "ec.db")

UPLOAD_FOLDER = "static/img"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


# ---------------------------------------------------------
#  DB接続（row_factoryつき）
# ---------------------------------------------------------
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ---------------------------------------------------------
#  DB初期化（必要なテーブルが無ければ作成）
# ---------------------------------------------------------
def init_db():
    conn = get_db()

    # カテゴリ
    conn.execute("""
    CREATE TABLE IF NOT EXISTS categories (
        categoryID INTEGER PRIMARY KEY AUTOINCREMENT,
        categoryName TEXT NOT NULL
    )
    """)

    # タグ
    conn.execute("""
    CREATE TABLE IF NOT EXISTS tags (
        tagID INTEGER PRIMARY KEY AUTOINCREMENT,
        tagName TEXT NOT NULL
    )
    """)

    # 商品テーブル
    conn.execute("""
    CREATE TABLE IF NOT EXISTS products (
        pID INTEGER PRIMARY KEY AUTOINCREMENT,
        tagID INTEGER,
        pName TEXT NOT NULL,
        price INTEGER NOT NULL,
        pDescription TEXT,
        country TEXT,
        image TEXT,
        FOREIGN KEY (tagID) REFERENCES tags(tagID)
    )
    """)

    # おすすめ表示テーブル
    conn.execute("""
    CREATE TABLE IF NOT EXISTS recommendations (
        recommendationID INTEGER PRIMARY KEY AUTOINCREMENT,
        productID INTEGER NOT NULL,
        slot INTEGER,
        month TEXT,
        FOREIGN KEY (productID) REFERENCES products(pID)
    )
    """)

    # carts テーブル（カート機能）
    conn.execute("""
    CREATE TABLE IF NOT EXISTS carts (
        cartID INTEGER PRIMARY KEY AUTOINCREMENT,
        userID INTEGER NOT NULL,
        pID INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pID) REFERENCES products(pID)
    )
    """)

    # users テーブル（会員情報）
    conn.execute("""
    CREATE TABLE IF NOT EXISTS users (
        userID INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # orders テーブル（注文情報）
    conn.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        orderID INTEGER PRIMARY KEY AUTOINCREMENT,
        userID INTEGER NOT NULL,
        total INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userID) REFERENCES users(userID)
    )
    """)

    # order_items テーブル（注文商品）
    conn.execute("""
    CREATE TABLE IF NOT EXISTS users (
        userID INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    
    # 既存DB向けのカラム追加（マイページ用）
    user_columns = {
        row["name"] for row in conn.execute("PRAGMA table_info(users)").fetchall()
    }
    if "user_icon" not in user_columns:
        conn.execute(
            "ALTER TABLE users ADD COLUMN user_icon TEXT DEFAULT 'icons-login.png'"
        )

    # if "gacha_count" not in user_columns:
    #     conn.execute("ALTER TABLE users ADD COLUMN gacha_count INTEGER DEFAULT 0")
        
    #     product_columns = {
    #     row["name"] for row in conn.execute("PRAGMA table_info(products)").fetchall()
    # }
    # if "stock" not in product_columns:
    #     conn.execute("ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 0")

    conn.commit()

    conn.close()


# Flask 起動時に DB 初期化
init_db()


# =========================================================
#  ルーティング
# =========================================================

# ---------------------------------------------------------
#  トップページ（おすすめ商品 + 全商品一覧）
# ---------------------------------------------------------
@app.route("/")
def index():
    conn = get_db()
    current_month = datetime.datetime.now().strftime("%Y-%m")

    q = request.args.get("q")

    if q:
        all_products = conn.execute(
            "SELECT * FROM products WHERE pName LIKE ?;",
            (f"%{q}%",)
        ).fetchall()
    else:
        all_products = conn.execute(
            "SELECT * FROM products;"
        ).fetchall()

    sql_rec = """
        SELECT products.*
        FROM recommendations
        JOIN products ON recommendations.productID = products.pID
        WHERE recommendations.month = ?
        ORDER BY recommendations.slot;
    """
    recommended = conn.execute(sql_rec, (current_month,)).fetchall()

    # 🔽 追加：ガチャ残り回数
    gacha_count = 0
    user_id = session.get("user_id")
    if user_id:
        row = conn.execute(
            "SELECT gacha_count FROM users WHERE userID = ?",
            (user_id,)
        ).fetchone()
        if row:
            gacha_count = row["gacha_count"]

    conn.close()

    return render_template(
        "pages/index.html",
        recommended=recommended,
        all_products=all_products,
        q=q,
        gacha_count=gacha_count  # ← 渡す
    )


# ---------------------------------------------------------
#  商品ページ
# ---------------------------------------------------------
@app.route("/product")
def product():
    product_id = request.args.get("id")
    if not product_id:
        abort(404)

    conn = get_db()
    product_row = conn.execute(
        "SELECT * FROM products WHERE pID=?",
        (product_id,)
    ).fetchone()
    conn.close()

    if not product_row:
        abort(404)

    return render_template("pages/product.html", product=product_row)


# ---------------------------------------------------------
#  ミニゲーム（ガチャ画面）
# ---------------------------------------------------------
@app.route("/gacha")
def gacha():
    return render_template("pages/game-gacha.html")

@app.route("/gacha/use", methods=["POST"])
def gacha_use():
    user_id = session.get("user_id")
    if not user_id:
        return {"ok": False, "message": "ログインしてください"}

    conn = get_db()

    row = conn.execute(
        "SELECT gacha_count FROM users WHERE userID = ?",
        (user_id,)
    ).fetchone()

    if not row or row["gacha_count"] <= 0:
        conn.close()
        return {"ok": False, "message": "ガチャ回数がありません"}

    # 🔽 1回消費
    conn.execute(
        "UPDATE users SET gacha_count = gacha_count - 1 WHERE userID = ?",
        (user_id,)
    )
    conn.commit()
    conn.close()

    return {"ok": True}


# ---------------------------------------------------------
#  ガチャ抽選API（フロントから fetch で呼ぶ）
# ---------------------------------------------------------
@app.route("/draw")
def draw():
    rewards = [
        ("ハズレ", 50),
        ("5％引き券", 30),
        ("10％引き券", 20)
    ]

    reward = random.choices(
        [r[0] for r in rewards],
        weights=[r[1] for r in rewards],
        k=1
    )[0]

    return jsonify({"reward": reward})

@app.route("/apply_discount", methods=["POST"])
def apply_discount():
    data = request.get_json()
    coupon = data.get("coupon")
    if coupon:
        # セッションに保存
        session['discount_coupon'] = coupon
    return jsonify({"status": "ok"})


# ---------------------------------------------------------
#  新規登録
# ---------------------------------------------------------
@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name = request.form.get("name")
        phone = request.form.get("phone")
        email = request.form.get("email")
        password = request.form.get("password")

        if not name or not phone or not email or not password:
            flash("すべての項目を入力してください。")
            return redirect(url_for("register"))

        hashed_password = generate_password_hash(password)

        conn = get_db()
        try:
            conn.execute("""
                INSERT INTO users (name, phone, email, password)
                VALUES (?, ?, ?, ?)
            """, (name, phone, email, hashed_password))
            conn.commit()
        except sqlite3.IntegrityError:
            flash("このメールアドレスは既に使用されています。")
            return redirect(url_for("register"))
        finally:
            conn.close()

        flash("登録が完了しました。ログインしてください。")
        return redirect(url_for("login"))

    return render_template("pages/register.html")


# ---------------------------------------------------------
#  ログイン
# ---------------------------------------------------------
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form["email"]
        password = request.form["password"]

        conn = get_db()
        user = conn.execute(
            "SELECT * FROM users WHERE email=?",
            (email,)
        ).fetchone()
        conn.close()

        if user and check_password_hash(user["password"], password):
            session["user_id"] = user["userID"]
            session["user_name"] = user["name"]
            session["user_icon"] = user["user_icon"] or "icons-login.png"
            flash(f"{user['name']}さん、ログインしました。")
            return redirect(url_for("index"))

        flash("メールアドレスかパスワードが間違っています。")
        return redirect(url_for("login"))

    return render_template("pages/login.html")


# ---------------------------------------------------------
#  ログアウト
# ---------------------------------------------------------
@app.route("/logout")
def logout():
    session.clear()
    flash("ログアウトしました。")
    return redirect(url_for("index"))


# ---------------------------------------------------------
#  カートに追加
# ---------------------------------------------------------
@app.route("/cart/add/<int:pID>", methods=["POST"])
def add_to_cart(pID):
    user_id = session.get("user_id")
    if not user_id:
        flash("ログインが必要です。")
        return redirect(url_for("login"))

    quantity = int(request.form.get("quantity", 1))

    conn = get_db()
    existing = conn.execute("""
        SELECT * FROM carts WHERE userID=? AND pID=?
    """, (user_id, pID)).fetchone()

    if existing:
        conn.execute("""
            UPDATE carts SET quantity = quantity + ?
            WHERE cartID=?
        """, (quantity, existing["cartID"]))
    else:
        conn.execute("""
            INSERT INTO carts (userID, pID, quantity)
            VALUES (?, ?, ?)
        """, (user_id, pID, quantity))

    conn.commit()
    conn.close()

    flash("カートに追加しました。")
    return redirect(url_for("cart"))


# ---------------------------------------------------------
#  カートページ
# ---------------------------------------------------------
@app.route("/cart")
def cart():
    user_id = session.get("user_id")
    if not user_id:
        flash("ログインが必要です。")
        return redirect(url_for("login"))

    conn = get_db()
    items = conn.execute("""
        SELECT c.cartID, c.quantity, p.pName, p.price, p.image
        FROM carts c
        JOIN products p ON c.pID = p.pID
        WHERE c.userID = ?
    """, (user_id,)).fetchall()
    conn.close()

    total = sum(item["price"] * item["quantity"] for item in items)

    return render_template("pages/cart.html",
                           items=items,
                           total=total)


# ---------------------------------------------------------
#  カート削除
# ---------------------------------------------------------
@app.route("/cart/delete/<int:cartID>", methods=["POST"])
def delete_cart_item(cartID):
    conn = get_db()
    conn.execute("DELETE FROM carts WHERE cartID=?", (cartID,))
    conn.commit()
    conn.close()
    return redirect(url_for("cart"))


# ---------------------------------------------------------
#  数量変更
# ---------------------------------------------------------
@app.route("/cart/update/<int:cartID>", methods=["POST"])
def update_cart_item(cartID):
    quantity = int(request.form.get("quantity", 1))
    conn = get_db()

    if quantity <= 0:
        conn.execute("DELETE FROM carts WHERE cartID=?", (cartID,))
    else:
        conn.execute("UPDATE carts SET quantity=? WHERE cartID=?",
                     (quantity, cartID))

    conn.commit()
    conn.close()
    return redirect(url_for("cart"))


# ---------------------------------------------------------
#  購入確認ページ
# ---------------------------------------------------------
@app.route("/checkout")
def checkout():
    user_id = session.get("user_id")
    if not user_id:
        flash("ログインしてください。")
        return redirect(url_for("login"))

    conn = get_db()
    items = conn.execute("""
        SELECT c.pID, c.quantity, p.pName, p.price
        FROM carts c
        JOIN products p ON c.pID = p.pID
        WHERE c.userID = ?
    """, (user_id,)).fetchall()
    conn.close()

    total = sum(item["quantity"] * item["price"] for item in items)

    # セッションの割引券をチェック
    discount = 0
    coupon = session.get("discount_coupon")
    if coupon == "10%引き券":
        discount = total * 0.10
    elif coupon == "5%引き券":
        discount = total * 0.05

    total_after_discount = total - discount

    return render_template(
        "pages/checkout.html",
        items=items,
        total=total_after_discount,
        discount=discount,
        coupon=coupon
    )


# ---------------------------------------------------------
#  配送について / 返金について / お問い合わせ
#  ※URLが /templates/pages/... になっていたので、普通のルートに修正
# ---------------------------------------------------------
@app.route("/information/about_delivery")
def about_delivery():
    return render_template("pages/information/about_delivery.html")

@app.route("/information/refund")
def refund():
    return render_template("pages/information/refund.html")

@app.route("/information/info")
def info():
    return render_template("pages/information/info.html")

@app.route("/information/privacy_policy")
def privacy_policy():
    return render_template("pages/information/privacy_policy.html")

@app.route("/information/terms_of_service")
def terms_of_service():
    return render_template("pages/information/terms_of_service.html")

@app.route("/information/site_overview")
def site_overview():
    return render_template("pages/information/site_overview.html")


# ---------------------------------------------------------
#  マイページ
# ---------------------------------------------------------
@app.route("/mypage", methods=["GET", "POST"])
def mypage():
    user_id = session.get("user_id")
    if not user_id:
        flash("ログインが必要です。")
        return redirect(url_for("login"))

    icon_choices = [
        "icons-login.png",
        "icons-signin.png",
        "icons-cart.png",
        "icons-game.png",
        "icons-info.png",
        "icons-fav.png",
    ]

    conn = get_db()

    if request.method == "POST":
        selected_icon = request.form.get("user_icon")
        if selected_icon not in icon_choices:
            flash("アイコンを選択してください。")
            conn.close()
            return redirect(url_for("mypage"))

        conn.execute(
            "UPDATE users SET user_icon = ? WHERE userID = ?",
            (selected_icon, user_id)
        )
        conn.commit()
        session["user_icon"] = selected_icon
        flash("アイコンを更新しました。")

    user = conn.execute(
        "SELECT userID, name, phone, email, created_at, user_icon FROM users WHERE userID = ?",
        (user_id,)
    ).fetchone()
    order_count = conn.execute(
        "SELECT COUNT(*) AS cnt FROM orders WHERE userID = ?",
        (user_id,)
    ).fetchone()["cnt"]
    conn.close()

    return render_template(
        "pages/mypage.html",
        user=user,
        order_count=order_count,
        icon_choices=icon_choices,
    )


# ---------------------------------------------------------
#  購入確定（注文登録＋メール送信）
# ---------------------------------------------------------
@app.route("/checkout/confirm", methods=["POST"])
def checkout_confirm():
    user_id = session.get("user_id")
    if not user_id:
        flash("ログインしてください。")
        return redirect(url_for("login"))

    conn = get_db()

    cart_items = conn.execute("""
        SELECT c.pID, c.quantity, p.price, p.pName, p.stock
        FROM carts c
        JOIN products p ON c.pID = p.pID
        WHERE c.userID = ?
    """, (user_id,)).fetchall()

    if not cart_items:
        flash("カートに商品が入っていません。")
        conn.close()
        return redirect(url_for("cart"))

    # ===== 在庫チェック（最重要）=====
    for item in cart_items:
        if item["quantity"] > item["stock"]:
            conn.close()
            flash(f"{item['pName']} の在庫が不足しています（残り {item['stock']} 個）")
            return redirect(url_for("cart"))

    # 割引券確認
    discount_coupon = session.pop("discount_coupon", None)
    total = sum(item["quantity"] * item["price"] for item in cart_items)

    if discount_coupon == "10%引き券":
        total = int(total * 0.9)
    elif discount_coupon == "5%引き券":
        total = int(total * 0.95)

    # ===== ガチャ回数付与 =====
    bonus = total // 5000
    if bonus > 0:
        conn.execute(
            "UPDATE users SET gacha_count = gacha_count + ? WHERE userID = ?",
            (bonus, user_id)
        )

    # ===== 注文登録 =====
    cursor = conn.execute("""
        INSERT INTO orders (userID, total)
        VALUES (?, ?)
    """, (user_id, total))
    order_id = cursor.lastrowid

    # ===== 注文明細 + 在庫減算 =====
    for item in cart_items:
        conn.execute("""
            INSERT INTO order_items (orderID, pID, quantity, price)
            VALUES (?, ?, ?, ?)
        """, (order_id, item["pID"], item["quantity"], item["price"]))

        # 🔽 在庫を減らす
        conn.execute("""
            UPDATE products
            SET stock = stock - ?
            WHERE pID = ?
        """, (item["quantity"], item["pID"]))

    # カート削除
    conn.execute("DELETE FROM carts WHERE userID = ?", (user_id,))
    conn.commit()

    # ===== メール送信 =====
    user_email_row = conn.execute(
        "SELECT email FROM users WHERE userID = ?",
        (user_id,)
    ).fetchone()
    conn.close()

    user_email = user_email_row["email"] if user_email_row else None

    rows = ""
    for item in cart_items:
        rows += f"""
        <tr>
            <td>{item['pName']}</td>
            <td style='text-align:center'>{item['quantity']}</td>
            <td style='text-align:right'>¥{item['price'] * item['quantity']}</td>
        </tr>
        """

    html_body = f"""
    <h2>ご注文ありがとうございます</h2>
    <p>注文ID: {order_id}</p>
    <table border="1" cellpadding="5" style="border-collapse: collapse;">
        <tr><th>商品名</th><th>数量</th><th>価格</th></tr>
        {rows}
    </table>
    <p>合計: <strong>¥{total}</strong></p>
    """

    if user_email:
        msg = Message(
            subject="ご注文ありがとうございます",
            recipients=[user_email],
            html=html_body
        )
        mail.send(msg)

    return redirect(url_for("order_complete", order_id=order_id, total=total))


# ---------------------------------------------------------
#  注文完了ページ
# ---------------------------------------------------------
@app.route("/order/complete/<int:order_id>")
def order_complete(order_id):
    total = request.args.get("total")
    return render_template("pages/order_complete.html",
                           order_id=order_id,
                           total=total)

# ---------------------------------------------------------
#  管理：商品一覧
# ---------------------------------------------------------
@app.route("/admin/stock", methods=["GET", "POST"])
def admin_stock():
    conn = get_db()

    # 在庫更新処理
    if request.method == "POST":
        pID = request.form.get("pID")
        stock = request.form.get("stock")

        if pID is not None and stock is not None:
            conn.execute(
                "UPDATE products SET stock = ? WHERE pID = ?",
                (int(stock), int(pID))
            )
            conn.commit()

    # 商品一覧取得
    products = conn.execute("""
        SELECT pID, pName, price, stock
        FROM products
        ORDER BY pID
    """).fetchall()

    conn.close()
    return render_template("pages/admin_stock.html", products=products)



# ---------------------------------------------------------
#  管理：商品追加
# ---------------------------------------------------------
def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/products/add", methods=["GET", "POST"])
def add_product():
    conn = get_db()
    if request.method == "POST":
        tagID = request.form.get("tagID")
        pName = request.form["pName"]
        price = request.form["price"]
        pDescription = request.form["pDescription"]
        country = request.form["country"]

        image_file = request.files.get("image")
        if image_file and allowed_file(image_file.filename):
            filename = secure_filename(image_file.filename)
            save_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
            image_file.save(save_path)
        else:
            filename = None

        conn.execute("""
            INSERT INTO products (tagID, pName, price, pDescription, country, image)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (tagID, pName, price, pDescription, country, filename))

        conn.commit()
        conn.close()
        return redirect(url_for("add_product"))

    tags = conn.execute("SELECT * FROM tags").fetchall()
    conn.close()

    return render_template("pages/add_product.html", tags=tags)


# ---------------------------------------------------------
#  管理：商品編集
# ---------------------------------------------------------
@app.route("/products/edit/<int:pID>", methods=["GET", "POST"])
def edit_product(pID):
    conn = get_db()
    product_row = conn.execute(
        "SELECT * FROM products WHERE pID=?",
        (pID,)
    ).fetchone()

    if request.method == "POST":
        tagID = request.form["tagID"]
        pName = request.form["pName"]
        price = request.form["price"]
        pDescription = request.form["pDescription"]
        country = request.form["country"]
        image = request.form["image"]

        conn.execute("""
            UPDATE products
            SET tagID=?, pName=?, price=?, pDescription=?, country=?, image=?
            WHERE pID=?
        """, (tagID, pName, price, pDescription, country, image, pID))

        conn.commit()
        conn.close()
        return redirect(url_for("product_list"))

    tags = conn.execute("SELECT * FROM tags").fetchall()
    conn.close()

    return render_template("pages/edit_product.html",
                           product=product_row,
                           tags=tags)


# ---------------------------------------------------------
#  管理：商品削除
# ---------------------------------------------------------
@app.route("/products/delete/<int:pID>", methods=["POST"])
def delete_product(pID):
    conn = get_db()
    conn.execute("DELETE FROM products WHERE pID=?", (pID,))
    conn.commit()
    conn.close()
    return redirect(url_for("admin_stock"))

# ---------------------------------------------------------
#  検索API
# ---------------------------------------------------------
@app.route("/search")
def search_page():
    return render_template("pages/search.html")


@app.route("/api/search")
def search():
    keyword = request.args.get("keyword", "").strip()
    print("keyword:", keyword)

    conn = get_db()
    conn.row_factory = sqlite3.Row

    rows = conn.execute(
        "SELECT pName, price FROM products WHERE pName LIKE ?",
        (f"%{keyword}%",)
    ).fetchall()

    conn.close()
    print("rows:", rows)

    return jsonify([
        {"name": row["pName"], "price": row["price"]}
        for row in rows
    ])


# ミニゲーム入口
@app.route("/game")
def game():
    return render_template("pages/game.html")

# じゃんけん
@app.route("/janken")
def janken():
    return render_template("pages/game-janken.html")


# =========================================================
#  アプリ起動
# =========================================================
if __name__ == "__main__":
    app.run(debug=True)