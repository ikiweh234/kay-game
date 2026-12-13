/* Belajar: matematika bertingkat dan coding, antrean tanpa ulang, catatan soal salah. Memakai $, el, R, store, best, Q (app.js), MG (math.js). */
(() => {
  const shuf = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = R(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  /* antrean: tiap item keluar sekali sebelum ada yang diulang, dan tidak pernah sama dua kali berturut-turut */
  const qs = {};
  const nxt = (sig, n) => {
    const s = qs[sig] || (qs[sig] = []);
    if (s.length >= n) {
      const l = s[s.length - 1];
      s.length = 0;
      if (n > 1) s.push(l);
    }
    const f = [];
    for (let i = 0; i < n; i++) if (!s.includes(i)) f.push(i);
    const i = f[R(f.length)];
    s.push(i);
    return i;
  };
  const langOf = (q) =>
    /Keamanan/.test(q)
      ? 'Keamanan'
      : /JavaScript|console\.log/.test(q)
        ? 'JavaScript'
        : /SQL|SELECT/.test(q)
          ? 'SQL'
          : /\bmov |\brax\b|\bxor /.test(q)
            ? 'Assembly'
            : /\bGit\b|git /.test(q)
              ? 'Git'
              : /HTML|CSS/.test(q)
                ? 'HTML/CSS'
                : /print\(|def |range\(|Python|\[::/.test(q)
                  ? 'Python'
                  : 'Konsep';
  const typeOf = (q) =>
    /^Cari bug/.test(q)
      ? 'Cari bug'
      : /^Isi bagian kosong|____/.test(q)
        ? 'Isi bagian kosong'
        : 'Tebak output / konsep';
  const HT = {
    Pecahan: ['Samakan penyebut dulu.', 'a/b + c/d = (a·d + c·b) / (b·d), lalu sederhanakan.'],
    Persen: ['Ubah persen menjadi per seratus.', 'p% dari n = p/100 × n.'],
    Aljabar: [
      'Pindahkan suku yang bukan x ke ruas kanan.',
      'Kurangi kedua ruas dengan konstanta, lalu bagi dengan koefisien x. Hasilnya bisa negatif.',
    ],
    Geometri: [
      'Gambar bangunnya dan tandai sisi yang diketahui.',
      'Pythagoras: miring² = a² + b². Trapesium: (sejajar 1 + sejajar 2) × tinggi / 2.',
    ],
    Statistik: [
      'Baca dulu apa yang ditanya: rata-rata atau median.',
      'Rata-rata = jumlah / banyak data. Median = nilai tengah setelah diurutkan.',
    ],
    Logaritma: ['Ingat arti log: berapa pangkatnya?', 'log_b(b^k) = k, dan log a + log c = log (a·c).'],
    Deret: [
      'Cek apakah bedanya tetap (aritmetika) atau rasionya tetap (geometri).',
      'Un = a + (n−1)b. Sn = n/2 × (2a + (n−1)b). Geometri: Un = a × r^(n−1).',
    ],
    Trigonometri: [
      'Hafalkan nilai sudut istimewa.',
      'sin 30° = cos 60° = ½, tan 45° = 1, sin 90° = 1, cos 0° = 1, cos 90° = 0, cos 180° = −1, sin 270° = −1. Sisi depan = sin × sisi miring.',
    ],
    'Persamaan kuadrat': [
      'Tidak perlu mencari akarnya satu per satu.',
      'Untuk ax² + bx + c = 0: jumlah akar = −b/a, hasil kali = c/a. Perhatikan tandanya.',
    ],
    Peluang: [
      'Setelah satu bola diambil, isi kantong berubah.',
      'Kalikan peluang tiap pengambilan: m/N × (m−1)/(N−1).',
    ],
    'Sistem persamaan': ['Hilangkan satu variabel.', 'Samakan koefisien x lewat perkalian, kurangkan, cari y, lalu x.'],
    'Akar kuadrat': ['Pakai jumlah dan hasil kali akar.', 'x₁² + x₂² = (x₁ + x₂)² − 2·x₁x₂.'],
    'Angka satuan': [
      'Angka satuan berulang dalam siklus.',
      'Cari siklus satuan basis itu, lalu pakai sisa pangkat dibagi panjang siklus.',
    ],
    Pekerjaan: ['Pikirkan laju kerja per hari.', 'Laju gabungan = 1/a + 1/b, waktu = kebalikannya.'],
    'Persen berantai': ['Jangan menjumlahkan persennya.', 'Kalikan faktornya: (100+p)/100 lalu (100−q)/100.'],
    Kombinatorik: ['Coba hitung lewat komplemen.', 'Minimal 1 = semua cara − cara tanpa itu. Gunakan C(n, k).'],
    'Inklusi-eksklusi': [
      'Hitung kelipatan masing-masing, lalu koreksi irisannya.',
      'Hanya salah satu = f(a) + f(b) − 2·f(a×b), f(d) = banyak kelipatan d.',
    ],
    'Kecepatan rata-rata': [
      'Kecepatan rata-rata bukan rata-rata dua kecepatan.',
      'Total jarak / total waktu = 2uv / (u + v).',
    ],
    Dadu: [
      'Tetapkan dadu pertama, hitung pasangan sisanya.',
      'Untuk tiap a, cari pasangan (b, c) dengan b + c = jumlah − a dan 1 ≤ b, c ≤ 6.',
    ],
    'Sisa bagi': [
      'Mulai dari syarat dengan pembagi terbesar (7).',
      'Daftar bilangan bersisa c dari 7, uji syarat 5, lalu 3.',
    ],
    Umur: ['Selisih umur selalu tetap.', 'Saat ayah 2 kali anak, umur anak sama dengan selisih umur.'],
  };
  const act = () => document.dispatchEvent(new Event('bl:act'));
  let sj = 'Matematika',
    lv = -1,
    tp = '',
    lang = '',
    typ = '',
    review = false;
  let mrun = store('mrun') | 0;

  const stat = (t, good) => {
    const m = store('mstat') || {};
    const x = m[t] || [0, 0];
    x[good ? 0 : 1]++;
    m[t] = x;
    store('mstat', m);
  };
  const weak = () =>
    Object.entries(store('mstat') || {})
      .filter(([, [g, b]]) => b > 0)
      .sort((a, b) => b[1][1] / (b[1][0] + b[1][1]) - a[1][1] / (a[1][0] + a[1][1]))
      .slice(0, 3);

  function learn() {
    const d = $('lq');
    d.innerHTML = '';
    const row = el('div', d);
    row.className = 'row';
    const sel = (opts, val, fn) => {
      const s = el('select', row);
      opts.forEach(([v, t]) => (el('option', s, t).value = v));
      s.value = val;
      s.onchange = () => fn(s.value);
    };
    if (sj == 'Matematika') {
      sel([[-1, 'Semua tingkat'], ...MG.LV.map((n, i) => [i, n])], lv, (v) => ((lv = +v), (tp = ''), learn()));
      sel([['', 'Semua topik'], ...MG.topics(lv).map((n) => [n, n])], tp, (v) => ((tp = v), learn()));
      return math(d);
    }
    const langs = [...new Set(Q.Coding.map((q) => langOf(q[0])))].sort();
    const types = ['Tebak output / konsep', 'Cari bug', 'Isi bagian kosong'];
    sel([['', 'Semua bahasa'], ...langs.map((n) => [n, n])], lang, (v) => ((lang = v), learn()));
    sel([['', 'Semua jenis soal'], ...types.map((n) => [n, n])], typ, (v) => ((typ = v), learn()));
    const W = store('cwrong') || {},
      nw = Object.keys(W).length;
    const rb = el('button', row, 'Ulangi yang salah (' + nw + ')');
    rb.classList.toggle('on', review);
    rb.onclick = () => ((review = !review), learn());
    code(d, W);
  }

  function math(d) {
    const P = MG.pool(lv, tp);
    const q = P[nxt('m' + lv + tp, P.length)],
      [s, ans, why, disp] = q[2](),
      tol = disp && disp.includes('/') ? 0.005 : 1e-9;
    el('p', d, MG.LV[q[0]] + ' · ' + q[1] + ' · Beruntun terbaik: ' + (store('mbest') | 0)).className = 'mute';
    el('pre', d, s).style.whiteSpace = 'pre-wrap';
    const f = el('form', d);
    f.className = 'row';
    const i = el('input', f);
    i.id = 'mi';
    i.inputMode = Number.isInteger(ans) && ans > 0 ? 'numeric' : 'text';
    i.placeholder = 'Jawabanmu';
    i.autocomplete = 'off';
    el('button', f, 'Jawab').className = 'pri';
    el('p', d, 'Jawaban boleh negatif (-2), desimal (3,5), atau pecahan (1/2).').className = 'mute';
    const out = el('p', d),
      hint = el('p', d);
    hint.className = 'mute';
    let done = false,
      miss = false,
      hn = 0;
    const end = (good, t) => {
      done = true;
      if (good) act();
      i.disabled = true;
      hb.remove();
      gb.remove();
      out.className = good ? 'good' : 'bad';
      out.textContent = t + ' ' + why + ' Beruntun: ' + mrun;
      hint.textContent = '';
      el('button', d, 'Soal berikutnya').onclick = learn;
    };
    f.onsubmit = (e) => {
      e.preventDefault();
      if (done || !i.value.trim()) return;
      if (MG.ok(i.value, ans, tol)) {
        if (!miss) {
          mrun++;
          stat(q[1], true);
          store('mrun', mrun);
          best('mbest', mrun);
        }
        end(true, 'Benar.');
      } else {
        if (!miss) stat(q[1], false);
        miss = true;
        mrun = 0;
        store('mrun', 0);
        out.className = 'bad';
        out.textContent = 'Belum tepat, coba lagi.';
      }
    };
    const hb = el('button', d, 'Petunjuk');
    hb.onclick = () => {
      hn++;
      if (hn == 1)
        hint.textContent = 'Petunjuk 1: ' + ((HT[q[1]] || [])[0] || 'Tulis dulu yang diketahui dan yang ditanya.');
      else {
        hint.textContent = 'Petunjuk 2: ' + ((HT[q[1]] || [])[1] || 'Coba soal lebih sederhana dulu.');
        hb.disabled = true;
      }
    };
    const gb = el('button', d, 'Menyerah, lihat jawaban');
    gb.onclick = () => {
      if (done) return;
      if (!miss) stat(q[1], false);
      mrun = 0;
      store('mrun', 0);
      end(false, 'Jawabannya ' + (disp || ans) + '.');
    };
    const w = weak();
    if (w.length) {
      el('b', d, 'Topik yang sering salah');
      const r2 = el('div', d);
      r2.className = 'row';
      w.forEach(([n, [g, b]]) => {
        el('button', r2, 'Latih ' + n + ' (salah ' + b + ' dari ' + (g + b) + ')').onclick = () => (
          (lv = -1),
          (tp = n),
          learn()
        );
      });
    }
  }

  function code(d, W) {
    const all = Q.Coding.map((q, i) => i).filter((i) => {
      const t = Q.Coding[i][0];
      return (!lang || langOf(t) == lang) && (!typ || typeOf(t) == typ) && (!review || W[t]);
    });
    if (!all.length) {
      el('p', d, review ? 'Belum ada soal yang salah. Bagus!' : 'Tidak ada soal untuk filter ini.');
      return;
    }
    const q = Q.Coding[all[nxt('c' + lang + typ + review + all.length, all.length)]];
    const cs = store('cstat') || [0, 0];
    el(
      'p',
      d,
      langOf(q[0]) +
        ' · ' +
        typeOf(q[0]) +
        ' · Skor: ' +
        cs[0] +
        ' benar dari ' +
        cs[1] +
        ' (' +
        Q.Coding.length +
        ' soal)',
    ).className = 'mute';
    el('pre', d, q[0]);
    const row = el('div', d);
    row.className = 'row';
    const out = el('p', d);
    let done = false;
    const exp = el('div', d);
    const fin = (good) => {
      if (done) return;
      done = true;
      if (good) act();
      const c = store('cstat') || [0, 0];
      if (good !== null) {
        c[1]++;
        if (good) c[0]++;
        store('cstat', c);
      }
      const w = store('cwrong') || {};
      if (good) delete w[q[0]];
      else w[q[0]] = (w[q[0]] | 0) + 1;
      store('cwrong', w);
      [...row.children].forEach((b) => {
        b.disabled = true;
        if (b.dataset.ok) b.classList.add('pri');
      });
      skip.remove();
      el('b', exp, 'Penjelasan');
      el('p', exp, q[3]);
      el('button', exp, 'Soal berikutnya').onclick = learn;
    };
    shuf(q[1].map((t, i) => [t, i == q[2]])).forEach(([t, good]) => {
      const b = el('button', row, t);
      if (good) b.dataset.ok = 1;
      b.onclick = () => {
        if (done) return;
        out.className = good ? 'good' : 'bad';
        out.textContent = good ? 'Benar.' : 'Kurang tepat. Jawaban yang benar: ' + q[1][q[2]] + '.';
        fin(good);
      };
    });
    const skip = el('button', d, 'Tidak tahu, jelaskan');
    skip.onclick = () => fin(false);
  }

  ['Matematika', 'Coding'].forEach((n) => {
    const b = el('button', $('subj'), n);
    if (n == sj) b.className = 'on';
    b.onclick = () => {
      sj = n;
      [...$('subj').children].forEach((c) => c.classList.toggle('on', c == b));
      learn();
    };
  });
  learn();
})();
