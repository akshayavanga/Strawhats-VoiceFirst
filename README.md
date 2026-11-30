# VoiceFirst | వాయిస్‌ఫస్ట్ | वॉइसफ़र्स्ट

**A Multilingual Telugu (`te-IN`), Hindi (`hi-IN`), and English (`en-IN`) Voice-Based Business Assistant for Small Indian Shop Owners.**

VoiceFirst helps kirana stores, grocery shops, and micro-retailers record daily sales, manage inventory stock levels, track customer credit (*Udhaar / Khata*), and review real-time business reports using natural voice commands or quick manual entry.

---

## Problem Statement & Target Users

### Problem Statement
Small Indian shopkeepers manage hundreds of daily cash, UPI, and credit (*Udhaar*) transactions along with fluctuating stock quantities. Traditional POS/accounting software is often English-only, keyboard-heavy, and too complex during busy counter hours—leading to unrecorded credit, forgotten repayments, stockouts, and paper-ledger errors.

### Target Users
- Kirana and provisional store owners
- Local vegetable, grain, dairy, and general merchants
- Small retail shopkeepers across India who prefer **Telugu (`te-IN`)**, **Hindi (`hi-IN`)**, or **English (`en-IN`)** with seamless switching and zero data loss

---

## Features & Supported Languages

### Supported Languages
- **Telugu (`te-IN`)** — Default primary language
- **Hindi (`hi-IN`)** — Full Devanagari UI, Hindi product/report localization, Hindi voice command parsing, and `hi-IN` speech recognition/TTS
- **English (`en-IN`)** — Indian English localization and voice commands
- Instant 3-way language switcher in the header (`తెలుగు` / `हिन्दी` / `English`, persisted in `localStorage` without altering saved sales, customer, or inventory records)

### Core Modules
1. **Home Dashboard**
   - Live Today's Sales total (UPI + Cash + bill count)
   - Total pending customer Udhaar & overdue account count
   - Total inventory product count & automatic low-stock alerts
   - Cash Drawer total (Cash sales + Cash Udhaar repayments collected today)
   - Quick-action shortcuts and Voice Assistant hero trigger
2. **Voice Assistant (`Web Speech API` + Trilingual Parser)**
   - Supports spoken or typed commands in Telugu (`te-IN`), Hindi (`hi-IN`), and English (`en-IN`):
     - Record cash/UPI/Udhaar sales (e.g., `"5 కేజీల చక్కెర ₹225 నగదు"`, `"5 किलो चीनी ₹225 नकद बिक्री"`, `"1 kg Toor Dal 160 udhaar for Ramu"`)
     - Check customer dues (e.g., `"రమేష్ బాకీ ఎంత ఉంది?"`, `"रमेश का बाकी कितना है?"`, `"How much does Ramesh owe?"`)
     - Check product stock (e.g., `"కందిపప్పు స్టాక్ ఎంత ఉంది?"`, `"तूर दाल का स्टॉक कितना बचा है?"`, `"Check Toor Dal stock"`)
     - Record repayments by voice (e.g., `"रमेश ने ₹200 दिए"`, `"Ramu paid ₹200 Cash"`)
   - Editable confirmation card before saving any transaction
   - Optional Telugu/Hindi/English Text-to-Speech confirmation (`speechSynthesis` using `te-IN` / `hi-IN` / `en-IN`)
   - Built-in manual command input fallback when microphone access is unavailable
3. **Sales Management**
   - Manual and voice-confirmed sales with product link, quantity, unit price, auto-calculated total, date, and payment mode (`Cash`, `UPI`, `Udhaar`)
   - Daily sales summary cards and search/mode/date filtering
   - Edit and Void/Delete transactions with confirmation and atomic inventory stock reconciliation
   - Single-deduction guarantee + duplicate rapid-submission protection
4. **Customers & Udhaar (Khata) Management**
   - Register customers with 10-digit mobile number validation and duplicate checks
   - Record new Udhaar credit entries and partial/full repayments
   - Customer-wise running-balance Khata history with credit/payment filtering
   - Search by customer name or mobile digits, plus copyable WhatsApp reminder messages
5. **Goods & Stock (Inventory) Management**
   - Add, edit, and delete products (name, category, quantity, unit, unit price, low-stock threshold)
   - Search by product name/unit/category and toggle between Table and Card views
   - Restock incoming goods with quick quantity presets (`+5`, `+10`, `+25`, `+50`)
   - Configurable default and per-product low-stock thresholds
   - Automatic single stock deduction on confirmed sales with non-negative stock guards
6. **Reports**
   - Real-time **Daily**, **Weekly**, and **Monthly** sales summaries derived strictly from actual saved records
   - Custom date-range filtering, visual trend bar chart, payment-mode distribution bars, and best-selling products ranking
   - Live pending Udhaar breakdown and low-stock products table
   - **Print Report** (`@media print` layout) and **CSV Export**

---

## Technology Stack & Architecture

- **Frontend:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** `lucide-react`
- **Speech & Audio:** Browser `Web Speech API` (`SpeechRecognition` / `webkitSpeechRecognition`) and `speechSynthesis`
- **Persistence:** Client-side `localStorage` (`voicefirst_lang`, `voicefirst_inventory_data`, `voicefirst_sales_records`, `voicefirst_customers_data`, `voicefirst_default_low_threshold`)
- **Container Runtime:** Multi-stage Docker build (`node:22-alpine` builder -> `nginx:1.27-alpine` static SPA server on port `3000`)

VoiceFirst runs as a self-contained client-side Single Page Application (SPA)—no separate database server or external API backend is required.

---

## Prerequisites

### For Local Node.js Setup
- **Node.js** `v20+` (recommended `v22 LTS`)
- **npm** `v10+`
- Modern Chromium-based browser (Google Chrome / Microsoft Edge) for Web Speech API voice recognition

### For Docker Setup
- **Docker** (`v24+`) and **Docker Compose** (`v2+`)

---

## Local Setup (Step-by-Step)

1. **Clone the repository** (or navigate into the project directory):
   ```bash
   git clone <your-repository-url>
   cd voicefirst
   ```
2. **Optional environment file**:
   No `.env` file is required to run VoiceFirst, but you can copy `.env.example` if needed:
   ```bash
   cp .env.example .env
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Start the development server**:
   ```bash
   npm run dev
   ```
5. **Open in browser**:
   Visit `http://localhost:3000`

### Useful npm Scripts
- `npm run dev` — Starts Vite dev server on `0.0.0.0:3000`
- `npm run build` — Compiles production bundle into `dist/`
- `npm run preview` — Previews the production build locally
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`)

---

## Docker Setup

VoiceFirst includes a multi-stage `Dockerfile`, `nginx.conf`, `.dockerignore`, and `docker-compose.yml` configured to build the Vite bundle and serve it over Nginx on port `3000`.

### Build and Start with Docker Compose
```bash
docker compose up --build
```

To run in detached (background) mode:
```bash
docker compose up --build -d
```

To stop the container:
```bash
docker compose down
```

### Local URL & Port
- **Application URL:** `http://localhost:3000`
- **Container & Host Port Mapping:** `3000:3000`
- **Restart Policy:** `unless-stopped`

---

## Environment Variables & API Key Configuration

- **Current Status:** VoiceFirst does **not** currently require or call the Gemini API. All voice recognition (`te-IN` / `hi-IN` / `en-IN`), command parsing, calculations, and persistence run locally in the browser without external API keys.
- **Variable Name:** `GEMINI_API_KEY` (listed with a safe placeholder in `.env.example`).
- **Secret Protection:** `.env` and `.env.*` files are excluded from Git via `.gitignore` (while `.env.example` stays committed with placeholder values only). Never place real API keys in `src/`, frontend bundles, browser network responses, GitHub commits, or logs.
- **How to Configure `GEMINI_API_KEY` (If Adding Gemini Features Later):**
  1. Copy `.env.example` to `.env` locally (or configure `GEMINI_API_KEY` in your hosting platform's **Secrets** panel):
     ```bash
     cp .env.example .env
     ```
  2. Set `GEMINI_API_KEY="your_actual_key_here"` inside `.env` (server-side only—do **not** prefix it with `VITE_`).
  3. Add a Node/Express backend route (e.g., `/api/*` in `server.ts`) that reads `process.env.GEMINI_API_KEY` using `@google/genai` on the server so the secret is never exposed to frontend JavaScript.

---

## Project Folder Structure

```text
.
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── README.md
├── docker-compose.yml
├── index.html
├── metadata.json
├── nginx.conf
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                     # Root state, inventory/sales/customer handlers & modals
    ├── index.css                   # Tailwind CSS v4 setup, animations & print stylesheet
    ├── main.tsx                    # React entry point
    ├── types.ts                    # Shared TypeScript interfaces
    ├── components/
    │   ├── CustomerModals.tsx      # Add/edit customer, add Udhaar, repayment & khata modals
    │   ├── CustomersView.tsx       # Customers & Udhaar list, search & WhatsApp reminder
    │   ├── DashboardView.tsx       # Live shopkeeper metrics, quick actions & low-stock alerts
    │   ├── Header.tsx              # App header, 3-way language toggle (te/hi/en) & mic button
    │   ├── InventoryModals.tsx     # Add/edit product, restock & delete confirmation modals
    │   ├── InventoryView.tsx       # Inventory table/cards, threshold config & alerts
    │   ├── ManualSaleModal.tsx     # Record or edit sales with live stock checks
    │   ├── Navigation.tsx          # Desktop sidebar, mobile bottom nav & floating mic FAB
    │   ├── ReportsView.tsx         # Period analytics, charts, CSV export & print report
    │   ├── SalesView.tsx           # Daily summary, sales history, edit & void confirmation
    │   └── VoiceModal.tsx          # Web Speech API capture, parser cards & manual fallback
    ├── data/
    │   └── initialData.ts          # Initial catalog & customer ledger seed (zero fake sales)
    ├── i18n/
    │   └── translations.ts         # Complete Telugu (te), Hindi (hi) & English (en) dictionary + helpers
    └── utils/
        ├── reports.ts              # Period aggregations, chart buckets & top-product metrics
        ├── salesParser.ts          # Trilingual Telugu/Hindi/English voice command parser
        └── storage.ts              # localStorage persistence & customer balance helpers
```

---

## Troubleshooting

- **Port `3000` is already in use**
  - Stop any local process using port `3000`, or adjust the host port mapping in `docker-compose.yml` (e.g., `"3001:3000"`).
- **Microphone permission denied or Voice Recognition unavailable**
  - Ensure you access the app via `http://localhost:3000` or `https://` (browsers block microphone access on insecure `http://` LAN IPs).
  - Use Google Chrome or Microsoft Edge for best `te-IN` / `hi-IN` / `en-IN` Web Speech API support.
  - Use the built-in manual command input inside the Voice Assistant modal as an immediate fallback.
- **Data disappeared after switching browsers or clearing cache**
  - VoiceFirst persists data in browser `localStorage` on the active browser profile. Avoid clearing site storage if you want to keep saved records, or export sales CSV snapshots from **Reports**.
- **Docker build cache issues after dependency updates**
  - Rebuild cleanly without cache:
    ```bash
    docker compose build --no-cache && docker compose up
    ```

---

## Known Limitations

- **Browser Compatibility for Voice Recognition:** `SpeechRecognition` / `webkitSpeechRecognition` is supported primarily in Chromium-based desktop and Android browsers. Firefox and certain iOS/embedded WebViews do not reliably support `te-IN` or `hi-IN` Web Speech recognition.
- **Text-to-Speech Voice Packs:** `speechSynthesis` playback in `te-IN` or `hi-IN` depends on whether Hindi/Telugu TTS voices are installed in the user's operating system/browser; if unavailable, visual cards still display the full response.
- **Online Dependency for Browser Speech Services:** While app state works locally, Chromium's `te-IN` and `hi-IN` speech-to-text engines typically require an active internet connection to transcribe spoken audio.
- **Single-Browser Local Storage:** Data is stored per browser/device in `localStorage` with no multi-device cloud synchronization or user authentication.
- **No Separate Expense Ledger:** Revenue, Udhaar dues, and stock valuation are computed from saved sales, customer khata, and inventory records; business operating expenses are not tracked separately.
