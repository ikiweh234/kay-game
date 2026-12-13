const MG = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    pk = (a) => a[r(0, a.length - 1)];
  const C = (n, k) => {
    let x = 1;
    for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i;
    return Math.round(x);
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)),
    fr = (n, d) => {
      const g = gcd(n, d);
      return d / g == 1 ? String(n / g) : n / g + '/' + d / g;
    },
    sg = (n) => (n < 0 ? '−' : '+');
  const LV = ['Dasar', 'Menengah', 'Olimpiade'];
  /* [tingkat, topik, pembuat soal] -> [soal, jawaban, pembahasan, tampilan jawaban (opsional)] */
  const T = [
    [
      0,
      'Pecahan',
      () => {
        const b = pk([2, 3, 4, 5, 6]),
          d = pk([2, 3, 4, 5, 6]),
          a = r(1, b),
          c = r(1, d),
          n = a * d + c * b,
          f = fr(n, b * d);
        return [
          `${a}/${b} + ${c}/${d} = ?`,
          n / (b * d),
          `Samakan penyebut: (${a}×${d} + ${c}×${b}) / ${b * d} = ${f}.`,
          f,
        ];
      },
    ],
    [
      0,
      'Persen',
      () => {
        const p = pk([5, 10, 15, 20, 25, 30, 40, 60, 75]),
          n = pk([40, 80, 120, 200, 360]),
          v = (p * n) / 100;
        return [`${p}% dari ${n} = ?`, v, `${p}/100 × ${n} = ${v}.`];
      },
    ],
    [
      0,
      'Aljabar',
      () => {
        const a = r(2, 9),
          x = r(-9, 9) || 5,
          b = r(-12, 12) || 3,
          c = a * x + b;
        return [
          `${a}x ${sg(b)} ${Math.abs(b)} = ${c}\nBerapa x?`,
          x,
          `Pindahkan ${b}: ${a}x = ${c - b}, lalu bagi ${a}.`,
        ];
      },
    ],
    [
      0,
      'Geometri',
      () => {
        if (r(0, 1)) {
          const [a, b, h] = pk([
            [3, 4, 5],
            [5, 12, 13],
            [8, 15, 17],
            [7, 24, 25],
            [6, 8, 10],
            [9, 12, 15],
          ]);
          return [
            `Segitiga siku-siku dengan sisi tegak ${a} dan ${b}.\nBerapa panjang sisi miringnya?`,
            h,
            `Pythagoras: √(${a}² + ${b}²) = √${a * a + b * b} = ${h}.`,
          ];
        }
        const a = r(3, 12),
          b = r(13, 20),
          t = r(3, 9);
        return [
          `Trapesium dengan sisi sejajar ${a} dan ${b}, tinggi ${t}.\nBerapa luasnya?`,
          ((a + b) * t) / 2,
          `Luas = (${a}+${b}) × ${t} / 2.`,
        ];
      },
    ],
    [
      0,
      'Statistik',
      () => {
        const m = r(18, 30),
          o = [r(-4, 4), r(-4, 4), r(-4, 4), r(-4, 4)];
        o.push(-o.reduce((x, y) => x + y));
        const v = o.map((x) => m + x).sort(() => Math.random() - 0.5),
          s = v.slice().sort((x, y) => x - y);
        if (r(0, 1)) return [`Rata-rata dari ${v.join(', ')}?`, m, `Jumlah ${v.reduce((x, y) => x + y)} dibagi 5.`];
        return [`Median dari ${v.join(', ')}?`, s[2], `Urutkan: ${s.join(', ')}. Nilai tengah = ${s[2]}.`];
      },
    ],
    [
      1,
      'Logaritma',
      () => {
        const a = r(2, 6),
          b = r(2, 5),
          c = r(2, 7);
        if (r(0, 1))
          return [`log₂ ${2 ** a} + log₃ ${3 ** b} = ?`, a + b, `log₂ ${2 ** a} = ${a} dan log₃ ${3 ** b} = ${b}.`];
        return [
          `log₂ ${2 ** a} + log₂ ${2 ** b} − log₂ ${2 ** c} = ?`,
          a + b - c,
          `Tinggal eksponennya: ${a} + ${b} − ${c}.`,
        ];
      },
    ],
    [
      1,
      'Deret',
      () => {
        const a = r(2, 9),
          d = r(2, 7),
          n = r(10, 25),
          g = r(1, 5),
          k = r(5, 9),
          i = r(0, 2);
        if (i == 0)
          return [
            `Deret aritmetika: suku pertama ${a}, beda ${d}.\nBerapa suku ke-${n}?`,
            a + (n - 1) * d,
            `Un = a + (n−1)b = ${a} + ${n - 1}×${d}.`,
          ];
        if (i == 1)
          return [
            `Deret aritmetika: suku pertama ${a}, beda ${d}.\nBerapa jumlah ${n} suku pertama?`,
            (n * (2 * a + (n - 1) * d)) / 2,
            `Sn = n/2 × (2a + (n−1)b).`,
          ];
        return [
          `Deret geometri: suku pertama ${g}, rasio 2.\nBerapa suku ke-${k}?`,
          g * 2 ** (k - 1),
          `Un = a × r^(n−1) = ${g} × 2^${k - 1}.`,
        ];
      },
    ],
    [
      1,
      'Trigonometri',
      () => {
        if (r(0, 1)) {
          const [e, v] = pk([
            ['sin 30° + cos 60° + tan 45°', 2],
            ['sin 90° − cos 180°', 2],
            ['cos 0° + sin 270°', 0],
            ['2 × sin 30° × cos 0°', 1],
            ['tan 45° − 2 cos 60°', 0],
            ['cos 90° − sin 30°', -0.5],
          ]);
          return [
            `${e} = ?`,
            v,
            'Sudut istimewa: sin 30° = cos 60° = ½, tan 45° = 1, sin 90° = 1, cos 180° = −1, cos 0° = 1, sin 270° = −1, cos 90° = 0.',
          ];
        }
        const h = r(3, 15);
        return [
          `Segitiga siku-siku, sisi miring ${h}, salah satu sudut lancipnya 30°.\nBerapa panjang sisi di depan sudut itu?`,
          h / 2,
          'sin 30° = ½ = depan / miring.',
        ];
      },
    ],
    [
      1,
      'Persamaan kuadrat',
      () => {
        let p, q;
        do {
          p = r(-8, 8);
          q = r(-8, 8);
        } while (!p || !q || p == q || p + q == 0);
        const s = p + q,
          m = p * q,
          w = r(0, 1);
        return [
          `x² ${s > 0 ? '−' : '+'} ${Math.abs(s)}x ${sg(m)} ${Math.abs(m)} = 0\nBerapa ${w ? 'hasil kali' : 'jumlah'} akar-akarnya?`,
          w ? m : s,
          `Jumlah akar = −b/a = ${s}, hasil kali = c/a = ${m}.`,
        ];
      },
    ],
    [
      1,
      'Peluang',
      () => {
        const m = r(3, 7),
          n = r(2, 6),
          N = m + n,
          f = fr(m * (m - 1), N * (N - 1));
        return [
          `Kantong berisi ${m} bola merah dan ${n} bola biru. Diambil 2 bola berturut-turut tanpa pengembalian.\nBerapa peluang keduanya merah?`,
          (m * (m - 1)) / (N * (N - 1)),
          `${m}/${N} × ${m - 1}/${N - 1} = ${f}. Boleh dijawab pecahan atau desimal.`,
          f,
        ];
      },
    ],
    [
      2,
      'Sistem persamaan',
      () => {
        const x = r(3, 19),
          y = r(3, 19),
          a = r(2, 7),
          b = r(2, 7);
        let c = r(2, 7),
          d = r(2, 7);
        if (a * d == b * c) d++;
        return [
          `${a}x + ${b}y = ${a * x + b * y}\n${c}x + ${d}y = ${c * x + d * y}\nBerapa x × y?`,
          x * y,
          `x = ${x}, y = ${y}.`,
        ];
      },
    ],
    [
      2,
      'Akar kuadrat',
      () => {
        const p = pk([-1, 1]) * r(2, 12),
          q = r(13, 19) * pk([-1, 1]),
          s = p + q,
          m = p * q;
        return [
          `x² ${s > 0 ? '−' : '+'} ${Math.abs(s)}x ${m < 0 ? '−' : '+'} ${Math.abs(m)} = 0\nBerapa jumlah kuadrat akar-akarnya?`,
          p * p + q * q,
          `Jumlah akar ${s}, hasil kali ${m}. Jumlah kuadrat = ${s}² − 2×(${m}).`,
        ];
      },
    ],
    [
      2,
      'Angka satuan',
      () => {
        const a = pk([2, 3, 7, 8]),
          n = r(23, 99),
          cyc = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6] }[a];
        return [
          `Berapa angka satuan dari ${a}^${n}?`,
          cyc[(n - 1) % 4],
          `Angka satuannya berulang: ${cyc.join(', ')}. Pakai sisa ${n} dibagi 4.`,
        ];
      },
    ],
    [
      2,
      'Pekerjaan',
      () => {
        const [a, b, t] = pk([
          [12, 24, 8],
          [10, 15, 6],
          [20, 30, 12],
          [15, 30, 10],
          [18, 36, 12],
          [21, 28, 12],
          [24, 40, 15],
        ]);
        return [
          `A menyelesaikan pekerjaan dalam ${a} hari, B dalam ${b} hari.\nBerapa hari jika dikerjakan bersama?`,
          t,
          `Laju digabung: 1/${a} + 1/${b} = 1/${t}.`,
        ];
      },
    ],
    [
      2,
      'Persen berantai',
      () => {
        const base = r(2, 9) * 1000,
          p = pk([10, 20, 30, 40, 50]),
          q = pk([10, 20, 30, 40]),
          v = (base * (100 + p) * (100 - q)) / 10000;
        return [
          `Harga Rp${base} naik ${p}%, lalu turun ${q}%.\nBerapa harga akhirnya (angka saja)?`,
          v,
          `${base} × ${(100 + p) / 100} × ${(100 - q) / 100}.`,
        ];
      },
    ],
    [
      2,
      'Kombinatorik',
      () => {
        const m = r(4, 7),
          w = r(3, 6),
          k = r(3, 4);
        return [
          `Dari ${m} pria dan ${w} wanita dipilih ${k} orang.\nBerapa cara jika minimal ada 1 wanita?`,
          C(m + w, k) - C(m, k),
          `Semua cara C(${m + w},${k}) dikurangi cara tanpa wanita C(${m},${k}).`,
        ];
      },
    ],
    [
      2,
      'Inklusi-eksklusi',
      () => {
        const [a, b] = pk([
            [3, 5],
            [4, 7],
            [5, 7],
            [6, 11],
            [7, 9],
          ]),
          n = r(200, 900),
          f = (d) => Math.floor(n / d);
        return [
          `Dari 1 sampai ${n}, berapa bilangan yang habis dibagi ${a} atau ${b}, tetapi tidak keduanya?`,
          f(a) + f(b) - 2 * f(a * b),
          `${f(a)} + ${f(b)} − 2 × ${f(a * b)}.`,
        ];
      },
    ],
    [
      2,
      'Kecepatan rata-rata',
      () => {
        const [u, v, h] = pk([
          [30, 60, 40],
          [40, 60, 48],
          [20, 30, 24],
          [60, 90, 72],
          [45, 90, 60],
          [36, 45, 40],
        ]);
        return [
          `Pergi ${u} km/jam, pulang lewat jalan yang sama ${v} km/jam.\nBerapa kecepatan rata-rata pulang-pergi?`,
          h,
          `Bukan (${u}+${v})/2. Rumusnya 2uv/(u+v).`,
        ];
      },
    ],
    [
      2,
      'Dadu',
      () => {
        const s = r(6, 15);
        let n = 0;
        for (let a = 1; a < 7; a++)
          for (let b = 1; b < 7; b++) {
            const c = s - a - b;
            if (c > 0 && c < 7) n++;
          }
        return [
          `Tiga dadu dilempar. Ada berapa hasil (urutan diperhitungkan) yang jumlahnya ${s}?`,
          n,
          `Untuk tiap dadu pertama, hitung pasangan dua dadu lain yang jumlahnya ${s} − a.`,
        ];
      },
    ],
    [
      2,
      'Sisa bagi',
      () => {
        const n = r(10, 104),
          a = n % 3,
          b = n % 5,
          c = n % 7;
        return [
          `Bilangan positif terkecil yang bersisa ${a} jika dibagi 3, bersisa ${b} jika dibagi 5, dan bersisa ${c} jika dibagi 7?`,
          n,
          `Coba bilangan bersisa ${c} dari 7, lalu cek syarat 5 dan 3.`,
        ];
      },
    ],
    [
      2,
      'Umur',
      () => {
        const c = r(4, 14),
          k = r(3, 5);
        return [
          `Umur ayah sekarang ${k} kali umur anaknya, selisihnya ${(k - 1) * c} tahun.\nBerapa tahun lagi umur ayah menjadi 2 kali umur anak?`,
          (k - 2) * c,
          `Anak sekarang ${c}. Saat ayah 2 kali anak, umur anak sama dengan selisih umur.`,
        ];
      },
    ],
  ];
  const topics = (l) => [...new Set(T.filter((t) => l < 0 || t[0] == l).map((t) => t[1]))],
    pool = (l, tp) => T.filter((t) => (l < 0 || t[0] == l) && (!tp || t[1] == tp));
  /* terima 3,5 / 3.5 / 1/2 / -2 / Rp10.000. "3.5" tidak lagi dibaca 35 */
  const ok = (x, ans, tol = 1e-9) => {
    const t = String(x).toLowerCase().replace(/rp|\s/g, '').replace(/[−–]/g, '-'),
      c = [];
    if (/^-?\d+\/\d+$/.test(t)) {
      const [a, b] = t.split('/');
      if (+b) c.push(a / b);
    } else {
      if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) c.push(+t.replace(/\./g, '').replace(',', '.'));
      const u = t.replace(',', '.');
      if (/^-?\d+(\.\d+)?$/.test(u)) c.push(+u);
    }
    return c.some((v) => Math.abs(v - ans) <= tol);
  };
  return { LV, T, topics, pool, ok };
})();
