/* Benteng 3D: model prosedural (bata bertekstur, jendela berpelita, pita kuningan, pintu kayu, bendera).
   Seret untuk memutar 360 derajat. Lantai yang selesai menyala. Semua lantai selesai: bendera dan api suar. */
(() => {
  const T = window.THREE;
  if (!T) {
    window.Tower3D = { mount: () => false };
    return;
  }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let R,
    scene,
    cam,
    root,
    canvas,
    env,
    ready = false,
    failed = false,
    container = null,
    raf = 0;
  let yaw = 0.6,
    vel = 0,
    drag = false,
    lastX = 0,
    idle = 99,
    hintGone = false,
    clock = new T.Clock();
  const st = { floors: [0, 0, 0, 0], target: [0, 0, 0, 0], top: 0, topT: 0 };
  let wins = [],
    bands = [],
    glowLight = [],
    flag,
    pole,
    ball,
    beacon,
    caps,
    beaconLight;

  /* ukuran model */
  const Y0 = 0.5,
    FH = 1.1,
    NF = 4,
    H = FH * NF,
    RB = 1,
    RT = 0.94,
    YT = Y0 + H;
  const rAt = (y) => RB + (RT - RB) * ((y - Y0) / H);

  function rng(s) {
    return () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function brickCanvas(mode) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d'),
      r = rng(7);
    const rows = 8,
      per = 4,
      w = 512 / per,
      h = 512 / rows,
      m = 5;
    g.fillStyle = mode == 'c' ? '#6e6252' : '#000';
    g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < rows; j++)
      for (let i = -1; i < per; i++) {
        const x = i * w + (j % 2 ? w / 2 : 0) + m / 2,
          y = j * h + m / 2,
          v = r();
        if (mode == 'c') {
          const hh = 28 + r() * 10,
            s = 16 + r() * 14,
            l = 52 + v * 14;
          g.fillStyle = `hsl(${hh},${s}%,${l}%)`;
        } else {
          const k = (150 + v * 70) | 0;
          g.fillStyle = `rgb(${k},${k},${k})`;
        }
        g.fillRect(x, y, w - m, h - m);
        /* sisi atas lebih terang, bawah lebih gelap */
        const gr = g.createLinearGradient(0, y, 0, y + h - m);
        gr.addColorStop(0, mode == 'c' ? '#ffffff22' : '#ffffff30');
        gr.addColorStop(0.5, '#0000');
        gr.addColorStop(1, mode == 'c' ? '#00000030' : '#00000040');
        g.fillStyle = gr;
        g.fillRect(x, y, w - m, h - m);
      }
    for (let n = 0; n < 5000; n++) {
      const k = r();
      g.fillStyle = mode == 'c' ? (k < 0.5 ? '#0000000c' : '#ffffff08') : k < 0.5 ? '#00000022' : '#ffffff22';
      g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
    }
    return c;
  }
  function glowTex() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'),
      gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(0.25, '#ffd88a99');
    gr.addColorStop(1, '#0000');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  function shadowTex() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d'),
      gr = g.createRadialGradient(128, 128, 40, 128, 128, 128);
    gr.addColorStop(0, '#000c');
    gr.addColorStop(0.55, '#0007');
    gr.addColorStop(1, '#0000');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }
  function arch(w, h) {
    const s = new T.Shape(),
      r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, h - r);
    s.absarc(0, h - r, r, 0, Math.PI, false);
    s.lineTo(-r, 0);
    return s;
  }
  function extr(shape, d, b) {
    return new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: !!b,
      bevelThickness: b || 0,
      bevelSize: b || 0,
      bevelSegments: 2,
      curveSegments: 16,
    });
  }

  function envMap() {
    const es = new T.Scene(),
      sg = new T.SphereGeometry(20, 32, 16),
      cols = [],
      c1 = new T.Color(0.5, 0.66, 0.7),
      c2 = new T.Color(0.18, 0.3, 0.3),
      c3 = new T.Color(0.03, 0.08, 0.08),
      pos = sg.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i) / 20,
        c = h > 0 ? c2.clone().lerp(c1, h) : c2.clone().lerp(c3, Math.min(1, -h * 1.6));
      cols.push(c.r, c.g, c.b);
    }
    sg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const sky = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }));
    es.add(sky);
    const box = (x, y, z, w, h, i) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(1, 0.92, 0.8).multiplyScalar(i), side: T.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      es.add(m);
    };
    box(8, 10, 8, 9, 9, 9);
    box(-9, 4, 3, 6, 10, 3);
    box(0, 3, -10, 12, 4, 4);
    const pm = new T.PMREMGenerator(R),
      rt = pm.fromScene(es, 0, 0.1, 60);
    pm.dispose();
    return rt.texture;
  }

  function build() {
    scene = new T.Scene();
    root = new T.Group();
    scene.add(root);
    env = envMap();
    scene.environment = env;
    const aniso = R.capabilities.getMaxAnisotropy();
    const cm = new T.CanvasTexture(brickCanvas('c')),
      bm = new T.CanvasTexture(brickCanvas('b'));
    [cm, bm].forEach((t) => {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = aniso;
      t.repeat.set(4, 2.6);
    });
    cm.encoding = T.sRGBEncoding;
    const stone = new T.MeshStandardMaterial({
      color: 0xf2e8d6,
      map: cm,
      bumpMap: bm,
      bumpScale: 0.45,
      roughness: 0.9,
      metalness: 0,
      envMapIntensity: 0.35,
    });
    const stoneFlat = new T.MeshStandardMaterial({ color: 0x8a7d68, roughness: 0.85, envMapIntensity: 0.35 });
    const trim = new T.MeshStandardMaterial({ color: 0xa8977a, roughness: 0.75, envMapIntensity: 0.35 });
    const dark = new T.MeshStandardMaterial({ color: 0x120d08, roughness: 1 });
    const wood = new T.MeshStandardMaterial({ color: 0x5a3520, roughness: 0.6, envMapIntensity: 0.5 });
    const brass = () =>
      new T.MeshStandardMaterial({
        color: 0xe5ac45,
        metalness: 1,
        roughness: 0.3,
        envMapIntensity: 1.3,
        emissive: 0xe5ac45,
        emissiveIntensity: 0,
      });
    const sh = (m, c = true, r = true) => {
      m.castShadow = c;
      m.receiveShadow = r;
      return m;
    };

    /* tanah: penangkap bayangan dan bayangan kontak */
    const gnd = new T.Mesh(new T.PlaneGeometry(16, 16), new T.ShadowMaterial({ opacity: 0.3 }));
    gnd.rotation.x = -Math.PI / 2;
    gnd.receiveShadow = true;
    gnd.position.y = 0.001;
    root.add(gnd);
    gnd.userData.fixed = 1;
    const blob = new T.Mesh(
      new T.CircleGeometry(2.6, 48),
      new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.003;
    root.add(blob);

    /* alas bertingkat */
    const slab = sh(new T.Mesh(new T.CylinderGeometry(1.6, 1.62, 0.1, 64), stoneFlat));
    slab.position.y = 0.05;
    const step = sh(new T.Mesh(new T.CylinderGeometry(1.4, 1.42, 0.16, 64), stoneFlat));
    step.position.y = 0.18;
    const plinth = sh(new T.Mesh(new T.CylinderGeometry(1.04, 1.2, 0.24, 64), stone));
    plinth.position.y = 0.38;
    root.add(slab, step, plinth);

    /* badan */
    const bodyMat = stone.clone();
    bodyMat.map = cm;
    bodyMat.bumpMap = bm;
    const body = sh(new T.Mesh(new T.CylinderGeometry(RT, RB, H, 96, 1, true), bodyMat));
    body.position.y = Y0 + H / 2;
    root.add(body);

    /* pita kuningan tiap lantai */
    for (let k = 1; k <= NF; k++) {
      const y = Y0 + k * FH - (k == NF ? 0.02 : 0),
        b = sh(new T.Mesh(new T.TorusGeometry(rAt(y) + 0.012, 0.05, 14, 96), brass()), true, false);
      b.rotation.x = Math.PI / 2;
      b.position.y = y;
      root.add(b);
      bands.push(b);
    }
    const foot = sh(new T.Mesh(new T.TorusGeometry(RB + 0.015, 0.04, 12, 96), brass()), true, false);
    foot.rotation.x = Math.PI / 2;
    foot.position.y = Y0 + 0.02;
    root.add(foot);
    bands.push(foot);

    /* jendela */
    const glowT = glowTex();
    for (let f = 0; f < NF; f++) {
      const y = Y0 + f * FH + 0.3,
        list = [];
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + (f % 2 ? 0 : Math.PI / 4),
          g = new T.Group(),
          R0 = rAt(y) - 0.03;
        const tr = sh(new T.Mesh(extr(arch(0.38, 0.66), 0.07, 0.012), trim));
        tr.position.set(0, -0.02, 0);
        const rc = new T.Mesh(extr(arch(0.27, 0.55), 0.05), dark);
        rc.position.set(0, 0.04, 0.062);
        const gl = new T.Mesh(new T.ShapeGeometry(arch(0.23, 0.5), 16), new T.MeshBasicMaterial({ color: 0x14100a }));
        gl.position.set(0, 0.065, 0.114);
        const bar = new T.Mesh(new T.BoxGeometry(0.016, 0.5, 0.01), dark);
        bar.position.set(0, 0.31, 0.118);
        const cross = new T.Mesh(new T.BoxGeometry(0.23, 0.016, 0.01), dark);
        cross.position.set(0, 0.28, 0.118);
        const sill = sh(new T.Mesh(new T.BoxGeometry(0.46, 0.05, 0.14), trim));
        sill.position.set(0, -0.045, 0.07);
        const sp = new T.Sprite(
          new T.SpriteMaterial({
            map: glowT,
            color: 0xffb347,
            blending: T.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0,
          }),
        );
        sp.scale.set(1.15, 1.15, 1);
        sp.position.set(0, 0.33, 0.3);
        g.add(tr, rc, gl, bar, cross, sill, sp);
        g.position.set(Math.sin(a) * R0, y, Math.cos(a) * R0);
        g.rotation.y = a;
        root.add(g);
        list.push({ gl, sp });
      }
      wins.push(list);
    }

    /* pintu */
    {
      const g = new T.Group(),
        R0 = rAt(Y0 + 0.3) - 0.02;
      const fr = sh(new T.Mesh(extr(arch(0.66, 0.9), 0.08, 0.015), brass()), true, false);
      fr.position.set(0, 0, 0);
      const dr = sh(new T.Mesh(extr(arch(0.5, 0.78), 0.06, 0.01), wood));
      dr.position.set(0, 0, 0.09);
      const ring = sh(new T.Mesh(new T.TorusGeometry(0.04, 0.01, 8, 20), brass()), true, false);
      ring.position.set(0.1, 0.35, 0.16);
      const hinges = [0.2, 0.55].map((y) => {
        const h = sh(new T.Mesh(new T.BoxGeometry(0.44, 0.03, 0.01), brass()), true, false);
        h.position.set(0, y, 0.158);
        return h;
      });
      const stp = sh(new T.Mesh(new T.BoxGeometry(0.9, 0.08, 0.34), stoneFlat));
      stp.position.set(0, -0.04, 0.14);
      g.add(fr, dr, ring, stp, ...hinges);
      g.position.set(0, Y0 - 0.001, R0);
      root.add(g);
      bands.push(fr, ring, ...hinges);
    }

    /* korbel dan parapet */
    {
      const pts = [
        [0.9, 0],
        [1.0, 0],
        [1.0, 0.05],
        [1.1, 0.1],
        [1.18, 0.15],
        [1.2, 0.2],
        [1.2, 0.34],
        [1.04, 0.34],
        [1.04, 0.2],
        [0.0, 0.2],
      ].map((p) => new T.Vector2(p[0], p[1]));
      const lg = new T.LatheGeometry(pts, 96),
        cor = sh(new T.Mesh(lg, stone.clone()));
      cor.material.side = T.DoubleSide;
      cor.position.y = YT;
      root.add(cor);
      const mer = extr(
        (() => {
          const s = new T.Shape(),
            w = 0.25,
            h = 0.32;
          s.moveTo(-w, 0);
          s.lineTo(w, 0);
          s.lineTo(w, h);
          s.lineTo(-w, h);
          return s;
        })(),
        0.16,
        0.018,
      );
      mer.translate(0, 0, -0.08);
      const cap = new T.BoxGeometry(0.56, 0.035, 0.2);
      caps = [];
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + Math.PI / 8,
          m = sh(new T.Mesh(mer, stoneFlat));
        m.position.set(Math.sin(a) * 1.12, YT + 0.34, Math.cos(a) * 1.12);
        m.rotation.y = a;
        root.add(m);
        const c = sh(new T.Mesh(cap, brass()), true, false);
        c.position.set(Math.sin(a) * 1.12, YT + 0.34 + 0.33, Math.cos(a) * 1.12);
        c.rotation.y = a;
        c.scale.setScalar(0.001);
        root.add(c);
        caps.push(c);
      }
      /* dek dalam gelap */
      const deck = new T.Mesh(
        new T.CircleGeometry(1.03, 48),
        new T.MeshStandardMaterial({ color: 0x2a2218, roughness: 1 }),
      );
      deck.rotation.x = -Math.PI / 2;
      deck.position.y = YT + 0.205;
      deck.receiveShadow = true;
      root.add(deck);
    }

    /* tiang, bola, bendera, suar */
    pole = sh(new T.Mesh(new T.CylinderGeometry(0.022, 0.026, 1.25, 12), brass()), true, false);
    pole.position.set(0, YT + 0.2 + 0.62, 0);
    ball = sh(new T.Mesh(new T.SphereGeometry(0.06, 20, 14), brass()), true, false);
    ball.position.set(0, YT + 0.2 + 1.27, 0);
    const fg = new T.PlaneGeometry(0.7, 0.38, 20, 8);
    fg.translate(0.35, 0, 0);
    flag = sh(
      new T.Mesh(
        fg,
        new T.MeshStandardMaterial({ color: 0x1d8f7b, roughness: 0.55, side: T.DoubleSide, envMapIntensity: 0.6 }),
      ),
      true,
      false,
    );
    flag.position.set(0.02, YT + 0.2 + 1.0, 0);
    flag.userData.base = fg.attributes.position.array.slice();
    const stripe = new T.Mesh(
      new T.PlaneGeometry(0.7, 0.06),
      new T.MeshStandardMaterial({ color: 0xe5ac45, metalness: 0.6, roughness: 0.4, side: T.DoubleSide }),
    );
    stripe.position.set(0.35, 0, 0.002);
    flag.add(stripe);
    beacon = new T.Sprite(
      new T.SpriteMaterial({
        map: glowT,
        color: 0xffc25a,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    beacon.scale.set(2.6, 2.6, 1);
    beacon.position.set(0, YT + 0.55, 0);
    beaconLight = new T.PointLight(0xffb347, 0, 5, 2);
    beaconLight.position.set(0, YT + 0.7, 0);
    [pole, ball, flag, beacon, beaconLight].forEach((o) => {
      root.add(o);
      o.visible = false;
    });

    /* cahaya */
    const key = new T.DirectionalLight(0xfff0d8, 1.25);
    key.position.set(3.5, 11, 6);
    key.castShadow = true;
    const sz = matchMedia('(max-width:700px)').matches ? 1024 : 2048;
    key.shadow.mapSize.set(sz, sz);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 8, bottom: -3, near: 1, far: 25 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 4;
    scene.add(key);
    scene.add(new T.HemisphereLight(0x9fd4c8, 0x1a2a24, 0.3));
    const rim = new T.DirectionalLight(0x7fe0cc, 1.1);
    rim.position.set(-6, 4, -6);
    scene.add(rim);
    /* lampu dalam tiap lantai selesai */
    for (let f = 0; f < NF; f++) {
      const l = new T.PointLight(0xffb347, 0, 3.2, 2);
      l.position.set(0, Y0 + f * FH + 0.55, 0);
      root.add(l);
      glowLight.push(l);
    }

    cam = new T.PerspectiveCamera(28, 1, 0.1, 80);
    ready = true;
  }

  function fit() {
    const w = container.clientWidth || 150,
      h = container.clientHeight || 230,
      dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas._w !== w || canvas._h !== h || canvas._d !== dpr) {
      R.setPixelRatio(dpr);
      R.setSize(w, h, false);
      canvas._w = w;
      canvas._h = h;
      canvas._d = dpr;
      cam.aspect = w / h;
      const t = Math.tan((cam.fov * Math.PI) / 360),
        dv = 3.75 / t,
        dh = 1.85 / (t * cam.aspect),
        d = Math.max(dv, dh),
        p = 0.2,
        cy = 3.15;
      cam.position.set(0, cy + Math.sin(p) * d, Math.cos(p) * d);
      cam.lookAt(0, cy, 0);
      cam.updateProjectionMatrix();
    }
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!container || !container.isConnected || document.hidden) {
      if (container && !container.isConnected) {
        container = null;
        cancelAnimationFrame(raf);
        raf = 0;
      }
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05),
      t = clock.elapsedTime;
    fit();
    if (!drag) {
      yaw += vel * dt;
      vel *= Math.pow(0.04, dt);
      idle += dt;
      if (!still && idle > 0.8 && Math.abs(vel) < 0.3) yaw += 0.45 * dt;
    }
    root.rotation.y = yaw;
    /* nyala lantai dengan transisi halus */
    const allDone = st.target.every((x) => x);
    st.top += ((allDone ? 1 : 0) - st.top) * Math.min(1, dt * 3);
    for (let f = 0; f < NF; f++) {
      st.floors[f] += (st.target[f] - st.floors[f]) * Math.min(1, dt * 4);
      const k = st.floors[f],
        fl = 0.92 + 0.08 * Math.sin(t * 2.3 + f * 1.7);
      wins[f].forEach((w) => {
        w.gl.material.color.setRGB(0.08 + k * 1.0 * fl, 0.06 + k * 0.72 * fl, 0.04 + k * 0.32 * fl);
        w.sp.material.opacity = k * 0.55 * fl;
      });
      glowLight[f].intensity = k * 1.6 * fl;
      const b = bands[f];
      if (b) b.material.emissiveIntensity = k * 0.18;
    }
    const tp = st.top;
    [pole, ball, flag, beacon, beaconLight].forEach((o) => (o.visible = tp > 0.01));
    caps.forEach((c) => c.scale.setScalar(Math.max(0.001, tp)));
    beacon.material.opacity = tp * 0.5 * (0.9 + 0.1 * Math.sin(t * 3));
    beaconLight.intensity = tp * 2.2;
    if (tp > 0.01) {
      const p = flag.geometry.attributes.position,
        b = flag.userData.base;
      for (let i = 0; i < p.count; i++) {
        const x = b[i * 3];
        p.setZ(i, Math.sin(x * 6 - t * 4) * 0.045 * x + Math.sin(x * 11 - t * 6) * 0.012 * x);
        p.setY(i, b[i * 3 + 1] - Math.sin(x * 6 - t * 4) * 0.008 * x);
      }
      p.needsUpdate = true;
      flag.geometry.computeVertexNormals();
      flag.scale.setScalar(0.2 + 0.8 * tp);
    }
    R.render(scene, cam);
  }

  function bind(el) {
    const hint = document.createElement('span');
    hint.className = 't3hint';
    hint.textContent = 'Seret untuk memutar';
    if (hintGone) hint.style.display = 'none';
    el.appendChild(hint);
    const gone = () => {
      if (!hintGone) {
        hintGone = true;
        hint.style.opacity = 0;
        setTimeout(() => hint.remove(), 400);
      }
    };
    el.onpointerdown = (e) => {
      drag = true;
      lastX = e.clientX;
      vel = 0;
      idle = 0;
      el.setPointerCapture?.(e.pointerId);
      el.classList.add('grab');
    };
    let lt = 0;
    el.onpointermove = (e) => {
      if (!drag) return;
      const n = performance.now(),
        dx = e.clientX - lastX;
      lastX = e.clientX;
      yaw += dx * 0.012;
      vel = (dx * 0.012) / Math.max((n - lt) / 1000, 0.008);
      lt = n;
      idle = 0;
      if (Math.abs(dx) > 1) gone();
    };
    const up = () => {
      drag = false;
      el.classList.remove('grab');
      vel = Math.max(-6, Math.min(6, vel));
    };
    el.onpointerup = el.onpointercancel = up;
    el.onkeydown = (e) => {
      if (e.key == 'ArrowLeft') {
        yaw -= 0.25;
        idle = 0;
        gone();
      }
      if (e.key == 'ArrowRight') {
        yaw += 0.25;
        idle = 0;
        gone();
      }
    };
    el.ondblclick = () => {
      yaw = 0.6;
      vel = 0;
      idle = 0;
    };
  }

  window.Tower3D = {
    mount(el, done) {
      if (failed) return false;
      try {
        if (!R) {
          R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
          R.outputEncoding = T.sRGBEncoding;
          R.toneMapping = T.ACESFilmicToneMapping;
          R.toneMappingExposure = 0.85;
          R.shadowMap.enabled = true;
          R.shadowMap.type = T.PCFSoftShadowMap;
          canvas = R.domElement;
          canvas.style.cssText = 'width:100%;height:100%;display:block';
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            failed = true;
            cancelAnimationFrame(raf);
          });
        }
        if (!ready) build();
      } catch (e) {
        failed = true;
        return false;
      }
      container = el;
      el.appendChild(canvas);
      canvas._w = 0;
      bind(el);
      st.target = done.map((x) => (x ? 1 : 0));
      if (!ready || !raf) {
        clock.getDelta();
      }
      if (!raf) raf = requestAnimationFrame(frame);
      else {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
      return true;
    },
  };
})();
