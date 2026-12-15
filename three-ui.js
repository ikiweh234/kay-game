/* Papan catur 3D dan latar 3D (three.js r128, tanpa addon).
   Fitur: bidak lathe berdetail (kuda ekstrusi bezier), bayangan lembut, peta lingkungan (PMREM),
   tone mapping ACES, papan bertekstur prosedural dengan bingkai berbevel dan label koordinat,
   animasi langkah (geser, lompat kuda, rokade, makan, promosi), kamera berinersia,
   sorotan raja skak, cincin langkah makan, hover.
   v32: bidak lebih detail (kuda berkepala tebal dengan surai, mata, lubang hidung, dibuat 3/4; jendela benteng,
   mahkota menteri/raja berkerucut, cincin dan alas bertingkat), kotak berbevel dengan garis sambungan,
   cincin dan paku kuningan di bingkai, bump map halus. API publik tidak berubah:
   draw3(G,S,L), theme3d(th), pt3(s), sq3(x,y), event 'bl:paint3'. */
(() => {
  if (!window.THREE) {
    $('v3').style.display = $('c3').style.display = $('v3h').style.display = 'none';
    return;
  }
  const T = THREE,
    PI = Math.PI,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const col = (h) => new T.Color(h).convertSRGBToLinear();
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
      chaikin(pts, it).map((p) => new T.Vector2(Math.max(p[0], 0), p[1])),
      seg,
    );
  const tor = (R, t, y) => {
    const g = new T.TorusGeometry(R, t, 12, 48);
    g.rotateX(PI / 2);
    g.translate(0, y, 0);
    return g;
  };
  const ball = (r, y, x = 0, z = 0, sy = 1) => {
    const g = new T.SphereGeometry(r, 24, 16);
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
      const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 });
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
    const g = new T.ConeGeometry(r, h, 10);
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
      for (let i = 0; i < 4; i++) {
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
      const raw = new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 16 }),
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
        ridge = [[0.0, 0.79], [-0.1, 0.75], [-0.2, 0.62], [-0.237, 0.48], [-0.255, 0.32]].map(([x, y], i) => ball(0.048 - i * 0.002, y + 0.26, x - 0.07, 0, 1.25)),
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
        ha: [eye(0.166), eye(-0.166), nose(0.118), nose(-0.118)],
      };
    },
    b: () => {
      const slit = new T.BoxGeometry(0.022, 0.2, 0.46);
      slit.rotateZ(-0.6);
      slit.translate(0.02, 1.0, 0);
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
  const specs = {};
  const spec = (t) => {
    if (specs[t]) return specs[t];
    const s = B[t](),
      mg = (a) => (a && a.length ? merge(a) : null);
    return (specs[t] = { body: mg(s.body), acc: mg(s.acc), hb: mg(s.hb), ha: mg(s.ha) });
  };
  const mk = (geo, mat) => {
    const m = new T.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  /* mats: {b: bahan badan, a: bahan aksen} */
  function piece(t, c, mats) {
    const s = spec(t),
      o = new T.Group();
    if (s.body) o.add(mk(s.body, mats.b));
    if (s.acc) o.add(mk(s.acc, mats.a));
    if (s.hb) {
      const h = new T.Group();
      h.rotation.y = c == 'w' ? PI / 2 - 0.8 : -PI / 2 - 0.8; /* tiga perempat, supaya profil kuda terlihat */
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
  R3.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.75 : 2));
  R3.outputEncoding = T.sRGBEncoding;
  R3.toneMapping = T.ACESFilmicToneMapping;
  R3.toneMappingExposure = 0.82;
  R3.shadowMap.enabled = true;
  R3.shadowMap.type = T.PCFSoftShadowMap;
  const aniso = R3.capabilities.getMaxAnisotropy();
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(38, 1, 0.1, 100);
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
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 2, far: 32 });
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  const rim = new T.DirectionalLight(0x9db4ff, 0.5);
  rim.position.set(-7, 5, -8);
  scene.add(rim);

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
    stoneTex = grain('stone', 21);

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
    mB = phys({ color: col('#2a2535'), roughness: 0.26, metalness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 1 }),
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
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.38 }));
  floor.rotation.x = -PI / 2;
  floor.position.y = -0.58;
  floor.receiveShadow = true;
  scene.add(floor);

  /* label koordinat di bingkai */
  const labs = [];
  function glyph(ch) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 96;
    const t = new T.CanvasTexture(cv);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = aniso;
    t.userData = { ch, cv };
    return t;
  }
  function drawGlyph(t) {
    const { ch, cv } = t.userData,
      x = cv.getContext('2d');
    x.clearRect(0, 0, 96, 96);
    x.fillStyle = cur().l;
    x.globalAlpha = 0.85;
    x.font = '700 58px Figtree, system-ui, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(ch, 48, 52);
    t.needsUpdate = true;
  }
  for (let i = 0; i < 16; i++) {
    const file = i < 8,
      t = glyph(file ? 'abcdefgh'[i] : String(i - 7)),
      g = new T.PlaneGeometry(0.34, 0.34);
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
      d = 15.6;
    cam.position.set(Math.sin(a) * Math.cos(tilt) * d, Math.sin(tilt) * d, Math.cos(a) * Math.cos(tilt) * d);
    cam.lookAt(0, -0.2, 0);
    const sg = flip > PI / 2 ? -1 : 1;
    labels.children.forEach((l) => {
      const u = l.userData;
      l.rotation.y = flip;
      if (u.file) l.position.set(u.i - 3.5, 0.078, 4.3 * sg);
      else l.position.set(-4.3 * sg, 0.078, 3.5 - u.i);
    });
  }
  function paint() {
    const w = c.clientWidth;
    if (!w) return;
    if (w != lastW) {
      R3.setSize(w, w, false);
      lastW = w;
    }
    place();
    R3.render(scene, cam);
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
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - tPrev) / 1000));
    tPrev = now;
    const more = step(dt, now);
    paint();
    if (more) invalidate();
  }
  const sqd = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a.charCodeAt(1) - b.charCodeAt(1)));
  function spawn(p, s) {
    const o = piece(p.type, p.color, M[p.color]),
      [x, z] = sqpos(s);
    o.position.set(x, 0, z);
    o.userData = { s, type: p.type, color: p.color, y: 0, ty: 0, hop: 0, tw: null, gr: null };
    pieces.add(o);
    return o;
  }
  /* G, S, L: posisi, kotak terpilih, langkah terakhir (bawaan: permainan aktif; tinjauan memakai posisi lain) */
  window.draw3 = (G = g, S = sel, L = last) => {
    curG = G;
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
  window.theme3d = (th) => {
    const sc = (h, k) => col(h).multiplyScalar(k);
    frameMat.color.copy(col(th.frame));
    baseMat.color.copy(col(th.frame)).multiplyScalar(0.62);
    lightMat.color.copy(col(th.l));
    darkMat.color.copy(col(th.d));
    inlayMat.color.copy(col(th.l)).multiplyScalar(0.9);
    groutMat.color.copy(col(th.frame)).multiplyScalar(0.3);
    mW.color.copy(sc(th.pw, 0.82));
    mB.color.copy(col(th.pb));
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
      o = piece('pnbrqk'[i % 6], i % 2 ? 'w' : 'b', { b: bmat, a: bmat });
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
