# 添削くん

AI画像生成講座用の表紙添削アプリ（フロントエンド）

## 概要

「添削くん」は、Stable Diffusionで生成した表紙画像を自動評価するWebアプリです。
バックエンドの「みずしまださん」と連携して、構図・色彩・文字配置を分析し、具体的な改善提案を提供します。

## 機能

- **ドラッグ&ドロップ対応**: 簡単な画像アップロード
- **リアルタイム解析**: みずしまださんによる即座の評価
- **詳細スコア表示**: 総合点 + 項目別評価
- **具体的フィードバック**: 改善点の明確な提案
- **レスポンシブ対応**: PC・タブレット・スマホで利用可能

## 技術構成

- **HTML5/CSS3/JavaScript** (バニラJS)
- **Fetch API** (みずしまださん連携)
- **レスポンシブデザイン**

## ローカル開発

### 1. 基本動作確認

```bash
# Python簡易サーバー
python -m http.server 3000

# または Node.js
npx http-server -p 3000

# ブラウザでアクセス
open http://localhost:3000
```

### 2. モックAPIモード

```bash
# URLパラメータでモック有効化
open http://localhost:3000?mock=true
```

または開発者コンソールで：
```javascript
// モックモード切り替え
toggleMockMode()

// カスタムレスポンス生成
generateMockResponse(85) // 85点のレスポンス
```

### 3. デバッグ機能

```javascript
// デバッグ情報表示
debugApp()

// アプリインスタンスへのアクセス
window.appInstance
```

## みずしまださん連携

### API仕様

**エンドポイント**: `POST /api/analyze`

**リクエスト**:
```
Content-Type: multipart/form-data
Body: image file (JPEG/PNG/WebP, max 10MB)
```

**レスポンス**:
```json
{
  "success": true,
  "score": 68,
  "details": {
    "text": 45,
    "composition": 78, 
    "color": 72
  },
  "feedback": {
    "text": "タイトルが小さすぎます...",
    "composition": "構図バランスは良好です...",
    "color": "色彩バランスも適切です..."
  }
}
```

### 環境別URL設定

- **ローカル**: `http://localhost:8000`
- **本番**: `https://mizushima-san-api.herokuapp.com`

## エラーハンドリング

- ファイル形式チェック (JPEG/PNG/WebP)
- サイズ制限 (10MB以下)
- ネットワークエラー対応
- タイムアウト処理 (30秒)
- ユーザーフレンドリーなエラーメッセージ

## デプロイ

### Vercel (推奨)

```bash
# Vercel CLI
npm i -g vercel
vercel

# 設定
# プロジェクト名: sassaku-kun
# フレームワーク: Other (静的サイト)
```

### Netlify

```bash
# ビルド設定不要（静的サイト）
# ディレクトリ: ./
```

## ファイル構成

```
sassaku-kun/
├── index.html          # メインHTML
├── src/
│   ├── css/
│   │   └── style.css   # スタイルシート
│   ├── js/
│   │   ├── api.js      # みずしまださん連携
│   │   ├── mock-api.js # モックAPI（テスト用）
│   │   ├── ui.js       # UI制御
│   │   └── app.js      # メインアプリ
│   └── assets/
│       └── images/     # 画像ファイル
├── README.md
└── .gitignore
```

## ブラウザ対応

- Chrome 80+
- Safari 13+
- Firefox 75+
- Edge 80+

## 開発ロードマップ

### Phase 1: 基本機能 ✅
- [x] UI実装
- [x] ファイルアップロード
- [x] みずしまださん連携API
- [x] モックAPI（テスト用）
- [x] エラーハンドリング

### Phase 2: 連携テスト
- [ ] みずしまださんとの統合テスト
- [ ] 性能テスト
- [ ] ユーザビリティテスト

### Phase 3: 本番運用
- [ ] 講座での試験運用
- [ ] フィードバック収集・改善
- [ ] 機能拡張検討

## 連絡先

AI画像生成講座プロジェクト