# ヒグマ見守りアプリ (Bear Alert Sapporo) 開発仕様書

## 目次
1. [プロジェクト概要](#プロジェクト概要)
2. [背景と課題](#背景と課題)
3. [ソリューション概要](#ソリューション概要)
4. [主要機能詳細](#主要機能詳細)
5. [技術スタック](#技術スタック)
6. [システムアーキテクチャ](#システムアーキテクチャ)
7. [データベース設計](#データベース設計)
8. [API仕様](#api仕様)
9. [開発ロードマップ](#開発ロードマップ)
10. [セキュリティとプライバシー](#セキュリティとプライバシー)
11. [運用・保守計画](#運用保守計画)
12. [予算・リソース](#予算リソース)

---

## プロジェクト概要

### プロジェクト名
**ヒグマ見守りアプリ (Bear Alert Sapporo)**

### 目的
札幌市におけるヒグマの人身事故を未然に防ぎ、市民の安全を確保するための総合的な情報共有・予防支援プラットフォームの構築

### ターゲットユーザー
- **一般市民**: 出没情報の受信、対策実践
- **保護者**: 子どもの安全確保
- **行政**: データ分析、政策立案
- **専門家**: 猟友会、ヒグマ対策専門員
- **ボランティア**: 地域監視員

### プロジェクト期間
- **MVP版**: 3ヶ月
- **フル機能版**: 12ヶ月

---

## 背景と課題

### 現状分析

#### 全国的な危機
- 令和5年度の人身被害: **197件（過去最多）**
- 被害者数: **218人**
- 死亡者数: **6人**
- 発生場所の3〜6割が**人家周辺**

#### 札幌市の深刻な状況
1. **出没件数の急増**
   - 毎年過去最多を更新
   - 2024年5月: 西野の住宅街付近で3頭出没
   - 2024年7月: 西区三角山の遊歩道付近で確認

2. **新たな脅威**
   - 従来: 秋のクルミの実 → ヒグマ出没
   - 現在: 春〜夏にも出没（年間を通じたリスク）
   - 背景: 山林でのドングリ不足

3. **地理的リスク**
   - 森林と住宅地の距離が**数百メートル**
   - 西区三角山〜藻岩山周辺に複数頭のメスが定着
   - 観光施設・公園緑地が点在

4. **対応体制の脆弱化**
   - 捕獲従事者の減少・高齢化
   - 24時間対応体制の欠如
   - 緊急時の初動対応の遅れ

### 解決すべき4つの核心的課題

#### 課題1: リアルタイム情報共有の不足
- 現状のLINE配信では速報性に限界
- 市民からの目撃情報の収集体制が不十分
- 行政・猟友会・市民間の情報サイロ化

#### 課題2: 市民の危機意識の不足
- 「まだ大丈夫」という楽観視
- 自分の生活圏での危険性の認識不足
- 通学路の安全確認が不十分

#### 課題3: 予防策の実践不足
- ゴミ管理の不徹底
- 放棄果樹の放置
- 電気柵補助制度の利用率低迷
- 草刈り活動への参加率低迷

#### 課題4: 専門人材・対応体制の不足
- 猟友会だけでは対応限界
- 夜間・早朝の出没に対応できない
- ヒグマの行動パターン分析が不十分
- ボランティア監視員の組織化が未整備

---

## ソリューション概要

### アプリの核心価値

#### 1. リアルタイム情報共有プラットフォーム
市民参加型の出没情報マップにより、目撃から数分以内に全市民に警告を配信

#### 2. パーソナライズされた安全支援
個々の生活圏（自宅・学校・職場・通学路）に応じた危険度通知

#### 3. 市民の主体的な予防行動支援
ゲーミフィケーションにより、ゴミ管理・果樹伐採などの対策を習慣化

#### 4. AI・データ活用による予測と効率化
ヒグマの行動パターン分析と高リスクエリア予測により、限られた人材で効果的な対応を実現

---

## 主要機能詳細

### 機能1: リアルタイム出没マップ

#### 概要
ヒグマの目撃情報を地図上にリアルタイム表示し、危険エリアを可視化

#### 主要機能
1. **目撃情報の投稿**
   - 位置情報の自動取得（GPS）
   - 写真・動画のアップロード
   - 目撃時刻の記録
   - ヒグマの頭数・大きさ・行動の記録
   - 匿名投稿オプション

2. **マップ表示**
   - ヒートマップで危険度を可視化
   - 過去24時間/1週間/1ヶ月の出没履歴
   - 目撃情報のクラスタリング表示
   - フィルター機能（時間帯、頭数、行動タイプ）

3. **信頼度スコアリング**
   - 複数報告で信頼度向上
   - 写真付き報告は高スコア
   - 専門家・行政の確認でスコア確定
   - 誤報・イタズラ報告の自動検出

4. **推定移動ルート**
   - 時系列データから移動パターンを推定
   - 次の出没エリアを予測表示
   - 通学路との交差判定

#### 技術要件
- **地図API**: Google Maps API / Mapbox
- **リアルタイム通信**: WebSocket（Socket.io）
- **画像ストレージ**: AWS S3 / Cloud Storage
- **位置情報DB**: PostGIS（PostgreSQLの地理空間拡張）

#### UI/UX設計
```
画面構成:
┌─────────────────────────┐
│ 🐻 Bear Alert  🔔 ⚙️  │
├─────────────────────────┤
│                         │
│   [地図エリア]          │
│   - ヒートマップ        │
│   - マーカー表示        │
│   - 現在地表示          │
│                         │
├─────────────────────────┤
│ [フィルター]            │
│ ○24時間 ○1週間 ○1ヶ月 │
├─────────────────────────┤
│ [目撃情報リスト]        │
│ ・西野 住宅街 3頭      │
│   2時間前 📷 信頼度★★★│
│ ・三角山 遊歩道 1頭    │
│   5時間前 📷 信頼度★★  │
└─────────────────────────┘
│      [📷 目撃報告]      │
└─────────────────────────┘
```

#### データフロー
```
市民が目撃
   ↓
アプリで位置情報・写真を投稿
   ↓
サーバーでデータ検証・信頼度算出
   ↓
リアルタイムDBに保存
   ↓
WebSocketで全ユーザーに配信
   ↓
地図上に即座に反映
   ↓
プッシュ通知トリガー判定
```

---

### 機能2: スマート通知システム

#### 概要
個々のユーザーの登録エリアに応じて、3段階の警告レベルで通知

#### 主要機能
1. **エリア登録**
   - 自宅・学校・職場・通学路を登録
   - 半径500m/1km/2kmの警戒範囲設定
   - 時間帯別の通知優先度設定

2. **3段階警告レベル**
   - **レベル1（注意）**: 2km圏内で目撃
     - 通知: アプリ内通知のみ
   - **レベル2（警戒）**: 1km圏内で目撃
     - 通知: プッシュ通知 + 音
   - **レベル3（危険）**: 500m圏内で目撃
     - 通知: 緊急プッシュ + 音 + バイブ
     - 行動指示: 外出を控える、子どもの迎え推奨

3. **時間帯別強化**
   - 通学時間帯（7:00-8:30、15:00-17:00）は警戒範囲を1.5倍に拡大
   - 夜間（18:00-6:00）は音量を抑制

4. **家族グループ共有**
   - 家族メンバー全員に同時通知
   - 子どもの位置情報を家族内で共有
   - 安否確認機能

#### 技術要件
- **プッシュ通知**: Firebase Cloud Messaging (FCM)
- **ジオフェンシング**: iOS Core Location / Android Geofencing API
- **通知管理**: バックグラウンドタスク処理

#### 通知ロジック
```javascript
// 疑似コード
function calculateNotificationLevel(sightingLocation, userAreas) {
  for (let area of userAreas) {
    const distance = getDistance(sightingLocation, area.location);
    const timeBoost = isSchoolTime() ? 1.5 : 1.0;

    if (distance <= 500 * timeBoost) {
      return { level: 3, priority: 'high', sound: 'emergency' };
    } else if (distance <= 1000 * timeBoost) {
      return { level: 2, priority: 'medium', sound: 'alert' };
    } else if (distance <= 2000 * timeBoost) {
      return { level: 1, priority: 'low', sound: 'none' };
    }
  }
  return null; // 通知不要
}
```

---

### 機能3: 市民対策チェックリスト

#### 概要
ゴミ管理・果樹伐採などの予防策をタスク化し、実践をゲーミフィケーション

#### 主要機能
1. **月次タスクリスト**
   - **ゴミ管理**
     - ゴミ出し時間の厳守（毎週確認）
     - ゴミステーションの清潔保持
     - 生ゴミの密閉確認

   - **果樹・菜園管理**
     - 放棄果樹の点検（月1回）
     - 家庭菜園の収穫状況確認
     - 電気柵の動作確認（設置者のみ）

   - **環境整備**
     - 庭・敷地の草刈り（月1回）
     - 見通しの良い環境維持
     - 誘引物の撤去確認

2. **写真付き完了報告**
   - タスク完了時に写真を撮影
   - AIで適切な対策実施を自動検証
   - 不適切な場合は改善アドバイス

3. **ポイント・バッジシステム**
   - タスク完了でポイント獲得
   - 連続達成でボーナスポイント
   - バッジ獲得（「ゴミ管理マスター」「果樹管理エキスパート」など）

4. **地域ランキング**
   - 町内会別の実践率ランキング
   - 優良世帯の表彰
   - 月間MVPの選出

5. **インセンティブ**
   - 上位者に電気柵補助金の追加支援
   - 市からの感謝状
   - 地域イベントでの表彰

#### 技術要件
- **画像解析**: TensorFlow.js（対策実施の自動検証）
- **ポイント管理**: Redis（高速な読み書き）
- **ランキング**: リーダーボード用DB設計

#### タスク管理DB設計
```sql
-- タスクマスター
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  category VARCHAR(50), -- 'waste', 'garden', 'environment'
  name VARCHAR(100),
  description TEXT,
  frequency VARCHAR(20), -- 'weekly', 'monthly'
  points INT
);

-- ユーザータスク実績
CREATE TABLE user_tasks (
  id SERIAL PRIMARY KEY,
  user_id INT,
  task_id INT,
  completed_at TIMESTAMP,
  photo_url VARCHAR(255),
  verification_status VARCHAR(20), -- 'pending', 'approved', 'rejected'
  points_earned INT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (task_id) REFERENCES tasks(id)
);

-- バッジ
CREATE TABLE badges (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  description TEXT,
  icon_url VARCHAR(255),
  condition_type VARCHAR(50), -- 'task_count', 'consecutive_days'
  condition_value INT
);

-- ユーザーバッジ
CREATE TABLE user_badges (
  user_id INT,
  badge_id INT,
  earned_at TIMESTAMP,
  PRIMARY KEY (user_id, badge_id)
);
```

---

### 機能4: 子ども見守り機能

#### 概要
子どもの位置情報と通学路の危険度をリアルタイム監視し、保護者に警告

#### 主要機能
1. **位置情報追跡**
   - 子どもアカウントの位置情報を定期取得（5分間隔）
   - 保護者アカウントで子どもの位置を確認
   - 位置履歴の記録（24時間保持）

2. **通学路設定**
   - 自宅から学校までのルートを登録
   - よく使う経路を複数登録可能
   - 通学時間帯の設定

3. **危険度リアルタイム表示**
   - 通学路沿いの出没情報を強調表示
   - 通学路の危険度を3段階で色分け
     - 🟢 安全: 過去24時間出没なし
     - 🟡 注意: 過去24時間に1km圏内で出没
     - 🔴 危険: 過去24時間に500m圏内で出没

4. **危険エリア進入警告**
   - 子どもが危険エリアに進入した場合
     - 子どものアプリに警告音 + メッセージ表示
     - 保護者に緊急プッシュ通知
   - 推奨迂回ルートの提示

5. **緊急連絡ボタン**
   - ヒグマ遭遇時に大きなボタンをタップ
   - 保護者・学校・行政に自動通報
   - 現在位置を共有
   - 周辺の大人に助けを求める通知

#### 技術要件
- **位置情報追跡**: iOS Background Location / Android Foreground Service
- **ルート計算**: Google Directions API
- **緊急通報**: Twilio API（SMS/音声通話）

#### プライバシー保護
- 位置情報は暗号化して保存
- 保護者のみがアクセス可能
- 子どもが13歳になったら自動的に追跡を停止（オプトイン必須）
- 位置履歴は24時間後に自動削除

#### UI設計（保護者画面）
```
┌─────────────────────────┐
│ 🚸 子ども見守り         │
├─────────────────────────┤
│ 太郎（小学3年）         │
│ 📍 現在地: 三角山通り   │
│ 🟡 通学路: 注意レベル   │
├─────────────────────────┤
│   [地図]                │
│   - 子どもの現在地      │
│   - 通学路（色分け）    │
│   - 出没ポイント        │
├─────────────────────────┤
│ ⚠️ 警告                │
│ 通学路の500m先で        │
│ ヒグマ目撃情報あり      │
│ 【迂回ルートを見る】    │
└─────────────────────────┘
```

---

### 機能5: AI予測・分析ダッシュボード

#### 概要
行政・専門家向けに、ヒグマの行動パターン分析と高リスクエリア予測を提供

#### 主要機能
1. **個体識別**
   - 目撃写真からヒグマを個体識別
   - 特徴点抽出（体格、毛色、耳の形など）
   - 個体別の移動履歴追跡
   - 複数頭の群れの識別

2. **移動パターン分析**
   - 時系列データからの行動パターン抽出
   - 日中/夜間の活動傾向
   - 季節別の出没傾向
   - 天候との相関分析

3. **高リスクエリア予測**
   - 過去データから出没確率マップを生成
   - 次の24時間/1週間の予測
   - 通学路との交差リスク評価
   - 観光施設周辺のリスク評価

4. **対策効果測定**
   - 電気柵設置エリアの出没減少率
   - ゴミ管理強化エリアの効果測定
   - 草刈り活動の効果測定
   - ベアドッグ導入効果のシミュレーション

5. **レポート生成**
   - 月次・年次の統計レポート
   - 議会提出用の資料作成支援
   - グラフ・チャートの自動生成
   - PDFエクスポート機能

#### 技術要件
- **画像認識**: TensorFlow / PyTorch（個体識別モデル）
- **時系列分析**: LSTM（長短期記憶ネットワーク）
- **予測モデル**: scikit-learn（Random Forest, Gradient Boosting）
- **可視化**: D3.js / Chart.js

#### AI個体識別の仕組み
```
目撃写真のアップロード
   ↓
前処理（リサイズ、正規化）
   ↓
CNNで特徴点抽出
   ↓
既存個体DBと照合
   ↓
一致度スコア算出
   ↓
閾値以上 → 既存個体として登録
閾値以下 → 新規個体として登録
```

#### 予測モデルの入力特徴量
```python
features = [
  'location_lat',         # 緯度
  'location_lng',         # 経度
  'hour',                 # 時刻
  'day_of_week',          # 曜日
  'month',                # 月
  'temperature',          # 気温
  'precipitation',        # 降水量
  'distance_to_forest',   # 森林までの距離
  'distance_to_river',    # 河川までの距離
  'population_density',   # 人口密度
  'waste_management_score', # ゴミ管理スコア
  'fruit_tree_density',   # 果樹密度
  'previous_sightings'    # 過去の出没回数
]

target = 'sighting_probability'  # 出没確率（0-1）
```

---

### 機能6: 緊急対応コーディネーター

#### 概要
猟友会・専門員・ボランティアを迅速に招集し、緊急対応を効率化

#### 主要機能
1. **役割別アカウント管理**
   - **行政アカウント**: 全体統括、政策決定
   - **専門員アカウント**: 現場確認、捕獲判断
   - **猟友会アカウント**: 捕獲作業、パトロール
   - **ボランティアアカウント**: 監視、報告

2. **緊急招集システム**
   - 高リスク出没時に専門員に一斉通知
   - 現在地から最も近い対応者を自動選定
   - 対応可否の返信機能
   - 到着予定時刻の共有

3. **対応ステータス管理**
   - 出没案件ごとのステータス追跡
     - 報告受付 → 確認中 → 対応中 → 完了
   - 担当者のアサイン
   - 対応履歴の記録

4. **対応ログ管理**
   - 現場での写真・動画記録
   - 対応内容の詳細記録
   - 捕獲・追い払い・経過観察の判断記録
   - タイムスタンプ付き行動ログ

5. **市民への情報配信**
   - 対応状況のリアルタイム更新
   - 避難指示の配信
   - 安全確認の通知
   - 対応完了の報告

#### 技術要件
- **一斉通知**: FCM + SMS（Twilio）
- **リアルタイム通信**: WebSocket
- **位置情報**: 対応者の現在地追跡
- **ログ管理**: MongoDB（柔軟なスキーマ）

#### 対応フロー
```
高リスク出没報告
   ↓
システムが最寄りの専門員3名に通知
   ↓
専門員が対応可否を返信
   ↓
最も近い対応可能者をアサイン
   ↓
対応者が現場へ移動（位置追跡）
   ↓
現場到着 → ステータス更新
   ↓
状況確認・写真撮影
   ↓
判断（捕獲/追い払い/経過観察）
   ↓
対応実施・ログ記録
   ↓
対応完了 → 市民に安全確認通知
```

---

### 機能7: 教育・啓発コンテンツ

#### 概要
ヒグマに関する正しい知識と対処法を、インタラクティブに学習

#### 主要機能
1. **遭遇時の対処法**
   - 動画教材（実写 + アニメーション）
   - 距離別の対応マニュアル
     - 遠距離（50m以上）: 静かに立ち去る
     - 中距離（10-50m）: ゆっくり後退
     - 近距離（10m未満）: 死んだふりは×、背を向けない
   - クイズ形式の理解度チェック

2. **子ども向けコンテンツ**
   - アニメキャラクター「クマ太郎」による解説
   - 紙芝居風の物語（ヒグマとの共生）
   - ゲーム（正しい行動を選ぶクイズ）
   - 塗り絵・ぬりえのダウンロード

3. **成功事例の紹介**
   - 軽井沢町のベアドッグ導入事例（動画）
   - 盛岡市猪去地区の電気柵導入事例
   - 道南20市町村のICT活用事例
   - インタビュー動画（専門家・住民）

4. **バーチャルツアー**
   - 知床財団のヒグマ対策施設の360度映像
   - ベアドッグのトレーニング風景
   - 電気柵の設置・管理方法のデモ

5. **定期クイズ**
   - 週1回の知識クイズ配信
   - 正解者にポイント付与
   - 月間ランキング

#### 技術要件
- **動画配信**: Vimeo API / YouTube API
- **インタラクティブクイズ**: React Native
- **360度映像**: Three.js / A-Frame
- **AR体験**: ARKit (iOS) / ARCore (Android)

#### コンテンツ構成
```
📚 学習コンテンツ
├─ 🎬 動画教材
│  ├─ 遭遇時の対処法（5分）
│  ├─ ゴミ管理の重要性（3分）
│  ├─ 電気柵の設置方法（7分）
│  └─ 成功事例紹介（各3分）
│
├─ 📖 記事・マニュアル
│  ├─ ヒグマの生態
│  ├─ 季節別の注意事項
│  ├─ Q&A集
│  └─ 対策チェックリスト
│
├─ 🎮 インタラクティブ
│  ├─ 対処法クイズ（10問）
│  ├─ シミュレーションゲーム
│  └─ AR体験（ヒグマの大きさ体感）
│
└─ 👶 子ども向け
   ├─ クマ太郎のアニメ
   ├─ ぬりえ・お絵描き
   └─ 親子で学ぶクイズ
```

---

### 機能8: 行政連携機能

#### 概要
市民と行政をつなぎ、補助金申請や活動参加を簡素化

#### 主要機能
1. **電気柵補助金のオンライン申請**
   - 申請フォームのデジタル化
   - 必要書類のアップロード（写真で撮影）
   - 申請状況の追跡
   - 承認・却下の通知
   - 補助金額の自動計算

2. **放棄果樹伐採の依頼**
   - 伐採依頼フォーム
   - 果樹の位置情報・写真登録
   - 伐採スケジュールの調整
   - 作業完了の通知

3. **草刈りイベント管理**
   - イベント告知・カレンダー表示
   - オンライン参加登録
   - リマインダー通知
   - 参加実績の記録（ポイント付与）

4. **市への要望・提案**
   - 要望投稿フォーム
   - 写真・位置情報の添付
   - 他の市民の賛同（いいね）機能
   - 行政からの回答・対応状況
   - 実現した要望の紹介

5. **補助制度の案内**
   - 利用可能な補助金の一覧
   - 申請条件の確認
   - 申請期限の通知
   - よくある質問

#### 技術要件
- **フォーム管理**: Formik / React Hook Form
- **書類管理**: PDF生成（jsPDF）
- **カレンダー**: Google Calendar API連携
- **通知**: スケジュール通知（FCM）

#### 補助金申請フロー
```
市民がアプリで申請
   ↓
必要情報入力（住所、果樹/菜園の面積など）
   ↓
写真アップロード（設置予定場所）
   ↓
補助金額の自動計算・表示
   ↓
申請送信
   ↓
行政側で審査
   ↓
承認 → 市民に通知 + 振込手続き
却下 → 理由を通知
```

---

## 技術スタック

### フロントエンド

#### モバイルアプリ
```
フレームワーク: React Native 0.72+
言語: TypeScript
状態管理: Redux Toolkit + RTK Query
ナビゲーション: React Navigation 6
地図: react-native-maps
プッシュ通知: @react-native-firebase/messaging
位置情報: react-native-geolocation-service
カメラ: react-native-camera / expo-camera
```

#### Webアプリ（管理画面）
```
フレームワーク: React 18 + Vite
言語: TypeScript
状態管理: Redux Toolkit
UI: Material-UI (MUI) / Ant Design
地図: Google Maps JavaScript API
チャート: Chart.js / Recharts
```

### バックエンド

#### APIサーバー
```
言語: Node.js 18+ / TypeScript
フレームワーク: Express.js / NestJS
認証: JWT + Refresh Token
バリデーション: Joi / Zod
API仕様: OpenAPI 3.0 (Swagger)
```

#### リアルタイム通信
```
WebSocket: Socket.io
リアルタイムDB: Firebase Realtime Database
```

### データベース

#### メインDB
```
PostgreSQL 15+
├─ ユーザー情報
├─ 目撃情報（履歴）
├─ タスク管理
└─ 行政データ

拡張機能:
- PostGIS（地理空間データ）
- TimescaleDB（時系列データ最適化）
```

#### キャッシュ・セッション
```
Redis 7+
├─ セッション管理
├─ リーダーボード（ランキング）
├─ レート制限
└─ キャッシュ
```

#### ドキュメントDB
```
MongoDB
├─ 対応ログ（柔軟なスキーマ）
├─ 行動履歴
└─ 分析用ローデータ
```

### AI/機械学習

#### 画像認識
```
フレームワーク: TensorFlow 2.x / PyTorch 2.x
モデル:
- ResNet50（個体識別の特徴抽出）
- YOLO v8（ヒグマ検出）
- Custom CNN（タスク写真検証）

デプロイ: TensorFlow Serving / TorchServe
```

#### 予測・分析
```
言語: Python 3.11+
ライブラリ:
- scikit-learn（予測モデル）
- Pandas / NumPy（データ処理）
- LSTM / GRU（時系列予測）
- XGBoost（高精度予測）
```

### インフラ・DevOps

#### クラウドプラットフォーム
```
AWS（推奨）
├─ EC2（APIサーバー）
├─ RDS（PostgreSQL）
├─ ElastiCache（Redis）
├─ S3（画像・動画ストレージ）
├─ CloudFront（CDN）
├─ Lambda（サーバーレス処理）
└─ SageMaker（ML推論）

または

Google Cloud Platform
├─ Compute Engine / Cloud Run
├─ Cloud SQL
├─ Firestore / Realtime Database
├─ Cloud Storage
└─ Vertex AI
```

#### CI/CD
```
GitHub Actions
├─ 自動テスト
├─ ビルド
├─ デプロイ（Staging → Production）
└─ コード品質チェック（ESLint, Prettier）
```

#### モニタリング
```
- Sentry（エラートラッキング）
- Google Analytics / Mixpanel（アプリ分析）
- Datadog / New Relic（パフォーマンス監視）
- Grafana + Prometheus（メトリクス可視化）
```

### 外部API・サービス

```
地図・位置情報:
- Google Maps API（地図表示、ルート検索）
- Mapbox（カスタムマップ）

通知:
- Firebase Cloud Messaging（プッシュ通知）
- Twilio（SMS、音声通話）

気象データ:
- OpenWeatherMap API（天候情報）

決済（将来的な有料機能）:
- Stripe
```

---

## システムアーキテクチャ

### 全体構成図

```
┌─────────────────────────────────────────────────────┐
│                   ユーザー層                        │
├─────────────────────────────────────────────────────┤
│  📱 モバイルアプリ    💻 Webアプリ（管理画面）      │
│  (iOS/Android)                                      │
└────────────┬────────────────────────┬───────────────┘
             │                        │
             ├────────────────────────┤
             │    API Gateway         │
             │  (Rate Limiting,       │
             │   Authentication)      │
             └────────┬───────────────┘
                      │
      ┌───────────────┼───────────────┐
      │               │               │
┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
│   REST    │  │ WebSocket │  │  GraphQL  │
│    API    │  │  Server   │  │    API    │
└─────┬─────┘  └─────┬─────┘  └─────┬─────┘
      │              │              │
      └──────────────┼──────────────┘
                     │
         ┌───────────┴───────────┐
         │   ビジネスロジック層   │
         ├───────────────────────┤
         │ - 認証・認可           │
         │ - 目撃情報管理         │
         │ - 通知管理             │
         │ - タスク管理           │
         │ - AI推論               │
         └───────────┬───────────┘
                     │
      ┌──────────────┼──────────────┐
      │              │              │
┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
│PostgreSQL │  │   Redis   │  │  MongoDB  │
│(メインDB) │  │(キャッシュ)│  │  (ログ)   │
└───────────┘  └───────────┘  └───────────┘

      │              │              │
      └──────────────┼──────────────┘
                     │
         ┌───────────┴───────────┐
         │   外部サービス層       │
         ├───────────────────────┤
         │ - Google Maps API     │
         │ - Firebase FCM        │
         │ - Twilio (SMS)        │
         │ - OpenWeatherMap      │
         │ - AWS S3              │
         └───────────────────────┘
```

### データフロー（目撃情報投稿）

```
[ユーザー] スマホで目撃情報を投稿
    ↓
[モバイルアプリ]
    - GPS座標取得
    - 写真撮影
    - フォーム入力（頭数、行動など）
    ↓
[API Server]
    - JWT認証
    - データバリデーション
    - 画像をS3にアップロード
    ↓
[PostgreSQL]
    - 目撃情報を保存
    - PostGISで位置情報インデックス
    ↓
[WebSocket Server]
    - 接続中の全クライアントに配信
    ↓
[通知サービス]
    - 周辺ユーザーを抽出（PostGIS検索）
    - 通知レベル判定
    - FCMでプッシュ通知送信
    ↓
[AI推論サービス]
    - 画像から個体識別（非同期）
    - 移動パターン更新
    - 予測モデル再計算
```

### セキュリティ層

```
┌─────────────────────────────────────┐
│         セキュリティ対策            │
├─────────────────────────────────────┤
│                                     │
│  認証・認可                          │
│  ├─ JWT (Access Token: 15分)       │
│  ├─ Refresh Token (30日)           │
│  ├─ OAuth 2.0 (Google/Apple)       │
│  └─ ロールベースアクセス制御        │
│                                     │
│  通信暗号化                          │
│  ├─ HTTPS/TLS 1.3                  │
│  └─ WebSocket over SSL              │
│                                     │
│  データ保護                          │
│  ├─ 個人情報の暗号化（AES-256）     │
│  ├─ 位置情報の匿名化オプション       │
│  └─ GDPR/個人情報保護法準拠         │
│                                     │
│  攻撃対策                            │
│  ├─ レート制限（Redis）             │
│  ├─ CSRF対策                        │
│  ├─ XSS対策（サニタイズ）           │
│  ├─ SQL Injection対策（ORM使用）    │
│  └─ DDoS対策（CloudFlare）          │
│                                     │
└─────────────────────────────────────┘
```

---

## データベース設計

### ER図

```
┌─────────────┐       ┌─────────────┐
│   users     │       │  sightings  │
├─────────────┤       ├─────────────┤
│ id (PK)     │───┐   │ id (PK)     │
│ email       │   │   │ user_id (FK)│───┐
│ password    │   │   │ location    │   │
│ role        │   │   │ photo_url   │   │
│ created_at  │   │   │ bear_count  │   │
└─────────────┘   │   │ reliability │   │
                  │   │ created_at  │   │
                  │   └─────────────┘   │
                  │                     │
                  │   ┌─────────────┐   │
                  │   │user_areas   │   │
                  │   ├─────────────┤   │
                  └───│ user_id (FK)│   │
                      │ area_type   │   │
                      │ location    │   │
                      │ radius      │   │
                      └─────────────┘   │
                                        │
┌─────────────┐       ┌─────────────┐   │
│   tasks     │       │ user_tasks  │   │
├─────────────┤       ├─────────────┤   │
│ id (PK)     │───────│ task_id (FK)│   │
│ category    │       │ user_id (FK)│───┘
│ name        │       │ completed_at│
│ points      │       │ photo_url   │
└─────────────┘       │ points      │
                      └─────────────┘

┌─────────────┐       ┌─────────────┐
│   badges    │       │user_badges  │
├─────────────┤       ├─────────────┤
│ id (PK)     │───────│ badge_id(FK)│
│ name        │       │ user_id (FK)│
│ condition   │       │ earned_at   │
└─────────────┘       └─────────────┘

┌─────────────┐       ┌─────────────┐
│   children  │       │school_routes│
├─────────────┤       ├─────────────┤
│ id (PK)     │───────│ child_id(FK)│
│ parent_id   │       │ route_name  │
│ name        │       │ waypoints   │
│ school_name │       │ start_time  │
└─────────────┘       └─────────────┘

┌─────────────┐
│   bears     │  (AI個体識別)
├─────────────┤
│ id (PK)     │
│ features    │  (特徴ベクトル)
│ first_seen  │
│ last_seen   │
└─────────────┘

┌─────────────┐
│  responses  │  (対応ログ)
├─────────────┤
│ id (PK)     │
│ sighting_id │
│ responder_id│
│ status      │
│ actions     │  (JSON)
│ created_at  │
└─────────────┘
```

### 主要テーブル定義

#### usersテーブル
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),  -- OAuthの場合はNULL
  name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'citizen',  -- citizen, volunteer, expert, admin
  phone VARCHAR(20),
  notification_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### sightingsテーブル
```sql
CREATE TABLE sightings (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  location GEOGRAPHY(Point, 4326),  -- PostGIS型
  photo_urls TEXT[],  -- 複数画像対応
  bear_count INT DEFAULT 1,
  bear_size VARCHAR(20),  -- small, medium, large
  behavior VARCHAR(50),  -- walking, eating, running
  reliability_score FLOAT DEFAULT 0.5,  -- 0-1
  verified BOOLEAN DEFAULT false,
  verified_by INT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sightings_location ON sightings USING GIST(location);
CREATE INDEX idx_sightings_created_at ON sightings(created_at DESC);
CREATE INDEX idx_sightings_reliability ON sightings(reliability_score DESC);
```

#### user_areasテーブル
```sql
CREATE TABLE user_areas (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  area_type VARCHAR(20),  -- home, school, workplace, custom
  area_name VARCHAR(100),
  location GEOGRAPHY(Point, 4326),
  radius_m INT DEFAULT 1000,  -- 警戒範囲（メートル）
  notification_level INT DEFAULT 2,  -- 1: low, 2: medium, 3: high
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_areas_user_id ON user_areas(user_id);
CREATE INDEX idx_user_areas_location ON user_areas USING GIST(location);
```

#### tasksテーブル
```sql
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  category VARCHAR(50),  -- waste, garden, environment
  name VARCHAR(100) NOT NULL,
  description TEXT,
  frequency VARCHAR(20),  -- daily, weekly, monthly
  points INT DEFAULT 10,
  icon_url VARCHAR(255),
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### user_tasksテーブル
```sql
CREATE TABLE user_tasks (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  task_id INT REFERENCES tasks(id),
  completed_at TIMESTAMP,
  photo_url VARCHAR(255),
  verification_status VARCHAR(20) DEFAULT 'pending',  -- pending, approved, rejected
  verification_note TEXT,
  points_earned INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_tasks_user_id ON user_tasks(user_id);
CREATE INDEX idx_user_tasks_completed_at ON user_tasks(completed_at DESC);
```

#### childrenテーブル
```sql
CREATE TABLE children (
  id SERIAL PRIMARY KEY,
  parent_id INT REFERENCES users(id),
  name VARCHAR(100) NOT NULL,
  birth_date DATE,
  school_name VARCHAR(100),
  tracking_enabled BOOLEAN DEFAULT true,
  emergency_contact VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_children_parent_id ON children(parent_id);
```

#### child_locationsテーブル
```sql
CREATE TABLE child_locations (
  id SERIAL PRIMARY KEY,
  child_id INT REFERENCES children(id),
  location GEOGRAPHY(Point, 4326),
  accuracy_m FLOAT,
  battery_level INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_child_locations_child_id ON child_locations(child_id);
CREATE INDEX idx_child_locations_created_at ON child_locations(created_at DESC);

-- 24時間後に自動削除（プライバシー保護）
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('delete-old-locations', '0 * * * *',
  $$DELETE FROM child_locations WHERE created_at < NOW() - INTERVAL '24 hours'$$);
```

#### bearsテーブル（AI個体識別）
```sql
CREATE TABLE bears (
  id SERIAL PRIMARY KEY,
  bear_code VARCHAR(20) UNIQUE,  -- e.g., "SPR-2024-001"
  features VECTOR(512),  -- 特徴ベクトル（pgvector拡張）
  first_sighting_id INT REFERENCES sightings(id),
  last_sighting_id INT REFERENCES sightings(id),
  sighting_count INT DEFAULT 1,
  estimated_size VARCHAR(20),
  estimated_age VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bears_features ON bears USING ivfflat (features vector_cosine_ops);
```

#### responsesテーブル
```sql
CREATE TABLE responses (
  id SERIAL PRIMARY KEY,
  sighting_id INT REFERENCES sightings(id),
  responder_id INT REFERENCES users(id),
  status VARCHAR(20),  -- dispatched, arrived, in_progress, completed
  action_type VARCHAR(20),  -- capture, chase, monitor
  actions JSONB,  -- 柔軟なアクション記録
  photos TEXT[],
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_responses_sighting_id ON responses(sighting_id);
CREATE INDEX idx_responses_responder_id ON responses(responder_id);
CREATE INDEX idx_responses_status ON responses(status);
```

---

## API仕様

### 認証API

#### POST /api/auth/register
ユーザー登録

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "山田太郎",
  "phone": "090-1234-5678"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 123,
      "email": "user@example.com",
      "name": "山田太郎",
      "role": "citizen"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

#### POST /api/auth/login
ログイン

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "tokens": { ... }
  }
}
```

---

### 目撃情報API

#### POST /api/sightings
目撃情報を投稿

**Request (multipart/form-data):**
```
location: { "lat": 43.0642, "lng": 141.3469 }
bearCount: 1
bearSize: "medium"
behavior: "walking"
photos: [File1, File2]
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 456,
    "userId": 123,
    "location": {
      "lat": 43.0642,
      "lng": 141.3469
    },
    "photoUrls": [
      "https://s3.amazonaws.com/bears/456_1.jpg",
      "https://s3.amazonaws.com/bears/456_2.jpg"
    ],
    "bearCount": 1,
    "reliabilityScore": 0.7,
    "createdAt": "2024-05-15T08:30:00Z"
  }
}
```

#### GET /api/sightings
目撃情報一覧を取得

**Query Parameters:**
```
?lat=43.0642&lng=141.3469&radius=5000&hours=24&minReliability=0.5
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sightings": [
      {
        "id": 456,
        "location": { "lat": 43.0642, "lng": 141.3469 },
        "bearCount": 1,
        "photoUrls": ["..."],
        "reliabilityScore": 0.7,
        "distance": 1200,  // ユーザーからの距離（m）
        "createdAt": "2024-05-15T08:30:00Z"
      },
      // ...
    ],
    "total": 15
  }
}
```

#### GET /api/sightings/:id
特定の目撃情報を取得

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 456,
    "user": {
      "name": "山田太郎"  // 投稿者（匿名オプションの場合は非表示）
    },
    "location": { ... },
    "bearCount": 1,
    "bearSize": "medium",
    "behavior": "walking",
    "photoUrls": ["..."],
    "reliabilityScore": 0.7,
    "verified": true,
    "verifiedBy": {
      "name": "専門員A"
    },
    "nearbySchools": [  // 周辺の学校（警告用）
      {
        "name": "西野小学校",
        "distance": 800
      }
    ],
    "responses": [  // 対応履歴
      {
        "responder": "猟友会B",
        "status": "completed",
        "actionType": "chase",
        "notes": "追い払い完了。北方向に移動を確認。"
      }
    ],
    "createdAt": "2024-05-15T08:30:00Z"
  }
}
```

---

### 通知API

#### POST /api/notifications/register-device
デバイストークンを登録

**Request:**
```json
{
  "deviceToken": "fcm_device_token_here",
  "platform": "ios"  // or "android"
}
```

#### GET /api/notifications
通知履歴を取得

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 789,
        "type": "sighting_alert",
        "level": 2,  // 1: low, 2: medium, 3: high
        "title": "ヒグマ目撃情報",
        "message": "自宅から1km圏内でヒグマが目撃されました",
        "sightingId": 456,
        "read": false,
        "createdAt": "2024-05-15T08:31:00Z"
      }
    ]
  }
}
```

---

### タスクAPI

#### GET /api/tasks
タスク一覧を取得

**Response:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": 1,
        "category": "waste",
        "name": "ゴミ出し時間の厳守",
        "description": "ゴミは朝8時以降に出しましょう",
        "frequency": "weekly",
        "points": 10
      },
      // ...
    ]
  }
}
```

#### POST /api/tasks/:id/complete
タスク完了を報告

**Request (multipart/form-data):**
```
photo: File
notes: "今週もゴミ出し時間を守りました"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userTask": {
      "id": 1001,
      "taskId": 1,
      "completedAt": "2024-05-15T08:00:00Z",
      "photoUrl": "https://...",
      "verificationStatus": "pending",
      "pointsEarned": 10
    },
    "userPoints": {
      "total": 150,
      "rank": 23  // 地域内ランキング
    }
  }
}
```

#### GET /api/tasks/leaderboard
ランキングを取得

**Query Parameters:**
```
?area=西区&period=month
```

**Response:**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "user": {
          "name": "佐藤花子",
          "avatar": "https://..."
        },
        "points": 350,
        "tasksCompleted": 35
      },
      // ...
    ],
    "userRank": {
      "rank": 23,
      "points": 150
    }
  }
}
```

---

### 子ども見守りAPI

#### POST /api/children
子どもを登録

**Request:**
```json
{
  "name": "山田太郎",
  "birthDate": "2015-04-01",
  "schoolName": "西野小学校",
  "emergencyContact": "090-1234-5678"
}
```

#### POST /api/children/:id/location
位置情報を更新（子どものデバイスから定期送信）

**Request:**
```json
{
  "lat": 43.0642,
  "lng": 141.3469,
  "accuracy": 10,  // メートル
  "batteryLevel": 85
}
```

#### GET /api/children/:id/route-safety
通学路の安全度をチェック

**Response:**
```json
{
  "success": true,
  "data": {
    "routeId": 1,
    "safetyLevel": "caution",  // safe, caution, danger
    "nearbySightings": [
      {
        "id": 456,
        "distance": 800,  // 通学路からの最短距離
        "createdAt": "2024-05-15T08:30:00Z"
      }
    ],
    "alternativeRoute": {
      "waypoints": [...],
      "detourTime": 5  // 追加時間（分）
    }
  }
}
```

---

### AI予測API（管理者向け）

#### GET /api/predictions/hotspots
高リスクエリアを予測

**Query Parameters:**
```
?hours=24  // 今後24時間の予測
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hotspots": [
      {
        "center": { "lat": 43.0642, "lng": 141.3469 },
        "radius": 500,
        "probability": 0.75,  // 出没確率
        "riskLevel": "high",
        "nearbySchools": ["西野小学校"],
        "recommendation": "パトロール強化を推奨"
      },
      // ...
    ],
    "generatedAt": "2024-05-15T09:00:00Z"
  }
}
```

#### POST /api/predictions/analyze-photo
写真から個体識別

**Request (multipart/form-data):**
```
photo: File
```

**Response:**
```json
{
  "success": true,
  "data": {
    "bearDetected": true,
    "bearId": 42,  // 既知の個体の場合
    "bearCode": "SPR-2024-042",
    "confidence": 0.89,
    "isNew": false,
    "previousSightings": [
      {
        "location": { ... },
        "date": "2024-05-10T14:20:00Z"
      }
    ],
    "estimatedSize": "large",
    "features": {
      "color": "brown",
      "distinctiveMarks": "左耳に切れ込み"
    }
  }
}
```

---

### 行政連携API

#### POST /api/subsidies/apply
電気柵補助金を申請

**Request:**
```json
{
  "applicantName": "山田太郎",
  "address": "札幌市西区西野3条2丁目",
  "landArea": 300,  // 平方メートル
  "fenceLength": 50,  // メートル
  "estimatedCost": 150000,  // 円
  "photos": ["https://..."],
  "reason": "家庭菜園をヒグマから守るため"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "applicationId": "SUB-2024-0123",
    "estimatedSubsidy": 75000,  // 50%補助の場合
    "status": "submitted",
    "expectedReviewDate": "2024-06-01"
  }
}
```

#### GET /api/subsidies/:id/status
申請状況を確認

**Response:**
```json
{
  "success": true,
  "data": {
    "applicationId": "SUB-2024-0123",
    "status": "approved",  // submitted, under_review, approved, rejected
    "subsidyAmount": 75000,
    "approvedAt": "2024-05-20T10:00:00Z",
    "paymentSchedule": "2024年6月末予定",
    "comments": "申請が承認されました。設置後の報告をお願いします。"
  }
}
```

---

### WebSocket イベント

#### 接続
```javascript
// クライアント側
const socket = io('wss://api.bearalert.sapporo', {
  auth: { token: accessToken }
});
```

#### イベント: new-sighting
新しい目撃情報

**Server → Client:**
```json
{
  "event": "new-sighting",
  "data": {
    "id": 456,
    "location": { "lat": 43.0642, "lng": 141.3469 },
    "bearCount": 1,
    "photoUrls": ["..."],
    "createdAt": "2024-05-15T08:30:00Z",
    "distanceFromUser": 1200  // ユーザー位置からの距離
  }
}
```

#### イベント: sighting-updated
目撃情報の更新（信頼度、検証など）

**Server → Client:**
```json
{
  "event": "sighting-updated",
  "data": {
    "id": 456,
    "reliabilityScore": 0.9,  // 更新された信頼度
    "verified": true,
    "verifiedBy": "専門員A"
  }
}
```

#### イベント: danger-alert
緊急警告

**Server → Client:**
```json
{
  "event": "danger-alert",
  "data": {
    "level": 3,  // 危険レベル
    "sightingId": 456,
    "area": "自宅から500m",
    "message": "至急、外出を控え、子どもの迎えを検討してください",
    "actionRequired": true
  }
}
```

---

## 開発ロードマップ

### フェーズ1: MVP版（3ヶ月）

#### 月1: 基盤構築
**Week 1-2:**
- プロジェクト環境構築
  - リポジトリ作成（GitHub）
  - CI/CD設定（GitHub Actions）
  - 開発環境セットアップ（Docker Compose）
- データベース設計・構築
  - PostgreSQL + PostGIS
  - Redis
  - 初期マイグレーション

**Week 3-4:**
- 認証システム実装
  - JWT認証
  - ユーザー登録・ログイン
  - OAuth（Google/Apple）準備
- API基盤実装
  - Express.js セットアップ
  - OpenAPI仕様作成
  - エラーハンドリング

#### 月2: コア機能実装
**Week 5-6:**
- 目撃情報機能
  - 投稿API実装
  - 画像アップロード（S3）
  - PostGISによる位置検索
- リアルタイムマップ
  - React Native地図表示
  - 目撃情報のマーカー表示
  - ヒートマップ

**Week 7-8:**
- 通知システム
  - FCM統合
  - 通知ロジック実装
  - ジオフェンシング
- WebSocket実装
  - Socket.io セットアップ
  - リアルタイム配信

#### 月3: モバイルアプリ完成
**Week 9-10:**
- モバイルUI実装
  - ホーム画面
  - 目撃報告フォーム
  - 通知画面
  - 設定画面
- ユーザーテスト準備
  - テストデータ作成
  - βテスター募集

**Week 11-12:**
- テスト・デバッグ
  - 単体テスト
  - E2Eテスト
  - βテスト実施
- ストア申請準備
  - App Store / Google Play 申請資料作成
  - プライバシーポリシー作成

**成果物:**
- iOS/Androidアプリ（ストア公開）
- APIサーバー（本番環境デプロイ）
- 管理画面（基本機能）

---

### フェーズ2: 機能拡張（3ヶ月）

#### 月4: 子ども見守り・タスク管理
**Week 13-14:**
- 子ども見守り機能
  - 子どもアカウント登録
  - 位置情報追跡
  - 通学路設定
  - 危険エリア警告

**Week 15-16:**
- タスク管理機能
  - タスク一覧・完了報告
  - 写真アップロード
  - ポイントシステム

#### 月5: ゲーミフィケーション
**Week 17-18:**
- バッジ・ランキング
  - バッジシステム実装
  - リーダーボード
  - インセンティブ管理

**Week 19-20:**
- 教育コンテンツ
  - 動画教材の統合
  - クイズ機能
  - 対処法マニュアル

#### 月6: 行政連携
**Week 21-22:**
- 補助金申請機能
  - 申請フォーム
  - 審査フロー
  - ステータス追跡

**Week 23-24:**
- イベント管理
  - 草刈りイベント告知
  - 参加登録
  - リマインダー

**成果物:**
- 子ども見守り機能リリース
- ゲーミフィケーション機能リリース
- 行政連携機能リリース

---

### フェーズ3: AI・高度機能（6ヶ月）

#### 月7-8: AI個体識別
**Week 25-28:**
- データ収集・アノテーション
  - 既存のヒグマ写真収集
  - ラベリング作業
- モデル開発
  - CNNベースの特徴抽出
  - 個体識別モデルトレーニング

**Week 29-32:**
- モデル統合
  - TensorFlow Serving デプロイ
  - API統合
  - 精度検証

#### 月9-10: 予測・分析機能
**Week 33-36:**
- 移動パターン分析
  - 時系列データ分析
  - LSTMモデル開発
  - 行動予測

**Week 37-40:**
- 高リスクエリア予測
  - 予測モデル開発（XGBoost）
  - ヒートマップ生成
  - 通学路リスク評価

#### 月11-12: 管理画面・最終調整
**Week 41-44:**
- 管理画面（フル機能）
  - ダッシュボード
  - データ分析ツール
  - レポート生成

**Week 45-48:**
- 総合テスト・最適化
  - パフォーマンステスト
  - セキュリティ監査
  - ユーザビリティ改善

**Week 49-52:**
- 正式リリース準備
  - プレスリリース
  - ユーザー向けマニュアル
  - 運用体制確立

**成果物:**
- AI機能フルリリース
- 管理画面フルリリース
- 運用開始

---

## セキュリティとプライバシー

### 認証・認可

#### JWT認証
```
Access Token:
- 有効期限: 15分
- ペイロード: { userId, role, permissions }
- 署名: HS256（秘密鍵）

Refresh Token:
- 有効期限: 30日
- HTTPOnly Cookie で保存
- ローテーション（使用ごとに再発行）
```

#### ロールベースアクセス制御（RBAC）
```
役割:
- citizen: 一般市民（目撃報告、タスク実行）
- volunteer: ボランティア監視員（パトロール報告）
- expert: 専門家（猟友会、対策専門員、現場対応）
- admin: 行政（全データアクセス、設定変更）

権限例:
- sightings:create → all roles
- sightings:verify → expert, admin
- predictions:view → expert, admin
- subsidies:approve → admin only
```

### データ保護

#### 個人情報の暗号化
```
暗号化対象:
- パスワード: bcrypt（コスト10以上）
- 子どもの位置情報: AES-256-GCM
- 個人識別情報: AES-256-CBC

鍵管理:
- AWS KMS / Google Cloud KMS
- 定期的なローテーション（90日）
```

#### 位置情報の匿名化
```
ユーザーオプション:
- 匿名投稿モード
  - ユーザー名を表示しない
  - 正確な位置を500mグリッドに丸める

管理者向けデータ:
- 統計データは集計のみ
- 個人を特定できない形式でエクスポート
```

### 通信セキュリティ

#### HTTPS/TLS
```
- TLS 1.3のみ許可
- HSTS (HTTP Strict Transport Security) 有効
- Certificate Pinning（モバイルアプリ）
```

#### WebSocket
```
- WSS (WebSocket Secure) 使用
- 接続時にJWT認証
- メッセージレベルの暗号化
```

### 攻撃対策

#### レート制限
```javascript
// Redis-based rate limiting
const rateLimits = {
  '/api/sightings': {
    windowMs: 60 * 1000,  // 1分
    max: 10  // 最大10リクエスト
  },
  '/api/auth/login': {
    windowMs: 15 * 60 * 1000,  // 15分
    max: 5  // 最大5回（総当たり攻撃対策）
  }
};
```

#### 入力検証・サニタイゼーション
```javascript
// Joi schema例
const sightingSchema = Joi.object({
  location: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required()
  }).required(),
  bearCount: Joi.number().integer().min(1).max(10),
  behavior: Joi.string().valid('walking', 'eating', 'running', 'sitting')
});

// HTMLサニタイゼーション
import DOMPurify from 'dompurify';
const cleanNotes = DOMPurify.sanitize(userInput);
```

#### SQL Injection対策
```javascript
// ORM使用（Sequelize / Prisma）
// パラメータ化クエリのみ

// Bad (脆弱)
const query = `SELECT * FROM users WHERE email = '${email}'`;

// Good
const user = await User.findOne({ where: { email } });
```

### プライバシーポリシー準拠

#### GDPR / 個人情報保護法
```
実装項目:
✓ ユーザー同意の取得（利用規約、プライバシーポリシー）
✓ データ収集の最小化
✓ データ保持期間の明示
  - 位置情報: 24時間
  - 目撃情報: 2年
  - アカウント情報: アカウント削除まで
✓ ユーザーの権利
  - データアクセス権（エクスポート機能）
  - データ削除権（アカウント削除機能）
  - データ訂正権
✓ データ侵害時の通知体制
```

#### 子どもの保護
```
13歳未満:
- 保護者の同意必須
- 位置情報追跡は保護者のみ設定可能
- 広告表示なし

13歳以上:
- 自身で追跡をオプトアウト可能
- データ管理の自己決定権
```

### セキュリティ監査

#### 定期監査
```
月次:
- アクセスログレビュー
- 異常なアクティビティ検出

四半期:
- ペネトレーションテスト
- 脆弱性スキャン（OWASP ZAP）

年次:
- 第三者セキュリティ監査
- コンプライアンスチェック
```

---

## 運用・保守計画

### モニタリング

#### アプリケーション監視
```
ツール: Sentry + Datadog

監視項目:
- エラー率（目標: <0.1%）
- レスポンスタイム（目標: p95 < 500ms）
- API可用性（目標: 99.9%）
- クラッシュ率（目標: <0.01%）

アラート設定:
- エラー率が0.5%超 → Slackに即時通知
- APIダウン → PagerDuty経由でオンコール担当に電話
```

#### インフラ監視
```
ツール: Grafana + Prometheus

監視項目:
- CPU使用率（目標: <70%）
- メモリ使用率（目標: <80%）
- ディスクI/O
- ネットワーク帯域
- データベース接続数

自動スケーリング:
- CPU使用率 > 70% で自動スケールアウト
- 夜間の低負荷時にスケールイン
```

### バックアップ

#### データベース
```
PostgreSQL:
- 毎日フルバックアップ（深夜2時）
- 1時間ごとのWAL（Write-Ahead Log）アーカイブ
- 保持期間: 30日
- 自動リストアテスト（週1回）

Redis:
- 6時間ごとのRDBスナップショット
- AOF (Append-Only File) 有効
```

#### 画像・動画
```
S3:
- バージョニング有効
- クロスリージョンレプリケーション
- ライフサイクルポリシー
  - 30日後: Infrequent Access
  - 365日後: Glacier
```

### デプロイメント

#### Blue-Green Deployment
```
手順:
1. Green環境に新バージョンをデプロイ
2. スモークテストを実行
3. トラフィックの10%をGreenに切り替え
4. 監視（30分）
5. 問題なければ100%切り替え
6. Blue環境を待機（ロールバック用）

ロールバック:
- 問題検出時、即座にBlue環境に切り戻し
- ダウンタイムほぼゼロ
```

#### カナリアリリース
```
重要機能のリリース:
1. 5%のユーザーに新機能を公開
2. 24時間監視
3. 問題なければ25% → 50% → 100%と段階的に拡大
4. 各段階で監視・検証
```

### インシデント対応

#### オンコール体制
```
Level 1: サービス完全停止
- 対応時間: 15分以内
- 担当: シニアエンジニア + DevOps

Level 2: 重要機能の障害
- 対応時間: 1時間以内
- 担当: バックエンドエンジニア

Level 3: 軽微な不具合
- 対応時間: 24時間以内
- 担当: 通常開発チーム
```

#### ポストモーテム
```
重大インシデント後:
1. 根本原因分析（RCA）
2. タイムライン作成
3. 再発防止策の策定
4. ドキュメント化・共有
5. フォローアップ（2週間後）
```

### ユーザーサポート

#### サポートチャネル
```
- アプリ内FAQ
- メールサポート（support@bearalert.sapporo）
  - 対応時間: 平日9-18時
  - 目標回答時間: 24時間以内
- 緊急ホットライン（ヒグマ遭遇時）
  - 24時間対応
  - 行政・専門員に直接つながる
```

#### よくある質問への自動応答
```
チャットボット統合:
- 「ヒグマに遭遇したらどうすればいい?」
  → 対処法マニュアルへのリンク
- 「補助金の申請方法は?」
  → 申請フォームへのガイド
- 「通知が来ない」
  → トラブルシューティング手順
```

---

## 予算・リソース

### 開発コスト（12ヶ月）

#### 人件費
```
チーム構成:
- プロジェクトマネージャー: 1名（月80万円 × 12ヶ月）= 960万円
- バックエンドエンジニア: 2名（月70万円 × 12ヶ月）= 1,680万円
- フロントエンド/モバイルエンジニア: 2名（月70万円 × 12ヶ月）= 1,680万円
- AIエンジニア: 1名（月80万円 × 6ヶ月）= 480万円
- デザイナー: 1名（月60万円 × 6ヶ月）= 360万円
- QAエンジニア: 1名（月50万円 × 6ヶ月）= 300万円

小計: 5,460万円
```

#### インフラ・運用コスト
```
クラウド（AWS）:
- EC2（APIサーバー）: 月10万円 × 12ヶ月 = 120万円
- RDS（PostgreSQL）: 月15万円 × 12ヶ月 = 180万円
- S3（画像ストレージ）: 月5万円 × 12ヶ月 = 60万円
- CloudFront（CDN）: 月3万円 × 12ヶ月 = 36万円
- その他（Lambda, SageMaker等）: 月7万円 × 12ヶ月 = 84万円

外部サービス:
- Firebase（FCM）: 月2万円 × 12ヶ月 = 24万円
- Twilio（SMS）: 月3万円 × 12ヶ月 = 36万円
- Google Maps API: 月10万円 × 12ヶ月 = 120万円
- モニタリング（Datadog, Sentry）: 月5万円 × 12ヶ月 = 60万円

小計: 720万円
```

#### その他
```
- Apple Developer Program: 1.2万円/年
- Google Play Developer: 2.5万円（初回のみ）
- ドメイン・SSL証明書: 5万円/年
- デザインツール（Figma）: 10万円/年
- プロジェクト管理ツール: 15万円/年
- 法務・コンプライアンス: 50万円

小計: 約84万円
```

#### 総開発コスト
```
合計: 約6,264万円

内訳:
- 人件費: 87%
- インフラ: 12%
- その他: 1%
```

### 運用コスト（年間）

```
人件費:
- 運用エンジニア: 2名 × 月60万円 = 1,440万円
- サポート担当: 1名 × 月40万円 = 480万円

インフラ:
- 上記と同等（月40万円 × 12ヶ月）= 480万円

保守・改善:
- 機能追加・改善: 年間500万円

合計: 約2,900万円/年
```

### 資金調達案

#### 公的資金
```
1. 環境省「野生鳥獣管理事業費」
   - 対象: ICTを活用した野生動物管理
   - 補助率: 50%
   - 申請可能額: 最大3,000万円

2. 総務省「地域IoT実装事業」
   - 対象: 地域課題解決のICT活用
   - 補助率: 50%
   - 申請可能額: 最大5,000万円

3. 札幌市独自予算
   - ヒグマ対策費から一部充当
   - 観光振興予算との連携
```

#### 民間資金
```
1. 企業協賛・CSR
   - 北海道関連企業（JR北海道、雪印メグミルク等）
   - IT企業（楽天、サイバーエージェント等）
   - 目標: 1,000万円

2. クラウドファンディング
   - 市民・観光客向け
   - リターン: アプリ内バッジ、名前掲載
   - 目標: 500万円

3. ふるさと納税
   - 札幌市のヒグマ対策事業として募集
   - 目標: 1,000万円
```

#### 将来的な収益化
```
（無料アプリを基本としつつ）

1. プレミアム機能（任意）
   - 高度な分析レポート: 月額500円
   - 対象: 研究者、メディア

2. データ販売
   - 匿名化された統計データ
   - 対象: 研究機関、他自治体

3. エコツアー連携
   - ヒグマ対策ツアーの予約手数料
   - 対象: 観光客

※市民の安全が最優先のため、基本機能は永久無料
```

---

## 成功指標（KPI）

### アプリ利用指標

```
ユーザー数:
- 1年目: 札幌市民の10%（20万人）
- 3年目: 札幌市民の30%（60万人）

アクティブ率:
- DAU/MAU: 30%以上
- 週次利用: 50%以上

目撃情報:
- 投稿数: 月100件以上
- 信頼度の高い情報（スコア0.7以上）: 70%以上
- 専門家の検証率: 90%以上
```

### 安全指標

```
最重要KPI:
- 人身事故件数: ゼロ維持

通学路の安全:
- 危険エリア回避率: 80%以上
- 保護者の安心度: 向上率50%以上（アンケート）

早期警告:
- 目撃から通知まで: 平均5分以内
- 高リスク出没の対応時間: 平均30分以内
```

### 予防対策指標

```
市民の実践率:
- ゴミ管理の徹底: 現在20% → 60%
- 電気柵設置: 現在50世帯 → 200世帯
- 草刈り活動参加: 現在100人 → 500人

成果:
- 住宅街での出没件数: 30%減
- 誘引物起因の出没: 50%減
```

### 行政効率化指標

```
業務時間:
- 情報収集・共有: 66%削減（道南の事例参考）
- 対応出動回数: 適切な判断により20%削減

予算効率:
- 事後対応コスト: 50%削減
- ROI（投資対効果）: 3年で200%
```

---

## リスクと対策

### 技術的リスク

#### リスク1: スケーラビリティ不足
```
想定: 緊急時のアクセス集中でサーバーダウン

対策:
- オートスケーリング設定
- CDN活用（静的コンテンツ）
- 負荷分散（ロードバランサー）
- キャッシュ戦略（Redis）
- 定期的な負荷テスト
```

#### リスク2: AI誤検知
```
想定: 個体識別やリスク予測の精度不足

対策:
- 人間（専門家）による最終確認フロー
- 信頼度スコアの明示
- 継続的なモデル改善
- フィードバックループの構築
```

### 運用リスク

#### リスク3: 誤報・イタズラ投稿
```
想定: 不正確な情報や悪意ある投稿

対策:
- 信頼度スコアリング
- 専門家による検証
- 投稿履歴に基づく信頼度調整
- 悪質ユーザーのBANシステム
- 通報機能
```

#### リスク4: プライバシー侵害
```
想定: 位置情報の不適切な利用

対策:
- 厳格なアクセス制御
- データ暗号化
- 定期的なセキュリティ監査
- ユーザー教育（プライバシー設定）
- 透明性レポートの公開
```

### 社会的リスク

#### リスク5: 過度な不安の喚起
```
想定: 情報過多で市民がパニックに

対策:
- 適切な通知頻度の設定
- 安全確認メッセージの配信
- 冷静な対応を促すコンテンツ
- カウンセリング窓口の案内
```

#### リスク6: 既存システムとの競合
```
想定: 行政の既存LINE配信と重複・混乱

対策:
- 行政との緊密な連携
- データ統合・API連携
- 役割分担の明確化
- 段階的な移行計画
```

---

## まとめ

### アプリの価値提案

```
市民にとって:
✓ リアルタイムで危険を察知
✓ 子どもの安全を確保
✓ 予防行動を習慣化
✓ 安心感の向上

行政にとって:
✓ 効率的な情報収集
✓ データに基づく政策立案
✓ 業務時間・コスト削減
✓ 市民との協働体制

専門家にとって:
✓ 迅速な現場対応
✓ AI支援による効率化
✓ 行動パターンの把握
✓ 効果的な対策立案
```

### 成功への道筋

```
短期（1年）:
→ MVP版リリース
→ 市民の20%が利用
→ 出没情報の共有速度向上

中期（3年）:
→ フル機能版リリース
→ AI予測の実用化
→ 住宅街での出没30%減

長期（5年）:
→ 人身事故ゼロの維持
→ 他自治体への展開
→ ヒグマとの共生モデル確立
```

### 次のステップ

```
1. ステークホルダーとの協議
   - 札幌市役所（環境局）
   - 猟友会
   - 学校・PTA
   - 市民代表

2. 予算確保
   - 補助金申請
   - 企業協賛の募集

3. プロトタイプ開発
   - 4週間でMVPの簡易版を作成
   - ステークホルダーにデモ

4. 本格開発開始
   - チーム編成
   - 開発キックオフ
```

---

**作成日:** 2025年11月7日
**バージョン:** 1.0
**次回更新予定:** 要件定義後
