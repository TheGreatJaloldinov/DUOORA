# DUOORA v1.0 Real Project Starter

DUOORA is a romantic two-person Telegram Mini App/web app with a local-first UI and a real backend for pairing, chat, read receipts, typing state, Heartbeat, and shared feature data.


## Included
- Modular project structure: `public/index.html`, `public/css/`, `public/js/`, `public/assets/`
- Existing romantic UI/screens preserved and CSS split into separate files
- Real Express host server + Socket.IO real-time chat
- Pair-code create/join (48-hour expiry)
- Chat history, send status, read receipts (✓ / ✓✓), typing indicator
- Remote Heartbeat delivery (receiver vibrates if device/browser supports it)
- Pair-scoped shared data API for selected features (notes, memories, diary, mood, countdown, pet data)
- Telegram Mini App initData verification on the server
- Local demo authentication for localhost only when explicitly enabled
- SQLite database


## Requirements
- Node.js 20 or newer
- Telegram bot token for production Telegram Mini App authentication


## Local development
1. Copy `.env.example` to `.env`.
2. Keep `DEV_AUTH=true` for local development only.
3. Install dependencies: `npm install`
4. Run: `npm run dev`
5. Open `http://localhost:3000`

A dev user is created and saved in the browser. To test two users, use another browser/device or clear/change the `duoora_dev_user` localStorage value in dev tools. Pair one account, create a code, then join from the other account.


## Production deployment (Railway / Node host)
1. Push this project to your Git repository.
2. Create a Node service and deploy from the repository.
3. Add a persistent volume mounted at `/data` (SQLite is otherwise ephemeral on most hosts).
4. Set variables:
   - `NODE_ENV=production`
   - `PORT` (host may supply this)
   - `TELEGRAM_BOT_TOKEN` (BotFather token; keep secret)
   - `DUOORA_DB_PATH=/data/duoora.sqlite`
   - `DEV_AUTH=false`
   - `CORS_ORIGIN=https://your-miniapp-domain.example` (optional; replace)
5. Confirm `https://your-host/api/health` returns `ok: true`.
6. Set the Mini App URL for your Telegram bot to the HTTPS deployment URL using BotFather's Mini App configuration.
7. Open the Mini App from Telegram. Telegram initData is validated server-side before pairing/chat API access.


## Telegram authentication
Production API/socket calls require valid Telegram Mini App initData. The server validates the HMAC signature using `TELEGRAM_BOT_TOKEN` and rejects initData older than 24 hours. Do not enable `DEV_AUTH` in production.


## Storage / privacy
- SQLite data is stored in `DUOORA_DB_PATH`; use a persistent volume in production.
- Pairing codes expire after 48 hours and are single-use.
- The database is not encrypted at rest by this project. Protect the host volume and backups.
- Current shared-state API stores feature values as JSON. Do not use it for passwords, payment data, or sensitive secrets.
- Only paired users can read/write pair chat or pair-scoped shared state.


## Notes and known limitations
- Chat is text-only at this stage; file/image/audio uploads and calls are not implemented.
- Telegram push notifications are not implemented; Heartbeat delivery is live while the receiver is connected to the Mini App. Browser vibration is device/browser dependent.
- Some feature screens still use local-first/demo logic. Shared sync is best-effort for selected values, not a full conflict-resolution engine.
- The existing HTML design remains the UI baseline; this project reorganizes files and adds backend connectivity rather than redesigning the screens.
- Run `npm run check` before deployment. The static QA script verifies screen IDs, navigation targets, project files, and core backend/client integration markers. See `QA_REPORT_UZ.md` for the test limitations and deployment checklist.
