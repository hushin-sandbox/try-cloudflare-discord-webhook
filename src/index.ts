import { Hono } from 'hono'

type Bindings = {
  DISCORD_WEBHOOK_URL: string
}

const app = new Hono<{ Bindings: Bindings }>()

// Discord Webhookに通知を送る関数
async function sendDiscordNotification(
  webhookUrl: string,
  message: string,
  request: Request
) {
  const payload = {
    content: message,
    embeds: [
      {
        title: '🔔 エンドポイントアクセス通知',
        color: 0x5865f2, // Discord Blue
        fields: [
          {
            name: 'URL',
            value: request.url,
            inline: false,
          },
          {
            name: 'メソッド',
            value: request.method,
            inline: true,
          },
          {
            name: 'タイムスタンプ',
            value: new Date().toISOString(),
            inline: true,
          },
        ],
      },
    ],
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      console.error('Discord通知の送信に失敗:', response.statusText)
    }
  } catch (error) {
    console.error('Discord通知の送信中にエラーが発生:', error)
  }
}

// ルート - 基本的なヘルスチェック
app.get('/', (c) => {
  return c.json({
    status: 'ok',
    message: 'Cloudflare Discord Webhook Service',
    endpoints: {
      '/notify': 'Discord通知を送信するエンドポイント',
      '/api/event': 'イベント通知用エンドポイント（例）',
    },
  })
})

// /notify - Discord通知を送信するメインエンドポイント
app.get('/notify', async (c) => {
  const webhookUrl = c.env.DISCORD_WEBHOOK_URL

  if (!webhookUrl) {
    return c.json(
      {
        error: 'DISCORD_WEBHOOK_URLが設定されていません',
        hint: 'wrangler secret put DISCORD_WEBHOOK_URL で設定してください',
      },
      500
    )
  }

  // Discord通知を送信
  await sendDiscordNotification(
    webhookUrl,
    '✨ /notify エンドポイントにアクセスがありました！',
    c.req.raw
  )

  return c.json({
    success: true,
    message: 'Discord通知を送信しました',
  })
})

// /api/event - カスタムイベント用エンドポイント（例）
app.post('/api/event', async (c) => {
  const webhookUrl = c.env.DISCORD_WEBHOOK_URL

  if (!webhookUrl) {
    return c.json(
      {
        error: 'DISCORD_WEBHOOK_URLが設定されていません',
      },
      500
    )
  }

  // リクエストボディを取得（オプション）
  let eventData = {}
  try {
    eventData = await c.req.json()
  } catch {
    // JSON以外のリクエストの場合は無視
  }

  const message = `📬 イベントが発生しました: ${JSON.stringify(eventData, null, 2)}`

  // Discord通知を送信
  await sendDiscordNotification(webhookUrl, message, c.req.raw)

  return c.json({
    success: true,
    message: 'イベント通知を送信しました',
    data: eventData,
  })
})

// カスタムメッセージ付き通知エンドポイント
app.get('/notify/:message', async (c) => {
  const webhookUrl = c.env.DISCORD_WEBHOOK_URL
  const customMessage = c.req.param('message')

  if (!webhookUrl) {
    return c.json(
      {
        error: 'DISCORD_WEBHOOK_URLが設定されていません',
      },
      500
    )
  }

  await sendDiscordNotification(
    webhookUrl,
    `💬 ${decodeURIComponent(customMessage)}`,
    c.req.raw
  )

  return c.json({
    success: true,
    message: `カスタムメッセージを送信しました: ${customMessage}`,
  })
})

export default app
