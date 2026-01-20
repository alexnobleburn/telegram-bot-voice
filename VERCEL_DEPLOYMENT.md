# Deploying to Vercel

This guide will help you deploy your NestJS Telegram bot to Vercel.

## Prerequisites

1. A Vercel account ([sign up here](https://vercel.com/signup))
2. Vercel CLI installed (`npm i -g vercel`)
3. Your Telegram bot token
4. Your OpenAI API key

## Step 1: Install Dependencies

Make sure all dependencies are installed:

```bash
npm install
# or
pnpm install
```

## Step 2: Set Up Environment Variables

You need to configure the following environment variables in Vercel:

- `TELEGRAM_BOT_TOKEN` - Your Telegram bot token from [@BotFather](https://t.me/botfather)
- `OPENAI_API_KEY` - Your OpenAI API key

### Option A: Using Vercel Dashboard

1. Go to your project on [Vercel Dashboard](https://vercel.com/dashboard)
2. Navigate to **Settings** → **Environment Variables**
3. Add each variable:
   - `TELEGRAM_BOT_TOKEN` = your bot token
   - `OPENAI_API_KEY` = your OpenAI API key
4. Select **Production**, **Preview**, and **Development** environments
5. Click **Save**

### Option B: Using Vercel CLI

```bash
vercel env add TELEGRAM_BOT_TOKEN
vercel env add OPENAI_API_KEY
```

## Step 3: Deploy to Vercel

### Option A: Using Vercel CLI

```bash
# Login to Vercel (first time only)
vercel login

# Deploy
vercel

# For production deployment
vercel --prod
```

### Option B: Using GitHub Integration

1. Push your code to a GitHub repository
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click **Add New Project**
4. Import your GitHub repository
5. Vercel will automatically detect the project settings
6. Make sure environment variables are set (see Step 2)
7. Click **Deploy**

## Step 4: Configure Telegram Webhook

After deployment, you need to set up the webhook URL for your Telegram bot.

### Get Your Vercel Deployment URL

After deployment, Vercel will provide you with a URL like:
```
https://your-project-name.vercel.app
```

### Set the Webhook

Use the Telegram Bot API to set your webhook:

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://your-project-name.vercel.app/api/webhook"
```

Or use a script:

```bash
# Replace YOUR_BOT_TOKEN and YOUR_VERCEL_URL
BOT_TOKEN="YOUR_BOT_TOKEN"
VERCEL_URL="https://your-project-name.vercel.app"

curl -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${VERCEL_URL}/api/webhook"
```

### Verify Webhook

Check if the webhook is set correctly:

```bash
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getWebhookInfo"
```

## Step 5: Test Your Bot

1. Open Telegram and find your bot
2. Send `/start` command
3. Send a voice message
4. The bot should respond with timestamps

## Troubleshooting

### Bot Not Responding

1. **Check webhook status:**
   ```bash
   curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getWebhookInfo"
   ```

2. **Check Vercel logs:**
   - Go to Vercel Dashboard → Your Project → Deployments → Click on latest deployment → Functions → View logs

3. **Verify environment variables:**
   - Make sure `TELEGRAM_BOT_TOKEN` and `OPENAI_API_KEY` are set correctly in Vercel

4. **Check function timeout:**
   - Vercel free tier has a 10-second timeout for serverless functions
   - For longer processing, consider upgrading to Pro plan (60 seconds) or using Vercel Edge Functions

### Function Timeout Issues

If your voice processing takes longer than 10 seconds:

1. Consider upgrading to Vercel Pro plan (60-second timeout)
2. Or implement a background job queue (e.g., using Vercel Cron Jobs or external service)
3. Or optimize your processing to complete faster

### Common Errors

- **401 Unauthorized**: Check your `TELEGRAM_BOT_TOKEN`
- **429 Rate Limit**: Too many requests, wait and retry
- **Function timeout**: Processing takes too long (see above)

## Project Structure

```
.
├── api/
│   └── index.ts          # Vercel serverless function handler
├── src/
│   ├── main.ts           # Standalone server entry point
│   ├── app.module.ts     # NestJS app module
│   └── telegram/         # Telegram bot handlers
├── vercel.json           # Vercel configuration
└── .vercelignore         # Files to ignore during deployment
```

## Local Development

For local development, you can still use the regular NestJS server:

```bash
npm run start:dev
```

For local webhook testing, use a tool like [ngrok](https://ngrok.com/) to expose your local server:

```bash
# Terminal 1: Start your NestJS app
npm run start:dev

# Terminal 2: Expose local server
ngrok http 3000

# Use the ngrok URL to set webhook
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://your-ngrok-url.ngrok.io/api/webhook"
```

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Grammy Documentation](https://grammy.dev/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
