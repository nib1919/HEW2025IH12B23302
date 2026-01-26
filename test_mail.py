#!/usr/bin/env python
# -*- coding: utf-8 -*-
import os
import sys
from dotenv import load_dotenv

# .env を読み込み
load_dotenv()

print("=== Gmail 接続テスト ===\n")

# 環境変数を確認
mail_username = os.getenv('MAIL_USERNAME')
mail_password = os.getenv('MAIL_PASSWORD')
mail_server = os.getenv('MAIL_SERVER')
mail_port = int(os.getenv('MAIL_PORT', '587'))

print(f"メールサーバー: {mail_server}")
print(f"ポート: {mail_port}")
print(f"ユーザー名: {mail_username}")
print(f"パスワード長: {len(mail_password) if mail_password else 0} 文字\n")

# SMTP 接続テスト
import smtplib
import ssl

try:
    print("SMTP サーバーに接続中 (ポート 465, SSL)...")
    context = ssl.create_default_context()
    server = smtplib.SMTP_SSL(mail_server, mail_port, context=context, timeout=10)
    print("✓ 接続成功")
    
    print("ログインを試みています...")
    server.login(mail_username, mail_password)
    print("✓ ログイン成功")
    
    server.quit()
    print("\n✓ メール送信は正常に機能するはずです！")
    
except smtplib.SMTPAuthenticationError:
    print("\n✗ エラー: 認証失敗")
    print("  - ユーザー名とパスワードを確認してください")
    print("  - Googleアプリパスワードを使用していますか？")
    sys.exit(1)
    
except smtplib.SMTPException as e:
    print(f"\n✗ SMTP エラー: {e}")
    sys.exit(1)
    
except Exception as e:
    print(f"\n✗ 予期しないエラー: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
