# Sol — Voice-First Neighborhood Business Assistant & Hisab PWA

**Sol** is a mobile-first, installable Progressive Web App (PWA) crafted for solo Indian neighborhood service workers (street ironing / dhobi workers) to manage daily orders, regular customers, credit ledgers (*hisab*), daily voice briefings, and WhatsApp UPI payment reminders by speaking instead of typing.

---

## One-Command Docker Launch (Zero API Keys Required)

Sol runs out-of-the-box with **zero `.env` files or API keys required**:

```bash
docker compose up --build
```

Open **http://localhost:3000** (`3000:3000`). Sol boots straight into the pre-seeded **Home Dashboard** (5 regular customers, 6 orders across Pending / Ready / Delivered, and 2 overdue hisab balances).

* **Missing Firebase Keys:** Automatically persists all profile, customer, order, and payment records in `localStorage`.
* **Missing Gemini Key:** Automatically routes speech and sample commands through the built-in deterministic 6-language **Local Voice Mode** parser (`en-IN`, `ta-IN`, `hi-IN`, `te-IN`, `ml-IN`, `kn-IN` -> strict English output) and shows a subtle non-blocking status badge in Settings and the Voice Sheet.

---

## Key Features & Screens

1. **Home Dashboard:** 4 live KPI cards (*Today's Orders, Completed, Pending Hisab, Next Deliveries*), Daily Collection Target bar, **Play Daily Briefing** audio player, and Today's Priority Tasks.
2. **Orders Checklist:** Search & filter across `All`, `Pending`, `Ready`, and `Delivered` with 1-tap checkboxes, status progression, and WhatsApp reminder links.
3. **Customers Directory & History:** Searchable neighborhood accounts with expandable **Customer Detail** view showing Call, WhatsApp, Voice Order trigger, and full order + payment ledger history.
4. **Hisab (Udhar Ledger):** Total Pending vs. Paid Today banner, Cash vs. UPI daily till breakdown, CSV export, and 1-tap **WhatsApp UPI** & **Cash/UPI Received** actions.
5. **Settings & Quick Setup:** Edit Worker/Business Name, UPI ID, 6-language spoken dialect selector, TTS toggle, dhobi unit rate card, Quick Setup onboarding view, and **Reset Demo Data**.
6. **Global Voice Overlay Sheet (`Boliyye` / Tap-to-Talk):** Floating mic button across all tabs with 6-language switcher, live captions, phonetic cleanup (`"cyan"` -> `"iron"`), 4 clickable **Try Sample Voice Command** chips for mic-free testing, English **Confirmation Card** with yellow highlights for missing fields, **Undo** support, and a **2-Try Tap Fallback** number pad + preset time chips.

---

## Local Development

```bash
npm install
npm run test    # Run Vitest unit tests
npm run build   # TypeScript + Vite production bundle check
npm run dev     # Launch dev server on http://localhost:3000
```

To optionally enable Cloud Firestore sync or Gemini Developer API parsing, copy `.env.example` to `.env` and fill in your Spark/free-tier keys.
