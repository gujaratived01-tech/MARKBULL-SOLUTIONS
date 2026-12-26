# TapLink NFC — Dynamic QR & NFC Card Platform

A mobile-first Dynamic QR & NFC business card platform. Print physical QR codes (and program NFC tags) with permanent unique URLs (`/c/1`, `/c/2`, ...), activate them on **first-time scan** using your Admin Password, and customize **Google Review, Instagram, YouTube, WhatsApp**, and custom links anytime from PC or mobile.

## How Your Flow Works

1. **Generate Physical QR Cards:** Open the Admin Panel (`/admin`), click **+ Generate QR Cards**, and create e.g. Cards `#1` to `#20`. Download PNGs or print the QR sheet.
2. **First-Time Scan (Activation):** When a new card (e.g., Card `#1`) is scanned for the very first time, it asks for your **Admin Password**, then opens the setup page where you enter the business name and links (Google Review, Instagram, YouTube, etc.).
3. **Live Customer View:** Once saved, every future scan of Card `#1` opens a fast, mobile-first page showing those action buttons. Tapping a button redirects straight to Google Review, Instagram, YouTube, etc.
4. **Edit Anytime:** Log into `/admin` from PC or mobile to update any card's links, check scan counts, or reset a card.

## Free Live Setup (Supabase + Vercel / Netlify)

### 1. Create Free Database (Supabase)
1. Sign up at [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** in Supabase, paste the contents of `supabase-schema.sql`, and click **Run**.
   - Default Admin Password is `admin123` (change it immediately in the Admin Panel under **Password**).
3. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public key**
4. Paste both into `config.js`.

### 2. Deploy Live (So Any Phone Can Scan)
- **Vercel:** Drag/import the `nfc-qr-app` folder to [vercel.com](https://vercel.com) (uses `vercel.json` for clean `/c/1` and `/admin` URLs).
- **Netlify:** Drag and drop the `nfc-qr-app` folder onto [app.netlify.com/drop](https://app.netlify.com/drop) (uses `_redirects`).

> **Testing Locally:** You can also open `index.html` directly in your browser right now — it automatically runs in **Local Demo Mode** (stored in `localStorage`) until you add your Supabase keys to `config.js`.
