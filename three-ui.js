/* Papan catur 3D dan latar 3D (three.js r128, tanpa addon).
   Fitur: bidak lathe berdetail (kuda ekstrusi bezier), bayangan lembut, peta lingkungan (PMREM),
   tone mapping ACES, papan bertekstur prosedural dengan bingkai berbevel dan label koordinat,
   animasi langkah (geser, lompat kuda, rokade, makan, promosi), kamera berinersia,
   sorotan raja skak, cincin langkah makan, hover.
   v32: bidak lebih detail (kuda berkepala tebal dengan surai, mata, lubang hidung, dibuat 3/4; jendela benteng,
   mahkota menteri/raja berkerucut, cincin dan alas bertingkat), kotak berbevel dengan garis sambungan,
   cincin dan paku kuningan di bingkai, bump map halus.
   v33: meja kayu bersirap dengan alas kain di bawah papan (bayangan jatuh ke sana, kabut ke cakrawala),
   tempat bidak yang dimakan di kiri dan kanan papan (dihitung dari posisi G), label koordinat lebih besar,
   berkontras, dan selalu menghadap kamera, serta tiga tingkat detail bidak (LOD) yang dipilih otomatis
   menurut perangkat dan diturunkan sendiri bila animasi terlalu lambat. Kamera dijauhkan (CAMD) supaya
   tempat bidak muat. API publik tidak berubah: draw3(G,S,L), theme3d(th), pt3(s), sq3(x,y), event 'bl:paint3'.
   Tambahan untuk uji/diagnosis: lod3(n) dan bl3info(). Tambahan `?lod=0|1|2` di URL memaksa tingkat detail. */
(() => {
  if (!window.THREE) {
    $('v3').style.display = $('c3').style.display = $('v3h').style.display = 'none';
    return;
  }
  const T = THREE,
    PI = Math.PI,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const col = (h) => new T.Color(h).convertSRGBToLinear();
  /* ---------- tingkat detail (LOD) ----------
     0 = penuh (bawaan), 1 = sedang, 2 = ringan (HP lama, render perangkat lunak).
     seg: pengali segmen lathe; it: pengurang iterasi penghalusan Chaikin (minimal tetap 1);
     tor: [segmen tabung, segmen cincin]; bl: [segmen lebar, tinggi] bola; kc/kb: curveSegments dan
     bevelSegments kuda; mc/mb: sama untuk gigi benteng; cone: sisi kerucut; fine: hiasan kecil (mata, hidung,
     surai penuh, jendela benteng) */
  const DET = [
    { seg: 1, it: 0, tor: [12, 48], bl: [24, 16], kc: 16, kb: 6, mc: 8, mb: 2, cone: 10, fine: true },
    { seg: 0.625, it: 1, tor: [8, 32], bl: [16, 10], kc: 10, kb: 3, mc: 5, mb: 1, cone: 8, fine: true },
    { seg: 0.375, it: 2, tor: [6, 20], bl: [10, 7], kc: 6, kb: 2, mc: 3, mb: 0, cone: 6, fine: false },
  ];
  let D = DET[0], /* tingkat yang sedang dipakai saat membangun geometri */
    LOD = 0; /* tingkat aktif papan; latar selalu memakai tingkat 2 */
  const cur = () => (window.BL_theme && BL_theme.cur) || { l: '#ece4cc', d: '#4d8277', frame: '#5a3a22', pw: '#f3e9d2', pb: '#2a2535' };

  /* ---------- geometri bantu ---------- */
  const chaikin = (pts, n) => {
    for (; n > 0; n--) {
      const o = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i],
          b = pts[i + 1];
        o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      o.push(pts[pts.length - 1]);
      pts = o;
    }
    return pts;
  };
  const lathe = (pts, it = 3, seg = 56) =>
    new T.LatheGeometry(
      chaikin(pts, Math.max(1, it - D.it)).map((p) => new T.Vector2(Math.max(p[0], 0), p[1])),
      Math.max(12, Math.round(seg * D.seg)),
    );
  const tor = (R, t, y) => {
    const g = new T.TorusGeometry(R, t, D.tor[0], D.tor[1]);
    g.rotateX(PI / 2);
    g.translate(0, y, 0);
    return g;
  };
  const ball = (r, y, x = 0, z = 0, sy = 1) => {
    const g = new T.SphereGeometry(r, D.bl[0], D.bl[1]);
    g.scale(1, sy, 1);
    g.translate(x, y, z);
    return g;
  };
  const merge = (list) => {
    let vc = 0,
      ic = 0;
    list.forEach((g) => {
      vc += g.attributes.position.count;
      ic += g.index ? g.index.count : g.attributes.position.count;
    });
    const P = new Float32Array(vc * 3),
      N = new Float32Array(vc * 3),
      U = new Float32Array(vc * 2),
      I = new Uint32Array(ic);
    let vo = 0,
      io = 0;
    list.forEach((g) => {
      const p = g.attributes.position,
        n = g.attributes.normal,
        u = g.attributes.uv;
      P.set(p.array, vo * 3);
      N.set(n.array, vo * 3);
      if (u) U.set(u.array, vo * 2);
      if (g.index) {
        for (let i = 0; i < g.index.count; i++) I[io + i] = g.index.array[i] + vo;
        io += g.index.count;
      } else {
        for (let i = 0; i < p.count; i++) I[io + i] = vo + i;
        io += p.count;
      }
      vo += p.count;
    });
    const m = new T.BufferGeometry();
    m.setAttribute('position', new T.BufferAttribute(P, 3));
    m.setAttribute('normal', new T.BufferAttribute(N, 3));
    m.setAttribute('uv', new T.BufferAttribute(U, 2));
    m.setIndex(new T.BufferAttribute(I, 1));
    return m;
  };
  const merlons = (ri, ro, y, h, n, span) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a0 = (i * 2 * PI) / n - span / 2,
        s = new T.Shape();
      s.absarc(0, 0, ro, a0, a0 + span, false);
      s.absarc(0, 0, ri, a0 + span, a0, true);
      s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: D.mb > 0, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: D.mb, curveSegments: D.mc });
      g.rotateX(-PI / 2);
      g.translate(0, y, 0);
      out.push(g);
    }
    return out;
  };
  const bar = (w, h, d, x, y) => {
    const s = new T.Shape();
    s.moveTo(-w / 2, -h / 2);
    s.lineTo(w / 2, -h / 2);
    s.lineTo(w / 2, h / 2);
    s.lineTo(-w / 2, h / 2);
    s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2 });
    g.translate(x, y, -d / 2);
    return g;
  };

  const cone = (r, h, x, y, z) => {
    const g = new T.ConeGeometry(r, h, D.cone);
    g.translate(x, y + h / 2, z);
    return g;
  };
  const foot = (r) => tor(r, 0.028, 0.05);
  /* las geometri bertepi tajam (ekstrusi) menjadi berindeks supaya normalnya mulus */
  const weld = (g) => {
    const p = g.attributes.position,
      map = new Map(),
      P = [],
      I = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        key = Math.round(x * 1e4) + ',' + Math.round(y * 1e4) + ',' + Math.round(z * 1e4);
      let k = map.get(key);
      if (k === undefined) (k = P.length / 3), map.set(key, k), P.push(x, y, z);
      I.push(k);
    }
    const o = new T.BufferGeometry();
    o.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    o.setIndex(I);
    o.computeVertexNormals();
    return o;
  };
  const sstep = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));

  /* ---------- bidak ---------- */
  const B = {
    p: () => ({
      body: [
        lathe([[0, 0], [0.32, 0], [0.33, 0.05], [0.3, 0.1], [0.22, 0.14], [0.14, 0.22], [0.11, 0.34], [0.11, 0.44], [0.13, 0.5], [0, 0.52]], 3, 64),
        foot(0.325),
        tor(0.255, 0.02, 0.12),
        tor(0.19, 0.032, 0.5),
        tor(0.135, 0.028, 0.56),
        ball(0.175, 0.69),
      ],
    }),
    r: () => {
      const win = [];
      for (let i = 0; i < (D.fine ? 4 : 0); i++) {
        const g = new T.BoxGeometry(0.06, 0.13, 0.05);
        g.translate(0.2, 0.37, 0);
        g.rotateY((i * PI) / 2 + PI / 4);
        win.push(g);
      }
      return {
        body: [
          lathe([[0, 0], [0.37, 0], [0.38, 0.05], [0.35, 0.1], [0.27, 0.15], [0.21, 0.23], [0.2, 0.45], [0.22, 0.55], [0.29, 0.62], [0.31, 0.66], [0.31, 0.74], [0, 0.74]], 2, 64),
          foot(0.375),
          tor(0.31, 0.022, 0.12),
          tor(0.205, 0.025, 0.28),
          tor(0.29, 0.03, 0.58),
          tor(0.315, 0.022, 0.7),
          ...merlons(0.19, 0.31, 0.74, 0.15, 6, 0.62),
        ],
        acc: win,
      };
    },
    n: () => {
      const s = new T.Shape();
      s.moveTo(-0.22, 0);
      s.lineTo(0.22, 0);
      s.bezierCurveTo(0.22, 0.12, 0.17, 0.22, 0.1, 0.3);
      s.bezierCurveTo(0.06, 0.36, 0.12, 0.4, 0.2, 0.4);
      s.bezierCurveTo(0.28, 0.34, 0.36, 0.34, 0.4, 0.38);
      s.bezierCurveTo(0.46, 0.4, 0.46, 0.46, 0.44, 0.5);
      s.bezierCurveTo(0.4, 0.56, 0.34, 0.62, 0.28, 0.66);
      s.lineTo(0.18, 0.74);
      s.lineTo(0.14, 0.92);
      s.lineTo(0.06, 0.78);
      s.bezierCurveTo(-0.02, 0.8, -0.14, 0.78, -0.2, 0.62);
      s.bezierCurveTo(-0.26, 0.45, -0.28, 0.2, -0.22, 0);
      const raw = new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: D.kb, curveSegments: D.kc }),
        rp = raw.attributes.position;
      /* moncong dan telinga menyempit, leher tetap tebal */
      for (let i = 0; i < rp.count; i++) {
        const x = rp.getX(i),
          y = rp.getY(i),
          f = 1 - 0.34 * sstep((x - 0.05) / 0.38) - 0.3 * sstep((y - 0.62) / 0.3);
        rp.setZ(i, (rp.getZ(i) - 0.12) * f);
      }
      raw.translate(-0.05, 0.26, 0);
      const h = weld(raw),
        ridge = [[0.0, 0.79], [-0.1, 0.75], [-0.2, 0.62], [-0.237, 0.48], [-0.255, 0.32]]
          .map(([x, y], i) => [x, y, i])
          .filter((r) => D.fine || r[2] % 2 == 0) /* detail ringan: surai hanya tiga bola */
          .map(([x, y, i]) => ball(0.048 - i * 0.002, y + 0.26, x - 0.07, 0, 1.25)),
        eye = (z) => ball(0.036, 0.88, 0.15, z),
        nose = (z) => ball(0.024, 0.72, 0.355, z);
      return {
        body: [
          lathe([[0, 0], [0.37, 0], [0.38, 0.05], [0.35, 0.1], [0.27, 0.15], [0.24, 0.22], [0.23, 0.3], [0, 0.3]], 3, 64),
          foot(0.375),
          tor(0.3, 0.03, 0.13),
          tor(0.245, 0.028, 0.27),
        ],
        hb: [h, ...ridge],
        ha: D.fine ? [eye(0.166), eye(-0.166), nose(0.118), nose(-0.118)] : [],
      };
    },
    b: () => {
      const slit = new T.SphereGeometry(1, D.bl[0], D.bl[1] - 2);
      slit.scale(0.012, 0.1, 0.214);
      slit.rotateZ(-0.6);
      slit.translate(0.02, 0.97, 0);
      return {
        body: [
          lathe([[0, 0], [0.35, 0], [0.36, 0.05], [0.33, 0.1], [0.25, 0.14], [0.17, 0.22], [0.12, 0.4], [0.11, 0.55], [0.14, 0.62], [0.2, 0.66], [0.15, 0.7], [0, 0.72]], 3, 64),
          foot(0.355),
          tor(0.29, 0.022, 0.12),
          tor(0.135, 0.026, 0.5),
          tor(0.19, 0.03, 0.665),
          tor(0.15, 0.03, 0.73),
          lathe([[0, 0.72], [0.12, 0.75], [0.19, 0.85], [0.2, 0.95], [0.16, 1.04], [0.09, 1.11], [0, 1.14]], 3, 64),
          ball(0.055, 1.18),
        ],
        acc: [slit],
      };
    },
    q: () => {
      const tips = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
          x = Math.cos(a) * 0.265,
          z = Math.sin(a) * 0.265;
        tips.push(cone(0.034, 0.13, x, 1.14, z), ball(0.04, 1.28, x, z));
      }
      return {
        body: [
          lathe([[0, 0], [0.39, 0], [0.4, 0.05], [0.37, 0.1], [0.29, 0.15], [0.2, 0.24], [0.14, 0.5], [0.12, 0.8], [0.13, 0.9], [0.2, 1.0], [0.29, 1.15], [0.25, 1.17], [0.15, 1.1], [0, 1.1]], 3, 64),
          foot(0.395),
          tor(0.15, 0.035, 0.9),
          tor(0.2, 0.03, 1.0),
          tor(0.34, 0.035, 0.12),
          tor(0.19, 0.022, 0.3),
          tor(0.285, 0.026, 1.12),
          ...tips,
          ball(0.08, 1.2),
        ],
      };
    },
    k: () => ({
      body: [
        lathe([[0, 0], [0.39, 0], [0.4, 0.05], [0.37, 0.1], [0.29, 0.15], [0.2, 0.24], [0.14, 0.5], [0.12, 0.8], [0.14, 0.9], [0.22, 1.0], [0.28, 1.12], [0.26, 1.16], [0.17, 1.14], [0, 1.1]], 3, 64),
        foot(0.395),
        tor(0.16, 0.035, 0.92),
        tor(0.22, 0.03, 1.0),
        tor(0.34, 0.035, 0.12),
        tor(0.19, 0.022, 0.3),
        tor(0.275, 0.028, 1.1),
        ball(0.085, 1.2),
        bar(0.09, 0.36, 0.09, 0, 1.43),
        bar(0.26, 0.09, 0.09, 0, 1.5),
      ],
    }),
  };
  /* geometri bidak digabung per jenis dan dibagi semua bidak; satu cache per tingkat detail */
  const specs = [{}, {}, {}];
  const spec = (t, lv = LOD) => {
    if (specs[lv][t]) return specs[lv][t];
    D = DET[lv];
    const s = B[t](),
      mg = (a) => (a && a.length ? merge(a) : null);
    return (specs[lv][t] = { body: mg(s.body), acc: mg(s.acc), hb: mg(s.hb), ha: mg(s.ha) });
  };
  const freeSpecs = (lv) => {
    for (const k in specs[lv]) for (const g of Object.values(specs[lv][k])) g && g.dispose();
    specs[lv] = {};
  };
  const mk = (geo, mat) => {
    const m = new T.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  /* mats: {b: bahan badan, a: bahan aksen} */
  function piece(t, c, mats, lv) {
    const s = spec(t, lv),
      o = new T.Group();
    if (s.body) o.add(mk(s.body, mats.b));
    if (s.acc) o.add(mk(s.acc, mats.a));
    if (s.hb) {
      const h = new T.Group();
      h.rotation.y = c == 'w' ? PI / 2 - 0.8 : -PI / 2 - 0.8; /* awal (latar); di papan diatur headTarget */
      o.head = h;
      h.add(mk(s.hb, mats.b));
      if (s.ha) h.add(mk(s.ha, mats.a));
      o.add(h);
    }
    return o;
  }

  /* ---------- renderer, adegan, kamera ---------- */
  let R3;
  const c = $('c3');
  try {
    R3 = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    $('v3').style.display = c.style.display = $('v3h').style.display = 'none';
    return;
  }
  const coarse = matchMedia('(pointer:coarse)').matches;
  /* ---------- pemilihan tingkat detail awal ----------
     Jumlah segitiga bidak satu papan penuh (diukur dengan bl3info): tingkat 0 sekitar 590 ribu, tingkat 1 sekitar
     210 ribu, tingkat 2 sekitar 78 ribu. Bidak di layar sentuh hanya berukuran 20-40 px, jadi tingkat 1 praktis
     tak terbedakan di sana. Aturan awal:
       desktop: tingkat 0; CPU <= 2 inti atau RAM <= 2 GB: tingkat 1
       layar sentuh: tingkat 1; CPU <= 2 inti atau RAM <= 2 GB: tingkat 2
       GPU lama (Mali-4xx/T4-T7xx, Adreno 2xx-4xx, PowerVR SGX/G6xxx, VideoCore, Vivante) atau render perangkat
       lunak (SwiftShader, llvmpipe): tingkat 2
     Setelah itu pemantau kelancaran (lihat `watchPerf`) menurunkan tingkat bila animasi terlalu lambat.
     Parameter URL ?lod=0..2 memaksa tingkat dan mematikan pemantau. Belum dikalibrasi di HP sungguhan. */
  const gpuName = (() => {
    try {
      const gl = R3.getContext(),
        e = gl.getExtension('WEBGL_debug_renderer_info');
      return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
    } catch (_) {
      return '';
    }
  })();
  const cores = navigator.hardwareConcurrency || 4,
    mem = navigator.deviceMemory || 0,
    oldGpu = /swiftshader|llvmpipe|softpipe|software|mali-(4|t[4-7])|adreno[^0-9]*[2-4]\d\d\b|powervr (sgx|g6)|videocore|vivante/i.test(gpuName),
    weak = cores <= 2 || (mem > 0 && mem <= 2);
  const pickLod = () => (oldGpu ? 2 : coarse ? (weak ? 2 : 1) : weak ? 1 : 0);
  let autoLod = true;
  {
    let q = NaN;
    try {
      q = parseInt(new URLSearchParams(location.search).get('lod'), 10);
    } catch (_) {}
    if (q >= 0 && q <= 2) (LOD = q), (autoLod = false);
    else LOD = pickLod();
  }
  const pixelRatio = () => Math.min(devicePixelRatio || 1, LOD >= 2 ? 1.25 : coarse ? 1.75 : 2);
  R3.setPixelRatio(pixelRatio());
  R3.outputEncoding = T.sRGBEncoding;
  R3.toneMapping = T.ACESFilmicToneMapping;
  R3.toneMappingExposure = 0.82;
  R3.shadowMap.enabled = true;
  R3.shadowMap.type = LOD >= 2 ? T.PCFShadowMap : T.PCFSoftShadowMap; /* tipe bayangan tidak diganti saat berjalan (perlu kompilasi ulang bahan) */
  const aniso = R3.capabilities.getMaxAnisotropy();
  /* jarak kamera: cukup jauh supaya papan dan tempat bidak di kiri-kanannya muat di kanvas persegi */
  const CAMD = 19.8;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(38, 1, 1, 160);
  c.addEventListener('webglcontextlost', (e) => e.preventDefault());
  c.addEventListener('webglcontextrestored', () => paint());

  /* peta lingkungan: kubah gradasi + tiga softbox, dipanggang jadi PMREM */
  try {
    const pm = new T.PMREMGenerator(R3),
      es = new T.Scene(),
      sg = new T.SphereGeometry(30, 32, 16),
      pos = sg.attributes.position,
      cs = [];
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 30,
        k = y > 0 ? 0.5 + 0.9 * y : 0.5 + 0.42 * y;
      cs.push(k * 0.95, k * 0.97, k * 1.05);
    }
    sg.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
    es.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const box = (x, y, z, w, h, v, tint) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(v), side: T.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      es.add(m);
    };
    box(10, 14, 8, 12, 7, 9, 0xfff0dc);
    box(-16, 7, 3, 8, 8, 3, 0xbcd0ff);
    box(0, 9, -17, 14, 5, 5, 0xffe2c0);
    const rt = pm.fromScene(es, 0.03);
    scene.environment = rt.texture;
    pm.dispose();
  } catch (e) {}

  scene.add(new T.HemisphereLight(0xdfe4ff, 0x30204a, 0.25));
  const key = new T.DirectionalLight(0xfff1dc, 1.0);
  key.position.set(5.5, 12, 6.5);
  key.castShadow = true;
  const shadowSize = () => (coarse || LOD >= 2 ? 1024 : 2048);
  key.shadow.mapSize.set(shadowSize(), shadowSize());
  /* mencakup alas kain dan tempat bidak (sampai x = +-6,5) */
  Object.assign(key.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 2, far: 32 });
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  const rim = new T.DirectionalLight(0x9db4ff, 0.5);
  rim.position.set(-7, 5, -8);
  scene.add(rim);
  /* lampu isi lembut dari dua sisi (tanpa bayangan) supaya bidak gelap tidak hilang detailnya */
  for (const z of [11, -11]) {
    const fl = new T.DirectionalLight(0xfff4e8, 0.32);
    fl.position.set(0, 5, z);
    scene.add(fl);
  }

  /* ---------- tekstur prosedural ---------- */
  const rng = (seed) => {
    let s = seed >>> 0;
    return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  };
  function grain(kind, seed) {
    const S = 256,
      cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const cx = cv.getContext('2d'),
      im = cx.createImageData(S, S),
      r = rng(seed),
      N = 64,
      G = new Float32Array(N * N).map(() => r()),
      sm = (t) => t * t * (3 - 2 * t);
    const vn = (u, v, fx, fy) => {
      const X = u * fx,
        Y = v * fy,
        ix = Math.floor(X),
        iy = Math.floor(Y),
        tx = sm(X - ix),
        ty = sm(Y - iy),
        a = G[(iy % fy) * N + (ix % fx)],
        b = G[(iy % fy) * N + ((ix + 1) % fx)],
        c2 = G[((iy + 1) % fy) * N + (ix % fx)],
        d = G[((iy + 1) % fy) * N + ((ix + 1) % fx)];
      return a + (b - a) * tx + (c2 - a) * ty + (a - b - c2 + d) * tx * ty;
    };
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const u = x / S,
          v = y / S;
        let val;
        if (kind == 'wood') {
          const n = 0.5 * vn(u, v, 2, 32) + 0.3 * vn(u, v, 4, 64) + 0.2 * vn(u, v, 8, 16),
            ring = 0.5 + 0.5 * Math.sin((v * 18 + n * 3) * 2 * PI);
          val = 0.7 + 0.2 * n + 0.1 * ring;
        } else if (kind == 'plank') {
          /* sirap meja: 4 papan memanjang searah u, tiap papan beda nada, serat memanjang, sambungan gelap */
          const np = 4,
            pi = Math.floor(v * np),
            pf = v * np - pi,
            h = Math.sin((pi + 1) * 127.1 + seed) * 43758.5453,
            tone = 0.78 + 0.22 * (h - Math.floor(h)),
            n = 0.5 * vn(u, v, 3, 60) + 0.3 * vn(u, v, 6, 64) + 0.2 * vn(u, v, 12, 32),
            ring = 0.5 + 0.5 * Math.sin((pf * 6 + n * 2.4 + pi) * 2 * PI),
            seam = Math.min(pf, 1 - pf) < 0.018 ? 0.42 : 1;
          val = (tone * (0.74 + 0.16 * n + 0.1 * ring)) * seam;
        } else if (kind == 'cloth') {
          /* kain/flanel: anyaman halus dan bintik serat */
          const a = Math.sin(u * 2 * PI * 32) * 0.5 + 0.5,
            b = Math.sin(v * 2 * PI * 32) * 0.5 + 0.5,
            n = 0.6 * vn(u, v, 16, 16) + 0.4 * vn(u, v, 32, 32);
          val = 0.82 + 0.07 * (a * b) + 0.11 * n;
        } else {
          const n = 0.5 * vn(u, v, 4, 4) + 0.3 * vn(u, v, 8, 8) + 0.2 * vn(u, v, 16, 16),
            a = 0.6 * vn(u, v, 3, 3) + 0.4 * vn(u, v, 6, 6),
            e = Math.abs(a - 0.5),
            vein = e < 0.025 ? 1 - e / 0.025 : 0;
          val = 0.95 + 0.1 * (n - 0.5) - 0.035 * vein * vein;
        }
        const k = (y * S + x) * 4,
          g = Math.max(0, Math.min(255, val * 255));
        im.data[k] = im.data[k + 1] = im.data[k + 2] = g;
        im.data[k + 3] = 255;
      }
    cx.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(cv);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.encoding = T.sRGBEncoding;
    t.anisotropy = aniso;
    return t;
  }
  const woodTex = grain('wood', 7),
    stoneTex = grain('stone', 21),
    plankTex = grain('plank', 33),
    clothTex = grain('cloth', 45);
  plankTex.repeat.set(14, 14); /* satu ubin = 4 papan; 14 ulangan di bidang 120 satuan, papan lebar sekitar 2 satuan */
  clothTex.repeat.set(0.5, 0.5);

  /* ---------- bahan ---------- */
  const phys = (o) => new T.MeshPhysicalMaterial(o);
  const frameMat = phys({ color: col('#5a3a22'), map: woodTex, bumpMap: woodTex, bumpScale: 0.07, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.6 }),
    baseMat = phys({ color: col('#3a2414'), map: woodTex, roughness: 0.6, envMapIntensity: 0.4 }),
    lightMat = phys({ color: col('#ece4cc'), map: stoneTex, bumpMap: stoneTex, bumpScale: 0.05, roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.55 }),
    darkMat = phys({ color: col('#4d8277'), map: stoneTex, bumpMap: stoneTex, bumpScale: 0.05, roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.55 }),
    inlayMat = new T.MeshStandardMaterial({ color: col('#ece4cc'), roughness: 0.45, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const brassMat = new T.MeshStandardMaterial({ color: col('#c9a45c'), roughness: 0.28, metalness: 0.95, envMapIntensity: 1.2 }),
    groutMat = new T.MeshStandardMaterial({ color: col('#241509'), roughness: 0.9 });
  const mW = phys({ color: col('#f3e9d2').multiplyScalar(0.82), roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.55 }),
    mB = phys({ color: col('#2a2535').multiplyScalar(1.45), roughness: 0.3, metalness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.5 }),
    aW = phys({ color: col('#2a2535'), roughness: 0.3, clearcoat: 0.5 }),
    aB = phys({ color: col('#f3e9d2').multiplyScalar(0.42), roughness: 0.3, clearcoat: 0.5 });
  const M = { w: { b: mW, a: aW }, b: { b: mB, a: aB } };

  /* ---------- papan ---------- */
  const board = new T.Group(),
    pieces = new T.Group(),
    ghosts = new T.Group(),
    marks = new T.Group(),
    labels = new T.Group();
  scene.add(board, marks, pieces, ghosts, labels);
  const sqpos = (s) => [s.charCodeAt(0) - 97 - 3.5, 3.5 - (+s[1] - 1)];

  const slab = new T.Mesh(new T.BoxGeometry(9.7, 0.3, 9.7), baseMat);
  slab.position.y = -0.42;
  slab.castShadow = slab.receiveShadow = true;
  board.add(slab);
  {
    const sh = new T.Shape(),
      hole = new T.Path(),
      sq = (p, h) => {
        p.moveTo(-h, -h);
        p.lineTo(h, -h);
        p.lineTo(h, h);
        p.lineTo(-h, h);
        p.closePath();
      };
    sq(sh, 4.6);
    sq(hole, 3.99);
    sh.holes.push(hole);
    const g = new T.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 4 });
    g.rotateX(-PI / 2);
    g.translate(0, -0.23, 0);
    const fr = new T.Mesh(g, frameMat);
    fr.castShadow = fr.receiveShadow = true;
    board.add(fr);
    const il = new T.Shape(),
      ih = new T.Path();
    sq(il, 4.54);
    sq(ih, 4.5);
    il.holes.push(ih);
    const ig = new T.ShapeGeometry(il);
    ig.rotateX(-PI / 2);
    ig.translate(0, 0.074, 0);
    board.add(new T.Mesh(ig, inlayMat));
    /* cincin kuningan di tepi dalam bingkai */
    const bs = new T.Shape(),
      bh = new T.Path();
    sq(bs, 4.07);
    sq(bh, 4.0);
    bs.holes.push(bh);
    const bg = new T.ShapeGeometry(bs);
    bg.rotateX(-PI / 2);
    bg.translate(0, 0.0725, 0);
    const brass = new T.Mesh(bg, brassMat);
    brass.receiveShadow = true;
    board.add(brass);
    /* paku kuningan di empat sudut */
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const stud = new T.SphereGeometry(0.085, 20, 10);
        stud.scale(1, 0.45, 1);
        const m = new T.Mesh(stud, brassMat);
        m.position.set(sx * 4.42, 0.075, sz * 4.42);
        m.castShadow = true;
        board.add(m);
      }
    /* alas kedua yang lebih lebar di bawah papan (kesan tebal) */
    const lip = new T.Mesh(new T.BoxGeometry(9.95, 0.1, 9.95), frameMat);
    lip.position.y = -0.31;
    lip.receiveShadow = lip.castShadow = true;
    board.add(lip);
    /* dasar gelap di bawah kotak, terlihat sebagai garis sambungan */
    const grout = new T.Mesh(new T.BoxGeometry(8.02, 0.1, 8.02), groutMat);
    grout.position.y = -0.14;
    grout.receiveShadow = true;
    board.add(grout);
  }
  const tiles = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const sh = new T.Shape(),
        hw = 0.485;
      sh.moveTo(-hw, -hw);
      sh.lineTo(hw, -hw);
      sh.lineTo(hw, hw);
      sh.lineTo(-hw, hw);
      sh.closePath();
      const gm = new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }),
        du = Math.random(),
        dv = Math.random();
      gm.rotateX(-PI / 2);
      gm.translate(0, -0.112, 0);
      const uv = gm.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5 + du, uv.getY(i) * 0.5 + dv);
      const m = new T.Mesh(gm, (r + f) % 2 ? lightMat : darkMat);
      m.userData.par = (r + f) % 2;
      m.userData.s = 'abcdefgh'[f] + (r + 1);
      const [x, z] = sqpos(m.userData.s);
      m.position.set(x, 0, z);
      m.receiveShadow = true;
      board.add(m);
      tiles.push(m);
    }
  /* ---------- meja, alas kain, bayangan kontak, tempat bidak ---------- */
  const TABLE_Y = -0.58,
    MAT_TOP = TABLE_Y + 0.05,
    TRX = 5.55 /* pusat tempat bidak (sumbu x) */,
    TRAY_L = 7.3;
  const tableMat = new T.MeshStandardMaterial({ color: col('#5a3a22'), map: plankTex, bumpMap: plankTex, bumpScale: 0.04, roughness: 0.6, envMapIntensity: 0.35 }),
    clothMat = new T.MeshStandardMaterial({ color: col('#2a1a20'), map: clothTex, bumpMap: clothTex, bumpScale: 0.25, roughness: 0.96, envMapIntensity: 0.2 }),
    feltMat = new T.MeshStandardMaterial({ color: col('#1a0f12'), map: clothTex, bumpMap: clothTex, bumpScale: 0.25, roughness: 0.98, envMapIntensity: 0.15 });
  const rrect = (hw, hd, r) => {
    const s = new T.Shape();
    s.moveTo(-hw + r, -hd);
    s.lineTo(hw - r, -hd);
    s.absarc(hw - r, -hd + r, r, -PI / 2, 0, false);
    s.lineTo(hw, hd - r);
    s.absarc(hw - r, hd - r, r, 0, PI / 2, false);
    s.lineTo(-hw + r, hd);
    s.absarc(-hw + r, hd - r, r, PI / 2, PI, false);
    s.lineTo(-hw, -hd + r);
    s.absarc(-hw + r, -hd + r, r, PI, PI * 1.5, false);
    return s;
  };
  const decor = new T.Group();
  scene.add(decor);
  {
    const table = new T.Mesh(new T.PlaneGeometry(200, 200), tableMat);
    table.rotation.x = -PI / 2;
    table.position.y = TABLE_Y;
    table.receiveShadow = true;
    decor.add(table);
    /* alas kain melebar melewati tepi kanvas ke kiri-kanan; tepi depan-belakangnya terlihat di atas kayu */
    const mg = new T.ExtrudeGeometry(rrect(8.4, 6.0, 0.6), { depth: 0.035, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 10 });
    mg.rotateX(-PI / 2);
    mg.translate(0, TABLE_Y, 0);
    const mat = new T.Mesh(mg, clothMat);
    mat.receiveShadow = true;
    decor.add(mat);
    /* tempat bidak: bingkai kayu rendah dengan alas flanel gelap */
    for (const s of [-1, 1]) {
      const rim = new T.Shape(),
        hole = new T.Path(),
        q = (p, hw, hd) => {
          p.moveTo(-hw, -hd);
          p.lineTo(hw, -hd);
          p.lineTo(hw, hd);
          p.lineTo(-hw, hd);
          p.closePath();
        };
      q(rim, 0.64, TRAY_L / 2 + 0.08);
      q(hole, 0.52, TRAY_L / 2 - 0.04);
      rim.holes.push(hole);
      const rg = new T.ExtrudeGeometry(rim, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 4 });
      rg.rotateX(-PI / 2);
      rg.translate(s * TRX, MAT_TOP, 0);
      const rm = new T.Mesh(rg, frameMat);
      rm.castShadow = rm.receiveShadow = true;
      decor.add(rm);
      const fg = new T.PlaneGeometry(1.04, TRAY_L - 0.08);
      fg.rotateX(-PI / 2);
      fg.translate(s * TRX, MAT_TOP + 0.028, 0);
      const fm = new T.Mesh(fg, feltMat);
      fm.receiveShadow = true;
      decor.add(fm);
    }
    /* bayangan kontak palsu (AO): persegi buram gelap di bawah papan dan tempat bidak */
    const cv = document.createElement('canvas'),
      PXU = 32;
    cv.width = 18 * PXU;
    cv.height = 13 * PXU;
    const cx = cv.getContext('2d'),
      blobs = [[0, 0, 10.1, 10.1], [-TRX, 0, 1.45, TRAY_L + 0.2], [TRX, 0, 1.45, TRAY_L + 0.2]];
    cx.shadowColor = 'rgba(0,0,0,1)';
    cx.shadowBlur = 20;
    cx.shadowOffsetX = 4000;
    cx.fillStyle = '#000';
    for (const [bx, bz, w, h] of blobs) cx.fillRect(cv.width / 2 + bx * PXU - 4000 - (w * PXU) / 2, cv.height / 2 + bz * PXU - (h * PXU) / 2, w * PXU, h * PXU);
    const aoTex = new T.CanvasTexture(cv);
    const ao = new T.Mesh(
      new T.PlaneGeometry(18, 13),
      new T.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    );
    ao.rotation.x = -PI / 2;
    ao.position.y = MAT_TOP + 0.003;
    decor.add(ao);
    /* vinyet: tepi meja menggelap supaya perhatian ke papan */
    const vc = document.createElement('canvas');
    vc.width = vc.height = 256;
    const vx = vc.getContext('2d'),
      gr = vx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.3, 'rgba(0,0,0,0)');
    gr.addColorStop(0.62, 'rgba(0,0,0,0.32)');
    gr.addColorStop(1, 'rgba(0,0,0,0.75)');
    vx.fillStyle = gr;
    vx.fillRect(0, 0, 256, 256);
    const vig = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshBasicMaterial({ map: new T.CanvasTexture(vc), transparent: true, depthWrite: false, toneMapped: false, fog: false }));
    vig.rotation.x = -PI / 2;
    vig.position.y = MAT_TOP + 0.006;
    decor.add(vig);
  }
  scene.fog = new T.Fog(0x1a1010, 34, 75);
  /* bidak yang dimakan: kiri (bidak putih) dan kanan (bidak hitam), diisi syncCaps */
  const caps = new T.Group();
  scene.add(caps);

  /* label koordinat di bingkai */
  const labs = [];
  function glyph(ch) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const t = new T.CanvasTexture(cv);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = aniso;
    t.userData = { ch, cv };
    return t;
  }
  /* huruf krem di bingkai gelap, atau cokelat tua di bingkai terang; garis tepi kontras supaya terbaca di kayu bertekstur */
  const lumi = (h) => {
    const c = new T.Color(h);
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  };
  function drawGlyph(t) {
    const { ch, cv } = t.userData,
      x = cv.getContext('2d'),
      dark = lumi(cur().frame) < 0.5;
    x.clearRect(0, 0, 128, 128);
    x.font = '700 96px Figtree, system-ui, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.lineWidth = 12;
    x.strokeStyle = dark ? 'rgba(0,0,0,.7)' : 'rgba(255,248,230,.7)';
    x.strokeText(ch, 64, 70);
    x.fillStyle = dark ? '#f8efd8' : '#2a180c';
    x.fillText(ch, 64, 70);
    t.needsUpdate = true;
  }
  for (let i = 0; i < 16; i++) {
    const file = i < 8,
      t = glyph(file ? 'abcdefgh'[i] : String(i - 7)),
      g = new T.PlaneGeometry(0.58, 0.58);
    g.rotateX(-PI / 2);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
    m.position.y = 0.078;
    m.userData = { file, i: file ? i : i - 8, tex: t };
    labels.add(m);
    labs.push(t);
  }
  const redrawLabels = () => labs.forEach(drawGlyph);
  redrawLabels();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => (redrawLabels(), invalidate()));

  /* ---------- penanda ---------- */
  const flat = (g) => (g.rotateX(-PI / 2), g);
  const sqGeo = flat(new T.PlaneGeometry(0.98, 0.98)),
    dotGeo = flat(new T.CircleGeometry(0.17, 32)),
    ringGeo = flat(new T.RingGeometry(0.36, 0.47, 40)),
    glowGeo = flat(new T.PlaneGeometry(1.7, 1.7));
  const bm = (color, opacity, map) =>
    new T.MeshBasicMaterial({ color: map ? 0xffffff : col(color), map: map || null, transparent: true, opacity, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const glowTex = (() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const x = cv.getContext('2d'),
      gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,60,50,.95)');
    gr.addColorStop(0.45, 'rgba(255,60,50,.45)');
    gr.addColorStop(1, 'rgba(255,60,50,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(cv);
    t.encoding = T.sRGBEncoding;
    return t;
  })();
  const mLast = bm('#ffd34d', 0.42),
    mSel = bm('#ffb547', 0.75),
    mDot = bm('#3dffa0', 0.8),
    mRing = bm('#ff6b57', 0.85),
    mGlow = bm('#ffffff', 1, glowTex),
    mHov = bm('#ffffff', 0.17);
  const hov = new T.Mesh(sqGeo, mHov);
  hov.position.y = 0.01;
  hov.visible = false;
  scene.add(hov);
  function mark(s, geo, mat, y) {
    const m = new T.Mesh(geo, mat),
      [x, z] = sqpos(s);
    m.position.set(x, y, z);
    marks.add(m);
  }

  /* ---------- kamera ---------- */
  let yaw = 0,
    yawT = 0,
    tilt = 0.9,
    tiltT = 0.9,
    flip = typeof me != 'undefined' && me == 'b' ? PI : 0,
    legal = new Set(),
    curG = null,
    lastW = 0;
  const flipT = () => (typeof me != 'undefined' && me == 'b' ? PI : 0);
  function place() {
    const a = yaw + flip,
      d = CAMD;
    cam.position.set(Math.sin(a) * Math.cos(tilt) * d, Math.sin(tilt) * d, Math.cos(a) * Math.cos(tilt) * d);
    cam.lookAt(0, -0.2, 0);
    const sg = flip > PI / 2 ? -1 : 1;
    labels.children.forEach((l) => {
      const u = l.userData;
      l.rotation.y = a; /* huruf tegak menurut kamera, juga saat papan diputar */
      if (u.file) l.position.set(u.i - 3.5, 0.078, 4.3 * sg);
      else l.position.set(-4.3 * sg, 0.078, 3.5 - u.i);
    });
  }
  let lastPaint = 0; /* ms CPU untuk satu render (GPU lambat terlihat dari selang antar bingkai, lihat watchPerf) */
  function paint() {
    const w = c.clientWidth;
    if (!w) return;
    if (w != lastW) {
      R3.setSize(w, w, false);
      lastW = w;
    }
    place();
    const t0 = performance.now();
    R3.render(scene, cam);
    lastPaint = performance.now() - t0;
    document.dispatchEvent(new Event('bl:paint3'));
  }

  /* ---------- bidak di papan + animasi ---------- */
  let P = new Map(),
    raf = 0,
    tPrev = 0;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    backOut = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
  function invalidate() {
    if (raf) return;
    tPrev = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function step(dt, now) {
    let more = false;
    const k = 1 - Math.exp(-dt * (still ? 1e3 : 12));
    if (Math.abs(yawT - yaw) > 1e-3 || Math.abs(tiltT - tilt) > 1e-3) {
      yaw += (yawT - yaw) * k;
      tilt += (tiltT - tilt) * k;
      more = true;
    } else (yaw = yawT), (tilt = tiltT);
    const ft = flipT();
    if (Math.abs(ft - flip) > 1e-3) {
      flip += (ft - flip) * (1 - Math.exp(-dt * (still ? 1e3 : 6)));
      more = true;
    } else flip = ft;
    const kl = 1 - Math.exp(-dt * 18);
    for (const o of pieces.children) {
      const u = o.userData;
      if (u.tw) {
        const t = (now - u.tw.t0) / u.tw.dur;
        if (t >= 1) {
          o.position.x = u.tw.x1;
          o.position.z = u.tw.z1;
          u.hop = 0;
          u.tw = null;
        } else {
          const e = ease(Math.max(0, t));
          o.position.x = u.tw.x0 + (u.tw.x1 - u.tw.x0) * e;
          o.position.z = u.tw.z0 + (u.tw.z1 - u.tw.z0) * e;
          u.hop = t > 0 ? Math.sin(PI * t) * u.tw.h : 0;
          more = true;
        }
      }
      if (o.head) {
        const tg = headTarget(o),
          d = Math.atan2(Math.sin(tg - o.head.rotation.y), Math.cos(tg - o.head.rotation.y));
        if (Math.abs(d) > 1e-3) {
          o.head.rotation.y += d * (still ? 1 : 1 - Math.exp(-dt * 9));
          more = true;
        } else o.head.rotation.y = tg;
      }
      if (u.gr) {
        const t = (now - u.gr.t0) / u.gr.dur;
        if (t >= 1) {
          o.scale.setScalar(1);
          u.gr = null;
        } else {
          o.scale.setScalar(Math.max(0.001, backOut(Math.max(0, t))));
          more = true;
        }
      }
      const dy = u.ty - u.y;
      if (Math.abs(dy) > 0.002) {
        u.y += dy * kl;
        more = true;
      } else u.y = u.ty;
      o.position.y = u.y + u.hop;
    }
    /* bidak di tempat bidak: kepala kuda mengikuti kamera, kemunculan membesar (dengan jeda sampai bidak di papan memudar) */
    for (const o of caps.children) {
      const u = o.userData;
      if (o.head) {
        const tg = headTarget(o),
          d = Math.atan2(Math.sin(tg - o.head.rotation.y), Math.cos(tg - o.head.rotation.y));
        if (Math.abs(d) > 1e-3) {
          o.head.rotation.y += d * (still ? 1 : 1 - Math.exp(-dt * 9));
          more = true;
        } else o.head.rotation.y = tg;
      }
      if (u.gr) {
        const t = (now - u.gr.t0) / u.gr.dur;
        if (t >= 1) {
          o.scale.setScalar(CS);
          u.gr = null;
        } else {
          o.scale.setScalar(CS * Math.max(0.001, backOut(Math.max(0, t))));
          more = true;
        }
      }
    }
    for (const o of [...ghosts.children]) {
      const u = o.userData,
        t = (now - u.fd.t0) / u.fd.dur;
      if (t >= 1) ghosts.remove(o);
      else {
        const e = ease(Math.max(0, t));
        o.scale.setScalar(Math.max(0.001, 1 - e));
        o.position.y = 0.35 * e;
        more = true;
      }
    }
    return more;
  }
  /* pemantau kelancaran: tiap bingkai animasi diberi nilai ms = selang dari bingkai sebelumnya (untuk bingkai kedua
     dan seterusnya dalam satu rangkaian) atau, untuk bingkai pertama, waktu CPU render itu sendiri. Nilai > 40 ms
     (di bawah 25 fps) menambah hitungan (> 200 ms menambah 4), nilai cepat menguranginya; hitungan 8 menurunkan
     tingkat detail satu tingkat. Tidak pernah naik lagi dalam satu sesi. Dilewati 3 detik pertama dan 3 detik
     sesudah tiap penurunan (kompilasi shader, unggah geometri), serta saat tab tersembunyi dan 2 detik sesudahnya. */
  let chain = 0,
    slow = 0,
    calmUntil = performance.now() + 3000;
  document.addEventListener('visibilitychange', () => {
    chain = 0;
    calmUntil = performance.now() + 2000;
  });
  function watchPerf(raw, now) {
    if (!autoLod || LOD >= 2 || document.hidden || now < calmUntil) return;
    const ms = chain >= 2 ? raw : lastPaint;
    if (ms > 40) slow += ms > 200 ? 4 : 1;
    else slow = Math.max(0, slow - 1);
    if (slow >= 8) {
      slow = 0;
      setLOD(LOD + 1);
      calmUntil = now + 3000;
    }
  }
  function tick(now) {
    raf = 0;
    const raw = now - tPrev,
      dt = Math.min(0.05, Math.max(0, raw / 1000));
    tPrev = now;
    chain++;
    watchPerf(raw, now);
    const more = step(dt, now);
    paint();
    if (more) invalidate();
    else chain = 0;
  }
  /* ganti tingkat detail: buang bidak dan geometri tingkat lama, lalu bangun ulang dari posisi terakhir tanpa animasi */
  function setLOD(n) {
    n = Math.max(0, Math.min(2, n | 0));
    if (n == LOD) return;
    const old = LOD;
    LOD = n;
    pieces.clear();
    ghosts.clear();
    caps.clear();
    cmap.clear();
    P = new Map();
    if (old != 2) freeSpecs(old); /* tingkat 2 dipakai latar, jangan dibuang */
    const sz = shadowSize();
    if (key.shadow.mapSize.x != sz) {
      key.shadow.mapSize.set(sz, sz);
      if (key.shadow.map) (key.shadow.map.dispose(), (key.shadow.map = null));
    }
    R3.setPixelRatio(pixelRatio());
    lastW = 0;
    if (curG) draw3(curG, lastS, lastL);
    else paint();
  }
  /* uji/diagnosis: lod3() membaca tingkat, lod3(n) memaksa tingkat dan mematikan pemantau; bl3info() ringkasan beban */
  window.lod3 = (n) => {
    if (n === undefined) return LOD;
    autoLod = false;
    setLOD(n);
    return LOD;
  };
  window.bl3info = () => {
    let tri = 0;
    const cnt = (o) =>
      o.traverse((m) => {
        if (m.isMesh) tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
      });
    cnt(pieces);
    cnt(caps);
    return { lod: LOD, auto: autoLod, gpu: gpuName, cores, mem, coarse, pieceTris: Math.round(tri), frameTris: R3.info.render.triangles, calls: R3.info.render.calls, pixelRatio: R3.getPixelRatio(), lenta: slow };
  };
  const sqd = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a.charCodeAt(1) - b.charCodeAt(1)));
  /* kuda menghadap ke tengah papan (sisi kolom) dan condong ke kamera, jadi profilnya selalu terbaca */
  const headTarget = (o) => {
    const u = o.userData,
      sx = u.sx || (u.s.charCodeAt(0) - 97 < 4 ? 1 : -1) /* bidak di tempat bidak membawa sx sendiri */,
      dz = Math.cos(yaw + flip),
      al = 0.5;
    return Math.atan2(-dz * Math.sin(al), sx * Math.cos(al));
  };

  /* ---------- bidak yang dimakan (dihitung dari posisi G) ----------
     Bidak yang hilang dari posisi = yang dimakan. Promosi membuat jumlah suatu jenis melebihi awal: kelebihannya
     dikurangkan dari pion yang hilang (satu pion yang berpromosi bukan pion yang dimakan). Batas: dari posisi saja
     tidak bisa dibedakan promosi ke jenis yang sudah termakan, jadi hitungan bisa meleset pada kasus langka itu.
     Kiri papan (x<0) = bidak putih yang dimakan, kanan (x>0) = bidak hitam yang dimakan. Kolom dalam = pion,
     kolom luar = bidak besar (menteri, benteng, gajah, kuda). */
  const CS = 0.46,
    START = { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
    cmap = new Map();
  const lostOf = (G) => {
    const cnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 } };
    G.board().forEach((row) => row.forEach((p) => p && cnt[p.color][p.type]++));
    const out = {};
    for (const c of 'wb') {
      const n = cnt[c];
      let promo = 0;
      for (const t of 'nbrq') promo += Math.max(0, n[t] - START[t]);
      const big = [];
      for (const t of 'qrbn') for (let i = 0; i < Math.max(0, START[t] - n[t]); i++) big.push(t);
      out[c] = { p: Math.max(0, START.p - n.p - promo), big };
    }
    return out;
  };
  function syncCaps(G, smooth, now) {
    const lost = lostOf(G),
      want = new Map();
    for (const c of 'wb') {
      const side = c == 'w' ? -1 : 1,
        rows = Math.max(8, lost[c].p, lost[c].big.length),
        gap = Math.min(0.9, (TRAY_L - 0.7) / rows),
        z0 = -((rows - 1) * gap) / 2,
        /* kunci = warna + jenis + urutan dalam jenisnya, supaya bidak lama tidak dibuat ulang saat slotnya bergeser */
        add = (t, nth, row, outer) => want.set(c + t + nth, { c, t, x: side * (TRX + (outer ? 0.25 : -0.25)), z: z0 + row * gap, side });
      for (let i = 0; i < lost[c].p; i++) add('p', i, i, false); /* kolom dalam (dekat papan) untuk pion */
      const nth = {};
      lost[c].big.forEach((t, row) => add(t, (nth[t] = (nth[t] || 0) + 1), row, true));
    }
    for (const [k, o] of [...cmap]) if (!want.has(k)) (caps.remove(o), cmap.delete(k));
    for (const [k, w] of want) {
      let o = cmap.get(k);
      if (!o) {
        o = piece(w.t, w.c, M[w.c]);
        o.userData = { sx: -w.side, gr: null };
        o.scale.setScalar(CS);
        if (smooth) (o.userData.gr = { t0: now + 380, dur: 360 }), o.scale.setScalar(0.001);
        if (o.head) o.head.rotation.y = headTarget(o);
        caps.add(o);
        cmap.set(k, o);
      }
      o.position.set(w.x, MAT_TOP + 0.028, w.z);
    }
  }
  function spawn(p, s) {
    const o = piece(p.type, p.color, M[p.color]),
      [x, z] = sqpos(s);
    o.position.set(x, 0, z);
    o.userData = { s, type: p.type, color: p.color, y: 0, ty: 0, hop: 0, tw: null, gr: null };
    if (o.head) o.head.rotation.y = headTarget(o);
    pieces.add(o);
    return o;
  }
  /* G, S, L: posisi, kotak terpilih, langkah terakhir (bawaan: permainan aktif; tinjauan memakai posisi lain) */
  let lastS = null,
    lastL = null;
  window.draw3 = (G = g, S = sel, L = last) => {
    curG = G;
    lastS = S;
    lastL = L;
    const now = performance.now(),
      tgt = new Map();
    G.board().forEach((row, r) =>
      row.forEach((p, f) => {
        if (p) tgt.set('abcdefgh'[f] + (8 - r), p);
      }),
    );
    const keep = new Map(),
      gone = [],
      need = [];
    for (const [s, o] of P) {
      const t = tgt.get(s);
      if (t && t.type == o.userData.type && t.color == o.userData.color) keep.set(s, o);
      else gone.push(o);
    }
    for (const [s, t] of tgt) if (!keep.has(s)) need.push([s, t]);
    const smooth = !still && P.size > 0 && need.length <= 3 && gone.length <= 4;
    const nP = new Map(keep);
    for (const [s, t] of need) {
      let best = -1,
        bd = 9;
      gone.forEach((o, i) => {
        const u = o.userData;
        if (u.type != t.type || u.color != t.color) return;
        const d = L && L.to == s && L.from == u.s ? -1 : sqd(u.s, s);
        if (d < bd) (bd = d), (best = i);
      });
      let o;
      if (best >= 0 && smooth) {
        o = gone.splice(best, 1)[0];
        const [x1, z1] = sqpos(s),
          dist = Math.hypot(x1 - o.position.x, z1 - o.position.z);
        o.userData.tw = {
          x0: o.position.x,
          z0: o.position.z,
          x1,
          z1,
          t0: now,
          dur: Math.min(620, 260 + dist * 75),
          h: t.type == 'n' ? 0.55 : 0.1,
        };
        o.userData.s = s;
      } else {
        o = spawn(t, s);
        if (smooth) {
          o.userData.gr = { t0: now, dur: 380 };
          o.scale.setScalar(0.001);
        }
      }
      nP.set(s, o);
    }
    for (const o of gone) {
      const u = o.userData;
      pieces.remove(o);
      if (smooth && tgt.has(u.s)) {
        u.fd = { t0: now + 170, dur: 320 };
        ghosts.add(o);
      }
    }
    if (!smooth) {
      ghosts.clear();
      for (const o of nP.values()) {
        o.userData.tw = o.userData.gr = null;
        o.userData.hop = 0;
        o.scale.setScalar(1);
        const [x, z] = sqpos(o.userData.s);
        o.position.x = x;
        o.position.z = z;
      }
    }
    P = nP;
    for (const [s, o] of P) o.userData.ty = s == S ? 0.3 : 0;
    if (!P.size) pieces.clear();
    syncCaps(G, smooth, now);
    /* penanda */
    marks.clear();
    legal = new Set();
    if (L) {
      mark(L.from, sqGeo, mLast, 0.012);
      mark(L.to, sqGeo, mLast, 0.012);
    }
    if (G.in_check()) {
      const tc = G.turn();
      for (const [s, p] of tgt) if (p.type == 'k' && p.color == tc) mark(s, glowGeo, mGlow, 0.016);
    }
    if (S) {
      mark(S, sqGeo, mSel, 0.02);
      const seen = new Set();
      G.moves({ square: S, verbose: true }).forEach((m) => {
        if (seen.has(m.to)) return;
        seen.add(m.to);
        legal.add(m.to);
        if (m.flags.includes('c') || m.flags.includes('e')) mark(m.to, ringGeo, mRing, 0.03);
        else mark(m.to, dotGeo, mDot, 0.03);
      });
    }
    paint();
    if (!still) invalidate();
  };
  /* warna meja, kain, dan kabut mengikuti tema: kayu dari warna bingkai yang dicerahkan, kain dari warna kotak gelap */
  const hsl = (hex, fs, l) => {
    const c = new T.Color(hex),
      o = {};
    c.getHSL(o);
    return c.setHSL(o.h, Math.min(0.6, o.s * fs), l);
  };
  const tableTheme = (th) => {
    const fo = {};
    new T.Color(th.frame).getHSL(fo);
    const wood = hsl(th.frame, 0.85, Math.max(0.2, Math.min(0.36, fo.l + 0.17)));
    tableMat.color.copy(wood).convertSRGBToLinear();
    clothMat.color.copy(hsl(th.d, 0.7, 0.28)).convertSRGBToLinear();
    feltMat.color.copy(hsl(th.d, 0.55, 0.17)).convertSRGBToLinear();
    /* kabut dan warna hapus di ruang sRGB (kabut dicampur sesudah penyandian keluaran) */
    const bg = wood.clone().multiplyScalar(0.32);
    scene.fog.color.copy(bg);
    R3.setClearColor(bg, 1);
  };
  window.theme3d = (th) => {
    const sc = (h, k) => col(h).multiplyScalar(k);
    tableTheme(th);
    frameMat.color.copy(col(th.frame));
    baseMat.color.copy(col(th.frame)).multiplyScalar(0.62);
    lightMat.color.copy(col(th.l));
    darkMat.color.copy(col(th.d));
    inlayMat.color.copy(col(th.l)).multiplyScalar(0.9);
    groutMat.color.copy(col(th.frame)).multiplyScalar(0.3);
    mW.color.copy(sc(th.pw, 0.82));
    mB.color.copy(col(th.pb)).multiplyScalar(1.45);
    aW.color.copy(col(th.pb));
    aB.color.copy(col(th.pw)).multiplyScalar(0.42);
    redrawLabels();
    paint();
  };
  theme3d(cur());

  /* ---------- koordinat layar <-> kotak (dipakai review.js) ---------- */
  const ray = new T.Raycaster();
  /* titik layar (0..1) pusat kotak, dan kotak di bawah kursor */
  window.pt3 = (s) => {
    place();
    cam.updateMatrixWorld();
    const v = (q) => {
      const [x, z] = sqpos(q),
        p = new T.Vector3(x, 0, z).project(cam);
      return [(p.x + 1) / 2, (1 - p.y) / 2];
    };
    const [x, y] = v(s),
      a = v(String.fromCharCode(s.charCodeAt(0) + (s[0] == 'h' ? -1 : 1)) + s[1]),
      b = v(s[0] + (+s[1] + (s[1] == '8' ? -1 : 1)));
    return {
      x,
      y,
      u: (Math.hypot(x - a[0], y - a[1]) + Math.hypot(x - b[0], y - b[1])) / 2,
      fx: a[0] - x,
      fy: a[1] - y,
      rx: b[0] - x,
      ry: b[1] - y,
    };
  };
  const sqAt = (cx, cy) => {
    const b = c.getBoundingClientRect();
    cam.updateMatrixWorld();
    ray.setFromCamera(new T.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), cam);
    const hit = ray.intersectObjects([...pieces.children, ...tiles], true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !o.userData.s) o = o.parent;
    return o ? o.userData.s : null;
  };
  window.sq3 = sqAt;

  /* ---------- interaksi ---------- */
  let down = null,
    hovQ = 0;
  c.onpointerdown = (e) => {
    down = { x: e.clientX, y: e.clientY, yaw: yawT, tilt: tiltT, moved: false };
    c.setPointerCapture(e.pointerId);
    hov.visible = false;
  };
  c.onpointermove = (e) => {
    if (!down) {
      if (e.pointerType != 'mouse' || hovQ) return;
      const cx = e.clientX,
        cy = e.clientY;
      hovQ = requestAnimationFrame(() => {
        hovQ = 0;
        const s = sqAt(cx, cy),
          p = s && curG ? curG.get(s) : null,
          act = !!s && (legal.has(s) || (p && curG && p.color == curG.turn()));
        c.style.cursor = act ? 'pointer' : '';
        if (s && act) {
          const [x, z] = sqpos(s);
          hov.position.set(x, 0.01, z);
          hov.visible = true;
        } else hov.visible = false;
        paint();
      });
      return;
    }
    const dx = e.clientX - down.x,
      dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 8) down.moved = true;
    if (down.moved) {
      yawT = down.yaw - dx * 0.008;
      tiltT = Math.max(0.5, Math.min(1.45, down.tilt + dy * 0.006));
      if (still) (yaw = yawT), (tilt = tiltT), paint();
      else invalidate();
    }
  };
  c.onpointerup = (e) => {
    if (down && !down.moved) {
      const s = sqAt(e.clientX, e.clientY);
      if (s) pick(s);
    }
    down = null;
  };
  c.onpointerleave = () => {
    if (hov.visible) (hov.visible = false), paint();
  };
  c.onpointercancel = () => (down = null);
  $('v3').onclick = () => {
    use3 = !use3;
    $('v3').textContent = use3 ? 'Tampilan 2D' : 'Tampilan 3D';
    $('v3h').style.display = use3 ? '' : 'none';
    cdraw();
  };
  addEventListener('resize', () => use3 && paint());
  new ResizeObserver(() => use3 && paint()).observe(c);
  use3 = true;
  cdraw();
  /* ganti sisi (putih/hitam): kamera berputar halus */
  if (typeof $('side') != 'undefined' && $('side')) $('side').addEventListener('change', () => invalidate());

  /* ---------- latar 3D ---------- */
  let BG;
  try {
    BG = new T.WebGLRenderer({ canvas: $('bg3d'), alpha: true, antialias: true });
  } catch (e) {
    return;
  }
  const s = new T.Scene(),
    cm = new T.PerspectiveCamera(55, 1, 0.1, 100);
  cm.position.z = 18;
  s.add(new T.HemisphereLight(0x9fb0ff, 0x200a30, 1.1));
  const items = [];
  for (let i = 0; i < 18; i++) {
    const bmat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.2, transparent: true, opacity: 0.3 }),
      o = piece('pnbrqk'[i % 6], i % 2 ? 'w' : 'b', { b: bmat, a: bmat }, 2); /* latar: tingkat ringan, tembus pandang */
    o.traverse((m) => (m.castShadow = m.receiveShadow = false));
    o.position.set((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 20, -Math.random() * 12);
    o.scale.setScalar(1 + Math.random());
    o.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    o.userData.bm = bmat;
    s.add(o);
    items.push(o);
  }
  const paintBg = () => {
    const cs = getComputedStyle(document.documentElement),
      cl = ['--acc', '--mute', '--ink'].map((v) => cs.getPropertyValue(v).trim() || '#ffffff');
    items.forEach((o, i) => o.userData.bm.color.set(cl[i % 3]));
    BG.render(s, cm);
  };
  paintBg();
  addEventListener('bl-theme', paintBg);
  const size = () => {
    BG.setSize(innerWidth, innerHeight, false);
    cm.aspect = innerWidth / innerHeight;
    cm.updateProjectionMatrix();
    BG.render(s, cm);
  };
  addEventListener('resize', size);
  size();
  let t0 = 0;
  if (!still)
    (function loop(t) {
      requestAnimationFrame(loop);
      if (t - t0 < 33) return;
      t0 = t;
      items.forEach((o, i) => {
        o.rotation.y += 0.006;
        o.rotation.x += 0.002;
        o.position.y += 0.008 + (i % 3) * 0.003;
        if (o.position.y > 12) o.position.y = -12;
      });
      BG.render(s, cm);
    })(0);
})();
