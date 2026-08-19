# コントリビューションガイド

ヒグマ見守りアプリへの貢献に興味を持っていただき、ありがとうございます！

## 貢献の方法

### バグ報告

バグを発見した場合は、以下の情報を含めてGitHub Issueを作成してください：

1. バグの説明
2. 再現手順
3. 期待される動作
4. 実際の動作
5. 環境情報（OS、ブラウザ、Node.jsバージョンなど）
6. スクリーンショット（該当する場合）

### 機能リクエスト

新機能の提案は大歓迎です！GitHub Issueで以下を記載してください：

1. 機能の説明
2. ユースケース
3. 期待される効果
4. 実装案（任意）

### プルリクエスト

1. **フォークとクローン**

```bash
git clone https://github.com/your-username/bear-alert-sapporo.git
cd bear-alert-sapporo
```

2. **ブランチを作成**

```bash
git checkout -b feature/your-feature-name
# または
git checkout -b fix/your-bug-fix
```

3. **変更を加える**

- コードスタイルガイドに従う
- 適切なコミットメッセージを書く
- 必要に応じてテストを追加

4. **テスト**

```bash
# バックエンドテスト（今後追加予定）
npm test

# フロントエンドテスト
cd client && npm test
```

5. **コミット**

```bash
git add .
git commit -m "feat: 新機能の説明" 
# または
git commit -m "fix: バグ修正の説明"
```

コミットメッセージの形式：
- `feat:` - 新機能
- `fix:` - バグ修正
- `docs:` - ドキュメントの変更
- `style:` - コードスタイルの変更
- `refactor:` - リファクタリング
- `test:` - テストの追加
- `chore:` - その他の変更

6. **プッシュ**

```bash
git push origin feature/your-feature-name
```

7. **プルリクエストを作成**

GitHub上でプルリクエストを作成し、以下を記載：
- 変更内容の説明
- 関連するIssue番号
- スクリーンショット（UI変更の場合）

## コーディング規約

### JavaScript/React

- ESLintの設定に従う
- 関数コンポーネントとフックを使用
- 適切な命名規則（camelCase）
- コメントは日本語でも英語でも可

### コードスタイル

```javascript
// Good
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    await apiCall();
  } catch (error) {
    console.error('Error:', error);
  }
};

// Bad
const handleSubmit = async(e)=>{
e.preventDefault()
try{
await apiCall()
}catch(error){
console.error('Error:', error)
}
}
```

### データベース

- マイグレーションを使用して変更を管理
- 適切なインデックスを追加
- 外部キー制約を設定

## 開発環境のセットアップ

詳細は `SETUP.md` を参照してください。

## レビュープロセス

1. プルリクエストが作成されると、メンテナーがレビューします
2. 必要に応じて変更が要求されます
3. すべてのチェックが通ると、マージされます

## コミュニティガイドライン

- 敬意を持って接する
- 建設的なフィードバックを提供する
- 多様性を尊重する
- 初心者にも優しく

## ライセンス

このプロジェクトに貢献することで、あなたの貢献がMITライセンスの下で公開されることに同意したものとみなされます。

## 質問がある場合

GitHub Issueで質問するか、プロジェクトメンテナーに連絡してください。

## 謝辞

すべての貢献者に感謝します！🙏

