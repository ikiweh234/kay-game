# Benteng Logika: catatan serah terima (v21)

## Tujuan pemilik proyek
Game asah otak yang benar-benar menantang (strategi dan pola), ditambah belajar bahasa Inggris, dengan tampilan 3D yang menarik. Bahasa antarmuka: Indonesia.

Catatan jujur yang harus dipertahankan: belum ada bukti kuat bahwa game seperti ini menaikkan IQ secara umum. Jangan menjanjikan itu.

## Versi online
https://claude.ai/artifact/VUS7yncHNhQfiMXo62TTBP (privat, hanya pemilik, kecuali dibagikan)

## Struktur file (HTML/JavaScript statis, tanpa build)
| File | Isi |
|---|---|
| index.html | Kerangka semua halaman (section) dan urutan skrip |
| app.css, ui.css, mobile.css | Gaya dasar, beranda/menu/dialog, aturan tata letak HP (mobile.css dimuat terakhir) |
| themes.js | Tema papan bersama |
| chess.js | Library chess.js 0.10.3 |
| stockfish.js, LICENSE-stockfish.txt | Engine Stockfish 10 versi JavaScript (GPL), lisensi wajib disertakan |
| math.js, pola.js | Generator soal matematika dan pola |
| tower3d.js | Benteng 3D di beranda (three.js) |
| app.js | Inti: catur, gambit, sudoku, pemecah kode, pola, dual n-back, belajar, catatan harian. Mendefinisikan global `$`, `el`, `R`, `store`, `g`, `S`, `A`, `N`, `put`, `sdraw`, `sm`, dan lainnya |
| soal.js | Soal coding tambahan (menambah `Q.Coding`) |
| three-ui.js | Papan catur 3D dan latar 3D |
| suara.js | Suara English studio (`BLSpeak`): pilih suara, kecepatan, panduan cara baca |
| english.js | English studio: kosakata, grammar, dikte, bacaan |
| analysis.js | Simpan permainan dan analisis kesalahan catur |
| games.js | Rotasi balok 3D, Stroop, Menara Hanoi, puzzle geser |
| ui.js | Beranda, menu bawah, misi harian (benteng 4 lantai), navigasi `#hash`, transisi halaman |
| extra.js | Pengaturan (warna aplikasi, suara, getar), ekspor/impor cadangan, unduh PGN, Sudoku: urungkan, catatan otomatis, jeda; daftar service worker |
| puzzles.js | 5 FEN latihan skakmat 1 langkah (dipakai tes dan extra2.js) |
| extra2.js | Contoh interaktif, XP dan pencapaian, Puzzle hari ini, Petunjuk teknik sudoku, jam catur, latihan taktik |
| extra3.js | Latihan endgame dan `advancedHint` (pasangan kandidat, pointing pair) |
| sw.js | Service worker: jaringan dulu, cache saat offline. Naikkan nama cache (`C`) setiap rilis |
| manifest.webmanifest, icon.svg | PWA |
| tests/test.js | `node tests/test.js` |

Dari CDN: Three.js r128 (cdnjs), font Bricolage Grotesque, Figtree, dan Sora (Google Fonts). Font tidak ikut di-cache offline; three.js di-cache sebisanya.

Urutan skrip di index.html penting: themes, chess, math, pola, three.js, tower3d, app, soal, three-ui, suara, english, analysis, games, ui, extra, puzzles, extra2, extra3. Berkas extra* memakai variabel global dari app.js.

## Menjalankan di komputer
Di folder proyek: `python3 -m http.server 8000`, lalu buka http://localhost:8000. Jangan dibuka dengan klik dua kali karena engine (Web Worker) bisa gagal.

## Fitur
- Catur: 5 level, pilih warna, batal, petunjuk, 3D/2D, simpan otomatis, analisis 3 kesalahan terbesar, unduh PGN, jam catur (hanya jam pemain yang berjalan, bukan saat engine berpikir), latihan skakmat 1 langkah, latihan endgame
- Gambit: 10 pembukaan plus 12 cabang balasan (22 latihan), mode hafalan
- Tema papan (7 pilihan, bawaan Marun kastel) dan warna aplikasi (6 pilihan, bawaan Marun kastel), tersimpan
- Sudoku: 3 tingkat, solusi tunggal, catatan 3x3, 3 nyawa, sorotan, urungkan (tidak mengembalikan nyawa, sengaja), catatan otomatis, jeda, petunjuk teknik, Puzzle hari ini (benih tanggal UTC, sama untuk semua pemain; waktunya tidak dihitung sebagai rekor)
- Pemecah kode, pola adaptif, dual n-back adaptif, rotasi balok, Stroop, Hanoi, puzzle geser
- English: 133 kata, 8 topik grammar, kalimat dikte/susun, bacaan, suara dan panduan cara baca
- Belajar: matematika (11 jenis) dan coding (26 soal)
- Beranda: benteng 3D, misi harian 4 lantai (kunci `bl_mission`), XP dan pencapaian (tombol ★), pengaturan dan cadangan (tombol ⚙)
- PWA: bisa dipasang dan jalan offline

## Status pengujian
- `node tests/test.js`: berkas di sw.js ada, sintaks, FEN skakmat, kosakata, soal coding, petunjuk sudoku lanjutan, generator sudoku (solusi tunggal, deterministik per benih), suara dengan teks kosong
- Smoke test browser headless (HP 360px): semua halaman terbuka tanpa error JavaScript
- Belum diuji: suara asli (speechSynthesis), getar, sentuhan di HP asli, perilaku offline service worker

## Ide pengembangan (urut prioritas)
1. Cabang gambit yang lebih dalam
2. Lebih banyak kosakata, bacaan, kalimat, dan puzzle taktik (skakmat 2 langkah)
3. Latihan berbicara (cek dulu apakah mikrofon diizinkan oleh tempat hosting)
4. Tes logika untuk catur dan UI

## Aturan saat melanjutkan
- Jangan ubah kunci localStorage (`bl_*`) agar data lama tetap terbaca
- Pion saat ini otomatis promosi jadi menteri
- Uji langkah pembukaan baru dengan chess.js sebelum dipasang
- Setiap rilis: naikkan nama cache di sw.js dan jalankan `node tests/test.js`
