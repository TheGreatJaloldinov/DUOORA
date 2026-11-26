# DUOORA v1.0 — QA / Tekshiruv hisoboti

## Tekshiruvlardan o'tgan
- Node.js syntax check: `server.js` va barcha frontend JS modullari
- HTML ekranlar: 23
- Takrorlangan ID: 0
- Navigatsiya route xatolari: 0
- Inline handler'da aniqlanmagan funksiya: 0
- Majburiy loyiha fayllari: mavjud
- Backend endpoint markerlari: mavjud
- Telegram initData tekshiruv kodi: mavjud
- Real-time chat eventlari: mavjud
- Local-first fallback: mavjud
- HTML parser: 23 ta ekran topildi
- CSS parser: 3 ta stylesheet, parsing error 0

## Real backend qo'shilgan
- Pair code yaratish va join, kod 48 soat amal qiladi va bir martalik
- Telegram Mini App initData server-side HMAC tekshiruvi
- SQLite chat history
- Socket.IO real-time chat
- ✓ sent va ✓✓ read receipt
- Typing indicator
- Partner online/offline presence
- Heartbeat recipientga live event, receiver app ochiq bo'lsa vibratsiya
- Pair-scoped shared state API
- Kunlik savol challenge; ikkala javob bir xil bo'lsa +20 XP va +10 energy
- Pair/chat/feature API ruxsat tekshiruvi
- Pair code API rate-limit; chat event rate-limit
- Static server faqat `public/` ni tarqatadi, backend va DB public root'dan chiqarilmaydi

## Tekshiruv cheklovlari
- Browser visual automation ushbu runtime'da administrator blokirovkasi (`ERR_BLOCKED_BY_ADMINISTRATOR`) sababli ishlamadi. Pixel-level screenshot va real tap QA tasdiqlanmadi.
- `npm install` dependency yuklash timeout bo'ldi; shu sabab Express/Socket.IO/SQLite runtime serverni ushbu muhitda ishga tushirib smoke-test qilish imkoni bo'lmadi. Kod syntax va statik QA o'tdi.
- Telegram bot token, production HTTPS domain va persistent hosting volume hali foydalanuvchi tomonidan sozlanishi kerak.
- Ovoz/rasm/video upload, push notification, call, va offline xabar queue hali ishlab chiqilmagan.
- Love Note, Open When, Memories, Diary, Mood, Countdown, Pet, Drawing va boshqa saqlanadigan qiymatlar local-first; tanlangan ma'lumotlar pair serverga sync qilinadi. To'liq conflict resolution, encryption-at-rest va media storage yo'q.

## Production deploydan oldingi checklist
- `npm install`
- `npm run check`
- `NODE_ENV=production`
- `DEV_AUTH=false`
- `TELEGRAM_BOT_TOKEN` ni secret environment variable sifatida kiritish
- `DUOORA_DB_PATH=/data/duoora.sqlite`
- Persistent `/data` volume ulash
- HTTPS host URL ni BotFather Mini App URL ga qo'yish
- Ikki Telegram akkaunt bilan pairing, chat, read receipts, heartbeat, daily challenge test qilish
