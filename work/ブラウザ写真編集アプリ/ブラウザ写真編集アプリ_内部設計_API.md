# ブラウザ写真編集アプリ 内部設計（API）

## 1. API 全体方針

Draft の API は「設定取得」「プリセット取得」「切り抜きジョブ」の 3 系統に限定する。

方針は以下とする。

1. 全レスポンスは JSON を返す
2. エラー形式は外部設計の標準エラーレスポンスに統一する
3. MVP では認証なし
4. 画像保存 API は持たない
5. 切り抜きジョブは非同期で扱い、クライアントはポーリングする

## 2. エンドポイント一覧

| API | Method | Path | 役割 | 主利用画面 |
|---|---|---|---|---|
| アプリ設定取得 | GET | `/api/app-config` | 制約値と機能フラグ返却 | SCR-002 |
| 出力プリセット取得 | GET | `/api/export-presets` | 保存用プリセット一覧返却 | SCR-002, SCR-003 |
| 切り抜きジョブ作成 | POST | `/api/cutout-jobs` | 切り抜き開始 | SCR-002 |
| 切り抜きジョブ取得 | GET | `/api/cutout-jobs/{jobId}` | ジョブ状態取得 | SCR-002 |
| 切り抜き結果画像取得 | GET | `/api/cutout-jobs/{jobId}/result` | 成功結果画像取得 | SCR-002 |

## 3. DTO 設計

### 3.1 `AppConfigResponse`

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `supportedMimeTypes` | `string[]` | 必須 | `image/png`, `image/jpeg` |
| `maxUploadSizeBytes` | `number` | 必須 | 初期値 `10485760` |
| `supportedBrowsers` | `BrowserSupport[]` | 必須 | Chrome のみ返却 |
| `features.temporarySave` | `boolean` | 必須 | Draft は `false` |
| `features.serverCutout` | `boolean` | 必須 | Draft は `true` |
| `features.formatPresetSave` | `boolean` | 必須 | Draft は `true` |

### 3.2 `ExportPresetDto`

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `presetId` | `string` | 必須 | 一意 ID |
| `presetName` | `string` | 必須 | 画面表示名 |
| `category` | `string` | 必須 | `NORMAL` または `LINE_STAMP` |
| `widthPx` | `number` | 必須 | 出力幅 |
| `heightPx` | `number` | 必須 | 出力高 |
| `fileFormat` | `string` | 必須 | `PNG` または `JPEG` |
| `transparentRequired` | `boolean` | 任意 | 透過必須か |
| `maxFileSizeBytes` | `number` | 任意 | 1MB など |
| `evenSizeRequired` | `boolean` | 任意 | 偶数サイズ制約 |
| `guideMargin` | `GuideMarginDto` | 任意 | ガイド余白 |

### 3.3 `CutoutJobCreateRequest`

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `sessionId` | `string` | 必須 | クライアント側編集セッション ID |
| `sourceImageName` | `string` | 必須 | 元画像ファイル名 |
| `sourceImageMimeType` | `string` | 必須 | `image/png` または `image/jpeg` |
| `sourceImageBase64` | `string` | 必須 | Data URL ではなく純粋な Base64 本体 |
| `processingMode` | `string` | 必須 | 固定値 `AUTO_SUBJECT` |

### 3.4 `CutoutJobResponse`

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `cutoutJobId` | `string` | 必須 | ジョブ ID |
| `jobStatus` | `string` | 必須 | `QUEUED`、`RUNNING`、`SUCCEEDED`、`FAILED` |
| `resultImageRef` | `ResultImageRefDto` | 任意 | 成功時のみ |
| `errorCode` | `string` | 任意 | 失敗コード |
| `errorMessage` | `string` | 任意 | 利用者向け短文 |

## 4. API 詳細

### 4.1 `GET /api/app-config`

役割は以下とする。

1. フロントエンド起動時の制約値取得
2. 機能フラグ取得
3. 対応ブラウザ情報取得

レスポンス 200 例は以下とする。

```json
{
  "supportedMimeTypes": ["image/png", "image/jpeg"],
  "maxUploadSizeBytes": 10485760,
  "supportedBrowsers": [
    {
      "name": "Google Chrome",
      "versionPolicy": "latest"
    }
  ],
  "features": {
    "temporarySave": false,
    "serverCutout": true,
    "formatPresetSave": true
  }
}
```

エラー方針は以下とする。

1. 設定読込失敗は `500 INTERNAL_SERVER_ERROR`
2. 機微情報は返さない

### 4.2 `GET /api/export-presets`

クエリは以下とする。

| パラメータ | 必須 | 型 | 説明 |
|---|---|---|---|
| `category` | 任意 | `string` | `NORMAL`、`LINE_STAMP` |

レスポンス方針は以下とする。

1. `isActive = true` のみ返す
2. デフォルト順で返す
3. Draft ではページングなし

エラー方針は以下とする。

1. 不正カテゴリは `400 VALIDATION_ERROR`
2. DB 障害は `500 INTERNAL_SERVER_ERROR`

### 4.3 `POST /api/cutout-jobs`

役割は以下とする。

1. 画像を受け取りジョブレコードを作成する
2. 一時画像を保存する
3. バックグラウンド処理を起動する
4. 即時に `202 Accepted` を返す

バリデーションは以下とする。

1. MIME type が PNG/JPEG 以外なら `415 UNSUPPORTED_MEDIA`
2. Base64 デコード後サイズが 10MB 超なら `413 PAYLOAD_TOO_LARGE`
3. 同一 `sessionId` で `QUEUED` または `RUNNING` があれば `409 CONFLICT`

レスポンス 202 例は以下とする。

```json
{
  "cutoutJobId": "job_01HRF2M7J4V9A5Y5Y7K6N2R8F3",
  "jobStatus": "QUEUED"
}
```

### 4.4 `GET /api/cutout-jobs/{jobId}`

役割は以下とする。

1. ポーリングでジョブ状態を返す
2. 成功時は結果画像参照を返す

レスポンス方針は以下とする。

1. `QUEUED` と `RUNNING` は `resultImageRef` なし
2. `SUCCEEDED` は `/api/cutout-jobs/{jobId}/result` を返す
3. `FAILED` は `errorCode` と `errorMessage` を返す

### 4.5 `GET /api/cutout-jobs/{jobId}/result`

役割は以下とする。

1. 切り抜き済み PNG を返す
2. `Content-Type: image/png`
3. 成功ジョブのみ返却する

エラー方針は以下とする。

1. ジョブ未存在は `404 NOT_FOUND`
2. 未完了ジョブは `409 CONFLICT`
3. 結果ファイル欠損は `500 INTERNAL_SERVER_ERROR`

## 5. 標準エラー設計

### 5.1 エラー形式

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "userMessage": "入力内容を確認してください。",
    "developerMessage": "category must be one of NORMAL, LINE_STAMP.",
    "details": [
      {
        "field": "category",
        "message": "対象外のカテゴリです。"
      }
    ],
    "traceId": "4f61d0da"
  }
}
```

### 5.2 エラーコード運用

| コード | API | 主原因 | 画面挙動 |
|---|---|---|---|
| `VALIDATION_ERROR` | 全般 | 入力不正 | 項目またはダイアログ内に表示 |
| `UNSUPPORTED_MEDIA` | `POST /api/cutout-jobs` | 非対応形式 | トースト表示、再選択促進 |
| `PAYLOAD_TOO_LARGE` | `POST /api/cutout-jobs` | サイズ超過 | アップロード条件を再表示 |
| `CONFLICT` | `POST /api/cutout-jobs` | 二重起動 | 実行中表示を維持 |
| `NOT_FOUND` | `GET /api/cutout-jobs/*` | 存在しない jobId | 再実行導線表示 |
| `PROCESSING_FAILED` | `GET /api/cutout-jobs/{jobId}` | 切り抜き失敗 | 再実行ボタン表示 |
| `INTERNAL_SERVER_ERROR` | 全般 | 想定外障害 | 汎用エラー表示 |

## 6. キャッシュと再取得方針

方針は以下とする。

1. `app-config` は起動時 1 回取得し、セッション中は再取得しない
2. `export-presets` はカテゴリ単位でキャッシュする
3. `cutout-jobs/{jobId}` は `QUEUED` または `RUNNING` の間のみ 1 秒間隔で再取得する
4. `SUCCEEDED` または `FAILED` 到達でポーリング停止する

## 7. API 実装責務対応

| 層 | 主ファイル | 責務 |
|---|---|---|
| Route | `app/api/routes/*.py` | HTTP 入出力、DTO 変換 |
| Service | `app/services/*.py` | 業務制御、ジョブ実行指示 |
| Repository | `app/repositories/*.py` | SQLite アクセス |
| Worker | `app/workers/cutout_runner.py` | rembg 実行、ファイル保存 |
