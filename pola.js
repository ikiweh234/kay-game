const polaGen = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const seq = (n, f, init) => {
    const s = init.slice();
    while (s.length < n) s.push(f(s, s.length));
    return s;
  };
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71];
  const L = [
    [
      () => {
        const a = r(2, 20),
          d = r(3, 9),
          e = r(2, 5);
        return [
          seq(7, (s, i) => s[i - 1] + d + e * (i - 1), [a]),
          `Selisihnya ${d}, lalu bertambah ${e} setiap langkah.`,
        ];
      },
      () => {
        const a = r(2, 6),
          m = r(2, 3),
          k = r(1, 7);
        return [seq(7, (s, i) => s[i - 1] * m + k, [a]), `Angka sebelumnya × ${m}, lalu + ${k}.`];
      },
      () => {
        const a = r(2, 30),
          b = r(40, 70),
          x = r(3, 9),
          y = r(2, 6);
        return [
          seq(7, (s, i) => (i % 2 ? b - y * (i >> 1) : a + x * (i >> 1)), []),
          `Dua deret berselang-seling: posisi ganjil naik ${x}, posisi genap turun ${y}.`,
        ];
      },
      () => {
        const a = r(1, 6),
          b = r(2, 8);
        return [seq(7, (s, i) => s[i - 1] + s[i - 2], [a, b]), 'Jumlah dua angka sebelumnya.'];
      },
      () => {
        const k = r(1, 6),
          c = r(1, 9);
        return [seq(7, (s, i) => (i + k) ** 2 + c, []), `n² + ${c}, dengan n mulai dari ${k}.`];
      },
    ],
    [
      () => {
        const a = r(2, 9),
          x = r(2, 7),
          m = r(2, 3);
        return [
          seq(7, (s, i) => (i % 2 ? s[i - 1] + x : s[i - 1] * m), [a]),
          `Bergantian: tambah ${x}, lalu kali ${m}.`,
        ];
      },
      () => {
        const a = r(1, 5),
          b = r(2, 6),
          c = r(1, 5);
        return [seq(7, (s, i) => s[i - 1] + s[i - 2] + c, [a, b]), `Jumlah dua angka sebelumnya, lalu + ${c}.`];
      },
      () => {
        const k = r(1, 4),
          c = r(2, 20);
        return [
          seq(7, (s, i) => (i + k) ** 3 + (i % 2 ? -1 : 1) + c, []),
          `n³ + ${c}, lalu bergantian +1 dan −1. n mulai dari ${k}.`,
        ];
      },
      () => {
        const k = r(0, 8),
          a = r(5, 30);
        return [
          seq(7, (s, i) => s[i - 1] + primes[k + i - 1], [a]),
          `Selisihnya bilangan prima berurutan mulai dari ${primes[k]}.`,
        ];
      },
      () => {
        const a = r(1, 6);
        return [seq(7, (s, i) => s[i - 1] * i + 1, [a]), 'Angka sebelumnya × urutan langkah (1, 2, 3, ...), lalu + 1.'];
      },
      () => {
        const k = r(1, 6),
          m = r(2, 5);
        return [seq(7, (s, i) => (i + k) * (i + k + 1) * m, []), `${m} × n × (n+1), dengan n mulai dari ${k}.`];
      },
    ],
    [
      () => {
        const a = r(1, 4),
          b = r(2, 5);
        return [
          seq(6, (s, i) => s[i - 1] * s[i - 2] - s[i - 2] + 1, [a + 1, b + 1]),
          'Kali dua angka sebelumnya, kurangi angka ke-2 sebelum, lalu + 1.',
        ];
      },
      () => {
        const a = r(1, 5),
          b = r(2, 6),
          c = r(3, 8);
        return [seq(7, (s, i) => s[i - 1] + s[i - 2] + s[i - 3], [a, b, c]), 'Jumlah tiga angka sebelumnya.'];
      },
      () => {
        const a = r(2, 6);
        return [
          seq(7, (s, i) => 2 * s[i - 1] + (i % 2 ? i * i : i), [a]),
          '2 × angka sebelumnya, ditambah n² pada langkah ganjil atau n pada langkah genap.',
        ];
      },
      () => {
        const k = r(0, 6),
          c = r(1, 9);
        return [
          seq(7, (s, i) => primes[k + i] ** 2 + c, []),
          `Kuadrat bilangan prima berurutan mulai ${primes[k]}, lalu + ${c}.`,
        ];
      },
      () => {
        const a = r(12, 99);
        return [
          seq(
            7,
            (s, i) =>
              s[i - 1] +
              String(s[i - 1])
                .split('')
                .reduce((x, y) => x + +y, 0),
            [a],
          ),
          'Angka sebelumnya ditambah jumlah digit-digitnya.',
        ];
      },
    ],
  ];
  let last;
  return (lv) => {
    const pool = L[lv - 1];
    let f;
    do f = pool[r(0, pool.length - 1)];
    while (f === last);
    last = f;
    const [s, why] = f();
    return { s, why };
  };
})();
