# ⚔ Cyber Arena — Pre-Event Deployment Checklist

## 🔧 Environment Setup

- [ ] Copy `.env.example` to `.env.local` and set `RCTF_URL` to your rCTF instance
- [ ] Set `NODE_ENV=production` in `.env.local`
- [ ] Generate SSL certificates (if using HTTPS)
- [ ] Place cert files in `nginx/ssl/`
- [ ] Uncomment SSL server block in `nginx/nginx.conf`

## 🗄️ Database & Backend

- [ ] Update `docker-compose.yml` with secure database passwords
- [ ] Run `docker compose up -d postgres redis` and verify health
- [ ] Run `docker compose up -d rctf` and verify rCTF is accessible at port 6000
- [ ] Configure rCTF via its admin panel:
  - Set event name, start/end times
  - Import challenges
  - Set correct `RCTF_ORIGIN` to your domain

## 🏗️ Build & Deploy

- [ ] Run `docker compose build nextjs`
- [ ] Run `docker compose up -d`
- [ ] Verify Nginx is proxying correctly at port 80
- [ ] Test all pages: landing, login, register, challenges, scoreboard
- [ ] Test flag submission (correct + wrong)

## 🔒 Security Verification

- [ ] Verify CSP headers are set (check in browser DevTools → Network)
- [ ] Verify X-Frame-Options is DENY
- [ ] Verify X-Content-Type-Options is nosniff
- [ ] Verify no `X-Powered-By` header is sent
- [ ] Verify rCTF is not directly accessible (port 6000 blocked by firewall)
- [ ] Test rate limiting: submit 2 flags rapidly → second should be rejected
- [ ] Test login rate limiting: 6+ rapid attempts → should be blocked
- [ ] Verify httpOnly cookies are set correctly
- [ ] Test CSRF protection: try POST from curl without CSRF token → should fail

## 🎭 Meme System

- [ ] Replace placeholder meme images in `public/memes/` with real memes
- [ ] Replace placeholder audio in `public/sounds/` with real sound effects
- [ ] Verify meme overlay triggers on correct flag submission
- [ ] Verify meme overlay triggers on wrong flag submission
- [ ] Test sound effects play correctly

## 📊 Admin Panel

- [ ] Navigate to `/admin` — verify dashboard loads with stats
- [ ] Test challenge creation from `/admin/challenges`
- [ ] Post a test announcement from `/admin/announcements`
- [ ] Verify scoreboard freeze toggle works in `/admin/settings`

## 🕐 Event Day

- [ ] Verify countdown timer shows correct time
- [ ] Open registration 30 minutes before start
- [ ] Monitor `/admin` dashboard during event
- [ ] Keep Docker logs visible: `docker compose logs -f`
- [ ] Have backup plan if rCTF goes down (mock mode still works)

## 🏁 Post-Event

- [ ] Export submissions CSV from `/admin/submissions`
- [ ] Take final scoreboard screenshot
- [ ] Freeze scoreboard from admin panel
- [ ] Download Docker volumes for backup:
  ```bash
  docker compose exec postgres pg_dump -U rctf rctf > backup.sql
  ```
