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
    tp.dir = Math.random() < .5 ? 1 : -1; tp.dur = tp.mode === 'still' ? 6 : (tp.mode === 'roll' ? 3.4 : 3.6) * tpSkill() * tpMods().d / Math.pow(s.df || 1, .5); s.msg = tp.mode === 'still' ? 'Top yerinde. Acele etme, iyi yerinden vur.' : tp.mode === 'roll' ? 'Top yuvarlanıyor! Ortaya geldiğinde vurursan tam zamanında: daha isabetli.' : 'Top zıplıyor! Yere değdiği an vurursan yarım vole: daha sert.'; try { drawUIControls(); } catch (e) { } return tp.mode; };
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
    const tt = Math.max(0, t - tp.t0);
    if (m === 'roll') {
      /* gerçekçi yuvarlanma: sürtünmeyle yavaşlar (hızlı başlar, yavaşlayarak öbür tarafa varır) */
      const k = .55, D = W - R, v0 = D * k / (1 - Math.exp(-k * tp.dur)), d = v0 * (1 - Math.exp(-k * tt)) / k;
      const x0 = tp.dir > 0 ? R * .5 : W - R * .5; return { x: x0 + tp.dir * d, y: gy - R, u, rot: tp.dir * d / R };
    }
    /* zıplayan top: yerçekimi + her sekmede enerji kaybı (sekme katsayısı 0.6) */
    const h0 = H * .34, tf = .62, g = 2 * h0 / (tf * tf), e = .6;
    let hgt = 0;
    if (tt < tf) hgt = h0 - .5 * g * tt * tt;
    else { let t2 = tt - tf, v = e * g * tf; while (v > 4) { const air = 2 * v / g; if (t2 < air) { hgt = v * t2 - .5 * g * t2 * t2; break; } t2 -= air; v *= e; } }
    const xd = W * .14 * (1 - Math.exp(-.5 * tt));
    return { x: W * .5 - tp.dir * W * .07 + tp.dir * xd, y: gy - R - Math.max(0, hgt), u, rot: tp.dir * xd / R };
  };
  drawTap = function (x, W, H) {
    const s = S, tp = s.tp; if (!tp) return; let b = tp.hit && tp.hitB ? tp.hitB : tpBall(s.t), R = tpR(); const gy = H * .78, R0 = R;
    /* vurulan top ekrandan uçup gider (vuruşun yönü ve gücüyle): havalıda yukarı, falsoda yana kıvrılarak */
    if (tp.hit && tp.hitB) { const k = cl((s.t - tp.hit.t) / .5, 0, 1), e = 1 - Math.pow(1 - k, 2), q = tp.hit.q || .5;
      b = { x: tp.hitB.x - (tp.hit.ox || 0) * W * .35 * e + (tp.hit.ox || 0) * W * .5 * e * e, y: tp.hitB.y - e * H * (.35 + Math.max(0, tp.hit.oy || 0) * .45) * (.6 + q * .5), rot: tp.hitB.rot + e * 14 * (tp.hit.ox || .3) };
      R = R0 * (1 - e * .75); }
    /* yakından çim */
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f8f2a'); g.addColorStop(1, '#45b53b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; x.fillRect(0, H * (i / 7), W, H / 7); }
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(0, gy + R0 * .25, W, 3);
    /* gölge */
    const hz = Math.max(0, gy - R0 - b.y), shs = Math.max(.15, 1 - hz / (H * .5));
    x.fillStyle = `rgba(0,0,0,${.32 * shs})`; x.beginPath(); x.ellipse(b.x, gy + R0 * .05, R0 * .85 * shs, R0 * .2 * shs, 0, 0, 7); x.fill();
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
    const had = tp && !tp.hit, hb = had ? tpBall(s.t) : null, r = _tb18.apply(this, arguments);
    if (had && tp.hit) { tp.hitB = hb; try { sfx('kick', .5 + (tp.hit.q || .5) * .9); } catch (e) { } }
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
  tapTick = function (dt) { const s = S, tp = s.tp; if (tp) { tpMode(); if (!tp.hit && tp.mode === 'bounce') { const b = tpBall(s.t), low = (CV.H * .78 - tpR()) - b.y < 2; if (low && !tp.lowNow) { try { sfx('touch'); } catch (e) { } } tp.lowNow = low; } } return _tt18.apply(this, arguments); };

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
    if (!el.querySelector('.coachr')) { const cr = document.createElement('div'); cr.className = 'setr coachr'; cr.innerHTML = `<span class="seti">📘</span><span class="setn"><b>${T('Maç rehberi')}</b><small>${T('Kontrolleri maçta adım adım yeniden göster')}</small></span><button class="chip" onclick="coachReset18()">${T('Baştan göster')}</button>`; row.after(cr); }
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

/* ============================================================
   ÖĞRETİCİ (v6.6) — kullanıcı isteği: "toplu mesaj değil, satır satır ekranda açarak"
   1) Ana öğretici: her sayfada satırlar tek tek açılır (dokun → sonraki satır).
      Kontrol sayfaları yeni (New Star Soccer) kontrole göre yeniden yazıldı.
   2) Maçta canlı rehber: ilk pozisyonlarda ekranda tek satır görev çıkar,
      sen o hareketi yapınca bir sonraki satır açılır (el işaretiyle gösterir).
   ============================================================ */
{
  const pg = (e, t, b) => ({ e, t, b });
  const rep = (k, p) => { const i = TUT.findIndex(x => x.t.includes(k)); if (i >= 0) TUT[i] = p; };
  rep('Pas ve şut', pg('🏹', '6 · Pas ve şut: geriye çek', ['Top sende olunca oyun durur.', 'Topa dokun ve parmağını GERİYE çek, tıpkı bir sapan gibi.', 'Ok ters yöne, topun gideceği yere uzanır.', 'Az çekersen yumuşak, çok çekersen sert gider. Ok kırmızıysa fazla serttir.', 'Ok arkadaşında biterse PAS, kalede biterse ŞUT olur.', 'Kısa dokunursan topla sürersin.']));
  rep('Topa bas', pg('🎯', '7 · Topa vur', ['Bıraktığın an top yakından görünür.', 'Topun ORTASINA basarsan güçlü ve isabetli vurursun.', 'ALTINA basarsan top havalanır.', 'YANINA basarsan falso alır.', 'Topu kaçırırsan ya da geç kalırsan vuruş zayıf olur.']));
  rep('Riskleri oku', pg('⏱️', '8 · Üç çeşit top', ['DURAN TOP (serbest vuruş, penaltı): acele etme, iyi yerinden vur.', 'YUVARLANAN TOP: yavaşlayarak geçer. Ortaya geldiğinde vurursan 🎯 tam zamanında.', 'ZIPLAYAN TOP: sekerek düşer. Yere değdiği an vurursan ⚡ yarım vole: daha sert.']));
  rep('koşu göster', pg('💪', '9 · Vuruşu neler etkiler?', ['Şut ve pas yeteneğin yüksekse top büyük görünür ve yavaş geçer.', 'Yorgunsan top hızlanır ve küçülür.', 'Formdaysan top büyür, özgüvenin düşükse küçülür.', 'Yağmurda top kayar, rüzgâr havalı vuruşları saptırır.', 'Maç sonunda vuruş karnen çıkar ve puanını etkiler.']));
  /* satır satır açılan öğretici */
  let TUTL = 1;
  tutDraw = function () {
    const el = document.getElementById('tut'); if (!el) return; const s = TUT[TUTI], last = TUTI === TUT.length - 1, n = s.b.length, all = TUTL >= n;
    el.hidden = false;
    el.innerHTML = `<div class="tutc card" onclick="if(event.target.closest('button'))return; tutNext18()"><div class="tutt"><span class="eyebrow">${T('Öğretici')} · ${TUTI + 1}/${TUT.length}</span><button class="lnk" onclick="tutEnd(1)">${T('Öğreticiyi geç ✕')}</button></div>
    <div class="tute">${s.e}</div><h2>${esc(T(s.t))}</h2><ul class="tutb">${s.b.slice(0, TUTL).map((x, i) => `<li class="${i === TUTL - 1 ? 'tutnew' : ''}">${esc(T(x))}</li>`).join('')}</ul>
    ${all ? '' : `<div class="m dim" style="text-align:center">${T('Devamı için dokun')} · ${TUTL}/${n}</div>`}
    <div class="tutd">${TUT.map((_, i) => `<i class="${i === TUTI ? 'on' : i < TUTI ? 'done' : ''}"></i>`).join('')}</div>
    <div class="actions">${TUTI ? `<button class="btn ghost" onclick="tutBack18()">${T('← Geri')}</button>` : ''}<button class="btn big" style="flex:1" onclick="tutNext18()">${all ? (last ? T('Başla ⚽') : T('İleri →')) : T('Devam ▸')}</button></div></div>`;
    if (typeof i18nApply === 'function') i18nApply(el);
  };
  window.tutBack18 = () => { if (TUTI > 0) { TUTI--; TUTL = TUT[TUTI].b.length; tutDraw(); } };
  window.tutNext18 = () => { const n = TUT[TUTI].b.length; if (TUTL < n) { TUTL++; tutDraw(); return; } if (TUTI === TUT.length - 1) return tutEnd(0); TUTI++; TUTL = 1; tutDraw(); };
  tutOpen = function (i) { TUTI = i || 0; TUTL = 1; let el = document.getElementById('tut'); if (!el) { el = document.createElement('div'); el.id = 'tut'; el.className = 'tut'; document.body.appendChild(el); } tutDraw(); };
  const st = document.createElement('style'); st.textContent = '.tutnew{animation:tutIn .45s ease-out both}@keyframes tutIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'; document.head.appendChild(st);

  /* ---------- maçta canlı rehber ---------- */
  const STEPS = [
    null,
    { t: '👆 Topa dokun ve parmağını GERİYE çek', sub: 'Sapan gibi: ok ters yöne uzanır' },
    { t: '🏹 Oku arkadaşına ya da kaleye götür, BIRAK', sub: 'Az çek = yumuşak · çok çek = sert' },
    { t: '⚽ Topun ORTASINA bas!', sub: 'Ortası = güç ve isabet' },
    { t: '👍 Harika! Altına basarsan havalı, yanına basarsan falso', sub: '' },
    { t: '👆 Kısa dokunursan topla sürersin', sub: 'Gitmek istediğin yere bir kez dokun' },
  ];
  const coach = () => { const A = acct(); return A.coach18 || 0; };
  const setC = v => { const A = acct(); A.coach18 = v; A.tutMatch = 1; acctSave(); if (S) S.c18t = S.t; };
  const _ss18 = sceneStart;
  sceneStart = function () {
    const A = acct(); if (!A.coach18) { A.coach18 = 1; A.tutMatch = 1; acctSave(); } /* eski toplu pencere yerine canlı rehber */
    return _ss18.apply(this, arguments);
  };
  const advance = () => {
    const s = S, c = coach(); if (!s || c < 1 || c > 5 || s.mode !== 'atk') return;
    if (c === 1 && s.stick && s.stick.e) setC(2);
    else if (c === 2 && s.phase === 'tap') setC(3);
    else if (c === 3 && s.tp && s.tp.hit) setC(4);
    else if (c === 4 && s.c18t != null && s.t - s.c18t > 3 && s.phase === 'draw') setC(5);
    else if (c === 5 && s.c18t != null && (s.t - s.c18t > 6 || (s.phase === 'run' && s.run && s.run.k === 'drib'))) setC(6);
  };
  const panel = (x, W, y, st, k) => {
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 15px "Barlow Condensed",sans-serif'; const t1 = T(st.t), t2 = st.sub ? T(st.sub) : '';
    const w = Math.min(W - 16, Math.max(x.measureText(t1).width, t2 ? (x.font = '600 11px "Barlow",sans-serif', x.measureText(t2).width) : 0) + 28), h = t2 ? 46 : 32;
    x.globalAlpha = k; x.fillStyle = 'rgba(8,14,24,.82)'; rr(x, W / 2 - w / 2, y, w, h, 12); x.fill(); x.strokeStyle = '#ffe34d'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#ffe34d'; x.font = '800 15px "Barlow Condensed",sans-serif'; x.fillText(t1, W / 2, y + (t2 ? 16 : h / 2));
    if (t2) { x.fillStyle = '#fff'; x.font = '600 11px "Barlow",sans-serif'; x.fillText(t2, W / 2, y + 33); }
    x.restore();
  };
  const _ds18c = drawScene;
  drawScene = function () {
    const r = _ds18c.apply(this, arguments); advance();
    const s = S, c = coach(); if (!s || c < 1 || c > 5 || s.mode !== 'atk' || s.phase === 'tap' || s.phase === 'done' || s.cel || (s.rp && s.rp.t >= 0)) return r;
    if ((c === 1 || c === 2 || c === 5) && s.phase !== 'draw') return r;
    const cv = $('cv'), x = cv && cv.getContext('2d'); if (!x) return r; const W = CV.W, H = CV.H, dp = cv.width / W || 1;
    x.save(); x.setTransform(dp, 0, 0, dp, 0, 0);
    const k = cl((s.t - (s.c18t || 0)) / .35, 0, 1);
    panel(x, W, 70, STEPS[c], k);
    /* el işaretiyle gösterim */
    const car = s.car || s.me; if (car && (c === 1 || c === 5)) {
      const p = P3(car.x, car.y, 0), u = (performance.now() / 1300) % 1;
      if (c === 1) { const dy = 70 * Math.min(1, u * 1.6); x.globalAlpha = .55; x.strokeStyle = '#ffe34d'; x.lineWidth = 3; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(p.X, p.Y); x.lineTo(p.X, p.Y - dy * 1.8); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; x.font = '28px sans-serif'; x.textAlign = 'center'; x.fillText('👆', p.X + 6, p.Y + 22 + dy); }
      else { const pulse = (Math.sin(performance.now() / 200) + 1) / 2; x.strokeStyle = `rgba(255,227,77,${.4 + pulse * .5})`; x.lineWidth = 3; x.beginPath(); x.arc(p.X, p.Y - 46, 12 + pulse * 6, 0, 7); x.stroke(); x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText('👆', p.X + 4, p.Y - 26); }
    }
    x.restore(); return r;
  };
  /* vuruş ekranında rehber: topun ortasında yanıp sönen hedef */
  const _dt18c = drawTap;
  drawTap = function (x, W, H) {
    const r = _dt18c.apply(this, arguments), s = S; advance(); if (coach() !== 3 || !s.tp || s.tp.hit) return r;
    const b = tpBall(s.t), R = tpR(), pulse = (Math.sin(performance.now() / 160) + 1) / 2;
    x.save(); x.strokeStyle = `rgba(255,227,77,${.5 + pulse * .5})`; x.lineWidth = 4; x.beginPath(); x.arc(b.x, b.y, R * .25 + pulse * 6, 0, 7); x.stroke(); x.restore();
    panel(x, W, 100, STEPS[3], 1); return r;
  };
  /* ayarlardan rehberi baştan izleyebilme */
  window.coachReset18 = () => { const A = acct(); A.coach18 = 1; acctSave(); toast(T('Maç rehberi bir sonraki pozisyonda baştan açılacak')); };
}
