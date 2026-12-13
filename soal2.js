/* soal coding baru: cari bug, isi bagian kosong, algoritma, Git, web, keamanan. Jawaban benar ditulis pertama, urutan diacak saat tampil */
(() => {
  const K = (q, right, wrong, why) => Q.Coding.push([q, [right, ...wrong], 0, why]);
  K(
    'Cari bug (Python):\ndef avg(a):\n  return sum(a)/len(a)\nprint(avg([]))\nApa masalahnya?',
    'ZeroDivisionError untuk list kosong',
    ['Mengembalikan 0', 'Hasilnya salah untuk list biasa'],
    'len([]) adalah 0, jadi pembagian dengan nol. Perlu pemeriksaan list kosong dulu.',
  );
  K(
    'Cari bug (Python):\nn = 5\nif n = 5:\n  print("ok")\nApa masalahnya?',
    'Perbandingan harus memakai ==, bukan =',
    ['print butuh titik koma', 'n harus bertipe string'],
    '= adalah penugasan. Untuk membandingkan pakai ==, kalau tidak Python memberi SyntaxError.',
  );
  K(
    'Cari bug (JavaScript):\nconst a = 1;\na = 2;\nApa yang terjadi?',
    'TypeError: const tidak bisa ditugaskan ulang',
    ['a menjadi 2', 'a menjadi undefined'],
    'Variabel const tidak boleh diberi nilai baru. Pakai let jika nilainya perlu berubah.',
  );
  K(
    'Cari bug (Python):\ni = 0\nwhile i < 3:\n  print(i)\nApa masalahnya?',
    'Loop tak berhingga karena i tidak bertambah',
    ['Mencetak 0 1 2 lalu berhenti', 'Error: while butuh else'],
    'Tidak ada i += 1 di dalam loop, jadi kondisi i < 3 selalu benar.',
  );
  K(
    'Cari bug (Python): maksudnya x bernilai 1 atau 2\nif x == 1 or 2:\n  print("ya")\nApa masalahnya?',
    'Bagian "or 2" selalu dianggap benar',
    ['or tidak boleh dipakai di if', 'x == 1 salah tulis'],
    'Python membaca (x == 1) or 2, dan 2 itu truthy. Tulis x in (1, 2) atau x == 1 or x == 2.',
  );
  K(
    'Cari bug (Python):\nprint("Umur: " + 17)\nApa masalahnya?',
    'Menyambung str dengan int menimbulkan TypeError',
    ['Mencetak Umur: 17', 'Mencetak Umur: 1717'],
    '+ tidak otomatis mengubah angka jadi teks. Pakai str(17) atau f-string.',
  );
  K(
    'Cari bug (SQL): menghitung pengguna per kota\nSELECT city, name, COUNT(*) FROM users GROUP BY city;\nMasalahnya?',
    'name tidak ada di GROUP BY maupun fungsi agregat',
    ['COUNT(*) tidak boleh dipakai', 'GROUP BY harus sebelum FROM'],
    'Kolom non-agregat harus ikut di GROUP BY. Hapus name atau kelompokkan juga menurut name.',
  );
  K(
    'Python:\ndef add(x, a=[]):\n  a.append(x)\n  return a\nadd(1)\nprint(add(2))',
    '[1, 2]',
    ['[2]', 'Error'],
    'List default dibuat sekali saat fungsi didefinisikan dan dipakai bersama pada semua pemanggilan. Pakai a=None lalu buat list baru di dalam.',
  );
  K(
    'JavaScript:\nfor (var i=0;i<3;i++) setTimeout(()=>console.log(i))\nApa yang tercetak?',
    '3 3 3',
    ['0 1 2', 'Error'],
    'var punya cakupan fungsi, jadi semua callback melihat i yang sama yang akhirnya 3. Dengan let, hasilnya 0 1 2.',
  );
  K(
    'Isi bagian kosong (Python): hasil cetak harus 6\ntotal = 0\nfor n in [1,2,3]:\n  ____\nprint(total)',
    'total += n',
    ['total = n', 'total + 1'],
    'total += n menambahkan tiap elemen ke total: 1 + 2 + 3 = 6.',
  );
  K(
    'Isi bagian kosong (Python):\nsquares = [x**2 ____ x in range(4)]',
    'for',
    ['in', 'if'],
    'Sintaks list comprehension adalah [ekspresi for variabel in iterable].',
  );
  K(
    'Isi bagian kosong (Python): faktorial\ndef fakt(n):\n  if n == 0: return ____\n  return n*fakt(n-1)',
    '1',
    ['0', 'n'],
    'Kasus dasar faktorial: 0! = 1. Jika 0, semua hasil menjadi 0.',
  );
  K(
    'Isi bagian kosong (SQL): harga tertinggi\nSELECT ____(price) FROM items;',
    'MAX',
    ['TOP', 'HIGH'],
    'MAX adalah fungsi agregat untuk nilai terbesar. MIN untuk terkecil.',
  );
  K(
    'Isi bagian kosong (JavaScript): menggandakan tiap angka\nconst d = [1,2,3].____(x => x*2);',
    'map',
    ['filter', 'forEach'],
    'map mengembalikan array baru hasil transformasi. filter menyaring, forEach tidak mengembalikan array.',
  );
  K(
    'Isi bagian kosong (Git): menyimpan perubahan yang sudah di-stage\ngit ____ -m "pesan"',
    'commit',
    ['push', 'add'],
    'git add menyiapkan perubahan, git commit menyimpannya sebagai riwayat, git push mengirim ke remote.',
  );
  K(
    'Dua loop bersarang, masing-masing berjalan n kali. Kompleksitas waktunya?',
    'O(n²)',
    ['O(2n)', 'O(log n)'],
    'Loop dalam berjalan n kali untuk setiap putaran loop luar: n × n.',
  );
  K(
    'Algoritma pengurutan rata-rata O(n log n) yang membagi data dua lalu menggabungkan?',
    'Merge sort',
    ['Bubble sort', 'Insertion sort'],
    'Merge sort membagi rekursif lalu menggabungkan hasil terurut. Bubble dan insertion sort rata-rata O(n²).',
  );
  K(
    'Python:\ndef f(n):\n  return n if n<2 else f(n-1)+f(n-2)\nprint(f(6))',
    '8',
    ['13', '6'],
    'Deret Fibonacci: 0,1,1,2,3,5,8. f(6) = 8.',
  );
  K(
    'Rata-rata waktu pencarian di hash table?',
    'O(1)',
    ['O(n)', 'O(log n)'],
    'Kunci di-hash menjadi indeks, jadi akses rata-rata langsung. Kasus terburuk bisa O(n) bila banyak tabrakan.',
  );
  K(
    'Traversal inorder pada binary search tree menghasilkan?',
    'Nilai terurut naik',
    ['Nilai terurut turun', 'Urutan acak'],
    'Inorder: kiri, akar, kanan. Di BST, kiri lebih kecil dan kanan lebih besar.',
  );
  K(
    'Struktur data yang dipakai BFS (penelusuran melebar) pada graf?',
    'Queue',
    ['Stack', 'Heap'],
    'BFS mengunjungi simpul per lapisan jarak, sehingga butuh antrean. DFS memakai stack atau rekursi.',
  );
  K(
    'CSS: selector untuk elemen dengan class "btn"?',
    '.btn',
    ['#btn', 'btn'],
    'Titik untuk class, # untuk id, tanpa tanda untuk nama tag.',
  );
  K(
    'HTML: atribut agar tautan terbuka di tab baru?',
    'target="_blank"',
    ['href="_new"', 'rel="tab"'],
    'target="_blank" membuka tab baru. Tambahkan rel="noopener" demi keamanan.',
  );
  K(
    'Keamanan: serangan yang menyisipkan perintah SQL lewat input pengguna?',
    'SQL injection',
    ['XSS', 'CSRF'],
    'Cegah dengan query berparameter (prepared statement), jangan menyambung string input langsung ke SQL.',
  );
  K(
    'Keamanan: serangan yang menyisipkan skrip ke halaman yang dilihat pengguna lain?',
    'XSS',
    ['SQL injection', 'DDoS'],
    'Cross-site scripting. Cegah dengan meng-escape keluaran dan memakai Content-Security-Policy.',
  );
  K(
    'Keamanan: cara menyimpan kata sandi pengguna yang benar?',
    'Hash dengan salt memakai bcrypt atau argon2',
    ['Enkripsi AES dengan kunci di kode', 'Teks biasa agar mudah dipulihkan'],
    'Hash satu arah dengan salt membuat kata sandi asli tidak bisa dibaca walau basis data bocor.',
  );
  K(
    'Git: perintah mengambil perubahan dari remote lalu menggabungkannya?',
    'git pull',
    ['git push', 'git init'],
    'git pull = fetch + merge. git push mengirim commit lokal ke remote.',
  );
  K(
    'Python: print(sorted([3,1,2], reverse=True))',
    '[3, 2, 1]',
    ['[1, 2, 3]', 'Error'],
    'reverse=True mengurutkan dari besar ke kecil dan mengembalikan list baru.',
  );
  K(
    'Python: print(set([1,1,2]))',
    '{1, 2}',
    ['{1, 1, 2}', '[1, 2]'],
    'Set membuang duplikat dan dicetak dengan kurung kurawal.',
  );
})();
