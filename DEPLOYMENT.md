# デプロイメントガイド

このガイドでは、ヒグマ見守りアプリを本番環境にデプロイする方法を説明します。

## デプロイオプション

### オプション1: Heroku（推奨 - 初心者向け）

#### 前提条件
- Herokuアカウント
- Heroku CLI

#### 手順

1. **Heroku CLIのインストール**

```bash
# Windows
choco install heroku-cli

# macOS
brew tap heroku/brew && brew install heroku

# Linux
curl https://cli-assets.heroku.com/install.sh | sh
```

2. **Herokuにログイン**

```bash
heroku login
```

3. **Herokuアプリを作成**

```bash
heroku create bear-alert-sapporo
```

4. **PostgreSQLアドオンを追加**

```bash
heroku addons:create heroku-postgresql:mini
```

5. **環境変数を設定**

```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_production_jwt_secret_here
heroku config:set GOOGLE_MAPS_API_KEY=your_api_key
heroku config:set CLIENT_URL=https://bear-alert-sapporo.herokuapp.com
```

6. **デプロイ**

```bash
git push heroku main
```

7. **アプリを開く**

```bash
heroku open
```

### オプション2: AWS（スケーラブル）

#### 必要なサービス
- AWS EC2 (アプリサーバー)
- AWS RDS PostgreSQL (データベース)
- AWS S3 (画像ストレージ)
- AWS CloudFront (CDN)
- AWS Route 53 (DNS)

#### 手順の概要

1. **RDSでPostgreSQLインスタンスを作成**

2. **EC2インスタンスを起動** (Ubuntu 22.04 LTS推奨)

3. **EC2にNode.jsをインストール**

```bash
sudo apt update
sudo apt install -y curl
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

4. **アプリをクローン**

```bash
git clone <repository-url>
cd bear-alert-sapporo
npm run install-all
```

5. **環境変数を設定**

```bash
sudo nano /etc/environment
```

6. **PM2でアプリを起動**

```bash
sudo npm install -g pm2
pm2 start server/index.js --name bear-alert
pm2 startup
pm2 save
```

7. **Nginxをリバースプロキシとして設定**

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/bear-alert
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/bear-alert /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

8. **SSL証明書を取得** (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### オプション3: Vercel + Heroku

フロントエンドとバックエンドを分離してデプロイ

#### フロントエンド (Vercel)

1. GitHubにプッシュ
2. [Vercel](https://vercel.com/)でプロジェクトをインポート
3. ビルド設定:
   - Framework Preset: Create React App
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `build`

4. 環境変数を設定:
   - `REACT_APP_API_URL`: バックエンドのURL
   - `REACT_APP_SOCKET_URL`: バックエンドのURL

#### バックエンド (Heroku)

上記の「オプション1: Heroku」の手順に従う

## 本番環境のセキュリティ

### 環境変数

すべての機密情報は環境変数として設定し、`.env` ファイルは `.gitignore` に含める。

### JWTシークレット

強力なランダム文字列を生成：

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### データベース

- 強力なパスワードを使用
- 必要なIPアドレスからのみアクセスを許可
- SSL/TLS接続を有効化

### CORS

本番環境では特定のオリジンのみを許可：

```javascript
// server/index.js
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
```

### レート制限

APIへのリクエスト数を制限：

```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分
  max: 100 // 最大100リクエスト
});

app.use('/api/', limiter);
```

### ヘルメット (セキュリティヘッダー)

```bash
npm install helmet
```

```javascript
const helmet = require('helmet');
app.use(helmet());
```

## パフォーマンス最適化

### フロントエンドビルド

```bash
cd client
npm run build
```

ビルドされたファイルは `client/build` ディレクトリに生成されます。

### 画像の最適化

- 画像をWebP形式に変換
- CDNを使用して配信
- 遅延読み込みを実装

### データベースインデックス

Sequelizeモデルで重要なフィールドにインデックスを追加（既に実装済み）。

### キャッシング

- Redis を使用してAPIレスポンスをキャッシュ
- CDNでstatic assetsをキャッシュ

## モニタリング

### ログ管理

```bash
# PM2ログ
pm2 logs bear-alert

# ログファイルの設定
pm2 start server/index.js --name bear-alert --log /var/log/bear-alert.log
```

### エラー追跡

- [Sentry](https://sentry.io/)を統合してエラー追跡
- [Loggly](https://www.loggly.com/)でログ集約

### パフォーマンス監視

- [New Relic](https://newrelic.com/)
- [DataDog](https://www.datadoghq.com/)

## バックアップ

### データベースバックアップ

```bash
# PostgreSQLバックアップ
pg_dump -U bear_admin bear_alert > backup_$(date +%Y%m%d).sql

# Herokuの場合
heroku pg:backups:capture
heroku pg:backups:download
```

### 定期的なバックアップ

cronジョブを設定：

```bash
crontab -e
```

```cron
# 毎日午前3時にバックアップ
0 3 * * * pg_dump -U bear_admin bear_alert > /backups/backup_$(date +\%Y\%m\%d).sql
```

## スケーリング

### 水平スケーリング

複数のインスタンスを起動：

```bash
# PM2でクラスターモード
pm2 start server/index.js -i max --name bear-alert
```

### 垂直スケーリング

- より大きなEC2インスタンスタイプを選択
- RDSのインスタンスサイズを増やす

## トラブルシューティング

### アプリが起動しない

```bash
# ログを確認
pm2 logs bear-alert

# プロセスの状態を確認
pm2 status
```

### データベース接続エラー

- セキュリティグループの設定を確認
- データベースの認証情報を確認
- データベースが起動していることを確認

### メモリ不足

```bash
# PM2でメモリ制限を設定
pm2 start server/index.js --name bear-alert --max-memory-restart 500M
```

## チェックリスト

デプロイ前に確認すること：

- [ ] すべての環境変数が設定されている
- [ ] データベース接続が正常
- [ ] SSL証明書が有効
- [ ] CORSが正しく設定されている
- [ ] エラーログが記録される
- [ ] バックアップが設定されている
- [ ] セキュリティヘッダーが設定されている
- [ ] レート制限が有効
- [ ] 本番環境でテストが完了している

## サポート

デプロイに関する問題は、GitHubのIssueで報告してください。

