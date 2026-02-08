# Cloudflare Discord Webhook

Cloudflare WorkersとHonoを使用してDiscordに通知を送るサンプルアプリケーションです。

## セットアップ

### 1. 依存関係のインストール

```bash
pnpm install
```

### 2. Discord Webhook URLの設定

Discord Webhook URLを環境変数として設定します。

#### ローカル開発用（.dev.vars）

`.dev.vars`ファイルを作成して、以下の内容を追加してください：

```
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN
```

#### 本番環境用

```bash
wrangler secret put DISCORD_WEBHOOK_URL
```

コマンド実行後、Webhook URLの入力を求められます。

## ローカル開発

```bash
pnpm dev
```

ローカルサーバーが起動し、`http://localhost:8787`でアクセスできます。

## デプロイ

```bash
pnpm run deploy
```

## エンドポイント

### `GET /`

サービスの状態とエンドポイント一覧を返します。

### `GET /notify`

Discordに通知を送信します。アクセスすると自動的に通知が送られます。

例：

```bash
curl https://your-worker.workers.dev/notify
```

### `POST /api/event`

カスタムイベントデータと共にDiscordに通知を送信します。

例：

```bash
curl -X POST https://your-worker.workers.dev/api/event \
  -H "Content-Type: application/json" \
  -d '{"event": "user_signup", "user": "john@example.com"}'
```

### `GET /notify/:message`

カスタムメッセージ付きでDiscordに通知を送信します。

例：

```bash
curl https://your-worker.workers.dev/notify/Hello%20from%20API
```

## Discord Webhook URLの取得方法

1. Discordサーバーの設定を開く
2. 「連携サービス」→「ウェブフック」を選択
3. 「新しいウェブフック」をクリック
4. ウェブフックの名前とチャンネルを設定
5. 「ウェブフックURLをコピー」をクリック

## 技術スタック

- [Hono](https://hono.dev/) - 高速で軽量なWebフレームワーク
- [Cloudflare Workers](https://workers.cloudflare.com/) - エッジコンピューティングプラットフォーム
- [Wrangler 4](https://developers.cloudflare.com/workers/wrangler/) - Cloudflare Workers CLI（最新版）

## 設定ファイル

- **wrangler.jsonc** - Wrangler 4の設定ファイル（JSONCフォーマット、コメント付き）
- **.dev.vars** - ローカル開発用の環境変数ファイル

## ライセンス

MIT
