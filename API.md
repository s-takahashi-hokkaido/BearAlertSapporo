# API ドキュメント

ヒグマ見守りアプリのREST API仕様

## ベースURL

```
開発環境: http://localhost:5000/api
本番環境: https://your-domain.com/api
```

## 認証

ほとんどのエンドポイントはJWT認証が必要です。

### 認証ヘッダー

```
Authorization: Bearer <token>
```

## エンドポイント一覧

### 認証 (Auth)

#### ユーザー登録

```http
POST /auth/register
```

**リクエストボディ:**

```json
{
  "name": "山田太郎",
  "email": "yamada@example.com",
  "password": "password123",
  "phone": "090-1234-5678"
}
```

**レスポンス:**

```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "yamada@example.com",
    "name": "山田太郎",
    "role": "citizen"
  }
}
```

#### ログイン

```http
POST /auth/login
```

**リクエストボディ:**

```json
{
  "email": "yamada@example.com",
  "password": "password123"
}
```

**レスポンス:**

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "yamada@example.com",
    "name": "山田太郎",
    "role": "citizen"
  }
}
```

#### 現在のユーザー取得

```http
GET /auth/me
```

**ヘッダー:** 認証必須

**レスポンス:**

```json
{
  "user": {
    "id": "uuid",
    "email": "yamada@example.com",
    "name": "山田太郎",
    "role": "citizen",
    "notificationEnabled": true,
    "notificationRadius": 2000
  }
}
```

### 目撃情報 (Sightings)

#### 目撃情報一覧取得

```http
GET /sightings?hours=24&minLat=43.0&maxLat=43.2&minLng=141.3&maxLng=141.5
```

**クエリパラメータ:**

- `hours` (オプション): 過去n時間の目撃情報 (デフォルト: 24)
- `minLat`, `maxLat`, `minLng`, `maxLng` (オプション): 境界ボックス

**レスポンス:**

```json
{
  "sightings": [
    {
      "id": "uuid",
      "latitude": 43.064167,
      "longitude": 141.346944,
      "location": "南区藤野",
      "bearCount": 1,
      "hasCubs": false,
      "behavior": "calm",
      "warningLevel": "medium",
      "description": "道路脇で目撃",
      "imageUrl": "/uploads/sightings/image.jpg",
      "trustScore": 50,
      "confirmedBy": 1,
      "verificationStatus": "pending",
      "createdAt": "2024-01-15T10:30:00Z",
      "user": {
        "id": "uuid",
        "name": "山田太郎",
        "role": "citizen"
      }
    }
  ],
  "count": 1
}
```

#### 目撃情報投稿

```http
POST /sightings
```

**ヘッダー:** 認証必須

**リクエストボディ (multipart/form-data):**

```
latitude: 43.064167 (必須)
longitude: 141.346944 (必須)
location: "南区藤野"
bearCount: 1
hasCubs: false
behavior: "calm"
warningLevel: "medium"
description: "道路脇で目撃"
image: <file>
```

**レスポンス:**

```json
{
  "message": "Sighting reported successfully",
  "sighting": {
    "id": "uuid",
    "latitude": 43.064167,
    "longitude": 141.346944,
    "location": "南区藤野",
    "bearCount": 1,
    "hasCubs": false,
    "behavior": "calm",
    "warningLevel": "medium",
    "description": "道路脇で目撃",
    "imageUrl": "/uploads/sightings/image.jpg",
    "trustScore": 50,
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### 目撃情報を確認

```http
POST /sightings/:id/confirm
```

**ヘッダー:** 認証必須

**レスポンス:**

```json
{
  "message": "Sighting confirmed",
  "sighting": {
    "id": "uuid",
    "trustScore": 60,
    "confirmedBy": 2
  }
}
```

#### 目撃情報を検証 (管理者のみ)

```http
PUT /sightings/:id/verify
```

**ヘッダー:** 認証必須 (管理者)

**リクエストボディ:**

```json
{
  "verificationStatus": "verified"
}
```

**値:** `pending` | `verified` | `false_report`

### ユーザー (Users)

#### プロフィール取得

```http
GET /users/profile
```

**ヘッダー:** 認証必須

**レスポンス:**

```json
{
  "user": {
    "id": "uuid",
    "email": "yamada@example.com",
    "name": "山田太郎",
    "phone": "090-1234-5678",
    "role": "citizen",
    "notificationEnabled": true,
    "notificationRadius": 2000
  },
  "watchLocations": [
    {
      "id": "uuid",
      "name": "自宅",
      "latitude": 43.064167,
      "longitude": 141.346944,
      "address": "札幌市南区藤野",
      "radius": 1000,
      "isPrimary": true,
      "alertEnabled": true
    }
  ]
}
```

#### プロフィール更新

```http
PUT /users/profile
```

**ヘッダー:** 認証必須

**リクエストボディ:**

```json
{
  "name": "山田太郎",
  "phone": "090-1234-5678",
  "notificationEnabled": true,
  "notificationRadius": 2000
}
```

#### 監視エリア一覧取得

```http
GET /users/locations
```

**ヘッダー:** 認証必須

#### 監視エリア追加

```http
POST /users/locations
```

**ヘッダー:** 認証必須

**リクエストボディ:**

```json
{
  "name": "自宅",
  "latitude": 43.064167,
  "longitude": 141.346944,
  "address": "札幌市南区藤野",
  "radius": 1000,
  "isPrimary": true
}
```

#### 監視エリア更新

```http
PUT /users/locations/:id
```

**ヘッダー:** 認証必須

#### 監視エリア削除

```http
DELETE /users/locations/:id
```

**ヘッダー:** 認証必須

### 通知 (Notifications)

#### 通知一覧取得

```http
GET /notifications?unreadOnly=false&limit=50
```

**ヘッダー:** 認証必須

**クエリパラメータ:**

- `unreadOnly` (オプション): 未読のみ取得 (デフォルト: false)
- `limit` (オプション): 取得件数 (デフォルト: 50)

**レスポンス:**

```json
{
  "notifications": [
    {
      "id": "uuid",
      "title": "【警戒】自宅周辺でヒグマ目撃",
      "message": "自宅から約500m地点でヒグマが目撃されました。注意してください。",
      "type": "sighting_alert",
      "priority": "medium",
      "isRead": false,
      "latitude": 43.064167,
      "longitude": 141.346944,
      "distance": 500,
      "createdAt": "2024-01-15T10:30:00Z",
      "sighting": {
        "id": "uuid",
        "warningLevel": "medium"
      }
    }
  ],
  "unreadCount": 5
}
```

#### 通知を既読にする

```http
PUT /notifications/:id/read
```

**ヘッダー:** 認証必須

#### すべての通知を既読にする

```http
PUT /notifications/read-all
```

**ヘッダー:** 認証必須

#### 通知を削除

```http
DELETE /notifications/:id
```

**ヘッダー:** 認証必須

## WebSocket イベント

### 接続

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### イベント

#### new-sighting

新しい目撃情報が投稿されたときに発火

```javascript
socket.on('new-sighting', (sighting) => {
  console.log('新しい目撃情報:', sighting);
});
```

#### notification

ユーザーに新しい通知があるときに発火

```javascript
socket.on('notification', (notification) => {
  console.log('新しい通知:', notification);
});
```

## エラーレスポンス

すべてのエラーは以下の形式で返されます：

```json
{
  "error": {
    "message": "エラーメッセージ",
    "status": 400
  }
}
```

### HTTPステータスコード

- `200` - 成功
- `201` - 作成成功
- `400` - リクエストが不正
- `401` - 認証が必要
- `403` - 権限がない
- `404` - リソースが見つからない
- `500` - サーバーエラー

## レート制限

APIには以下のレート制限があります：

- 認証済みユーザー: 100リクエスト/15分
- 未認証: 20リクエスト/15分

レート制限を超えると `429 Too Many Requests` が返されます。

## データ型

### 行動 (behavior)

- `calm` - 静か・移動中
- `feeding` - 採餌中
- `aggressive` - 攻撃的
- `fleeing` - 逃走中
- `unknown` - 不明

### 警告レベル (warningLevel)

- `low` - 注意
- `medium` - 警戒
- `high` - 危険

### 検証ステータス (verificationStatus)

- `pending` - 保留中
- `verified` - 検証済み
- `false_report` - 虚偽報告

### ユーザーロール (role)

- `citizen` - 一般市民
- `admin` - 管理者
- `hunter` - 猟友会
- `volunteer` - ボランティア

## 例

### curlを使用した例

```bash
# ユーザー登録
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"山田太郎","email":"yamada@example.com","password":"password123"}'

# ログイン
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"yamada@example.com","password":"password123"}'

# 目撃情報取得
curl http://localhost:5000/api/sightings?hours=24 \
  -H "Authorization: Bearer YOUR_TOKEN"

# 目撃情報投稿
curl -X POST http://localhost:5000/api/sightings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "latitude=43.064167" \
  -F "longitude=141.346944" \
  -F "location=南区藤野" \
  -F "warningLevel=medium"
```

