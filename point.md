# Benteng Logika: catatan serah terima (v31)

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
| math.js, pola.js | Generator soal matematika (`MG`: 21 jenis, 3 tingkat, pemeriksa jawaban `MG.ok`) dan pola |
| tower3d.js | Benteng 3D di beranda (three.js) |
| app.js | Inti: catur, gambit, sudoku, pemecah kode, pola, dual n-back, belajar, catatan harian. Mendefinisikan global `$`, `el`, `R`, `store`, `g`, `S`, `A`, `N`, `put`, `sdraw`, `sm`, dan lainnya |
| soal.js, soal2.js, soal3.js | Soal coding tambahan (menambah `Q.Coding`; soal2.js memakai format `K(soal, benar, [salah], penjelasan)`, urutan pilihan diacak saat tampil) |
| latihan.js | Hitung balok (total, tampak atas, tampak depan; 3 level) dan Latihan fokus (Go/No-Go, Flanker; 3 level). Memakai `window.rotasiLib` dari games.js |
| belajar.js | Halaman Belajar: tingkat, filter topik/bahasa/jenis, antrean tanpa ulang, petunjuk bertahap, beruntun dan skor tersimpan, daftar soal salah (`bl_mrun`, `bl_mbest`, `bl_mstat`, `bl_cstat`, `bl_cwrong`) |
| three-ui.js | Papan catur 3D dan latar 3D. Bidak lathe berdetail (kuda dari ekstrusi bezier), bayangan lembut, peta lingkungan PMREM, tone mapping ACES, bingkai berbevel dengan label koordinat, animasi langkah (geser, lompat kuda, rokade, makan, promosi), sorotan raja skak, cincin langkah makan, hover, kamera berinersia dan berputar halus saat ganti sisi. Warna di shader memakai `convertSRGBToLinear` (output sRGB). API tetap: `draw3`, `theme3d`, `pt3`, `sq3`, event `bl:paint3`. Hormati `prefers-reduced-motion`; layar sentuh memakai bayangan 1024 |
| suara.js | Suara English studio (`BLSpeak`): pilih suara, kecepatan, panduan cara baca |
| english.js | English studio: kosakata, grammar, dikte, bacaan |
| analysis.js | Simpan permainan dan analisis kesalahan catur; di akhir menembakkan event `bl:review` |
| openings.js | `BL_OPEN`: buku pembukaan (nama|langkah SAN, ~280 baris, diuji legal dan tanpa baris ganda). Tambah baris umum di atas yang khusus |
| review.js | Klasifikasi langkah (`BLReview.classify`), ikon di papan, panah analisis, panel tinjauan |
| games.js | Rotasi balok 3D, Stroop, Menara Hanoi, puzzle geser |
| ui.js | Beranda, menu bawah, misi harian (benteng 4 lantai), navigasi `#hash`, transisi halaman |
| extra.js | Pengaturan (warna aplikasi, suara, getar), ekspor/impor cadangan, unduh PGN, Sudoku: urungkan, catatan otomatis, jeda; daftar service worker |
| puzzles.js | 5 FEN latihan skakmat 1 langkah (dipakai tes dan extra2.js) |
| progres.js | Ringkasan progres semua game (akurasi, tren, reaksi, rekor) di dialog ★. Dipanggil extra2.js lewat `window.blProgres(dlg)`, hanya membaca localStorage |
| extra2.js | Contoh interaktif, XP dan pencapaian, Puzzle hari ini, Petunjuk teknik sudoku, jam catur, latihan taktik |
| extra3.js | Latihan endgame dan `advancedHint` (pasangan kandidat, pointing pair) |
| sw.js | Service worker: jaringan dulu, cache saat offline. Naikkan nama cache (`C`) setiap rilis |
| manifest.webmanifest, icon.svg | PWA |
| tests/test.js | `node tests/test.js` |

Tanpa CDN (v28): Three.js r128 (MIT) dan font Bricolage Grotesque, Figtree, Sora (subset latin, SIL OFL) disimpan di `vendor/` dan `fonts.css`, semuanya terdaftar di `sw.js`. Berkas lisensinya ada di `vendor/LICENSE-*.txt`. `node tests/test.js` gagal jika ada berkas aplikasi yang belum terdaftar di `sw.js`, atau `index.html` merujuk sumber luar.

Urutan skrip di index.html penting: themes, chess, math, pola, three.js, tower3d, app, soal, soal2, belajar, three-ui, suara, english, analysis, games, latihan, ui, extra, puzzles, progres, extra2, extra3. Berkas extra* memakai variabel global dari app.js.

## Menjalankan di komputer
Di folder proyek: `python3 -m http.server 8000`, lalu buka http://localhost:8000. Jangan dibuka dengan klik dua kali karena engine (Web Worker) bisa gagal.

## Fitur
- Catur: 5 level, pilih warna, batal, petunjuk, 3D/2D, simpan otomatis, analisis 3 kesalahan terbesar, unduh PGN, jam catur (hanya jam pemain yang berjalan, bukan saat engine berpikir), latihan skakmat 1 langkah, latihan endgame
- Gambit: 16 pembukaan plus 12 cabang balasan (28 latihan), semua langkah diuji legal oleh tes, mode hafalan
- Tema papan (7 pilihan, bawaan Marun kastel) dan warna aplikasi (6 pilihan, bawaan Marun kastel), tersimpan
- Sudoku: 3 tingkat, solusi tunggal, catatan 3x3, 3 nyawa, sorotan, urungkan (tidak mengembalikan nyawa, sengaja), catatan otomatis, jeda, petunjuk teknik, Puzzle hari ini (benih tanggal UTC, sama untuk semua pemain; waktunya tidak dihitung sebagai rekor)
- Pemecah kode, pola adaptif, dual n-back adaptif, puzzle geser
- Rotasi balok: 4 level (4/6/8/10 balok; level 1 memutar satu sumbu yang dipilih acak tiap soal, level 2 ke atas semua rotasi), komposisi pengecoh acak (cermin tidak selalu ada), batas waktu 30 detik opsional, statistik per level (`bl_rstat`)
- Stroop: mode latihan 10 soal tanpa waktu, posisi tombol diacak tiap soal, pintasan keyboard 1-6, riwayat 20 putaran dengan jenis salah: terkecoh arti kata, terkecoh warna tulisan, lainnya, waktu habis (`bl_sstat`) dan waktu reaksi terbaik (`bl_stroopRT0..2`)
- Hanoi: progres tersimpan (`bl_hsave`), rekor langkah per jumlah cakram (`bl_hsteps3..8`, selisih dari minimum tampil), urungkan, petunjuk langkah optimal dari posisi mana pun (`hnext`). Petunjuk menonaktifkan rekor dan pembukaan level
- Geser: pengacakan terkontrol (jalan acak 26/30/26 langkah), langkah minimum dihitung dengan IDA* (`gsolve`, penanda `/*<solver>*/` dipakai tes), urungkan, petunjuk (menonaktifkan rekor), rekor langkah dan waktu (`bl_geser3..5`, `bl_geserT3..5`)
- Hitung balok: rekor beruntun `bl_balok`, statistik `bl_bstat`. Fokus: riwayat `bl_fstat`, akurasi terbaik `bl_fgn` dan `bl_ffl`
- Aksesibilitas: Rotasi bisa dioperasikan dengan keyboard (1-4 memilih, Tab ke gambar target lalu panah memutar, sebelum maupun sesudah menjawab); target dan pilihan punya deskripsi teks koordinat balok per lapisan untuk pembaca layar, Stroop punya tanda bantu simbol (`bl_stbantu`). Catatan jujur: Rotasi dan Hitung balok pada dasarnya visual; deskripsi koordinat membantu tetapi belum diuji dengan pembaca layar asli
- Misi harian: tidak ada penghitung klik. Event `bl:act` (boleh membawa bobot: `new CustomEvent('bl:act',{detail:{w:2}})`) hanya ditembakkan untuk jawaban BENAR atau penyelesaian tanpa petunjuk: langkah catur nyata, langkah gambit benar, angka sudoku benar, kode terpecahkan (bobot 2), jawaban pola benar, ronde memori dengan akurasi minimal 50% (bobot 2), skakmat latihan taktik, soal English benar, soal Belajar dan Hitung balok benar, Rotasi benar, Stroop per 10 soal bila minimal 7 benar, Fokus bila akurasi minimal 70% (bobot 2), Hanoi (4 cakram ke atas, tanpa petunjuk) dan Geser (tanpa petunjuk) selesai. Satu lantai butuh bobot 5
- English: 176 kata, 12 topik grammar, 2 bacaan tambahan, kalimat dikte/susun, bacaan, suara dan panduan cara baca
- Belajar: matematika 21 jenis (Dasar, Menengah, Olimpiade; jawaban bisa negatif, desimal, pecahan), coding 119 soal (tebak output, cari bug, isi bagian kosong; filter bahasa dan jenis), daftar topik dan soal yang sering salah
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

- Urutan tab di app.js harus sama dengan urutan kunci `info` di ui.js (diuji oleh `node tests/test.js`). Halaman baru: tambah section di index.html, tab di app.js, `ic` dan `info` di ui.js

## Catatan v29
- Petunjuk Geser: `ghintsolve` mencoba IDA* optimal (batas 8e5 simpul). Jika gagal, `glayers` (metode lapis demi lapis, BFS kecil per tahap) selalu menemukan jalan, hanya tidak selalu terpendek. Pesan petunjuk menyebut "minimal" hanya untuk hasil optimal.
- Cadangan: `bl_cad` = {s: pertama dibuka, t: cadangan terakhir, r: terakhir diingatkan}; tidak ikut diekspor. Banner pengingat muncul jika ada progres dan sudah lebih dari 14 hari tanpa cadangan (maksimal sekali per 3 hari). Kunci `bl_hsave`, `bl_geser`, `bl_sudo` ditulis aplikasi saat dibuka dan tidak dihitung sebagai progres.
- Pengujian: `node tests/test.js` (logika, sw.js, solver) dan `npm install && node tests/smoke.js` (memuat semua skrip di jsdom dengan urutan index.html, menguji pengaturan, ekspor, dan pengingat). `npm test` menjalankan keduanya.
- Belum dikerjakan: merapikan baris panjang dan ketergantungan urutan skrip (item 8), lisensi kode aplikasi (item 9).

## Catatan v29
- Cadangan: pengaturan menampilkan umur cadangan terakhir; banner pengingat muncul jika progres ada dan sudah lebih dari 14 hari tanpa cadangan (maksimal sekali per 3 hari). Kunci `bl_cad` tidak ikut diekspor.
- Petunjuk Geser: `ghintsolve` mencoba solusi terpendek (IDA*, 8e5 simpul), lalu memakai `glayers` (lapis demi lapis, selalu ketemu, tidak selalu terpendek).
- Lisensi: kode aplikasi GPL-3.0-or-later (`LICENSE`, `NOTICE`), kompatibel dengan Stockfish GPL v3, chess.js (BSD), Three.js (MIT), font (OFL). Bukan nasihat hukum.
- Perawatan: `npm install`, lalu `npm test` (tes logika + uji asap jsdom yang memuat semua skrip sesuai urutan di index.html). `npm run format` merapikan kode dengan Prettier (stockfish.js, chess.js, vendor/ tidak disentuh). Pola tes yang memotong kode sumber bergantung pada format Prettier; jalankan `npm test` setelah memformat.
- Urutan skrip di index.html tetap penting (global `$`, `el`, `store`, `Q` dari app.js dipakai skrip berikutnya). Memecahnya menjadi modul belum dilakukan.

## Catatan v30
- Panah analisis (meniru Chess.com): klik kanan lalu seret = panah bebas dari kotak mana saja ke mana saja (kuning; Shift hijau, Ctrl merah, Alt biru), tanpa cek aturan gerak. Seret berbentuk lompatan kuda digambar berbentuk L. Klik kanan tanpa seret = sorot kotak (merah; Shift hijau, Ctrl kuning, Alt biru). Gambar yang sama diulang = hapus; klik kiri = hapus semua. Tombol "Cek aturan gerak" (bawaan mati) membatasi panah ke gerakan sah lewat `BLReview.canMove`. Di layar sentuh pakai "Mode panah". Panah hilang saat posisi berubah. Petunjuk juga menggambar panah hijau (event `bl:hint` dari app.js).
- Klasifikasi langkah: setelah "Analisis kesalahanku", `analysis.js` menghitung kelas tiap langkah (kedua pihak) lewat `BLReview.classify` dan mengirim event `bl:review`. Kelas dari turunnya peluang menang (rumus logistik, skor Stockfish kedalaman 11): terbaik (langkah engine atau selisih <= 0,5), sangat bagus (<= 2), bagus (<= 5), kurang tepat `?!` (<= 10), kesalahan `?` (<= 20), blunder `??` (> 20). Brilian `!!` = langkah terbaik/sangat bagus yang mengorbankan materi (>= 2 poin dalam 3 ply), posisi sesudahnya tidak lebih buruk dari -50 cp, dan sebelumnya belum menang telak (< 300 cp). Belum ada kelas "Great" dan "Book".
- Tinjauan: panel di bawah tombol Analisis (akurasi perkiraan, daftar langkah berikon, tombol ⏮ ◀ ▶ ⏭, keyboard ← →). Papan menampilkan posisi tinjauan (`render` dibungkus di review.js); untuk 3D `draw3(G, S, L)` menerima posisi lain, dan three-ui.js mengekspor `pt3` (titik layar kotak) dan `sq3` (kotak di bawah kursor).
- Lapisan gambar adalah satu `<svg id="ov">` di dalam `#catur` yang diposisikan di atas papan aktif (2D atau 3D). Jangan membungkus `#c3`/`#bd` dengan elemen lain: tata letak grid di ui.css dan urutan di ui.js bergantung pada keduanya sebagai anak langsung `#catur`.
- Belum diuji di browser sungguhan: posisi panah/ikon di 3D (hanya diuji di jsdom dengan data sintetis).
- Penyempurnaan klasifikasi (v30): analisis memakai `go depth 12 movetime 4000` dengan MultiPV 2 (skor langkah kedua disimpan sebagai `pos[i].v2`). Kelas baru: **Hebat** `!` (langkah terbaik engine yang peluang menangnya >= 15 poin di atas alternatif kedua, posisi belum menang telak) dan **Buku** (posisi ada di `BL_OPEN` atau daftar gambit `O` di app.js; dicocokkan dari 3 kolom pertama FEN sehingga transposisi dikenali; berhenti jadi buku di penyimpangan pertama). Langkah buku tidak dianalisis engine (lebih cepat) dan masuk akurasi sebagai 100%. Nama pembukaan muncul di keterangan tinjauan.
- Batas: buku hanya ~90 baris, jadi pembukaan langka atau transposisi yang tidak tercantum dianggap keluar buku lebih awal (lalu dinilai engine seperti biasa). Kedalaman 12 dengan batas waktu 4 detik per posisi bisa terasa lambat di HP lama.

## Catatan v31
- Pemilih warna panah untuk layar sentuh: baris tombol `#arwk` (Auto, kuning, hijau, merah, biru) di samping Mode panah. Auto = perilaku Chess.com (Shift/Ctrl/Alt). Warna manual dipakai bila tidak ada Shift/Ctrl/Alt. Satu pilihan warna berlaku untuk panah dan sorotan kotak (bawaan Chess.com memakai warna sorotan berbeda dari panah, jadi pemetaannya `PK` di review.js). Tersimpan di `bl_arwk` (kunci pengaturan, ditambahkan ke daftar AUTO di extra.js supaya tidak dihitung sebagai progres).
- Kecepatan analisis: pilihan `#anp` (otomatis, cepat, seimbang, teliti; kunci `bl_anp`). `BLReview.plan(profil, jumlahPosisi, env)` membagi total waktu sasaran (45 dtk / 90 dtk / 4 menit) ke tiap posisi, dibatasi min..max dan kedalaman 10/12/12, jadi permainan panjang tidak lagi 4 dtk x semua posisi. Otomatis memilih berdasarkan layar sentuh, jumlah inti, dan `deviceMemory` (`autoProfil`). Ada tombol Hentikan analisis dan perkiraan sisa waktu. Profil teliti sama dengan perilaku v30 (kedalaman 12, maks 4 dtk).
- Buku pembukaan: dari ~90 menjadi ~280 baris. Ditambah baris induk bernama (agar posisi awal tidak salah diberi nama varian), puluhan varian Sicilian/Ruy Lopez/Prancis/Caro-Kann/India, dan baris urutan langkah alternatif untuk transposisi umum (Zukertort/Reti/Inggris ke QGD, King's Indian, Catalan, Semi-Slav, Grunfeld). Posisi dicocokkan lewat FEN, jadi transposisi lain yang mencapai posisi yang sama ikut dikenali. Catatan jujur: semua baris diuji LEGAL oleh chess.js, tetapi kebenaran teorinya berasal dari ingatan penulis, bukan dari basis data resmi. Langkah buku dinilai 100% akurat, jadi baris yang kurang tepat akan memberi label Buku pada langkah yang sebenarnya kurang baik.
- HP: `mobile.css` memberi `.arwk` dan `#anph` satu baris penuh, `#anp` berdampingan dengan tombol Analisis.
- Pengujian: `npm test` (logika + jsdom, jsdom butuh internet untuk dipasang). Tambahan opsional `tests/e2e/` (Playwright + Chromium, lihat README.txt) sudah dijalankan di Chromium sungguhan: panah 2D dan 3D dengan mouse, emulasi sentuhan di Pixel 7 (Mode panah, 4 warna, halaman tidak tergulir), analisis Stockfish sungguhan, ikon dan panah langkah terbaik di 3D. Hasil: posisi panah/ikon di papan 3D tepat; analisis 23 posisi selesai 12 dtk (profil cepat) dan 21 dtk (seimbang) di mesin uji.
- Belum diuji: HP sungguhan (hanya emulasi Chromium headless dengan swiftshader, kecepatan engine di HP lama belum terukur), uji asap jsdom di sandbox ini (tidak ada internet; jalankan `npm install && npm test` di komputer sendiri).
- Ide lanjutan: perluas buku dengan sumber data pembukaan resmi (mis. lisensi terbuka) daripada ingatan; ambang waktu profil sebaiknya dikalibrasi di HP nyata.

## Catatan v32
- Detail 3D di `three-ui.js`: kuda diekstrusi lebih tebal, moncong dan telinga menyempit, normal dilas (`weld`) agar mulus, ada surai, mata, lubang hidung, dan diputar 3/4 (offset 0.8 rad) supaya profilnya terlihat. Benteng punya 4 jendela (bahan aksen), menteri/raja punya mahkota berkerucut, orb, dan cincin; semua bidak punya cincin alas (`foot`). Papan: kotak diekstrusi berbevel (0.97) di atas dasar gelap `groutMat` (garis sambungan, ikut tema), cincin dan paku kuningan, alas bawah kedua, bump map halus (bumpScale 0.05-0.07; nilai lebih besar terlihat seperti kerikil).
- Raja kini lebih tinggi (salib sampai y~1.59). Kepala kuda diputar tiap frame oleh `headTarget` (di `step`): menghadap ke tengah papan menurut kolom, condong ke kamera (`cos(yaw+flip)`, sudut 0.5 rad), jadi tetap berprofil saat kamera berputar atau main sebagai hitam. Celah uskup berupa elips pipih (lensa gelap), bukan bilah. Bidak hitam dicerahkan (warna x1.45, envMapIntensity 1.5) dan ada dua lampu isi tanpa bayangan di depan dan belakang.
- Diuji di Chrome headless (swiftshader): tampilan awal, sudut rendah, langkah kuda g1-f3 tanpa error. Belum diuji di HP sungguhan; jumlah simpul bidak naik, cek kelancaran di HP lama.
- Cache `sw.js` dinaikkan ke `benteng-v31b`. `npm test` masih gagal pada `a_2D.png`/`a_3D.png` yang belum terdaftar di `sw.js` (lama, bukan dari perubahan ini); tes logika lain lulus bila keduanya didaftarkan.

## Catatan v33
- Catur 3D (`three-ui.js`), empat pekerjaan:
  1. **Meja dan alas**: lantai bayangan diganti meja kayu bersirap (tekstur `plank`, 4 papan per ubin) seluas 200x200 dengan kabut ke cakrawala, alas kain (`clothMat`, tekstur `cloth`) berujung bulat yang melebar melewati tepi kanvas kiri-kanan, bayangan kontak palsu (persegi buram di bawah papan dan tempat bidak), dan vinyet. Warna kayu, kain, flanel, kabut, dan warna hapus mengikuti tema (`tableTheme`, dipanggil dari `theme3d`). Kanvas kini buram (gradien CSS di belakangnya tidak terlihat). Kamera `near` 1, `far` 160. Bayangan kunci mencakup +-8,5 satuan.
  2. **Bidak dimakan**: dua tempat bidak (bingkai kayu rendah + flanel) di kiri (bidak putih yang dimakan) dan kanan (bidak hitam yang dimakan) papan, bidak berskala `CS`=0,46. Dihitung dari posisi G oleh `lostOf`/`syncCaps`: bidak yang hilang dari posisi awal; kelebihan jenis karena promosi dikurangkan dari jumlah pion yang hilang. Batas: dari posisi saja, promosi ke jenis yang sudah termakan tidak terbedakan, jadi hitungan bisa meleset pada kasus langka itu. Kolom dalam = pion, kolom luar = menteri/benteng/gajah/kuda. Bidak baru muncul dengan animasi membesar (jeda 380 ms), kepala kuda ikut `headTarget`. Tempat bidak ikut posisi tinjauan karena memakai G yang diberikan ke `draw3`.
  3. **Label koordinat**: bidang 0,58 (dulu 0,34), font 96/128 px, krem bergaris tepi gelap di bingkai gelap (cokelat tua bergaris tepi terang di bingkai terang, menurut luminans `th.frame`), dan diputar mengikuti kamera (`rotation.y = yaw+flip`) sehingga tegak saat papan diputar.
  4. **LOD otomatis**: tiga tingkat (`DET`): 0 penuh (~594 ribu segitiga bidak untuk papan penuh), 1 sedang (~213 ribu), 2 ringan (~78 ribu; tanpa mata/hidung/jendela benteng, surai 3 bola, bayangan PCF biasa, pixel ratio maks 1,25, peta bayangan 1024). Pilihan awal (`pickLod`): desktop 0; layar sentuh 1; CPU <= 2 inti atau RAM <= 2 GB turun satu tingkat lagi; GPU lama (Mali-4xx/T4-T7xx, Adreno 2xx-4xx, PowerVR SGX/G6xxx, VideoCore, Vivante) atau render perangkat lunak langsung 2. Pemantau `watchPerf` menurunkan tingkat bila bingkai animasi lambat (> 40 ms; hitungan 8; dilewati 3 dtk pertama, 3 dtk setelah tiap penurunan, dan saat tab tersembunyi); tidak pernah naik lagi dalam satu sesi dan tidak disimpan (tidak ada kunci localStorage baru). `setLOD` membuang geometri tingkat lama dan membangun ulang dari posisi terakhir. Latar `bg3d` selalu memakai tingkat 2 (jangan dibuang). `?lod=0|1|2` di URL memaksa tingkat dan mematikan pemantau; `lod3(n)` dan `bl3info()` untuk uji/diagnosis.
- **Kamera dijauhkan** (`CAMD` 19,8 dari 15,6) supaya tempat bidak di kiri-kanan muat di kanvas persegi; akibatnya papan tampil sekitar 25% lebih kecil (kotak di HP 360 px sekitar 33 px). Bila ingin papan lebih besar, kecilkan `CAMD` (tempat bidak mulai terpotong di sudut) atau perkecil `TRX`/`TRAY_L`. `pt3`/`sq3` dihitung dari kamera yang sama sehingga ikon/panah review tetap pas (diuji: 64 kotak pt3->sq3 konsisten).
- API publik tidak berubah (`draw3`, `theme3d`, `pt3`, `sq3`, `bl:paint3`); urutan skrip dan kunci `bl_*` tidak berubah.
- `sw.js`: cache `benteng-v33`; `a_2D.png` dan `a_3D.png` kini terdaftar (memperbaiki kegagalan lama `npm test`).
- Diuji di Chromium headless (SwiftShader): tampilan 4 tema, sudut rendah, putaran, sudut pandang hitam, 3 pilihan LOD, 10 kasus pemilihan LOD awal dengan perangkat palsu (hardwareConcurrency/deviceMemory/nama GPU), penurunan otomatis 0->1->2 pada render lambat, klik pilih-pindah, e2e panah desktop dan sentuh. Belum diuji di HP sungguhan: ambang LOD dan ambang 40 ms belum dikalibrasi. Pada render sangat lambat penurunan terjadi setelah beberapa langkah, bukan seketika.
- Ide lanjutan: simpan tingkat hasil penurunan otomatis (kunci baru, daftarkan di AUTO extra.js); bidak berpindah dengan lengkung ke tempat bidak, bukan muncul; pilihan menyembunyikan tempat bidak agar papan lebih besar di HP.
