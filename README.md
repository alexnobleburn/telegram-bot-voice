# Telegram Voice → Timestamps Bot (NestJS + grammY)

Telegram bot that accepts **voice messages**, transcribes them with **OpenAI Whisper**, and returns **generated timestamps (тайм-коды)** using an OpenAI chat model.

### Features

- **Voice message support**: send a Telegram voice message to the bot
- **Transcription**: downloads the voice file from Telegram and transcribes it via OpenAI Whisper
- **Timestamps generation**: splits transcription into segments and asks OpenAI to format timestamps
- **Progress updates**: edits a “progress bar” message while processing

### Tech stack

- **NestJS** (app structure / DI / config)
- **grammY + @grammyjs/nestjs** (Telegram bot integration)
- **axios + form-data** (HTTP + multipart)

### Requirements

- Node.js (LTS recommended)
- Telegram bot token from `@BotFather`
- OpenAI API key

### Environment variables

Create a `.env` file locally (or set these in your hosting provider):

- **`TELEGRAM_BOT_TOKEN`**: Telegram bot token
- **`OPENAI_API_KEY`**: OpenAI API key

### Install

```bash
pnpm install
# or: npm install
```

### Run locally (development)

```bash
pnpm start:dev
# or: npm run start:dev
```

This starts Nest on port **3000** (see `src/main.ts`).

### Deploy to Selectel (VPS / Cloud Server)

This project is a **long-running Node.js service**. The simplest setup on Selectel is: build once, run `dist/main.js` under a process manager.

#### 1) Provision a server

- Create a Selectel Cloud Server (Ubuntu recommended)
- Open inbound ports:
  - **22** (SSH)
  - Optional: **3000** if you expose the Nest HTTP server directly
  - Recommended: **80/443** if you put it behind Nginx

#### 2) Install Node.js and dependencies

On the server:

```bash
sudo apt update
sudo apt install -y nodejs npm
```

Copy the project to the server (git clone / scp), then:

```bash
npm ci
```

#### 3) Configure environment variables

Set these in your environment (or use a `.env` file on the server):

- `TELEGRAM_BOT_TOKEN`
- `OPENAI_API_KEY`

#### 4) Build and run (production)

```bash
npm run build
npm run start:prod
```

#### 5) Keep it running (recommended)

Use a process manager like PM2:

```bash
npm i -g pm2
pm2 start dist/main.js --name telegram-voice-bot
pm2 save
pm2 startup
```

### Notes

- **Telegram delivery mode**: On VPS you can use long polling (no public URL needed). If you prefer webhooks, you’ll need a public HTTPS URL and to call Telegram `setWebhook`.

