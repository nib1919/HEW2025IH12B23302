import sqlite3

conn = sqlite3.connect('ec.db')
conn.row_factory = sqlite3.Row

# 「うまい棒」で検索
keyword = 'うまい棒'
rows = conn.execute('SELECT pID, pName, price FROM products WHERE pName LIKE ?', (f'%{keyword}%',)).fetchall()
print(f'「{keyword}」での検索結果: {len(rows)}件')
for row in rows:
    print(f'  ID:{row["pID"]} - {row["pName"]} ¥{row["price"]}')

# 「サチマ」で検索
keyword = 'サチマ'
rows = conn.execute('SELECT pID, pName, price FROM products WHERE pName LIKE ?', (f'%{keyword}%',)).fetchall()
print(f'\n「{keyword}」での検索結果: {len(rows)}件')
for row in rows:
    print(f'  ID:{row["pID"]} - {row["pName"]} ¥{row["price"]}')

conn.close()
