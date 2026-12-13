# Benteng Logika: catatan serah terima

## Tujuan pemilik proyek
Game asah otak yang benar-benar menantang (strategi dan pola), ditambah belajar bahasa Inggris, dengan tampilan 3D yang menarik. Bahasa antarmuka: Indonesia.

Catatan jujur yang harus dipertahankan: belum ada bukti kuat bahwa game seperti ini menaikkan IQ secara umum. Jangan menjanjikan itu.

## Versi online
https://claude.ai/artifact/VUS7yncHNhQfiMXo62TTBP (privat, hanya pemilik, kecuali dibagikan)

## Struktur file (HTML/JavaScript statis, tanpa build)
| File | Isi |
|---|---|
| themes.js | tema papan bersama |
| tower3d.js | model benteng 3D di beranda |
| index.html | UI, CSS, catur, gambit, sudoku, kode, pola, dual n-back, belajar, harian |
| three-ui.js | Papan catur 3D dan latar 3D |
| english.js | English studio |
| analysis.js | Simpan permainan dan analisis kesalahan catur |
| math.js | Generator soal matematika |
| pola.js | Generator soal pola |
| games.js | Rotasi balok 3D (3 level), Stroop (3 level), Menara Hanoi (6 level), puzzle geser (3 level). Dimuat sebelum ui.js |
| ui.css, ui.js | Tampilan, beranda, menu bawah, misi harian (benteng 4 lantai), navigasi lewat #hash, transisi halaman kubus 3D (View Transitions). Dimuat paling akhir |
| chess.js | Library chess.js 0.10.3 |
| stockfish.js | Engine Stockfish 10, versi JavaScript (GPL) |
| LICENSE-stockfish.txt | Lisensi, wajib disertakan |

Dari CDN: Three.js r128 (cdnjs), font Bricolage Grotesque dan Figtree (Google Fonts).

Urutan script penting: chess.js, math.js, pola.js, three.js, script di index.html, three-ui.js, english.js, analysis.js, ui.js. File tambahan memakai variabel global dari index.html ($, el, R, g, store, cdraw, dan lainnya).

## Menjalankan di komputer
Di dalam folder proyek: `python3 -m http.server 8000`, lalu buka http://localhost:8000. Jangan dibuka dengan klik dua kali karena engine (Web Worker) bisa gagal.

## Fitur yang sudah ada
- Catur: 5 level, pilih warna, batal, petunjuk, tampilan 3D/2D, simpan otomatis, analisis 3 kesalahan terbesar
- Gambit: 10 pembukaan plus 12 cabang balasan lawan (22 latihan), mode hafalan
- Tema papan (6 pilihan, themes.js): berlaku untuk catur 2D/3D, gambit, dan sudoku; tersimpan
- Sudoku: Mudah, Sedang, Sulit; solusi tunggal; catatan 3x3, angka salah langsung merah, 3 percobaan (♥), sorotan baris/kolom/angka sama, hitungan sisa angka, tersimpan otomatis
- Pemecah kode 5 angka, pola angka adaptif, dual n-back adaptif
- English: 118 kata (pengulangan berjarak), 8 topik grammar, 24 kalimat dikte/susun, 9 bacaan
- Belajar: matematika dan coding: 18 soal coding dengan penjelasan; matematika 11 jenis soal isian (math.js)
- Beranda: benteng 3D (three.js, tower3d.js) berputar otomatis dan bisa diputar 360 derajat, lantai menyala sesuai misi; misi harian 4 lantai (5 aksi per lantai, kunci `bl_mission`)
- Harian: ceklis kebiasaan, beruntun, skor terbaik (localStorage, awalan `bl_`)

## Status pengujian
- Sudah diuji otomatis: engine membalas, analisis, lanjutkan permainan, klik papan 3D, tiga level sudoku, urutan langkah gambit valid
- Juga diuji: pola, sudoku tersimpan, satu ronde n-back, kuis grammar, kartu kosakata
- Tampilan diuji di simulasi HP lebar 320 dan 360 piksel; daftar gambit dan garis sudoku sudah dirapikan
- English punya tombol Tes suara dan pesan jika suara gagal
- Belum diuji: suara (speechSynthesis) dan sentuhan di HP asli

## Ide pengembangan (urut prioritas)
1. Puzzle taktik catur (skakmat 1-2 langkah)
2. Cabang gambit yang lebih dalam
3. Lebih banyak kosakata, bacaan, dan kalimat
4. Grafik perkembangan mingguan
5. Latihan berbicara (cek dulu apakah mikrofon diizinkan oleh tempat hosting)

## Aturan saat melanjutkan
- Jangan ubah kunci localStorage (`bl_*`) agar data lama tetap terbaca
- Pion saat ini otomatis promosi jadi menteri
- Uji langkah pembukaan baru dengan chess.js sebelum dipasang
