/* ============================================================
   MİRAS FC — NEW STAR SOCCER KONTROLÜ (v6.0)
   Kullanıcı isteği: "New Star Soccer'ın birebir aynısı".
   NSS'deki gibi:
   1) Yukarıdan 2B saha. Topa dokun, parmağını GERİYE çek (sapan gibi):
      ok ters yöne, topun gideceği yere uzar; ne kadar çekersen o kadar sert.
   2) Bıraktığında VURUŞ EKRANI açılır: top yakından görünür.
      - Duran top (serbest vuruş, penaltı): top yerinde durur.
      - Yerden gelen top: top yandan yuvarlanarak geçer.
      - Havadan gelen top: top zıplar.
      Topa nereden basarsan: ortası = güç ve isabet, alt = havalı,
      üst = yerden, sağ/sol = falso. Bu ekran her vuruşta (pas da) açılır.
   3) Rüzgâr göstergesi geri geldi (NSS'de rüzgâr var).
   4) Zorluk: Ayarlar'da seçilir — "Takım gücüne göre" (varsayılan,
      rakip güçlüyse zor) ya da sabit Kolay / Normal / Zor.
   Akış: pas hedefte top ölü beklemez, alıcıya yuvarlanır; havadan düşen top seker.
   ============================================================ */
{
  /* arkadaşa koşu komutu yok (NSS'de sadece kendi oyuncunu oynarsın) */
  runCmds = function () { return 0; };
  /* her vuruş vuruş ekranına gider (kısa pas dahil) */
  if (typeof CAM44 !== 'undefined') CAM44.longTap = 0;

  /* ---------- 1) sapan kontrolü: geriye çek, ok ileri uzar ---------- */
  const GAIN = 1.15; window.NSS_PULL = GAIN;
  const _mv18 = v5Move;
  v5Move = function (px, py) {
    const s = S, sk = s && s.stick; if (!sk || s.phase !== 'draw') return _mv18.apply(this, arguments);
    const dx = px - sk.p0[0], dy = py - sk.p0[1];
    sk.real = [px, py];
    if (Math.hypot(dx, dy) < 12) return _mv18.call(this, sk.p0[0], sk.p0[1]);
    return _mv18.call(this, sk.p0[0] - dx * GAIN, sk.p0[1] - dy * GAIN);
  };
  const _up18 = v5Up;
  v5Up = function () {
    const s = S, sk = s && s.stick;
    /* gerçek parmak hareketi küçükse dokunma sayılır (top sür) */
    if (sk && sk.real && Math.hypot(sk.real[0] - sk.p0[0], sk.real[1] - sk.p0[1]) < 12) { sk.cur = sk.p0.slice(); sk.e = null; }
    return _up18.apply(this, arguments);
  };

  /* ---------- 2) vuruş ekranı (NSS) ---------- */
  const tpMode = () => { const s = S, tp = s.tp; if (tp.mode) return tp.mode;
    tp.mode = s.type === 'pen' || (s.type === 'fk' && s.dead) ? 'still' : (s.head || (s.ball.z || 0) > .6 || Math.random() < .3) ? 'bounce' : 'roll';
    tp.dir = Math.random() < .5 ? 1 : -1; tp.dur = tp.mode === 'still' ? 6 : 2.4 * tpSkill() * tpMods().d / Math.pow(s.df || 1, .5); s.msg = tp.mode === 'still' ? 'Top yerinde. Acele etme, iyi yerinden vur.' : tp.mode === 'roll' ? 'Top yuvarlanıyor! Ortaya geldiğinde vurursan tam zamanında: daha isabetli.' : 'Top zıplıyor! Yere değdiği an vurursan yarım vole: daha sert.'; try { drawUIControls(); } catch (e) { } return tp.mode; };
  /* oyuncunun yeteneği vuruş ekranını etkiler (NSS'deki gibi): iyi şutçuda/pasörde top
     daha büyük görünür ve daha yavaş geçer; zayıf oyuncuda küçük ve hızlı */
  const tpSkill = () => { const s = S, tp = s && s.tp, me = s && (s.car === s.me || !s.car); if (!tp) return 1; const sk = me ? st(s.head ? 'fiz' : tp.k === 'shot' ? 'sut' : 'pas') : ((s.car && s.car.r) || 70); return cl(1 + (sk - 70) / 110, .78, 1.25); };
  /* yorgunluk, form ve zemin de vuruş ekranını etkiler (NSS'deki enerji/özgüven gibi) */
  const tpMods = () => {
    const s = S, tp = s && s.tp; if (!tp) return { d: 1, r: 1, tags: [] }; if (tp.mods) return tp.mods;
    const me = s.car === s.me || !s.car, fat = me && s.fat ? cl(s.fat.us || 0, 0, 1) : 0, md = me && typeof mood === 'function' ? cl(mood(), -.15, .15) : 0, wx = String(s.wx || '');
    let d = 1 - fat * .35, r = 1 - fat * .15; const tags = [];
    if (fat > .35) tags.push(T('🔋 Yorgunsun: top hızlı geçer'));
    d *= 1 + md * 1.6; r *= 1 + md * 1.2; if (md > .05) tags.push(T('💪 Formdasın')); else if (md < -.05) tags.push(T('😟 Özgüvenin düşük'));
    if (/yagmur/.test(wx)) { d *= .85; tags.push(T('🌧️ Islak zemin: top kayar')); } else if (/kar/.test(wx)) { d *= 1.08; r *= .94; tags.push(T('❄️ Karlı zemin')); }
    return (tp.mods = { d: cl(d, .6, 1.3), r: cl(r, .8, 1.2), tags });
  };
  tpR = function () { return Math.min(CV.W * .17, CV.H * .13) * (.88 + (tpSkill() - 1) * .6 + .12) * tpMods().r; };
  tpBall = function (t) {
    const s = S, tp = s.tp, W = CV.W, H = CV.H, R = tpR(), m = tpMode(), u = cl((t - tp.t0) / tp.dur, 0, 1.15), gy = H * .78;
    if (m === 'still') return { x: W / 2, y: gy - R, u, rot: 0 };
    if (m === 'roll') { const x0 = tp.dir > 0 ? R * .5 : W - R * .5, x1 = tp.dir > 0 ? W - R * .5 : R * .5; return { x: x0 + (x1 - x0) * Math.min(1, u), y: gy - R, u, rot: u * 9 * tp.dir }; }
    /* zıplayan top: sönümlenen sekmeler, hafifçe kayar */
    const k = Math.min(1, u) * 3.2, n = Math.floor(k), f = k - n, hgt = (H * .42) * Math.pow(.55, n) * 4 * f * (1 - f);
    return { x: W * .5 + (Math.min(1, u) - .5) * W * .3 * tp.dir, y: gy - R - hgt, u, rot: u * 4 };
  };
  drawTap = function (x, W, H) {
    const s = S, tp = s.tp; if (!tp) return; const b = tpBall(s.t), R = tpR(), gy = H * .78;
    /* yakından çim */
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f8f2a'); g.addColorStop(1, '#45b53b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; x.fillRect(0, H * (i / 7), W, H / 7); }
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(0, gy + R * .25, W, 3);
    /* gölge */
    const hz = Math.max(0, gy - R - b.y), shs = Math.max(.35, 1 - hz / (H * .5));
    x.fillStyle = `rgba(0,0,0,${.32 * shs})`; x.beginPath(); x.ellipse(b.x, gy + R * .05, R * .85 * shs, R * .2 * shs, 0, 0, 7); x.fill();
    drawFancyBall(x, b.x, b.y, R, b.rot);
    if (!tp.hit) { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(b.x - R, b.y); x.lineTo(b.x + R, b.y); x.moveTo(b.x, b.y - R); x.lineTo(b.x, b.y + R); x.stroke(); x.setLineDash([]); }
    if (tp.hit && tp.hit.x > -50) { const k = (s.t - tp.hit.t) / .55; x.fillStyle = '#ffe34d'; star(x, tp.hit.x, tp.hit.y, 9 + k * 24); x.fillStyle = '#fff'; star(x, tp.hit.x, tp.hit.y, 4 + k * 10); }
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'top'; x.font = '800 20px "Barlow Condensed",sans-serif'; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 4;
    x.fillText(T(tp.k === 'shot' ? '⚽ TOPA VUR!' : '👟 TOPA VUR!'), W / 2, 12); x.shadowBlur = 0;
    x.font = '600 12px "Barlow",sans-serif'; x.fillText(T('Ortası = güç · Altı = havalı · Yanı = falso'), W / 2, 38);
    const wd = s.wind || 0, tg = tpMods().tags.slice(); if (Math.abs(wd) > .05) tg.unshift(`🌬️ ${wd > 0 ? '→' : '←'} ${Math.round(Math.abs(wd) * 10)}`); if (tg.length) { x.font = '700 12px "Barlow Condensed",sans-serif'; x.fillText(tg.join('  ·  '), W / 2, 84); }
    if (!tp.hit && tpMode() === 'still') { const f = cl(1 - (s.t - tp.t0) / tp.dur, 0, 1); x.fillStyle = 'rgba(0,0,0,.3)'; rr(x, W * .25, H - 18, W * .5, 5, 3); x.fill(); x.fillStyle = '#ffe34d'; rr(x, W * .25, H - 18, W * .5 * f, 5, 3); x.fill(); }
    x.textAlign = 'left';
  };
  /* zıplayan topa yere değdiği an vurursan "yarım vole": daha sert ve isabetli (zamanlama ödülü) */
  const _tb18 = tapBall;
  tapBall = function (px, py) {
    const s = S, tp = s && s.tp, pre = tp && !tp.hit && tpMode() === 'bounce' ? tpBall(s.t) : null;
    const had = tp && !tp.hit, r = _tb18.apply(this, arguments);
    if (had && tp.hit && typeof M !== 'undefined' && M.my && (s.car === s.me || !s.car)) { const K = M.my.kick18 || (M.my.kick18 = { n: 0, q: 0, top: 0, vole: 0, miss: 0 }); K.n++; K.q += tp.hit.q; if (tp.hit.q >= .9) K.top++; if (tp.hit.q < .3) K.miss++; tp.k18 = K; }
    /* yuvarlanan topa ekranın ortasındayken vurursan "tam zamanında": biraz daha isabetli */
    if (had && tp.hit && tp.hit.q > .45 && tpMode() === 'roll') { const bb = tpBall(tp.hit.t); if (Math.abs(bb.x - CV.W / 2) < CV.W * .14) { tp.hit.q = Math.min(1, tp.hit.q + .04); flash(T('🎯 TAM ZAMANINDA!') + ' ' + (tp.hit.q > .9 ? T('✨ TAM ORTASI') : T('👍 İYİ VURUŞ'))); } }
    if (pre && tp.hit && tp.hit.q > .45) {
      const gy = CV.H * .78, R = tpR(), hz = (gy - R) - pre.y;
      if (hz < R * .55) { tp.hit.q = Math.min(1, tp.hit.q + .07); if (tp.k18) tp.k18.vole++; flash(T('⚡ YARIM VOLE!') + ' ' + (tp.hit.q > .9 ? T('✨ TAM ORTASI') : T('👍 İYİ VURUŞ'))); }
    }
    return r;
  };
  const _tt18 = tapTick;
  tapTick = function (dt) { const s = S, tp = s.tp; if (tp) tpMode(); return _tt18.apply(this, arguments); };

  /* rüzgâr şutu da etkiler: havalı vuruşta daha çok (NSS'deki gibi nişan alırken hesaba kat) */
  const _lp18 = launchPath;
  launchPath = function (P, ev, q, oy, ox) {
    const s = S, w = (s && s.wind) || 0;
    if (s && ev && ev.k === 'shot' && Math.abs(w) > .05 && P && P.length >= 2 && !(s.type === 'pen')) {
      P = P.slice(); const e = P[P.length - 1], D = Math.hypot(e.x - P[0].x, e.y - P[0].y); P[P.length - 1] = { x: e.x + w * D * ((oy || 0) > .25 ? .07 : .025), y: e.y };
    }
    return _lp18.call(this, P, ev, q, oy, ox);
  };
  /* ---------- 3) açıklamalar ---------- */
  drawHint = function () {
    const s = S; if (!s) return '';
    if (s.type === 'pen') return T('🎯 Penaltı: topa dokun, GERİYE çek (ok kaleye uzanır), bırak. Sonra topa vur.');
    if (s.type === 'fk' && s.dead) return T('🎯 Serbest vuruş: topa dokun, GERİYE çek, bırak. Sonra topa vur: altı havalı, yanı falso.');
    return T('🏹 Topa dokun ve GERİYE çek, bırak: pas ya da şut · 👆 Kısa dokun: top sür');
  };
  const _ctl18 = ctlHTML;
  ctlHTML = function () { return String(_ctl18.apply(this, arguments)).replace(/<div class="v5leg">[\s\S]*?<\/div>/, ''); };
  if (typeof TUTM !== 'undefined' && Array.isArray(TUTM)) TUTM.splice(0, TUTM.length,
    '🏹 Topa dokun ve parmağını GERİYE çek (sapan gibi): ok topun gideceği yeri gösterir.',
    '📏 Az çek = yumuşak · çok çek = sert. Ok arkadaşta biterse pas, kalede biterse şut.',
    '⚽ Bırakınca top yakından görünür: TOPA VUR. Ortası = güç, altı = havalı, yanı = falso.',
    '👆 Top sürmek için kısa DOKUN.');

  /* ---------- 4) zorluk ayarı ---------- */
  if (typeof SET_DEF !== 'undefined') SET_DEF.dmode = 0;
  const _mk18 = mkScene;
  mkScene = function () {
    const r = _mk18.apply(this, arguments), s = S;
    try { if (s) { const dm = +setOf('dmode') || 0; if (dm > 0) s.df = dm; else { const diff = (M.T.th.s || 70) - (M.T.us.s || 70); s.df = cl(1 + diff / 24, .78, 1.6); } } } catch (e) { }
    return r;
  };
  const _so18 = setOpen;
  setOpen = function () {
    const r = _so18.apply(this, arguments), el = document.getElementById('setp'); if (!el) return r;
    const row = [...el.querySelectorAll('.setr')].find(n => /Zorluk|Difficulty/.test(n.textContent)); if (!row) return r;
    const v = +setOf('dmode') || 0, opts = [{ v: 0, l: T('Takım gücüne göre') }, { v: .82, l: T('Kolay') }, { v: 1, l: T('Normal') }, { v: 1.25, l: T('Zor') }];
    row.style.opacity = 1; row.style.flexWrap = 'wrap';
    row.innerHTML = `<span class="seti">🎯</span><span class="setn"><b>${T('Zorluk')}</b><small>${T(v ? 'Sabit zorluk: rakibin gücü fark etmez' : 'Rakip takım ne kadar güçlüyse maç o kadar zor')}</small></span><span class="langs" style="flex-wrap:wrap;width:100%;margin-top:6px">${opts.map(o => `<button class="chip ${Math.abs(v - o.v) < .001 ? 'on' : ''}" onclick="setPut('dmode',${o.v});setOpen()">${o.l}</button>`).join('')}</span>`;
    return r;
  };

  /* ---------- 5) akış ---------- */
  const _st18 = step;
  step = function (dt) {
    const s = S, zb = s && s.ball ? (s.ball.z || 0) : 0;
    const r = _st18.call(this, dt), s2 = S;
    if (s2 && s2 === s && s2.ball) {
      const z = s2.ball.z || 0; if (zb > .9 && z < .05) s2.ball.hop = { t: s2.t, h: Math.min(1.1, zb * .35 + .25) };
      if (s2.phase === 'anim' && s2.run && s2.run.waited && s2.run.to) { const b = s2.ball, to = s2.run.to, dx = to.x - b.x, dy = to.y - b.y, L = Math.hypot(dx, dy); if (L > .7) { const k = Math.min(L - .7, 2.6 * dt); b.x += dx / L * k; b.y += dy / L * k; b.rot = (b.rot || 0) + k * 2; } }
    }
    return r;
  };
  const _db18 = drawBall;
  drawBall = function () {
    const s = S, B = s && s.ball, h = B && B.hop; if (!h) return _db18.apply(this, arguments);
    const u = (s.t - h.t) / .7; if (u > 1 || u < 0) { B.hop = null; return _db18.apply(this, arguments); }
    const z0 = B.z; B.z = (z0 || 0) + h.h * (u < .6 ? Math.sin(u / .6 * Math.PI) : .35 * Math.sin((u - .6) / .4 * Math.PI));
    try { return _db18.apply(this, arguments); } finally { B.z = z0; }
  };
}

/* maç raporunda vuruş karnesi */
function kickRep18() {
  const K = typeof M !== 'undefined' && M.my && M.my.kick18; if (!K || !K.n) return '';
  const avg = Math.round(K.q / K.n * 100), g = avg >= 85 ? ['A', '#7cfc8a'] : avg >= 72 ? ['B', '#c8f56a'] : avg >= 60 ? ['C', '#ffe34d'] : ['D', '#ff8a80'];
  const eff = K.n >= 2 ? Math.max(-.4, Math.min(.4, (K.q / K.n - .72) * 2)) : 0;
  return `<div class="m" style="margin-top:8px"><b>${T('Vuruş karnesi')}</b> <span style="display:inline-block;min-width:22px;text-align:center;border-radius:6px;padding:0 6px;background:${g[1]};color:#111;font-weight:800">${g[0]}</span><br>${T('Vuruş')}: ${K.n} · ${T('Ortalama isabet')}: %${avg} · ✨ ${T('Tam ortası')}: ${K.top}${K.vole ? ` · ⚡ ${T('Yarım vole')}: ${K.vole}` : ''}${K.miss ? ` · 😅 ${T('Iska/geç')}: ${K.miss}` : ''}${Math.abs(eff) >= .05 ? `<br>${T('Puanına etkisi')}: ${eff > 0 ? '+' : ''}${eff.toFixed(1)}` : ''}</div>`;
}
