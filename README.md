# RoomSnap AI 🏠✨

AI-powered room redesign app. Upload a photo, pick a style, get a real AI redesign in ~20 seconds.

---

## 🚀 Deploy in 5 steps (all free)

### Step 1 — Get a Replicate API key
1. Go to [replicate.com](https://replicate.com) and sign up (free)
2. Go to Account → API Tokens
3. Copy your token (starts with `r8_`)

### Step 2 — Push to GitHub
1. Create a new repo at github.com
2. Upload all these files into it (drag and drop works)

### Step 3 — Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign up with GitHub
2. Click "Add New Project" → import your GitHub repo
3. Click Deploy — it will fail the first time (that's fine, we need to add the API key)

### Step 4 — Add your Replicate key to Vercel
1. In your Vercel project → Settings → Environment Variables
2. Add: `REPLICATE_API_KEY` = your key from Step 1
3. Click Save, then go to Deployments → Redeploy

### Step 5 — Set up Gumroad (to get paid)
1. Go to [gumroad.com](https://gumroad.com) and sign up
2. Create 3 products: £3 / £5 / £9
3. In each product's "Thank You" email, add the unlock codes from `app/page.jsx`
4. Replace `GUMROAD_STARTER`, `GUMROAD_POPULAR`, `GUMROAD_UNLIMITED` URLs in `app/page.jsx`
5. Replace `KOFI_URL` with your Ko-fi link
6. Replace `AMAZON_TAG` with your Amazon Associates tag
7. **Change all the codes in `VALID_CODES`** to your own random strings

---

## 📁 File structure

```
roomsnap-ai/
├── app/
│   ├── layout.js              # Next.js root layout
│   ├── page.jsx               # Main app (UI + paywall + credits)
│   └── api/
│       └── generate/
│           └── route.js       # Replicate API call (server-side)
├── .env.example               # Copy to .env.local and add your key
├── .gitignore
├── next.config.js
└── package.json
```

---

## 💰 Revenue streams

| Stream | How |
|--------|-----|
| Gumroad credit packs | £3 / £5 / £9 one-off payments |
| Ko-fi tips | Voluntary support |
| Amazon affiliate | Clicks on furniture cards |

---

## 🔑 Important — change unlock codes before launch!

The codes in `VALID_CODES` are examples. Replace ALL of them with your own unique strings before going live. Anyone who sees this README could guess the example codes.

Good code format: `RS-[RANDOM]-[RANDOM]` e.g. `RS-X7K2-P9QM`

---

## 🛠 Local development

```bash
npm install
cp .env.example .env.local
# Add your REPLICATE_API_KEY to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)
