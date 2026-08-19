# セットアップガイド

このガイドでは、ヒグマ見守りアプリ（Bear Alert Sapporo）の開発環境をセットアップする手順を説明します。

## 前提条件

以下のソフトウェアがインストールされている必要があります：

- Node.js (v16以上)
- npm (v8以上)
- PostgreSQL (v12以上)
- Git

## 1. リポジトリのクローン

```bash
git clone <repository-url>
cd bear-alert-sapporo
```

## 2. PostgreSQLデータベースのセットアップ

### Windows

1. PostgreSQLをインストール（https://www.postgresql.org/download/windows/）

2. PostgreSQL Command Prompt（psql）を開く

3. データベースを作成：

```sql
CREATE DATABASE bear_alert;
CREATE USER bear_admin WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE bear_alert TO bear_admin;
```

### macOS / Linux

```bash
# PostgreSQLをインストール
brew install postgresql  # macOS
sudo apt install postgresql  # Ubuntu/Debian

# PostgreSQLサービスを開始
brew services start postgresql  # macOS
sudo service postgresql start  # Linux

# データベースを作成
psql postgres
```

```sql
CREATE DATABASE bear_alert;
CREATE USER bear_admin WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE bear_alert TO bear_admin;
\q
```

## 3. 環境変数の設定

ルートディレクトリに `.env` ファイルを作成：

```bash
cp .env.example .env
```

`.env` ファイルを編集して、必要な情報を入力：

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bear_alert
DB_USER=bear_admin
DB_PASSWORD=your_password

# JWT Secret (ランダムな文字列を生成してください)
JWT_SECRET=your_very_secure_random_string_here

# Google Maps API Key (取得方法は下記参照)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# CORS
CLIENT_URL=http://localhost:3000
```

## 4. Google Maps API Keyの取得（オプション）

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成
3. 「APIとサービス」→「認証情報」→「認証情報を作成」→「APIキー」
4. Maps JavaScript APIを有効化
5. 取得したAPIキーを `.env` ファイルに設定

**注意:** 本アプリでは地図表示にLeaflet（OpenStreetMap）を使用しているため、Google Maps APIは必須ではありません。

## 5. 依存関係のインストール

### すべてのパッケージを一括インストール

```bash
npm run install-all
```

### または個別にインストール

```bash
# バックエンドの依存関係
npm install

# フロントエンドの依存関係
cd client
npm install
cd ..
```

## 6. データベースの初期化

アプリを初回起動すると、Sequelizeが自動的にテーブルを作成します。

```bash
npm run server
```

ログに「Database synchronized」と表示されれば成功です。

## 7. アプリケーションの起動

### 開発モード（推奨）

バックエンドとフロントエンドを同時に起動：

```bash
npm run dev
```

### 個別に起動

#### バックエンドのみ

```bash
npm run server
```

#### フロントエンドのみ

```bash
npm run client
```

## 8. アクセス確認

ブラウザで以下のURLにアクセス：

- **フロントエンド**: http://localhost:3000
- **バックエンドAPI**: http://localhost:5000
- **ヘルスチェック**: http://localhost:5000/api/health

## 9. 初期アカウントの作成

1. http://localhost:3000/register にアクセス
2. 以下の情報を入力して登録：
   - お名前: テストユーザー
   - メールアドレス: test@example.com
   - パスワード: test123456

## トラブルシューティング

### ポートが既に使用されている

**エラー**: `Error: listen EADDRINUSE: address already in use :::5000`

**解決策**:
```bash
# Windowsの場合
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linuxの場合
lsof -ti:5000 | xargs kill
```

### データベース接続エラー

**エラー**: `FATAL: database "bear_alert" does not exist`

**解決策**:
1. PostgreSQLが起動していることを確認
2. データベースが作成されていることを確認
3. `.env` ファイルの設定が正しいことを確認

### モジュールが見つからない

**エラー**: `Cannot find module 'express'`

**解決策**:
```bash
rm -rf node_modules client/node_modules
npm run install-all
```

### CORSエラー

**エラー**: `Access to fetch at 'http://localhost:5000/api/...' from origin 'http://localhost:3000' has been blocked by CORS policy`

**解決策**:
1. バックエンドサーバーが起動していることを確認
2. `.env` ファイルの `CLIENT_URL` が正しいことを確認
3. サーバーを再起動

## 開発時のヒント

### ホットリロード

- フロントエンドは自動的にホットリロードされます
- バックエンドは `nodemon` により、ファイル変更時に自動的に再起動されます

### データベースのリセット

```bash
# PostgreSQLにログイン
psql -U bear_admin -d bear_alert

# すべてのテーブルを削除
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

# サーバーを再起動すると、テーブルが再作成されます
```

### APIテスト

Postman、Insomnia、または curl を使用してAPIをテストできます：

```bash
# ヘルスチェック
curl http://localhost:5000/api/health

# ユーザー登録
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test123456"}'
```

## 本番環境へのデプロイ

本番環境へのデプロイ方法については、`DEPLOYMENT.md` を参照してください。

## サポート

問題が解決しない場合は、GitHubのIssueを作成するか、プロジェクトチームに連絡してください。

