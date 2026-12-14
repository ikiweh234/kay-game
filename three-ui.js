(() => {
  if (!window.THREE) {
    $('v3').style.display = $('c3').style.display = $('v3h').style.display = 'none';
    return;
  }
  const T = THREE,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.35, metalness: 0.25 }, o));
  /* bidak */
  const prof = {
    p: [
      [0, 0],
      [0.33, 0],
      [0.33, 0.08],
      [0.2, 0.14],
      [0.11, 0.42],
      [0.2, 0.46],
      [0.1, 0.5],
      [0.17, 0.6],
      [0.14, 0.72],
      [0, 0.76],
    ],
    r: [
      [0, 0],
      [0.36, 0],
      [0.36, 0.1],
      [0.24, 0.18],
      [0.2, 0.6],
      [0.29, 0.66],
      [0.29, 0.86],
      [0.18, 0.86],
      [0.18, 0.78],
      [0, 0.78],
    ],
    b: [
      [0, 0],
      [0.34, 0],
      [0.34, 0.09],
      [0.18, 0.18],
      [0.1, 0.6],
      [0.2, 0.64],
      [0.11, 0.68],
      [0.18, 0.84],
      [0.1, 1],
      [0.03, 1.04],
      [0.06, 1.1],
      [0, 1.13],
    ],
    q: [
      [0, 0],
      [0.39, 0],
      [0.39, 0.1],
      [0.21, 0.2],
      [0.12, 0.8],
      [0.24, 0.86],
      [0.13, 0.92],
      [0.25, 1.18],
      [0.08, 1.14],
      [0.08, 1.26],
      [0, 1.3],
    ],
    k: [
      [0, 0],
      [0.39, 0],
      [0.39, 0.1],
      [0.22, 0.2],
      [0.14, 0.86],
      [0.26, 0.92],
      [0.15, 0.98],
      [0.22, 1.18],
      [0.06, 1.22],
      [0, 1.22],
    ],
    n: [
      [0, 0],
      [0.37, 0],
      [0.37, 0.1],
      [0.24, 0.18],
      [0.22, 0.26],
      [0, 0.26],
    ],
  };
  const geo = {};
  for (const k in prof)
    geo[k] = new T.LatheGeometry(
      prof[k].map((a) => new T.Vector2(...a)),
      28,
    );
  const hs = new T.Shape();
  [
    [-0.22, 0],
    [0.22, 0],
    [0.16, 0.3],
    [0.04, 0.45],
    [0.34, 0.42],
    [0.36, 0.58],
    [0.08, 0.8],
    [0.02, 0.95],
    [-0.08, 0.82],
    [-0.22, 0.68],
    [-0.26, 0.4],
  ].forEach((p, i) => (i ? hs.lineTo(...p) : hs.moveTo(...p)));
  const head = new T.ExtrudeGeometry(hs, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 2,
  });
  head.translate(0, 0.22, -0.09);
  function piece(t, c) {
    const m = mat(c == 'w' ? BL_theme.cur.pw : BL_theme.cur.pb, c == 'w' ? {} : { metalness: 0.55, roughness: 0.28 }),
      o = new T.Group();
    o.add(new T.Mesh(geo[t], m));
    if (t == 'n') {
      const h = new T.Mesh(head, m);
      h.rotation.y = c == 'w' ? Math.PI / 2 : -Math.PI / 2;
      o.add(h);
    }
    if (t == 'k') {
      const a = new T.Mesh(new T.BoxGeometry(0.07, 0.26, 0.07), m),
        b = new T.Mesh(new T.BoxGeometry(0.2, 0.07, 0.07), m);
      a.position.y = 1.34;
      b.position.y = 1.36;
      o.add(a, b);
    }
    return o;
  }
  let R3,
    scene,
    cam,
    board,
    pieces,
    marks,
    yaw = 0,
    tilt = 0.9,
    tiles = [];
  try {
    R3 = new T.WebGLRenderer({ canvas: $('c3'), antialias: true, alpha: true });
  } catch (e) {
    $('v3').style.display = $('c3').style.display = $('v3h').style.display = 'none';
    return;
  }
  R3.setPixelRatio(Math.min(devicePixelRatio, 2));
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new T.HemisphereLight(0xdfe4ff, 0x30204a, 0.85));
  const sun = new T.DirectionalLight(0xfff0d0, 0.85);
  sun.position.set(4, 9, 5);
  scene.add(sun);
  board = new T.Group();
  pieces = new T.Group();
  marks = new T.Group();
  scene.add(board, marks, pieces);
  const base = new T.Mesh(new T.BoxGeometry(8.6, 0.35, 8.6), mat(BL_theme.cur.frame));
  base.position.y = -0.3;
  board.add(base);
  const sqpos = (s) => [s.charCodeAt(0) - 97 - 3.5, 3.5 - (+s[1] - 1)];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const m = new T.Mesh(
        new T.BoxGeometry(1, 0.2, 1),
        mat((r + f) % 2 ? BL_theme.cur.l : BL_theme.cur.d, { metalness: 0.1 }),
      );
      m.userData.par = (r + f) % 2;
      m.userData.s = 'abcdefgh'[f] + (r + 1);
      const [x, z] = sqpos(m.userData.s);
      m.position.set(x, -0.1, z);
      board.add(m);
      tiles.push(m);
    }
  const dot = new T.CylinderGeometry(0.16, 0.16, 0.05, 20),
    sq = new T.BoxGeometry(0.98, 0.02, 0.98);
  function mark(s, geom, color, y, op) {
    const m = new T.Mesh(geom, new T.MeshBasicMaterial({ color, transparent: true, opacity: op }));
    const [x, z] = sqpos(s);
    m.position.set(x, y, z);
    marks.add(m);
  }
  function place() {
    const a = yaw + (me == 'b' ? Math.PI : 0),
      d = 14.6;
    cam.position.set(Math.sin(a) * Math.cos(tilt) * d, Math.sin(tilt) * d, Math.cos(a) * Math.cos(tilt) * d);
    cam.lookAt(0, -0.2, 0);
  }
  function paint() {
    const w = $('c3').clientWidth;
    if (!w) return;
    R3.setSize(w, w, false);
    place();
    R3.render(scene, cam);
    document.dispatchEvent(new Event('bl:paint3'));
  }
  /* G, S, L: posisi, kotak terpilih, langkah terakhir (bawaan: permainan aktif; tinjauan memakai posisi lain) */
  window.draw3 = (G = g, S = sel, L = last) => {
    pieces.clear();
    marks.children.forEach((m) => m.material.dispose());
    marks.clear();
    G.board().forEach((row, r) =>
      row.forEach((p, f) => {
        if (!p) return;
        const s = 'abcdefgh'[f] + (8 - r),
          o = piece(p.type, p.color),
          [x, z] = sqpos(s);
        o.position.set(x, s == S ? 0.3 : 0, z);
        o.userData.s = s;
        pieces.add(o);
      }),
    );
    if (L) {
      mark(L.from, sq, 0xffd34d, 0.012, 0.45);
      mark(L.to, sq, 0xffd34d, 0.012, 0.45);
    }
    if (S) {
      mark(S, sq, 0xffb547, 0.022, 0.75);
      G.moves({ square: S, verbose: true }).forEach((m) => mark(m.to, dot, 0x3dffa0, 0.05, 0.85));
    }
    paint();
  };
  window.theme3d = (th) => {
    base.material.color.set(th.frame);
    tiles.forEach((m) => m.material.color.set(m.userData.par ? th.l : th.d));
    if (window.draw3 && typeof g != 'undefined') window.draw3();
  };
  const c = $('c3'),
    ray = new T.Raycaster();
  /* untuk panah dan ikon di review.js: titik layar (0..1) pusat kotak, dan kotak di bawah kursor */
  window.pt3 = (s) => {
    cam.updateMatrixWorld();
    const v = (q) => {
      const [x, z] = sqpos(q),
        p = new T.Vector3(x, 0, z).project(cam);
      return [(p.x + 1) / 2, (1 - p.y) / 2];
    };
    const [x, y] = v(s),
      a = v(String.fromCharCode(s.charCodeAt(0) + (s[0] == 'h' ? -1 : 1)) + s[1]),
      b = v(s[0] + (+s[1] + (s[1] == '8' ? -1 : 1)));
    return { x, y, u: (Math.hypot(x - a[0], y - a[1]) + Math.hypot(x - b[0], y - b[1])) / 2 };
  };
  window.sq3 = (cx, cy) => {
    const b = c.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), cam);
    const hit = ray.intersectObjects([...pieces.children, ...tiles], true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (!o.userData.s) o = o.parent;
    return o.userData.s;
  };
  let down = null;
  c.onpointerdown = (e) => {
    down = { x: e.clientX, y: e.clientY, yaw, tilt, moved: false };
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (!down) return;
    const dx = e.clientX - down.x,
      dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 8) down.moved = true;
    if (down.moved) {
      yaw = down.yaw - dx * 0.008;
      tilt = Math.max(0.5, Math.min(1.45, down.tilt + dy * 0.006));
      paint();
    }
  };
  c.onpointerup = (e) => {
    if (down && !down.moved) {
      const b = c.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
        cam,
      );
      const hit = ray.intersectObjects([...pieces.children, ...tiles], true)[0];
      if (hit) {
        let o = hit.object;
        while (!o.userData.s) o = o.parent;
        pick(o.userData.s);
      }
    }
    down = null;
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
  /* latar 3D */
  let B;
  try {
    B = new T.WebGLRenderer({ canvas: $('bg3d'), alpha: true, antialias: true });
  } catch (e) {
    return;
  }
  const s = new T.Scene(),
    cm = new T.PerspectiveCamera(55, 1, 0.1, 100);
  cm.position.z = 18;
  s.add(new T.HemisphereLight(0x9fb0ff, 0x200a30, 1.1));
  const items = [];
  for (let i = 0; i < 18; i++) {
    const o = piece('pnbrqk'[i % 6], i % 2 ? 'w' : 'b');
    o.traverse((m) => {
      if (m.material) {
        m.material.transparent = true;
        m.material.opacity = 0.3;
      }
    });
    o.position.set((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 20, -Math.random() * 12);
    o.scale.setScalar(1 + Math.random());
    o.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    s.add(o);
    items.push(o);
  }
  const paintBg = () => {
    const cs = getComputedStyle(document.documentElement),
      c = ['--acc', '--mute', '--ink'].map((v) => cs.getPropertyValue(v).trim() || '#ffffff');
    items.forEach((o, i) =>
      o.traverse((m) => {
        if (m.material) m.material.color.set(c[i % 3]);
      }),
    );
    B.render(s, cm);
  };
  paintBg();
  addEventListener('bl-theme', paintBg);
  const size = () => {
    B.setSize(innerWidth, innerHeight, false);
    cm.aspect = innerWidth / innerHeight;
    cm.updateProjectionMatrix();
    B.render(s, cm);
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
      B.render(s, cm);
    })(0);
})();
