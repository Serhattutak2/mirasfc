/* ============================================================
   MİRAS FC — 3B MAÇ GÖRÜNÜMÜ (v5.0)
   Maç artık gerçek bir 3B stadyumda, oyuncunun arkasından bakan
   (Score! Hero / yayın kamerası tarzı) kamerayla oynanır.
   - Altta WebGL (Three.js) katmanı: çim, çizgiler, kale ağı, tribün
     ve seyirci, reklam panoları, ışık direkleri, gölgeli 3B oyuncular
     (koşu, vuruş, kaleci uçuşu, kayarak müdahale, sevinç animasyonu)
     ve dönen top.
   - Üstte mevcut 2B tuval yalnızca göstergeleri çizer (ok, halkalar,
     yazılar, TOPA BAS ekranı). Oyun kuralları değişmedi; P3/unprojG
     artık 3B kameradan hesaplandığı için dokunma ve ok aynı çalışır.
   - WebGL yoksa oyun eski 2B görünüme kendiliğinden döner.
   ============================================================ */
const R3 = { ok: false, ready: false };
(function () {
  if (typeof THREE === 'undefined') return;
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return; } catch (e) { return; }
  R3.ok = true;
})();

if (R3.ok) {
  const TH = THREE, W3 = (x, z, y) => new TH.Vector3(x, z, -y);
  const PSCALE = 1.22;            /* oyuncular telefonda okunsun diye biraz iri */
  const BALL_R = .19;             /* top görünür olsun diye gerçeğinden iri */
  const HAIR = ['#1b1410', '#2b1d14', '#3d2a1c', '#5a3a22', '#8a6038', '#c9a36a', '#111111', '#6b4a2e'];
  const BOOT = ['#111111', '#f2f2f2', '#ff5a1f', '#1fb5ff', '#ffd400', '#e0245e'];
  const hashS = s => { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const lumC = c => { const v = new TH.Color(c); return (v.r * .3 + v.g * .59 + v.b * .11) * 255; };
  const texOf = (cv, rep) => { const t = new TH.CanvasTexture(cv); t.encoding = TH.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = TH.RepeatWrapping; } return t; };
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- kurulum ---------- */
  let REN, SCN, CAM, SUN, HEMI, BALL, BALLSH, NETB, GOALG, PITCHMAT, SKYMAT, CROWD = [], RINGME;
  const PL = new Map();           /* oyuncu nesnesi -> 3B model */
  const GEO = {}, MAT = {};
  let pitchKey = '', crowdKey = '';

  function pitchTexture(kind) {
    const PX = 18, X0 = -8, Y0 = -8, WM = 84, HM = 121, cv = mkCanvas(WM * PX, HM * PX), x = cv.getContext('2d');
    const M2 = (mx, my) => [(mx - X0) * PX, (HM - (my - Y0)) * PX];
    const base = kind === 'kar' ? ['#e3e9e6', '#d6ddd9'] : kind === 'gece' ? ['#2f7d2a', '#2a7226'] : kind === 'retro' ? ['#7a9440', '#71893a'] : ['#3d9a35', '#358c2e'];
    x.fillStyle = kind === 'kar' ? '#cfd7d3' : '#2f7a29'; x.fillRect(0, 0, cv.width, cv.height);
    /* biçme şeritleri */
    for (let k = -2; k < 24; k++) { const [, a] = M2(0, k * 5.25 + 5.25), [, b] = M2(0, k * 5.25); x.fillStyle = base[(k + 4) % 2]; x.fillRect(M2(-2, 0)[0], a, 72 * PX, b - a); }
    /* çim dokusu */
    for (let i = 0; i < 90000; i++) { const px = Math.random() * cv.width, py = Math.random() * cv.height, l = Math.random(); x.fillStyle = l < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.045)'; x.fillRect(px, py, 1 + Math.random() * 2, 1); }
    for (let i = 0; i < 40; i++) { const [px, py] = M2(rnd(0, 68), rnd(0, 105)), g = x.createRadialGradient(px, py, 0, px, py, rnd(40, 140)); g.addColorStop(0, `rgba(${kind === 'kar' ? '255,255,255' : '20,60,10'},.08)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - 150, py - 150, 300, 300); }
    /* ceza sahası önü aşınma */
    [[34, 94], [34, 11]].forEach(([mx, my]) => { const [px, py] = M2(mx, my), g = x.createRadialGradient(px, py, 0, px, py, 7 * PX); g.addColorStop(0, kind === 'kar' ? 'rgba(160,170,160,.25)' : 'rgba(120,100,60,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - 8 * PX, py - 8 * PX, 16 * PX, 16 * PX); });
    /* çizgiler */
    x.strokeStyle = kind === 'kar' ? 'rgba(40,60,120,.85)' : 'rgba(255,255,255,.92)'; x.lineWidth = .13 * PX; x.lineCap = 'round';
    const L = (a, b, c, d) => { const [p, q] = M2(a, b), [r, s] = M2(c, d); x.beginPath(); x.moveTo(p, q); x.lineTo(r, s); x.stroke(); };
    const R = (a, b, c, d) => { L(a, b, c, b); L(c, b, c, d); L(c, d, a, d); L(a, d, a, b); };
    const A = (mx, my, r, a0, a1) => { const [p, q] = M2(mx, my); x.beginPath(); x.arc(p, q, r * PX, a0, a1); x.stroke(); };
    R(0, 0, 68, 105); L(0, 52.5, 68, 52.5); A(34, 52.5, 9.15, 0, 7);
    R(13.84, 88.5, 54.16, 105); R(24.84, 99.5, 43.16, 105); R(13.84, 0, 54.16, 16.5); R(24.84, 0, 43.16, 5.5);
    A(34, 94, 9.15, Math.PI * .205, Math.PI * .795); A(34, 11, 9.15, -Math.PI * .795, -Math.PI * .205);
    [[34, 94], [34, 11], [34, 52.5]].forEach(([mx, my]) => { const [p, q] = M2(mx, my); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(p, q, .2 * PX, 0, 7); x.fill(); });
    x.save(); { const [a, b] = M2(0, 105), [c, d] = M2(68, 0); x.beginPath(); x.rect(a, b, c - a, d - b); x.clip(); } [[0, 0], [68, 0], [0, 105], [68, 105]].forEach(([mx, my]) => A(mx, my, 1, 0, 7)); x.restore();
    const t = texOf(cv); t.generateMipmaps = true; t.minFilter = TH.LinearMipmapLinearFilter; return t;
  }
  function crowdTexture(cols) {
    const cv = mkCanvas(1024, 512), x = cv.getContext('2d');
    x.fillStyle = '#20242c'; x.fillRect(0, 0, 1024, 512);
    const rows = 22, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      x.fillStyle = r % 2 ? '#2a2f38' : '#262a33'; x.fillRect(0, r * rh, 1024, rh);
      for (let i = 0; i < 70; i++) {
        if (Math.random() < .07) continue;
        const px = (i + Math.random() * .5) * (1024 / 70), py = r * rh + rh * .55, c = Math.random() < .62 ? cols[(Math.random() * cols.length) | 0] : `hsl(${rnd(0, 360)},${rnd(10, 60)}%,${rnd(25, 70)}%)`;
        x.fillStyle = c; x.fillRect(px - 5, py - 1, 10, rh * .5);
        x.fillStyle = ['#f1c9a5', '#d9a77e', '#a8754f', '#6e4a32', '#e8bd96'][(Math.random() * 5) | 0]; x.beginPath(); x.arc(px, py - 4, 3.6, 0, 7); x.fill();
        if (Math.random() < .12) { x.fillStyle = cols[0]; x.fillRect(px - 7, py - 14, 14, 5); }
      }
    }
    return texOf(cv, true);
  }
  function boardTexture() {
    const cv = mkCanvas(2048, 64), x = cv.getContext('2d'), ads = [['MİRAS FC', '#0f2a1a', '#ffe34d'], ['A FOOTBALL LIFE', '#111827', '#ffffff'], ['FUTBOL BİR HAYAT', '#7a0f16', '#ffffff'], ['GENÇLİK SERİSİ', '#0b3a6e', '#7cfc8a'], ['KARİYER', '#222222', '#ff9d2e']];
    for (let i = 0; i < 8; i++) { const a = ads[i % ads.length], w = 256; x.font = '800 30px "Barlow Condensed",Arial,sans-serif'; const fs = Math.min(30, 30 * (w - 24) / x.measureText(a[0]).width); x.fillStyle = a[1]; x.fillRect(i * w, 0, w, 64); x.fillStyle = a[2]; x.font = `800 ${Math.floor(fs)}px "Barlow Condensed",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a[0], i * w + w / 2, 33); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i * w, 0, w, 6); }
    return texOf(cv, true);
  }
  function netTexture() {
    const cv = mkCanvas(128, 128), x = cv.getContext('2d'); x.clearRect(0, 0, 128, 128); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3;
    for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
    const t = texOf(cv, true); return t;
  }
  function skyTexture(night) {
    const cv = mkCanvas(8, 256), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    if (night) { g.addColorStop(0, '#04070f'); g.addColorStop(.45, '#0b1530'); g.addColorStop(.55, '#1a2540'); g.addColorStop(1, '#1a2540'); }
    else { g.addColorStop(0, '#5d9fe0'); g.addColorStop(.42, '#a9cff0'); g.addColorStop(.52, '#dfeaf2'); g.addColorStop(1, '#dfeaf2'); }
    x.fillStyle = g; x.fillRect(0, 0, 8, 256); return texOf(cv);
  }
  function numTexture(num, col) {
    const k = num + '|' + col; if (MAT['n' + k]) return MAT['n' + k];
    const cv = mkCanvas(64, 64), x = cv.getContext('2d'); x.font = '800 46px "Barlow Condensed",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.35)'; x.strokeText(String(num), 32, 35); x.fillStyle = col; x.fillText(String(num), 32, 35);
    const m = new TH.MeshLambertMaterial({ map: texOf(cv), transparent: true, depthWrite: false }); MAT['n' + k] = m; return m;
  }
  function ballTexture() {
    const cv = mkCanvas(256, 128), x = cv.getContext('2d'); x.fillStyle = '#f7f7f4'; x.fillRect(0, 0, 256, 128);
    x.fillStyle = '#1b1b1b'; const pent = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); };
    [[32, 30], [96, 64], [160, 30], [224, 64], [32, 98], [160, 98], [96, 8], [224, 8], [96, 120], [224, 120]].forEach(([a, b]) => pent(a, b, 13));
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1.5; for (let i = 0; i < 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, 128); x.stroke(); }
    return texOf(cv);
  }
  const mat = (c, extra) => { const k = c + (extra ? JSON.stringify(extra) : ''); return MAT[k] || (MAT[k] = new TH.MeshLambertMaterial(Object.assign({ color: c }, extra || {}))); };

  function build() {
    REN = new TH.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    REN.outputEncoding = TH.sRGBEncoding; REN.toneMapping = TH.NoToneMapping;
    REN.shadowMap.enabled = true; REN.shadowMap.type = TH.PCFSoftShadowMap;
    REN.domElement.id = 'cv3'; REN.domElement.style.cssText = 'position:absolute;left:0;top:0;display:block;pointer-events:none;border-radius:inherit';
    SCN = new TH.Scene(); SCN.fog = new TH.Fog(0xdfeaf2, 95, 210);
    CAM = new TH.PerspectiveCamera(52, CV.W / CV.H, .3, 500);
    HEMI = new TH.HemisphereLight(0xdcecff, 0x3f5f26, .78); SCN.add(HEMI);
    SUN = new TH.DirectionalLight(0xfff4e0, 1.25); SUN.castShadow = true; SUN.shadow.mapSize.set(1024, 1024);
    const sc = SUN.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 160; SUN.shadow.bias = -.0008; SUN.shadow.normalBias = .03;
    SCN.add(SUN); SCN.add(SUN.target);
    /* gökyüzü */
    SKYMAT = new TH.MeshBasicMaterial({ map: skyTexture(false), side: TH.BackSide, fog: false, depthWrite: false });
    const sky = new TH.Mesh(new TH.SphereGeometry(400, 24, 16), SKYMAT); sky.position.set(34, 0, -52); SCN.add(sky);
    /* zemin + saha */
    const outer = new TH.Mesh(new TH.PlaneGeometry(240, 300), mat('#2c6a26')); outer.rotation.x = -Math.PI / 2; outer.position.set(34, -.02, -52.5); outer.receiveShadow = true; SCN.add(outer);
    PITCHMAT = new TH.MeshLambertMaterial({ map: pitchTexture('klasik') }); pitchKey = 'klasik';
    const pitch = new TH.Mesh(new TH.PlaneGeometry(84, 121), PITCHMAT); pitch.rotation.x = -Math.PI / 2; pitch.position.set(34, 0, -52.5); pitch.receiveShadow = true; SCN.add(pitch);
    /* çim ayrıntısı: yakından bakınca düz boya gibi görünmesin */
    { const c = mkCanvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 9000; i++) { const v = 200 + Math.random() * 55 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1, 2 + Math.random() * 3); }
      const t = new TH.CanvasTexture(c); t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(84 / 2.2, 121 / 2.2); t.anisotropy = 8;
      const dm = new TH.MeshBasicMaterial({ map: t, transparent: true, blending: TH.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
      const det = new TH.Mesh(new TH.PlaneGeometry(84, 121), dm); det.rotation.x = -Math.PI / 2; det.position.set(34, .005, -52.5); det.renderOrder = 1; SCN.add(det); }
    /* köşe bayrakları */
    MAT.cflag = new TH.MeshLambertMaterial({ color: '#ffd400', side: TH.DoubleSide }); R3.cflags = [];
    [[0, 0], [68, 0], [0, 105], [68, 105]].forEach(([fx, fy]) => { const g = new TH.Group(); g.position.set(fx, 0, -fy); const pole = new TH.Mesh(new TH.CylinderGeometry(.02, .02, 1.5, 6), mat('#f2f2f2')); pole.position.y = .75; pole.castShadow = true; g.add(pole);
      const cl2 = new TH.Mesh(new TH.PlaneGeometry(.45, .32, 4, 1), MAT.cflag); cl2.geometry.translate(.225, 0, 0); cl2.position.y = 1.32; g.add(cl2); R3.cflags.push(cl2); SCN.add(g); });
    /* yedek kulübeleri */
    [44, 61].forEach(by => { const g = new TH.Group(); const roof = new TH.Mesh(new TH.BoxGeometry(1.6, .08, 5), new TH.MeshLambertMaterial({ color: '#9fc7e6', transparent: true, opacity: .55 })); roof.position.set(0, 2.2, 0); g.add(roof);
      const back = new TH.Mesh(new TH.BoxGeometry(.1, 2.2, 5), mat('#2b3340')); back.position.set(-.8, 1.1, 0); g.add(back); const bench = new TH.Mesh(new TH.BoxGeometry(.6, .45, 4.6), mat('#c62828')); bench.position.set(-.45, .23, 0); g.add(bench);
      g.position.set(-6.2, 0, -by); SCN.add(g); });
    /* kaleler */
    const netM = new TH.MeshLambertMaterial({ map: netTexture(), transparent: true, side: TH.DoubleSide, depthWrite: false, alphaTest: .05 });
    const postM = new TH.MeshLambertMaterial({ color: '#ffffff', emissive: '#333333' });
    const mkGoal = (gy, dirN) => {
      const g = new TH.Group(), w = GOAL_R - GOAL_L, hgt = 2.44, dep = 2.1, pr = .065;
      const post = new TH.CylinderGeometry(pr, pr, hgt, 10);
      [GOAL_L, GOAL_R].forEach(px => { const m = new TH.Mesh(post, postM); m.position.copy(W3(px, hgt / 2, gy)); m.castShadow = true; g.add(m); });
      const bar = new TH.Mesh(new TH.CylinderGeometry(pr, pr, w + pr * 2, 10), postM); bar.rotation.z = Math.PI / 2; bar.position.copy(W3(34, hgt, gy)); bar.castShadow = true; g.add(bar);
      const back = new TH.Mesh(new TH.PlaneGeometry(w, hgt, 16, 8), netM.clone()); back.material.map = netM.map.clone(); back.material.map.needsUpdate = true; back.material.map.repeat.set(w / .14 / 8, hgt / .14 / 8); back.position.copy(W3(34, hgt / 2, gy + dep * dirN)); g.add(back);
      const top = new TH.Mesh(new TH.PlaneGeometry(w, dep), netM); netM.map.repeat.set(w / .14 / 8, dep / .14 / 8); top.rotation.x = -Math.PI / 2; top.position.copy(W3(34, hgt, gy + dep / 2 * dirN)); g.add(top);
      [GOAL_L, GOAL_R].forEach(px => { const s = new TH.Mesh(new TH.PlaneGeometry(dep, hgt), netM); s.rotation.y = Math.PI / 2; s.position.copy(W3(px, hgt / 2, gy + dep / 2 * dirN)); g.add(s); });
      SCN.add(g); return back;
    };
    NETB = mkGoal(GY, 1); NETB.userData.base = NETB.geometry.attributes.position.array.slice(); mkGoal(0, -1);
    /* reklam panoları */
    const bt = boardTexture(), bM = new TH.MeshBasicMaterial({ map: bt });
    const board = (cx, cy, len, rotY) => { const t = bt.clone(); t.needsUpdate = true; t.repeat.set(len / 48, 1); const m = new TH.Mesh(new TH.BoxGeometry(len, .9, .12), [mat('#1a1a1a'), mat('#1a1a1a'), mat('#1a1a1a'), mat('#1a1a1a'), new TH.MeshBasicMaterial({ map: t }), new TH.MeshBasicMaterial({ map: t })]); m.position.copy(W3(cx, .45, cy)); m.rotation.y = rotY; m.castShadow = true; SCN.add(m); };
    board(34, 109.5, 84, 0); board(34, -4.5, 84, 0); board(-4.2, 52.5, 116, Math.PI / 2); board(72.2, 52.5, 116, Math.PI / 2);
    /* tribünler */
    const stand = (cx, cy, len, rotY) => {
      const g = new TH.Group(), depth = 26, rise = 15, slope = Math.hypot(depth, rise);
      const crowdM = new TH.MeshLambertMaterial({ map: null }); CROWD.push({ m: crowdM, len });
      const pl = new TH.Mesh(new TH.PlaneGeometry(len, slope), crowdM); pl.rotation.x = -Math.atan2(depth, rise); pl.position.set(0, 2 + rise / 2, -depth / 2); g.add(pl);
      const wall = new TH.Mesh(new TH.BoxGeometry(len, 2, .6), mat('#3a3f49')); wall.position.set(0, 1, .3); g.add(wall);
      const roof = new TH.Mesh(new TH.BoxGeometry(len, .5, depth * .75), mat('#2a2e36')); roof.position.set(0, rise + 7, -depth * .55); roof.castShadow = false; g.add(roof);
      const back = new TH.Mesh(new TH.BoxGeometry(len, rise + 7, .8), mat('#30343d')); back.position.set(0, (rise + 7) / 2, -depth - .4); g.add(back);
      g.position.copy(W3(cx, 0, cy)); g.rotation.y = rotY; SCN.add(g);
    };
    stand(34, 113, 96, 0); stand(34, -8, 96, Math.PI); stand(-8.5, 52.5, 124, Math.PI / 2); stand(76.5, 52.5, 124, -Math.PI / 2);
    /* ışık direkleri */
    [[-14, -14], [82, -14], [-14, 119], [82, 119]].forEach(([px, py]) => {
      const m = new TH.Mesh(new TH.CylinderGeometry(.5, .7, 38, 8), mat('#5b616b')); m.position.copy(W3(px, 19, py)); SCN.add(m);
      const h = new TH.Mesh(new TH.BoxGeometry(6, 3.2, .6), new TH.MeshBasicMaterial({ color: '#fffbe8' })); h.position.copy(W3(px, 38.5, py)); h.lookAt(W3(34, 0, 52.5)); SCN.add(h);
    });
    /* top + gölge */
    BALL = new TH.Mesh(new TH.SphereGeometry(BALL_R, 20, 14), new TH.MeshLambertMaterial({ map: ballTexture() })); BALL.castShadow = true; SCN.add(BALL);
    const sh = mkCanvas(64, 64), sx = sh.getContext('2d'), sg = sx.createRadialGradient(32, 32, 0, 32, 32, 32); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
    MAT.blob = new TH.MeshBasicMaterial({ map: new TH.CanvasTexture(sh), transparent: true, depthWrite: false });
    BALLSH = new TH.Mesh(new TH.PlaneGeometry(1, 1), MAT.blob); BALLSH.rotation.x = -Math.PI / 2; SCN.add(BALLSH);
    R3.trail = []; for (let i = 0; i < 14; i++) { const m = new TH.Mesh(new TH.SphereGeometry(BALL_R * (1 - i / 18), 8, 6), new TH.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); SCN.add(m); R3.trail.push(m); }
    R3.hist = [];
    RINGME = new TH.Mesh(new TH.RingGeometry(.55, .7, 32), new TH.MeshBasicMaterial({ color: '#ffe34d', transparent: true, opacity: .9, depthWrite: false })); RINGME.rotation.x = -Math.PI / 2; SCN.add(RINGME);
    /* oyuncu geometrileri (paylaşılan) */
    const cap = (r, len, ty, seg) => { const g = new TH.CapsuleGeometry(r, len, 3, seg || 8); g.translate(0, ty, 0); return g; };
    GEO.thigh = cap(.078, .28, -.2); GEO.knee = new TH.SphereGeometry(.062, 8, 6);
    GEO.shin = cap(.06, .3, -.2); GEO.sockTop = new TH.CylinderGeometry(.066, .066, .045, 10); GEO.sockTop.translate(0, -.075, 0);
    GEO.boot = new TH.CapsuleGeometry(.055, .15, 3, 8); GEO.boot.rotateX(Math.PI / 2); GEO.boot.scale(1, .75, 1); GEO.boot.translate(0, -.035, .055);
    GEO.shorts = new TH.CylinderGeometry(.2, .225, .26, 12); GEO.shorts.scale(1, 1, .68);
    GEO.torso = new TH.CylinderGeometry(.235, .185, .54, 14); GEO.torso.scale(1, 1, .6);
    GEO.shoulder = new TH.SphereGeometry(.085, 10, 8);
    GEO.sleeve = cap(.068, .1, -.07);
    GEO.uarm = cap(.05, .18, -.18);
    GEO.farm = cap(.044, .2, -.13);
    GEO.hand = new TH.SphereGeometry(.05, 8, 6); GEO.glove = new TH.SphereGeometry(.07, 8, 6);
    GEO.head = new TH.SphereGeometry(.115, 16, 12); GEO.head.scale(1, 1.13, 1.06);
    GEO.ear = new TH.SphereGeometry(.025, 6, 5); GEO.eye = new TH.SphereGeometry(.014, 6, 5); GEO.nose = new TH.ConeGeometry(.018, .04, 5); GEO.nose.rotateX(Math.PI / 2);
    GEO.brow = new TH.BoxGeometry(.04, .01, .01);
    GEO.hairShort = new TH.SphereGeometry(.122, 14, 8, 0, Math.PI * 2, 0, Math.PI * .5); GEO.hairShort.scale(1, 1.15, 1.08);
    GEO.hairBuzz = new TH.SphereGeometry(.118, 14, 8, 0, Math.PI * 2, 0, Math.PI * .44); GEO.hairBuzz.scale(1, 1.14, 1.07);
    GEO.hairLong = new TH.BoxGeometry(.2, .16, .07);
    GEO.curl = new TH.SphereGeometry(.045, 6, 5);
    GEO.neck = new TH.CylinderGeometry(.052, .058, .12, 10);
    GEO.collar = new TH.TorusGeometry(.075, .02, 6, 14); GEO.collar.rotateX(Math.PI / 2);
    GEO.num = new TH.PlaneGeometry(.24, .24);
    GEO.flagPole = new TH.CylinderGeometry(.012, .012, .55, 5); GEO.flagPole.translate(0, .2, 0);
    GEO.flagCloth = new TH.PlaneGeometry(.28, .2); GEO.flagCloth.translate(.14, .38, 0);
    GEO.blob = new TH.PlaneGeometry(1.1, 1.1);
    R3.ready = true;
  }
  /* hakemler: oyunu etkilemez, sahneye gerçekçilik katar */
  let REF = null, AR1 = null;
  function refs(s, dt) {
    if (!REF) { const mk = (c) => { const p = { x: 34, y: 60, c, skin: '#d9a77e', n: 'hakem' + c[1], side: 'ref' }; const m = makePlayer(p); m.p = p; return m; }; REF = mk(['#111111', '#ffd400']); AR1 = mk(['#111111', '#ffd400']);
      const fl = new TH.Group(); fl.add(new TH.Mesh(GEO.flagPole, mat('#dddddd'))); const cloth = new TH.Mesh(GEO.flagCloth, new TH.MeshLambertMaterial({ color: '#ff3b30', side: TH.DoubleSide })); fl.add(cloth); fl.position.y = -.25; fl.rotation.x = -Math.PI / 2; AR1.AR.el.add(fl); AR1.flag = fl; }
    const B = s.ball, show = !s.cel && !(s.type === 'pen') && !(s.type === 'fk' && s.dead);
    REF.root.visible = AR1.root.visible = show; if (!show) return;
    const mv = (m, tx, ty, vmax) => { const p = m.p, dx = tx - p.x, dy = ty - p.y, L = Math.hypot(dx, dy); if (L > .3) { const st = Math.min(L, vmax * dt); p.x += dx / L * st; p.y += dy / L * st; } };
    const side = B.x < 34 ? 1 : -1;
    if (CS.S !== REF.sc) { REF.sc = CS.S; REF.p.x = B.x + side * 11; REF.p.y = B.y - 9; AR1.p.y = B.y; REF.lx = REF.p.x; REF.ly = REF.p.y; }
    mv(REF, cl(B.x + side * 11, 4, 64), cl(B.y - 9, 4, 101), 6.5);
    let ol = typeof offLine === 'function' ? offLine() : B.y; if (!(ol < 104)) ol = B.y; AR1.p.x = 68.7; mv(AR1, 68.7, cl(Math.max(ol, B.y * .5 + 26), 53, 104), 7.5);
    const fake = { ball: B, car: null, mode: 'x', t: s.t, cel: null };
    animPlayer(REF.p, REF, dt, fake); animPlayer(AR1.p, AR1, dt, fake);
    if (AR1.flag) { AR1.AR.sh.rotation.x = -.2; AR1.AR.el.rotation.x = -.3; }
  }

  /* ---------- oyuncu modeli ---------- */
  function makePlayer(p) {
    const shirt = (p.c && p.c[0]) || '#c8102e', trim = (p.c && p.c[1]) || '#ffffff', gk = !!p.gk;
    const shorts = gk ? '#1d1f24' : lumC(shirt) > 150 ? '#22262b' : trim, sock = gk ? '#1d1f24' : shirt, skin = p.skin || '#e0b48c';
    const hs = hashS((p.n || '') + (p.num || '') + (p.side || '')), hair = HAIR[hs % HAIR.length], boot = BOOT[(hs >> 3) % BOOT.length];
    const mShirt = mat(shirt), mSkin = mat(skin), mSh = mat(shorts), mSock = mat(sock), mBoot = mat(boot), mHair = mat(hair), mTrim = mat(trim), mGlove = mat('#e9f25a');
    const root = new TH.Group(), body = new TH.Group(); root.add(body);
    const add = (g, geo, m, x, y, z, noSh) => { const o = new TH.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !noSh; g.add(o); return o; };
    const leg = side => { const hip = new TH.Group(); hip.position.set(side * .1, .9, 0); body.add(hip); add(hip, GEO.thigh, mSkin);
      const knee = new TH.Group(); knee.position.y = -.42; hip.add(knee); add(knee, GEO.knee, mSkin, 0, 0, .01, 1); add(knee, GEO.shin, mSock); add(knee, GEO.sockTop, mTrim, 0, 0, 0, 1); const foot = add(knee, GEO.boot, mBoot, 0, -.4, 0); return { hip, knee, foot }; };
    const L = leg(-1), Rr = leg(1);
    add(body, GEO.shorts, mSh, 0, .9, 0);
    const chest = new TH.Group(); chest.position.y = 1.02; body.add(chest);
    add(chest, GEO.torso, mShirt, 0, .27, 0); add(chest, GEO.collar, mTrim, 0, .55, 0, 1);
    add(chest, GEO.neck, mSkin, 0, .6, 0, 1);
    const head = new TH.Group(); head.position.y = .77; chest.add(head); add(head, GEO.head, mSkin);
    [-1, 1].forEach(sd => { add(head, GEO.ear, mSkin, sd * .112, 0, 0, 1); add(head, GEO.eye, MAT.eye || (MAT.eye = new TH.MeshBasicMaterial({ color: '#1a1a1a' })), sd * .04, .02, .108, 1); add(head, GEO.brow, mHair, sd * .042, .05, .108, 1); });
    add(head, GEO.nose, mSkin, 0, -.005, .12, 1);
    const hst = (hs >> 5) % 6;
    if (hst === 0 || hst === 4) add(head, GEO.hairShort, mHair, 0, .012, -.006, 1);
    else if (hst === 1) add(head, GEO.hairBuzz, mHair, 0, .01, -.004, 1);
    else if (hst === 2) { add(head, GEO.hairShort, mHair, 0, .012, -.006, 1); add(head, GEO.hairLong, mHair, 0, -.06, -.085, 1); }
    else if (hst === 3) { add(head, GEO.hairShort, mHair, 0, .012, -.006, 1); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; add(head, GEO.curl, mHair, Math.cos(a) * .075, .1 + (k % 2) * .02, Math.sin(a) * .07 - .01, 1); } }
    /* hst 5: kel */
    const arm = side => { const sh = new TH.Group(); sh.position.set(side * .27, .47, 0); chest.add(sh); add(sh, GEO.shoulder, mShirt, 0, 0, 0, 1); add(sh, gk ? GEO.uarm : GEO.sleeve, mShirt); if (!gk) add(sh, GEO.uarm, mSkin, 0, -.02, 0);
      const el = new TH.Group(); el.position.y = -.31; sh.add(el); add(el, GEO.farm, gk ? mShirt : mSkin); add(el, gk ? GEO.glove : GEO.hand, gk ? mGlove : mSkin, 0, -.27, 0, 1); return { sh, el }; };
    const AL = arm(-1), AR = arm(1);
    if (p.num) { const n = new TH.Mesh(GEO.num, numTexture(p.num, lumC(shirt) > 150 ? '#111111' : '#ffffff')); n.position.set(0, .3, -.134); n.rotation.y = Math.PI; chest.add(n);
      const n2 = new TH.Mesh(GEO.num, n.material); n2.scale.setScalar(.45); n2.position.set(.1, .4, .128); chest.add(n2); }
    const blob = new TH.Mesh(GEO.blob, MAT.blob); blob.rotation.x = -Math.PI / 2; blob.position.y = .015; root.add(blob);
    root.scale.setScalar(PSCALE);
    SCN.add(root);
    return { root, body, chest, head, L, R: Rr, AL, AR, blob, lx: p.x, ly: p.y, yaw: 0, spd: 0, cyc: Math.random() * 6, kick: -9, key: shirt + trim + (gk ? 'g' : '') };
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

  function animPlayer(p, m, dt, s) {
    const vx = (p.x - m.lx) / Math.max(dt, 1e-3), vy = (p.y - m.ly) / Math.max(dt, 1e-3); m.lx = p.x; m.ly = p.y;
    const sp = Math.min(11, Math.hypot(vx, vy)); m.spd = lerp(m.spd, sp > 30 ? 0 : sp, Math.min(1, dt * 8));
    const B = s.ball, a = cl(m.spd / 6.5, 0, 1);
    /* yön: koşuyorsa gidiş yönü, duruyorsa topa (kaleci ve top sahibi kaleye) */
    let tyaw;
    if (m.spd > .7 && sp < 30) tyaw = Math.atan2(vx, -vy);
    else { const tx = p === s.car && s.mode === 'atk' ? 34 : B.x, tyy = p === s.car && s.mode === 'atk' ? GY : B.y; tyaw = Math.atan2(tx - p.x, -(tyy - p.y)); }
    if (p.gk && !p.dive && m.spd < 1.5) tyaw = Math.atan2(B.x - p.x, -(B.y - p.y));
    /* three: ileri = +Z yerel; dünya yönü (dx, -dy) → yaw = atan2(dx, -(-dy)) */
    m.yaw = angLerp(m.yaw, tyaw, Math.min(1, dt * 9));
    m.root.rotation.y = m.yaw;
    m.cyc += dt * (2.2 + m.spd * 1.25);
    const c = m.cyc, sn = Math.sin(c), now = s.t;
    let hipL = sn * .85 * a, hipR = -sn * .85 * a, kneeL = .15 + 1.1 * a * Math.max(0, -Math.sin(c + .6)), kneeR = .15 + 1.1 * a * Math.max(0, Math.sin(c + .6));
    let shL = -sn * .7 * a, shR = sn * .7 * a, elL = -.35 - .7 * a, elR = -.35 - .7 * a, shZL = .08, shZR = -.08;
    let lean = .12 * a, bob = Math.abs(Math.cos(c)) * .06 * a, roll = 0, lift = 0, headX = 0, pitchB = 0;
    /* kaleci hazır duruşu */
    if (p.gk && a < .3 && !p.dive) { kneeL = kneeR = .7; hipL = hipR = -.45; lean = .25; shZL = .55; shZR = -.55; elL = elR = -.6; bob = -.07; }
    /* vuruş */
    const kt = now - m.kick;
    if (kt >= 0 && kt < .42) { const u = kt / .42, sw = u < .35 ? u / .35 * 1.0 : 1.0 - (u - .35) / .65 * 2.3; hipR = sw; kneeR = u < .35 ? 1.4 * (u / .35) : 1.4 * Math.max(0, 1 - (u - .35) / .4); lean = -.1; shL = .6; shZL = .6; shZR = -.5; }
    /* sevinç / üzüntü */
    if (s.cel && p.cheer && a < .5) { shL = shR = -2.9; shZL = .3; shZR = -.3; elL = elR = -.2; lift = Math.abs(Math.sin(now * 7 + (p.ph || 0))) * .3; }
    if (s.cel && p.sad) { lean = .35; headX = .4; shL = shR = .2; }
    /* kaleci uçuşu */
    const dvp = p.dive ? (p.dvp || 0) : 0;
    if (dvp > 0) { const e = 1 - Math.pow(1 - Math.min(1, dvp), 2), dir = p.dive.dir || 1; roll = -dir * Math.PI / 2 * .9 * e; lift = Math.sin(Math.min(1, dvp) * Math.PI) * .7 + (p.dive.hi ? .4 : 0) * e; shL = shR = -2.8; shZL = .2; shZR = -.2; elL = elR = 0; kneeL = kneeR = .3; hipL = hipR = -.1; m.root.rotation.y = 0; }
    /* kayarak müdahale */
    const slp = p.slide ? (p.slp || 0) : 0;
    if (slp > 0) { const e = Math.min(1, slp * 1.6); pitchB = -1.15 * e; lift = -.55 * e; hipR = -1.3 * e; kneeR = .1; hipL = -.4 * e; kneeL = 1.2 * e; shL = shR = .6 * e; }
    if (p.down > 0) { pitchB = -1.45 * Math.min(1, p.down * 1.6); lift = -.75 * Math.min(1, p.down * 1.6); }
    m.L.hip.rotation.x = hipL; m.R.hip.rotation.x = hipR; m.L.knee.rotation.x = kneeL; m.R.knee.rotation.x = kneeR;
    m.AL.sh.rotation.x = shL; m.AR.sh.rotation.x = shR; m.AL.sh.rotation.z = shZL; m.AR.sh.rotation.z = shZR; m.AL.el.rotation.x = elL; m.AR.el.rotation.x = elR;
    m.chest.rotation.x = lean; m.head.rotation.x = headX - lean * .6;
    m.body.rotation.z = roll; m.body.rotation.x = pitchB; m.body.position.y = bob + lift;
    m.root.position.set(p.x, 0, -p.y);
    m.blob.visible = lift < .4; m.blob.material.opacity = 1;
  }

  /* ---------- kamera ---------- */
  const CS = { pos: new TH.Vector3(34, 12, -60), look: new TH.Vector3(34, 0, -80), S: null, cel: false, rp: false, fov: 52 };
  function camTarget(s) {
    const B = s.ball, car = s.car || s.me || B, fx = 34;
    if (s.rp && s.rp.t >= 0) { const sideX = B.x < 34 ? -1 : 1; return { p: W3(B.x - sideX * 13, 4.5, B.y - 7), l: W3(B.x, .6, B.y + 2), fov: 44 }; }
    if (s.cel) { const sc = s.cel.p || s.me || car, a = .6 + (s.t - (s.cel.t0 || 0)) * .28; return { p: W3(sc.x + Math.sin(a) * 6.5, 2.1, sc.y - Math.cos(a) * 6.5), l: W3(sc.x, 1.3, sc.y), fov: 46 }; }
    if (s.type === 'pen') { const bx = B.x, by = B.y; return { p: W3(bx + 2.2, 4.1, by - 8.5), l: W3(34.4, .5, GY - 1), fov: 46 }; }
    if (s.type === 'fk' && s.dead) { let dx = 34 - B.x, dy = GY - B.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; return { p: W3(B.x - dx * 8.5, 3.4, B.y - dy * 8.5), l: W3(34, 1.2, GY), fov: 50 }; }
    /* otomatik kadraj: önemli noktaların hepsi ekrana sığar (dikey ekranda yatay görüş dar olduğu için şart) */
    const pts = [], add = (q, w) => { if (q && isFinite(q.x) && isFinite(q.y)) pts.push({ x: q.x, y: q.y, w: w || 1 }); };
    const ph = s.phase;
    if (ph === 'run' && s.run) {
      add(B, 2); const P = s.run.P, e = P && P[P.length - 1]; if (e) add(e); if (s.run.to) add(s.run.to);
      if (s.run.k === 'shot') { add({ x: GOAL_L, y: GY }); add({ x: GOAL_R, y: GY }); }
    } else if (ph === 'icpt' && s.ic) { add(B, 2); add(s.ic.from); add(s.ic.to); add(s.me); }
    else if (ph === 'draw' || ph === 'anim' || ph === 'tap' || ph === 'decide') {
      add(car, 3);
      if (s.mode === 'atk') s.P.filter(p => p.side === 'us' && !p.gk && p !== car && p.y > car.y - 12 && p.y < car.y + 28).map(p => [p, Math.hypot(p.x - car.x, (p.y - car.y) * .8)]).filter(q => q[1] < 19).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(q => add(q[0]));
      else { add(B); if (s.ic) add(s.ic.to); }
      if (GY - car.y < 32) { add({ x: GOAL_L - 1, y: GY }); add({ x: GOAL_R + 1, y: GY }); }
    } else { add(B, 2); add(car); }
    if (!pts.length) add(B);
    const vf = 58, shot = ph === 'run' && s.run && s.run.k === 'shot', elv = shot ? .36 : .45;
    const C = TMPCAM; C.fov = vf; C.aspect = CV.W / CV.H; C.updateProjectionMatrix();
    let cx, ly0, d, ly; const dmin = ph === 'run' ? 13 : 17;
    const frame = () => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, wx = 0, wy = 0, ws = 0; pts.forEach(q => { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); wx += q.x * q.w; wy += q.y * q.w; ws += q.w; });
      cx = cl(((x0 + x1) / 2) * .45 + (wx / ws) * .55, 4, 64); ly0 = Math.min(GY + 2, ((y0 + y1) / 2) * .55 + (wy / ws) * .45);
      for (d = dmin; d < 30; d += 1.5) if (fit(d, ly0).ok) return true; return false;
    };
    const fit = (d, L) => { C.position.set(cx, Math.sin(elv) * d, -(L - Math.cos(elv) * d)); C.lookAt(cx, 0, -L); C.updateMatrixWorld(); let lo = 9, ok = true;
      pts.forEach(q => { _t.set(q.x, 0, -q.y).project(C); const hy = _h.set(q.x, 2.4, -q.y).project(C).y; if (!(Math.abs(_t.x) < .88 && _t.y > -.84 && hy < .9 && _t.z < 1)) ok = false; lo = Math.min(lo, _t.y); }); return { ok, lo }; };
    /* sığmıyorsa en önemsiz (ağırlığı en düşük, en uzak) noktayı bırak */
    while (!frame() && pts.length > 1) { const f = pts[0]; let wi = -1, wv = -1; pts.forEach((q, i) => { if (i === 0) return; const v = Math.hypot(q.x - f.x, q.y - f.y) / q.w; if (v > wv) { wv = v; wi = i; } }); pts.splice(wi, 1); }
    d = Math.min(d, 30); ly = ly0;
    /* en yakın oyuncu ekranın alt kısmına gelsin (boş çim kalmasın) */
    for (let k = 0; k < 16; k++) { const r = fit(d, ly + 1); if (r.lo < -.6) break; ly += 1; }
    return { p: W3(cx, Math.sin(elv) * d, ly - Math.cos(elv) * d), l: W3(cx, 0, ly), fov: vf };
  }
  const TMPCAM = new TH.PerspectiveCamera(56, 1, .3, 500), _t = new TH.Vector3(), _h = new TH.Vector3();
  function camUpdate(dt, snap) {
    const s = S, t = camTarget(s), k = snap ? 1 : 1 - Math.exp(-dt * (s.cel ? 7 : s.phase === 'run' ? 4.2 : 3.2));
    CS.pos.lerp(t.p, k); CS.look.lerp(t.l, k); CS.fov = lerp(CS.fov, t.fov, k);
    CAM.position.copy(CS.pos);
    const sh = s.shake != null && s.t - s.shake < .45 ? (1 - (s.t - s.shake) / .45) * .25 : 0; if (sh) CAM.position.add(new TH.Vector3(rf(-sh, sh), rf(-sh, sh), 0));
    CAM.fov = CS.fov; CAM.aspect = CV.W / CV.H; CAM.updateProjectionMatrix(); CAM.lookAt(CS.look); CAM.updateMatrixWorld();
    const f = CS.look; SUN.position.set(f.x - 25, 55, f.z + 30); SUN.target.position.copy(f); SUN.target.updateMatrixWorld();
  }

  /* ---------- tuval katmanı ---------- */
  function attach() {
    const cv = $('cv'); if (!cv || !REN) return false; const wrap = cv.parentElement; if (!wrap) return false;
    if (REN.domElement.parentElement !== wrap) { wrap.style.position = 'relative'; wrap.insertBefore(REN.domElement, cv); cv.style.position = 'relative'; cv.style.zIndex = '1'; cv.style.background = 'transparent'; CS.S = null; }
    const W = CV.W, H = CV.H, dpr = Math.min(2, CV.dpr || 1); if (REN.__w !== W || REN.__h !== H || REN.__d !== dpr) { REN.setPixelRatio(dpr); REN.setSize(W, H, true); REN.__w = W; REN.__h = H; REN.__d = dpr; }
    return true;
  }
  function sceneLook(s) {
    const pt = typeof acct === 'function' ? acct().pitch : 'klasik', kind = s.wx === 'kar' ? 'kar' : pt === 'gece' ? 'gece' : pt === 'retro' ? 'retro' : 'klasik';
    if (kind !== pitchKey) { PITCHMAT.map.dispose(); PITCHMAT.map = pitchTexture(kind); PITCHMAT.needsUpdate = true; pitchKey = kind; }
    const night = kind === 'gece', rain = /yag|yağ|rain/.test(String(s.wx || ''));
    SKYMAT.map = skyTexture(night); SKYMAT.needsUpdate = true;
    SCN.fog.color.set(night ? 0x141c30 : rain ? 0xaab4bd : 0xdfeaf2);
    HEMI.intensity = night ? .45 : rain ? .55 : .62; SUN.intensity = night ? .85 : rain ? .45 : .95; SUN.color.set(night ? 0xeef3ff : 0xfff4e0);
    const us = (typeof M !== 'undefined' && M && M.T && M.T.us && M.T.us.c) || ['#c8102e', '#fff'], th = (typeof M !== 'undefined' && M && M.T && M.T.th && M.T.th.c) || ['#1d4ed8', '#fff'];
    const ck = us.join() + th.join(); if (ck !== crowdKey) { crowdKey = ck; const tx = crowdTexture([us[0], us[0], us[1] || '#fff', th[0]]); CROWD.forEach(c => { const t = tx.clone(); t.needsUpdate = true; t.repeat.set(c.len / 30, 1); c.m.map = t; c.m.needsUpdate = true; }); }
  }
  function syncPlayers(s, dt) {
    const seen = new Set();
    s.P.forEach(p => {
      let m = PL.get(p); const key = ((p.c && p.c[0]) || '') + ((p.c && p.c[1]) || '') + (p.gk ? 'g' : '');
      if (m && m.key !== key) { SCN.remove(m.root); m = null; }
      if (!m) { m = makePlayer(p); PL.set(p, m); }
      seen.add(p); m.root.visible = true; animPlayer(p, m, dt, s);
    });
    PL.forEach((m, p) => { if (!seen.has(p)) { SCN.remove(m.root); PL.delete(p); } });
  }
  let lastRun = null, lastT = 0, netHit = null, lastPh = '';
  function render3D() {
    const s = S; if (!s || !attach()) return;
    if (CS.S !== s) { CS.S = s; sceneLook(s); PL.forEach(m => SCN.remove(m.root)); PL.clear(); lastRun = null; CS.snap = 1; }
    const now = performance.now() / 1000, dt = Math.min(.05, Math.max(.001, now - (lastT || now))); lastT = now;
    const celOn = !!s.cel, rpOn = !!(s.rp && s.rp.t >= 0);
    if (celOn !== CS.cel || rpOn !== CS.rp) { CS.cel = celOn; CS.rp = rpOn; CS.snap = 1; }
    /* vuruş anı: topa en yakın oyuncu bacağını savurur */
    if (s.run && s.run !== lastRun) { lastRun = s.run; let best = null, bd = 2.2; s.P.forEach(p => { const d = Math.hypot(p.x - s.ball.x, p.y - s.ball.y); if (d < bd) { bd = d; best = p; } }); const m = best && PL.get(best); if (m && /shot|pass|cross|clear|lob|chip/.test(String(s.run.k || 'pass'))) m.kick = s.t - .12; }
    syncPlayers(s, dt);
    /* top */
    const B = s.ball, bz = Math.max(0, B.z || 0);
    const dx = B.x - (BALL.userData.x == null ? B.x : BALL.userData.x), dy = B.y - (BALL.userData.y == null ? B.y : BALL.userData.y); BALL.userData.x = B.x; BALL.userData.y = B.y;
    const dist = Math.hypot(dx, dy); if (dist > 1e-4 && dist < 5) { const ax = new TH.Vector3(-dy, 0, -dx).normalize(); BALL.rotateOnWorldAxis(ax, dist / BALL_R); }
    BALL.position.set(B.x, BALL_R + bz, -B.y); BALL.visible = s.phase !== 'tap';
    BALLSH.position.set(B.x, .02, -B.y); const ss = .55 + bz * .08; BALLSH.scale.set(ss, ss, 1); BALLSH.material.opacity = Math.max(.15, 1 - bz * .15);
    /* senin halkan */
    const me = s.me; RINGME.visible = !!me && !celOn && !rpOn && s.mode === 'atk'; if (me) { RINGME.position.set(me.x, .03, -me.y); RINGME.scale.setScalar(1 + Math.sin(now * 5) * .06); }
    /* gol ağı dalgası */
    if (lastPh !== s.phase) { lastPh = s.phase; }
    if (B.y > GY && B.y < GY + 2.4 && B.x > GOAL_L && B.x < GOAL_R && B.z < 2.5 && !netHit) netHit = { t: now, x: B.x, z: bz };
    if (netHit) { const a = now - netHit.t, pos = NETB.geometry.attributes.position, base = NETB.userData.base; for (let i = 0; i < pos.count; i++) { const vx = base[i * 3], vy = base[i * 3 + 1], d = Math.hypot(vx - (netHit.x - 34), vy - (netHit.z - 1.22)); pos.array[i * 3 + 2] = base[i * 3 + 2] - Math.max(0, 1 - d / 1.6) * .7 * Math.sin(a * 9) * Math.exp(-a * 2.5); } pos.needsUpdate = true; if (a > 2) { netHit = null; pos.array.set(base); pos.needsUpdate = true; } }
    /* seyirci dalgalanması (gol/sevinçte zıplar) */
    CROWD.forEach((c, i) => { if (c.m.map) c.m.map.offset.y = celOn ? Math.abs(Math.sin(now * 8 + i)) * .004 : Math.sin(now * 1.3 + i) * .0008; });
    try { refs(s, dt); } catch (e) { }
    /* köşe bayrakları dalgalanır */
    R3.cflags.forEach((f, i) => { f.rotation.y = Math.sin(now * 2.2 + i) * .35 + (s.wind || 0) * 2; });
    /* şut ve sert pasta top izi */
    const H = R3.hist; H.unshift([B.x, bz, B.y]); if (H.length > 30) H.pop();
    const fast = s.phase === 'run' && s.run && (s.run.k === 'shot' || bz > .8) && H.length > 3 && Math.hypot(H[0][0] - H[2][0], H[0][2] - H[2][2]) > .45;
    R3.trail.forEach((m, i) => { const h = H[i * 2 + 1]; if (fast && h) { m.position.set(h[0], BALL_R + h[1], -h[2]); m.material.opacity = .35 * (1 - i / 14); m.visible = true; } else m.visible = false; });
    camUpdate(dt, CS.snap); CS.snap = 0;
    REN.render(SCN, CAM); R3.calls = REN.info.render.calls;
  }

  /* ---------- 2B arayüzle köprü (aynı isimli fonksiyonları ezer) ---------- */
  const _v = new TH.Vector3(), _w = new TH.Vector3(), _ray = new TH.Vector3();
  const tanH = () => Math.tan(CAM.fov * Math.PI / 360);
  P3 = function (x, y, z) {
    if (!R3.ready) return { X: CV.W / 2, Y: CV.H / 2, s: 10 };
    _w.set(x, z || 0, -y).applyMatrix4(CAM.matrixWorldInverse); const d = -_w.z;
    if (d < .35) return { X: -9999, Y: -9999, s: .01 };
    _v.set(x, z || 0, -y).project(CAM);
    return { X: (_v.x + 1) / 2 * CV.W, Y: (1 - _v.y) / 2 * CV.H, s: (CV.H / 2) / tanH() / d };
  };
  const rayOf = (px, py) => { _ray.set(px / CV.W * 2 - 1, -(py / CV.H * 2 - 1), .5).unproject(CAM).sub(CAM.position).normalize(); return _ray; };
  unprojG = function (px, py) {
    if (!R3.ready) return { x: 34, y: 80 };
    const r = rayOf(px, py), o = CAM.position;
    if (r.y > -.02) { const h = Math.hypot(r.x, r.z) || 1, t = 140; return { x: o.x + r.x / h * t, y: -(o.z + r.z / h * t) }; }
    const t = -o.y / r.y; return { x: o.x + r.x * t, y: -(o.z + r.z * t) };
  };
  unprojY = function (px, py, Y) {
    if (!R3.ready) return { x: 34, z: 1 };
    const r = rayOf(px, py), o = CAM.position; if (Math.abs(r.z) < 1e-4) return null; const t = (-Y - o.z) / r.z; if (t <= 0) return null;
    return { x: o.x + r.x * t, z: o.y + r.y * t };
  };
  const _camBasis = camBasis;
  camBasis = function () {
    _camBasis();
    if (!R3.ready && CV.W) { try { build(); } catch (e) { R3.ok = false; console.warn('3B kapandı', e); return; } }
    if (!R3.ready) return;
    if (!CAM.__init || CS.S !== S) { CAM.aspect = CV.W / CV.H; CAM.updateProjectionMatrix(); if (S) { const t = camTarget(S); CS.pos.copy(t.p); CS.look.copy(t.l); CS.fov = t.fov; CAM.position.copy(CS.pos); CAM.lookAt(CS.look); CAM.updateMatrixWorld(); } CAM.__init = 1; }
    const f = S ? (S.car || S.me || S.ball) : { x: 34, y: 80 }, pv = P3(f.x, f.y, 0);
    PR = { cx: f.x, cy: f.y, sc: cl(pv.s || 12, 6, 18) };
  };
  /* 3B önce çizilir, sonra 2B göstergeler üstüne */
  const _ds17 = drawScene;
  drawScene = function () {
    if (R3.ok && S) { try { if (!R3.ready) camBasis(); if (R3.ready) render3D(); } catch (e) { console.warn('3B çizim hatası', e); } }
    return _ds17.apply(this, arguments);
  };
  const _dp17 = drawPitch;
  drawPitch = function (x, W, H) {
    if (!R3.ready) return _dp17.apply(this, arguments);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.restore();
  };
  const _dg17 = drawGoal; drawGoal = function () { if (!R3.ready) return _dg17.apply(this, arguments); };
  const _db17 = drawBall; drawBall = function () { if (!R3.ready) return _db17.apply(this, arguments); };
  if (typeof drawStadium === 'function') { const _dst = drawStadium; drawStadium = function () { if (!R3.ready) return _dst.apply(this, arguments); }; }
  const _dpl17 = drawPl;
  drawPl = function (x, p) {
    if (!R3.ready) return _dpl17.apply(this, arguments);
    const s = S; if (!p.me || s.cel || (s.rp && s.rp.t >= 0)) return;
    /* senin oyuncunun üstünde küçük işaret */
    const v = P3(p.x, p.y, 2.2 * PSCALE); if (v.X < -50) return; const bob = Math.sin(performance.now() / 220) * 2;
    x.save(); x.fillStyle = '#ffe34d'; x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(v.X - 7, v.Y - 12 + bob); x.lineTo(v.X + 7, v.Y - 12 + bob); x.lineTo(v.X, v.Y - 3 + bob); x.closePath(); x.fill(); x.stroke();
    x.font = '800 11px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'bottom'; x.lineWidth = 3; x.strokeText(T('SEN'), v.X, v.Y - 14 + bob); x.fillStyle = '#fff'; x.fillText(T('SEN'), v.X, v.Y - 14 + bob); x.restore();
  };

  /* TOPA BAS ekranı: gökyüzü yerine 3B sahnenin üstünde karartılmış perde (maçtan kopmazsın) */
  const _dtap17 = drawTap;
  drawTap = function (x, W, H) {
    if (!R3.ready) return _dtap17.apply(this, arguments);
    const tp = S.tp; if (!tp) return; const b = tpBall(S.t), R = tpR();
    const vg = x.createRadialGradient(W / 2, H * .5, R * .6, W / 2, H * .5, W * .95); vg.addColorStop(0, 'rgba(6,12,22,.45)'); vg.addColorStop(1, 'rgba(4,8,16,.82)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(b.x, b.y + R * 1.15, R * .75, R * .16, 0, 0, 7); x.fill();
    drawFancyBall(x, b.x, b.y, R, b.rot);
    if (!tp.hit) {
      const pu = (Math.sin(performance.now() / 170) + 1) / 2;
      x.strokeStyle = `rgba(255,227,77,${.55 + pu * .35})`; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, R + 6 + pu * 4, 0, 7); x.stroke();
      x.strokeStyle = 'rgba(255,138,30,.9)'; x.lineWidth = 2; x.beginPath(); x.arc(b.x, b.y, R * .3, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,138,30,.9)'; x.beginPath(); x.arc(b.x, b.y, 3, 0, 7); x.fill();
      x.setLineDash([4, 5]); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(b.x - R, b.y); x.lineTo(b.x + R, b.y); x.moveTo(b.x, b.y - R); x.lineTo(b.x, b.y + R); x.stroke(); x.setLineDash([]);
      x.font = '700 11px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const lab = (t, X, Y) => { const w = x.measureText(t).width + 10; x.fillStyle = 'rgba(0,0,0,.55)'; rr(x, X - w / 2, Y - 8, w, 16, 8); x.fill(); x.fillStyle = '#fff'; x.fillText(t, X, Y); };
      lab(T('⬇️ ALÇAK'), b.x, b.y - R - 20); lab(T('⬆️ HAVALI'), b.x, b.y + R + 20); lab(T('↪️ FALSO'), b.x - R - 34, b.y); lab(T('FALSO ↩️'), b.x + R + 34, b.y);
    }
    if (tp.hit && tp.hit.x > -50) { const k = (S.t - tp.hit.t) / .55; x.fillStyle = '#ff8a1e'; star(x, tp.hit.x, tp.hit.y, 10 + k * 26); x.fillStyle = '#fff'; star(x, tp.hit.x, tp.hit.y, 5 + k * 12); }
    x.fillStyle = '#fff'; x.font = '800 22px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'top'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4;
    x.fillText(T(tp.k === 'shot' ? '⚽ TOPA BAS!' : '👟 TOPA BAS!'), W / 2, 12); x.shadowBlur = 0;
    x.font = '600 12px "Barlow",sans-serif'; x.textBaseline = 'bottom'; x.fillText(T('Ortası = sert ve isabetli · Kenara gittikçe etki artar'), W / 2, H - 10); x.textAlign = 'left';
    if (!tp.hit) { const f = cl(1 - (S.t - tp.t0) / tp.dur, 0, 1); x.fillStyle = 'rgba(0,0,0,.35)'; rr(x, W * .2, 44, W * .6, 6, 3); x.fill(); x.fillStyle = f > .3 ? '#ffe34d' : '#ff6b5b'; rr(x, W * .2, 44, W * .6 * f, 6, 3); x.fill(); }
  };

  /* şut kaleye yaklaşırken kısa ağır çekim (heyecan anı) */
  const _st17 = step;
  step = function (dt) {
    const s = S;
    if (R3.ready && s && s.phase === 'run' && s.run && s.run.k === 'shot' && !(s.rp && s.rp.t >= 0)) { const dg = GY - s.ball.y; if (dg < 6.5 && dg > -1.5) dt *= .5; }
    const r = _st17.call(this, dt);
    /* pas hedefte duruyorsa top alıcıya doğru yuvarlanır (top yerde ölü beklemez) */
    const s2 = S; if (s2 && s2.phase === 'anim' && s2.run && s2.run.waited && s2.run.to && !s2.ball.owner) { const b = s2.ball, to = s2.run.to, dx = to.x - b.x, dy = to.y - b.y, L = Math.hypot(dx, dy); if (L > .7) { const st = Math.min(L - .7, 2.4 * dt); b.x += dx / L * st; b.y += dy / L * st; } }
    return r;
  };
}
