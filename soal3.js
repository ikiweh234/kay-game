/* soal coding gelombang 3: Python, JavaScript, SQL, algoritma, Git, web, keamanan, assembly. Jawaban benar ditulis pertama, urutan diacak saat tampil */
(() => {
  const K = (q, right, wrong, why) => Q.Coding.push([q, [right, ...wrong], 0, why]);
  K(
    'Python: print(10/4, 10//4)',
    '2.5 2',
    ['2 2.5', '2.5 2.5'],
    '/ selalu menghasilkan float, // membagi lalu membulatkan ke bawah.',
  );
  K(
    'Python: print("a,b,c".split(","))',
    "['a', 'b', 'c']",
    ["['a,b,c']", 'a b c'],
    'split memecah string di setiap pemisah dan mengembalikan list.',
  );
  K(
    'Python: print(type(3/1))',
    "<class 'float'>",
    ["<class 'int'>", "<class 'str'>"],
    'Operator / selalu menghasilkan float, walau hasilnya bulat.',
  );
  K(
    'Cari bug (Python):\nt = (1, 2, 3)\nt[0] = 9\nApa yang terjadi?',
    'TypeError: tuple tidak bisa diubah',
    ['t menjadi (9, 2, 3)', 't menjadi [9, 2, 3]'],
    'Tuple bersifat immutable. Pakai list jika isinya perlu diubah.',
  );
  K(
    'Python: print("hello"[1:4])',
    'ell',
    ['hel', 'ello'],
    'Slice [1:4] mengambil indeks 1, 2, 3 dan batas akhir tidak ikut.',
  );
  K(
    'Python: print(any([0, "", None]), all([]))',
    'False True',
    ['False False', 'True True'],
    'any False bila tidak ada elemen truthy. all pada list kosong bernilai True.',
  );
  K(
    'Python:\nx = [1, 2, 3]\nprint(x * 2)',
    '[1, 2, 3, 1, 2, 3]',
    ['[2, 4, 6]', 'Error'],
    'Mengalikan list dengan bilangan mengulang isinya, bukan mengalikan tiap elemen.',
  );
  K(
    'Python: print(round(2.5), round(3.5))',
    '2 4',
    ['3 4', '2 3'],
    "Python membulatkan setengah ke genap terdekat (banker's rounding).",
  );
  K(
    'Python: print(", ".join(map(str, [1, 2])))',
    '1, 2',
    ['[1, 2]', '12'],
    'map(str, ...) mengubah angka jadi teks, lalu join menyambungnya dengan ", ".',
  );
  K(
    'Isi bagian kosong (Python): mengurutkan kunci kamus menurut nilainya\nd = {"a": 3, "b": 1}\nprint(sorted(d, key=____))',
    'd.get',
    ['d.keys', 'len'],
    "key menerima fungsi yang dipakai sebagai dasar urutan. d.get memberi nilai tiap kunci, hasilnya ['b', 'a'].",
  );
  K(
    'Isi bagian kosong (Python):\ndef tambah(a, b):\n  ____ a + b',
    'return',
    ['print', 'echo'],
    'return mengembalikan nilai ke pemanggil. print hanya menampilkan dan fungsi mengembalikan None.',
  );
  K(
    'Isi bagian kosong (JavaScript): cek apakah ada angka 2\nconst ada = [1, 2, 3].____(2); // true',
    'includes',
    ['has', 'contains'],
    'Array JavaScript punya includes. has milik Set dan Map.',
  );
  K(
    'Isi bagian kosong (SQL): urutkan dari usia terbesar\nSELECT * FROM t ____ BY age DESC;',
    'ORDER',
    ['GROUP', 'SORT'],
    'ORDER BY mengurutkan hasil. GROUP BY mengelompokkan baris untuk agregasi.',
  );
  K(
    'Isi bagian kosong (SQL): menggabungkan dua tabel\nSELECT * FROM a ____ b ON a.id = b.a_id;',
    'JOIN',
    ['MERGE', 'UNION'],
    'JOIN menggabungkan baris dua tabel berdasarkan kondisi ON. UNION menumpuk hasil dua query.',
  );
  K(
    'JavaScript:\nconsole.log(0.1 + 0.2 === 0.3)',
    'false',
    ['true', 'Error'],
    'Bilangan desimal biner tidak persis, 0.1 + 0.2 = 0.30000000000000004.',
  );
  K(
    'JavaScript:\nconsole.log([] + [])',
    '"" (string kosong)',
    ['[]', '0'],
    'Kedua array diubah menjadi string kosong lalu disambung, hasilnya string kosong.',
  );
  K(
    'JavaScript:\nconsole.log(typeof NaN)',
    'number',
    ['NaN', 'undefined'],
    'NaN adalah nilai bertipe number, singkatan Not a Number.',
  );
  K(
    'Cari bug (JavaScript):\nconst o = { a: 1 };\nconsole.log(o.b.c);\nApa yang terjadi?',
    'TypeError karena o.b bernilai undefined',
    ['Mencetak undefined', 'Mencetak null'],
    'o.b tidak ada sehingga undefined, dan mengakses .c dari undefined melempar TypeError. Pakai o.b?.c.',
  );
  K(
    'Cari bug (SQL):\nSELECT * FROM users WHERE name = NULL;\nMasalahnya?',
    'Harus IS NULL, karena = NULL tidak pernah benar',
    ['Harus == NULL', 'Harus LIKE NULL'],
    'NULL berarti tidak diketahui, perbandingan dengan = menghasilkan unknown. Pakai IS NULL.',
  );
  K(
    'Cari bug (Python):\nnums = [1, 2, 3]\nfor i in range(len(nums) + 1):\n  print(nums[i])\nApa yang terjadi?',
    'IndexError pada putaran terakhir',
    ['Mencetak 1 2 3 lalu berhenti', 'Mencetak 0 di akhir'],
    'Putaran ke-4 memakai i = 3 padahal indeks terakhir adalah 2.',
  );
  K(
    'Kompleksitas mengakses elemen array lewat indeks?',
    'O(1)',
    ['O(n)', 'O(log n)'],
    'Alamat elemen dihitung langsung dari indeks, tanpa menelusuri.',
  );
  K(
    'Kompleksitas mencari nilai di linked list yang tidak terurut?',
    'O(n)',
    ['O(1)', 'O(log n)'],
    'Harus menelusuri node satu per satu dari awal.',
  );
  K(
    'Struktur data heap paling sering dipakai untuk?',
    'Priority queue',
    ['Antrean FIFO biasa', 'Pencarian kata'],
    'Heap menjaga elemen terkecil atau terbesar tetap di puncak, cocok untuk antrean berprioritas.',
  );
  K(
    'Kompleksitas quick sort pada kasus terburuk?',
    'O(n²)',
    ['O(n log n)', 'O(n)'],
    'Jika pivot selalu elemen terkecil atau terbesar, pembagian sangat timpang.',
  );
  K(
    'Dynamic programming terutama menghindari?',
    'Menghitung ulang submasalah yang sama',
    ['Penggunaan memori', 'Penggunaan fungsi'],
    'Hasil submasalah disimpan (memoization atau tabel) lalu dipakai ulang.',
  );
  K(
    'Rekursi tanpa kasus dasar akan menyebabkan?',
    'Stack overflow',
    ['Hasil 0', 'Berhenti sendiri'],
    'Pemanggilan terus menumpuk di call stack sampai kehabisan ruang.',
  );
  K(
    'Git: perintah melihat riwayat commit?',
    'git log',
    ['git status', 'git diff'],
    'git log menampilkan riwayat. git status menunjukkan keadaan kerja, git diff menunjukkan perubahan.',
  );
  K(
    'Git: membatalkan perubahan file yang belum di-stage?',
    'git restore nama_file',
    ['git commit --amend', 'git merge'],
    'git restore mengembalikan file ke versi terakhir yang di-commit. Perubahannya hilang, hati-hati.',
  );
  K(
    'CSS: cara menata elemen anak dalam satu baris yang fleksibel?',
    'display: flex',
    ['display: inline-flow', 'position: flex'],
    'Flexbox diaktifkan pada induk dengan display: flex.',
  );
  K(
    'HTML: tag semantik untuk navigasi utama?',
    '<nav>',
    ['<section>', '<div id="menu">'],
    'Tag semantik membantu pembaca layar dan mesin pencari memahami struktur halaman.',
  );
  K(
    'Keamanan: mengapa HTTPS penting?',
    'Mengenkripsi data antara browser dan server',
    ['Mempercepat semua halaman', 'Mencegah semua bug'],
    'HTTPS (TLS) menjaga kerahasiaan dan keutuhan data dalam perjalanan.',
  );
  K(
    'Keamanan: apa itu verifikasi dua faktor (2FA)?',
    'Sesuatu yang diketahui plus sesuatu yang dimiliki',
    ['Dua kata sandi berbeda', 'Kata sandi dua kali lebih panjang'],
    'Contoh: kata sandi plus kode dari aplikasi di ponsel. Peretas butuh keduanya.',
  );
  K(
    'Assembly:\nmov rbx, 3\nimul rbx, 4\nsub rbx, 2\n; rbx = ?',
    '10',
    ['12', '14'],
    '3 × 4 = 12, lalu dikurangi 2 menjadi 10.',
  );
  K(
    'Assembly: efek push rax lalu pop rbx?',
    'Nilai rax disalin ke rbx lewat stack',
    ['rbx dikosongkan', 'rax menjadi 0'],
    'push menaruh nilai di puncak stack, pop mengambilnya ke register tujuan.',
  );
  K('Python: print(len({1, 2, 2, 3}))', '3', ['4', 'Error'], 'Set membuang elemen ganda, jadi isinya {1, 2, 3}.');
  K(
    'Python: print([i*i for i in range(4)])',
    '[0, 1, 4, 9]',
    ['[1, 4, 9, 16]', '[0, 1, 2, 3]'],
    'range(4) menghasilkan 0 sampai 3, lalu tiap angka dikuadratkan.',
  );
  K(
    'Python: print("Hi" + str(5))',
    'Hi5',
    ['Hi 5', 'Error'],
    'str(5) mengubah angka menjadi teks sehingga bisa disambung dengan +.',
  );
  K('Python: print(bool("False"))', 'True', ['False', 'Error'], 'String tidak kosong selalu truthy, apa pun isinya.');
  K(
    'Python:\nd = {"a": 1}\nprint(d.get("b", 0))',
    '0',
    ['None', 'KeyError'],
    'get mengembalikan nilai bawaan (argumen kedua) bila kunci tidak ada, tanpa error.',
  );
  K(
    'Python: print(list(range(10, 0, -3)))',
    '[10, 7, 4, 1]',
    ['[10, 7, 4]', '[9, 6, 3]'],
    'Mulai dari 10, turun 3 tiap langkah, berhenti sebelum mencapai 0.',
  );
  K(
    'Python:\ndef f(x, y=2):\n    return x * y\nprint(f(3))',
    '6',
    ['3', 'Error'],
    'y memakai nilai bawaan 2, jadi 3 * 2 = 6.',
  );
  K(
    'Python: print(sum([1, 2, 3]) / len([1, 2, 3]))',
    '2.0',
    ['2', '6.0'],
    'Jumlahnya 6, dibagi 3 dengan / menghasilkan float 2.0.',
  );
  K(
    'Python: print("a" in "banana", "x" not in "banana")',
    'True True',
    ['True False', 'False True'],
    '"a" ada di "banana", sedangkan "x" memang tidak ada.',
  );
  K(
    'Cari bug (Python):\nfor i in range(3):\nprint(i)\nApa masalahnya?',
    'IndentationError: isi loop harus menjorok',
    ['Loop berjalan selamanya', 'Mencetak 1 2 3'],
    'Python memakai indentasi untuk menandai blok. Baris print harus menjorok di dalam for.',
  );
  K(
    'JavaScript: console.log(typeof null)',
    'object',
    ['null', 'undefined'],
    'Ini kekhasan lama JavaScript: typeof null menghasilkan "object".',
  );
  K(
    'JavaScript: console.log("5" + 3, "5" - 3)',
    '53 2',
    ['8 2', '53 53'],
    '+ menyambung teks bila salah satunya string, sedangkan - mengubah keduanya menjadi angka.',
  );
  K(
    'JavaScript: console.log([1, 2, 3].map(x => x * 2))',
    '[2, 4, 6]',
    ['[1, 2, 3]', '6'],
    'map membuat array baru berisi hasil fungsi untuk tiap elemen.',
  );
  K(
    'JavaScript: console.log([10, 9, 1].sort())',
    '[1, 10, 9]',
    ['[1, 9, 10]', '[10, 9, 1]'],
    'sort tanpa fungsi pembanding mengurutkan sebagai teks, jadi "10" datang sebelum "9".',
  );
  K(
    'JavaScript: apa beda const dan let?',
    'const tidak boleh ditetapkan ulang, let boleh',
    ['let tidak boleh diubah', 'Keduanya identik'],
    'const menjaga variabel agar tidak diberi nilai baru. Isi objek atau array const tetap bisa diubah.',
  );
  K(
    'JavaScript: console.log(Boolean([]), Boolean(""))',
    'true false',
    ['false false', 'true true'],
    'Array kosong tetap objek sehingga truthy, sedangkan string kosong falsy.',
  );
  K(
    'SQL: cara menampilkan nilai unik tanpa duplikat?',
    'SELECT DISTINCT kolom FROM tabel',
    ['SELECT SINGLE kolom FROM tabel', 'SELECT kolom GROUP FROM tabel'],
    'DISTINCT membuang baris yang sama sehingga tiap nilai hanya muncul sekali.',
  );
  K(
    'SQL: kondisi pada hasil agregat seperti COUNT ditulis di klausa?',
    'HAVING',
    ['WHERE', 'ORDER BY'],
    'WHERE menyaring baris sebelum dikelompokkan, HAVING menyaring kelompok setelah agregasi.',
  );
  K(
    'SQL: UPDATE users SET age = 20;\nTanpa WHERE, apa yang terjadi?',
    'Semua baris di tabel diubah',
    ['Tidak ada yang berubah', 'Hanya baris pertama berubah'],
    'Tanpa WHERE, perubahan berlaku ke seluruh baris. Selalu periksa WHERE sebelum UPDATE atau DELETE.',
  );
  K(
    'SQL: apa beda COUNT(*) dan COUNT(kolom)?',
    'COUNT(kolom) tidak menghitung nilai NULL',
    ['COUNT(*) tidak menghitung baris kosong', 'Tidak ada bedanya'],
    'COUNT(*) menghitung semua baris, COUNT(kolom) hanya yang nilainya bukan NULL.',
  );
  K(
    'Git: perintah untuk melihat riwayat commit?',
    'git log',
    ['git history', 'git show-all'],
    'git log menampilkan commit dari yang terbaru ke yang lama.',
  );
  K(
    'Git: membuang perubahan yang belum di-stage pada a.txt?',
    'git restore a.txt',
    ['git commit a.txt', 'git push a.txt'],
    'git restore mengembalikan file ke versi commit terakhir. Perubahan yang dibuang tidak bisa dipulihkan.',
  );
  K(
    'Git: apa beda git fetch dan git pull?',
    'fetch hanya mengunduh, pull mengunduh lalu menggabungkan',
    ['fetch menggabungkan, pull hanya mengunduh', 'Keduanya sama persis'],
    'pull sama dengan fetch diikuti merge (atau rebase).',
  );
  K(
    'Algoritma: binary search pada 1.000 data terurut butuh sekitar berapa langkah?',
    '10',
    ['500', '1.000'],
    'Tiap langkah membuang separuh data. 2^10 = 1.024, jadi sekitar 10 langkah.',
  );
  K(
    'Algoritma: kompleksitas mencari satu nilai di list tak terurut dengan loop?',
    'O(n)',
    ['O(1)', 'O(log n)'],
    'Dalam kasus terburuk semua elemen diperiksa satu per satu.',
  );
  K(
    'Struktur data: stack bekerja dengan prinsip?',
    'LIFO: yang terakhir masuk keluar duluan',
    ['FIFO: yang pertama masuk keluar duluan', 'Acak'],
    'Seperti tumpukan piring: yang ditaruh terakhir diambil lebih dulu.',
  );
  K(
    'Struktur data: antrean (queue) bekerja dengan prinsip?',
    'FIFO: yang pertama masuk keluar duluan',
    ['LIFO: yang terakhir masuk keluar duluan', 'Prioritas tertinggi saja'],
    'Seperti antrean di loket: yang datang lebih dulu dilayani lebih dulu.',
  );
  K(
    'HTML: tag yang tepat untuk tautan?',
    '<a href="url">',
    ['<link src="url">', '<url>'],
    'Elemen a dengan atribut href membuat tautan yang bisa diklik.',
  );
  K(
    'CSS: properti untuk mengubah warna teks?',
    'color',
    ['font-color', 'text-style'],
    'color mengatur warna teks, background-color mengatur latar.',
  );
  K(
    'HTTP: kode status 404 artinya?',
    'Halaman atau sumber tidak ditemukan',
    ['Server mengalami error', 'Akses ditolak karena izin'],
    '404 Not Found. 500 untuk error server, 403 untuk akses terlarang.',
  );
  K(
    'Keamanan: phishing biasanya berupa?',
    'Pesan palsu yang memancing korban memberi data',
    ['Virus yang merusak disk', 'Serangan yang membanjiri server'],
    'Pelaku menyamar sebagai pihak tepercaya. Periksa alamat pengirim sebelum mengklik tautan.',
  );
  K(
    'Keamanan: mengapa kata sandi disimpan sebagai hash, bukan teks asli?',
    'Agar tidak terbaca walau database bocor',
    ['Agar database lebih cepat', 'Agar admin bisa melihatnya'],
    'Hash satu arah mempersulit penyerang mendapatkan kata sandi asli. Hash yang baik diberi salt.',
  );
  K(
    'Assembly:\nmov rax, 5\nadd rax, rax\n; rax = ?',
    '10',
    ['5', '25'],
    'add rax, rax menambahkan nilai rax pada dirinya sendiri: 5 + 5 = 10.',
  );
})();
