# ブラウザ写真編集アプリ

<img src="work/ブラウザ写真編集アプリ/images/image.png" alt="イメージ" width="48%" />  

ブラウザでの写真編集アプリ。

要件定義から外部設計、内部設計までをバイブコーディングで進め、実装を行いました。関連ドキュメントは `work` 配下に整理しています。

## 画面イメージ

<img src="work/ブラウザ写真編集アプリ/images/screenshot.png" alt="スクリーンショット" width="48%" />

## ローカル起動

フロントエンド

```bash
cd frontend
npm install
npm run dev
```

バックエンド

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
