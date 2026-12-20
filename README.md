# Landing Page Komunitas

Template landing page mirip [GDGoC IPB](https://www.gdgocipb.com) — statis, tanpa build step.

## Struktur

```
landing-page/
├── index.html      # Struktur halaman
├── css/
│   └── style.css   # Semua styling (variabel, responsive)
└── js/
    └── app.js      # Interaksi: smooth scroll, tabs, timeline, mini-game
```

## Cara Pakai

### Cara 1: Buka langsung
```bash
# Buka file index.html di browser
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```

### Cara 2: Local server (disarankan)
```bash
npx serve .
# atau
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Isi / Kosongkan

Semua teks placeholder ada di `index.html` — tinggal cari-ganti nama komunitas, deskripsi, dsb.

### Timeline / Jadwal
Data jadwal ada di `js/app.js`, cari konstanta `timelineData`. Format:
```js
{ date: '2026-12-19', title: 'Final & Awwarding', desc: '...' }
```
Indikator "Hari ini" otomatis muncul saat `date` sama dengan tanggal hari ini.

### Mini-game
Section "Sedang Menyiapkan Dino…" bisa dihapus dengan menghapus blok:
- `index.html` → section dengan `id="game"`
- `js/app.js` → IIFE `initGame`
- `css/style.css` → aturan `.game-wrapper` dan `#gameCanvas`

## Deploy

Tidak ada build step, tinggal push folder ini ke:
- **GitHub Pages** → gratis
- **Netlify / Vercel** → drag & drop
- **Firebase Hosting** → `firebase deploy`

## Font

Menggunakan Google Fonts (Space Grotesk, Poppins, Pixelify Sans) — butuh internet saat load.

## Kustomisasi Warna

Ubah variabel di `:root` di atas `css/style.css`:
```css
--paper:  #faf9f2;  /* background utama */
--ink:    #172d43;  /* teks utama / aksen gelap */
--blue:   #2f5f8f;  /* highlight judul */
--accent: #e8a835;  /* badge, kursor, CTA */
```
