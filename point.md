# Benteng Logika: catatan serah terima

## Tujuan pemilik proyek
Game asah otak yang benar-benar menantang (strategi dan pola), ditambah belajar bahasa Inggris, dengan tampilan 3D yang menarik. Bahasa antarmuka: Indonesia.

Catatan jujur yang harus dipertahankan: belum ada bukti kuat bahwa game seperti ini menaikkan IQ secara umum. Jangan menjanjikan itu.

## Versi online
https://claude.ai/artifact/VUS7yncHNhQfiMXo62TTBP (privat, hanya pemilik, kecuali dibagikan)

## Struktur file (HTML/JavaScript statis, tanpa build)
| File | Isi |
|---|---|
| index.html | UI, CSS, catur, gambit, sudoku, kode, pola, dual n-back, belajar, harian |
| three-ui.js | Papan catur 3D dan latar 3D |
| english.js | English studio |
| analysis.js | Simpan permainan dan analisis kesalahan catur |
| chess.js | Library chess.js 0.10.3 |
| stockfish.js | Engine Stockfish 10, versi JavaScript (GPL) |
| LICENSE-stockfish.txt | Lisensi, wajib disertakan |

Dari CDN: Three.js r128 (cdnjs), font Sora (Google Fonts).

Urutan script penting: chess.js, three.js, script di index.html, three-ui.js, english.js, analysis.js. File tambahan memakai variabel global dari index.html ($, el, R, g, store, cdraw, dan lainnya).

## Menjalankan di komputer
Di dalam folder proyek: `python3 -m http.server 8000`, lalu buka http://localhost:8000. Jangan dibuka dengan klik dua kali karena engine (Web Worker) bisa gagal.

## Fitur yang sudah ada
- Catur: 5 level, pilih warna, batal, petunjuk, tampilan 3D/2D, simpan otomatis, analisis 3 kesalahan terbesar
- Gambit: 10 pembukaan (termasuk Menteri, Catalan, Marshall), mode hafalan, satu variasi per pembukaan
- Sudoku: Mudah, Sedang, Sulit; solusi tunggal; catatan dan cek salah
- Pemecah kode 5 angka, pola angka adaptif, dual n-back adaptif
- English: 42 kata (pengulangan berjarak), 8 topik grammar, 12 kalimat dikte/susun, 3 bacaan
- Belajar: matematika acak, 18 soal coding
- Harian: ceklis kebiasaan, beruntun, skor terbaik (localStorage, awalan `bl_`)

## Status pengujian
- Sudah diuji otomatis: engine membalas, analisis, lanjutkan permainan, klik papan 3D, tiga level sudoku, urutan langkah gambit valid
- Belum diuji: suara (speechSynthesis), jalannya kuis sampai selesai, kode, pola, n-back, harian (baru dicek bisa dibuka), perangkat HP asli

## Ide pengembangan (urut prioritas)
1. Puzzle taktik catur (skakmat 1-2 langkah)
2. Variasi cabang pada gambit, bukan hanya satu jalur
3. Lebih banyak kosakata, bacaan, dan kalimat
4. Grafik perkembangan mingguan
5. Latihan berbicara (cek dulu apakah mikrofon diizinkan oleh tempat hosting)

## Aturan saat melanjutkan
- Jangan ubah kunci localStorage (`bl_*`) agar data lama tetap terbaca
- Pion saat ini otomatis promosi jadi menteri
- Uji langkah pembukaan baru dengan chess.js sebelum dipasang
