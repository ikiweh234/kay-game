Uji browser sungguhan (opsional, tidak ikut `npm test`).
Butuh Playwright dengan Chromium: npm i -D playwright && npx playwright install chromium
Jalankan server: python3 -m http.server 8765 (di folder proyek), lalu:
  node tests/e2e/panah-desktop.js   panah 2D/3D dengan mouse (Shift/Ctrl/Alt, sorot kotak, klik kiri hapus)
  node tests/e2e/panah-sentuh.js    emulasi HP: Mode panah, pemilih warna, tidak menggulir halaman
  node tests/e2e/analisis.js        analisis Stockfish sungguhan di HP dan desktop, mengukur waktu
  node tests/e2e/tinjauan-papan.js  ikon dan panah langkah terbaik di papan 3D dan 2D
Variabel: PW=jalur modul playwright, BASE=http://localhost:8765. Untuk 3D tanpa GPU dipakai swiftshader.
Catatan: ini emulasi (Chromium headless), bukan HP sungguhan.
