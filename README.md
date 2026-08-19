# ヒグマ見守りアプリ (Bear Alert Sapporo)

札幌市のヒグマ対策を支援するリアルタイム情報共有プラットフォーム

## 概要

このアプリは、札幌市におけるヒグマの出没情報をリアルタイムで共有し、市民の安全を守るためのシステムです。

### 主な機能（MVP版 - フェーズ1）

1. **リアルタイム出没マップ**
   - ヒートマップで危険度を可視化
   - 過去の出没履歴表示
   - 目撃情報の信頼度スコア

2. **目撃情報投稿機能**
   - 位置情報、写真、時刻の記録
   - 簡単な投稿フォーム

3. **プッシュ通知システム**
   - 登録エリア周辺での出没警告
   - 3段階の警告レベル

4. **基本的な教育コンテンツ**
   - ヒグマ遭遇時の対処法
   - 予防策の情報

## 技術スタック

### フロントエンド
- React.js
- Google Maps API / Leaflet
- Socket.IO Client
- Axios

### バックエンド
- Node.js + Express
- PostgreSQL（Sequelize ORM）
- Socket.IO
- JWT認証

## セットアップ

### 前提条件
- Node.js (v16以上)
- PostgreSQL (v12以上)
- npm または yarn

### インストール

1. リポジトリをクローン
```bash
git clone <repository-url>
cd bear-alert-sapporo
```

2. 依存関係をインストール
```bash
npm run install-all
```

3. 環境変数を設定
```bash
# ルートディレクトリに .env ファイルを作成
cp .env.example .env
```

`.env` ファイルを編集して必要な環境変数を設定：
```
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/bear_alert
JWT_SECRET=your_jwt_secret_key
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

4. データベースをセットアップ
```bash
# PostgreSQLにログインしてデータベースを作成
psql -U postgres
CREATE DATABASE bear_alert;
\q
```

5. アプリケーションを起動
```bash
# 開発モード（バックエンド + フロントエンド）
npm run dev

# または個別に起動
npm run server  # バックエンドのみ
npm run client  # フロントエンドのみ
```

### アクセス
- フロントエンド: http://localhost:3000
- バックエンドAPI: http://localhost:5000

## プロジェクト構造

```
bear-alert-sapporo/
├── client/              # Reactフロントエンド
│   ├── public/
│   ├── src/
│   │   ├── components/  # Reactコンポーネント
│   │   ├── pages/       # ページコンポーネント
│   │   ├── services/    # API通信サービス
│   │   ├── utils/       # ユーティリティ関数
│   │   └── App.js
│   └── package.json
├── server/              # Node.js/Expressバックエンド
│   ├── config/          # 設定ファイル
│   ├── controllers/     # コントローラー
│   ├── models/          # Sequelizeモデル
│   ├── routes/          # APIルート
│   ├── middleware/      # ミドルウェア
│   └── index.js
├── .env                 # 環境変数
├── package.json
└── README.md
```

## API エンドポイント

### 認証
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン

### 目撃情報
- `GET /api/sightings` - 目撃情報一覧取得
- `POST /api/sightings` - 目撃情報投稿
- `GET /api/sightings/:id` - 特定の目撃情報取得

### ユーザー
- `GET /api/users/profile` - プロフィール取得
- `PUT /api/users/profile` - プロフィール更新
- `POST /api/users/locations` - 監視エリア登録

### 通知
- `GET /api/notifications` - 通知一覧取得
- `PUT /api/notifications/:id/read` - 通知既読化

## 今後の開発予定

### フェーズ2（6ヶ月）
- 子ども見守り機能
- 市民対策チェックリスト
- 行政連携機能
- ボランティア登録

### フェーズ3（12ヶ月）
- AI予測・分析
- ゲーミフィケーション
- AR体験コンテンツ
- 広域自治体連携

## 貢献

プルリクエストを歓迎します。大きな変更の場合は、まずissueを開いて変更内容を議論してください。

## ライセンス

MIT

## お問い合わせ

問題や提案がある場合は、GitHubのissueを作成してください。

