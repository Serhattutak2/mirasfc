/* ============================================================
   MİRAS FC — v5.2 · Oyun içi geliştirmeler
   1) Gözlemci tribünde: her sezon 3 büyük kulüp seni izler; iyi oyun ilgiyi
      artırır, ilgi yüksekse transfer döneminde teklif gelir.
   2) Sezon hedefleri (3 hedef, ilerleme çubuğu, ödül).
   3) Günlük 3 görev (hesap düzeyinde, jeton ödülü).
   4) Kupa maçlarında seri penaltılar: ilk penaltıyı sen atarsın.
   5) Son dakika dramı: 85'+ ve skor yakınsa sahne kırmızı nabız atar,
      gol fazladan puan ve ün getirir.
   6) Maçın en iyi anları (gol tekrarları) ve Maçın Adamı kartı.
   7) Haftalık özel antrenman mini oyunu (maç vuruş ekranıyla).
   8) Basın toplantısı (büyük maçlardan sonra).
   9) Soyunma odası olayları (kaptanlık, kavga, genç oyuncu, yıldız).
  10) Kilometre taşları (gol/maç sayıları, ilk hat-trick, ilk Avrupa golü…).
  11) Paylaşılabilir oyuncu kartı.
   ============================================================ */
(function () {
  const tot = k => (g.seasons || []).reduce((s, x) => s + (x[k] || 0), 0) + ((g.ss && g.ss[k]) || 0);
  const live = () => g && (g.phase === 'pro') && g.club;
  const dayKey = () => today();

  /* ======================= 1) GÖZLEMCİLER ======================= */
  function pickScouts() {
    if (!live()) return; const my = club(g.club.id); if (!my) return;
    const pool = Object.values(g.w).flat(2).filter(c => c.id !== my.id && c.s >= my.s + 3 && c.s >= 72).sort(() => Math.random() - .5);
    const L0 = pool.slice(0, 3).map(c => ({ id: c.id, i: R(5, 15) }));
    g.scw = { s: g.season, L: L0 };
  }
  const scw = () => { if (!live()) return null; if (!g.scw || g.scw.s !== g.season) pickScouts(); return g.scw; };
  window.scoutWallHTML = function () {
    if (!g || !g.scw || !g.scw.L) return ''; const L0 = g.scw.L.filter(x => club(x.id)).sort((a, b) => b.i - a.i);
    if (!L0.length) return '';
    return `<div class="sc20w"><div class="eyebrow gold">🔭 Seni izleyen kulüpler</div>${L0.map(x => `<div class="sc20r"><span>${clubKit(x.id)}<b data-notr>${esc(clubName(club(x.id).n))}</b></span><span class="m">${T('ilgi')} %${Math.round(x.i)}</span></div>`).join('')}</div>`;
  };
  function scoutCard() {
    const S0 = scw(); if (!S0 || !S0.L.length) return '';
    const L0 = S0.L.filter(x => club(x.id));
    return `<div class="card scw20"><div class="eyebrow gold">🔭 Seni izleyen kulüpler</div><p class="m">Gözlemciler bazı maçlarında tribünde olacak. İyi oyna, ilgi artsın; ilgi %50'yi geçerse transfer döneminde kapını çalarlar.</p>
    ${L0.map(x => `<div class="prow"><span>${clubKit(x.id)}<span data-notr>${esc(clubName(club(x.id).n))}</span></span>${bar(x.i, 100)}<b>%${Math.round(x.i)}</b></div>`).join('')}</div>`;
  }
  const _pm = playMatch;
  playMatch = function () {
    const r = _pm.apply(this, arguments);
    try { const S0 = scw(); if (M && M.plays && S0 && S0.L.length && !M.info.nt && Math.random() < .35) { const x = P(S0.L); if (club(x.id)) { M.info.scout20 = x.id; M.feed.unshift({ m: 0, t: `🔭 Tribünde ${clubName(club(x.id).n)} gözlemcisi var!`, k: 'gold' }); } } } catch (e) { }
    return r;
  };
  const _so = startOffers;
  startOffers = function (kind) {
    const r = _so.apply(this, arguments);
    try {
      if ((kind === 'win' || kind === 'free') && g && g.scw && scr === 'offers' && g.of) {
        const best = g.scw.L.filter(x => x.i >= 50 && club(x.id) && !x.got && (!g.club || g.club.id !== x.id) && !g.of.some(o => o.id === x.id)).sort((a, b) => b.i - a.i)[0];
        if (best) { const c = club(best.id); g.of.unshift({ ...mkOffer(c, clubCt(c.id), kind), scout20: 1 }); best.got = 1; L(`${clubName(c.n)} gözlemcilerinin raporundan sonra sana teklif yaptı.`); sv(); draw(); }
      }
    } catch (e) { console.error(e); }
    return r;
  };
  const _ofUI = offersUI;
  offersUI = function () {
    const h = _ofUI.apply(this, arguments); if (!g || !g.of || !g.of.some(o => o.scout20)) return h;
    const t = document.createElement('div'); t.innerHTML = h;
    g.of.forEach((o, i) => { if (!o.scout20) return; const b = t.querySelector(`[onclick^="sign(${i})"]`), c = b && b.closest('.card'); if (c && !c.querySelector('.sc20tag')) c.insertAdjacentHTML('afterbegin', `<div class="sc20tag">🔭 <span>Gözlemcileri seni izledi</span></div>`); });
    return t.innerHTML;
  };

  /* ======================= 2) SEZON HEDEFLERİ ======================= */
  function mkGoals() {
    const apps = [5, 10, 18, 26, 30][g.role] || 15, L0 = [{ k: 'ap', n: 'Maça çık', need: apps }];
    if (g.pos === 'FW') L0.push({ k: 'g', n: 'Gol at', need: Math.max(2, Math.round(apps * .42)) });
    else if (g.pos === 'MF') L0.push({ k: 'ga', n: 'Gol + asist yap', need: Math.max(2, Math.round(apps * .3)) });
    else L0.push({ k: 'st', n: 'İlk 11’de başla', need: Math.max(3, Math.round(apps * .7)) });
    L0.push({ k: 'avg', n: 'Ortalama puan', need: +(6.5 + g.role * .12).toFixed(1) });
    g.gl20 = { s: g.season, L: L0 };
  }
  const goalCur = x => { const s = g.ss || {}; return x.k === 'ga' ? (s.g || 0) + (s.a || 0) : x.k === 'avg' ? (s.ap ? +(s.rs / s.ap).toFixed(2) : 0) : (s[x.k] || 0); };
  const goalOk = x => x.k === 'avg' ? (g.ss && g.ss.ap >= 8 && goalCur(x) >= x.need) : goalCur(x) >= x.need;
  function goalCard() {
    if (!live()) return ''; if (!g.gl20 || g.gl20.s !== g.season) mkGoals();
    return `<div class="card goal20"><div class="eyebrow gold">🎯 Sezon hedeflerin</div>${g.gl20.L.map(x => { const c = goalCur(x), ok = goalOk(x); return `<div class="prow"><span>${ok ? '✅' : '▫️'} <span>${x.n}</span></span>${bar(Math.min(c, x.need), x.need)}<b data-notr>${x.k === 'avg' ? c.toFixed ? c.toFixed(2) : c : c}/${x.need}</b></div>`; }).join('')}
    <div class="m">Her hedef: +8 🪙, ün ve moral. Üçü birden: hedef primi.</div></div>`;
  }
  const _se = seasonEnd;
  seasonEnd = function () {
    let res = null;
    try { if (live() && g.gl20 && g.gl20.s === g.season) res = g.gl20.L.map(x => ({ n: x.n, ok: goalOk(x) })); } catch (e) { }
    const r = _se.apply(this, arguments);
    try {
      if (res && g.lastSeason) {
        const n = res.filter(x => x.ok).length;
        if (n) { tokAdd(n * 8); g.rep = cl(g.rep + n * 2, 0, 100); g.mor = clr(g.mor + n * 4, 0, 100); }
        if (n === 3 && g.con) money(Math.round(g.con.sal * .06), 'Sezon hedefleri primi');
        g.lastSeason.lines.push(`🎯 Sezon hedefleri: ${n}/3 tuttu${n ? ` · +${n * 8} 🪙` : ''}${n === 3 ? ' · hedef primi kazandın' : ''}.`);
        sv(); if (scr === 'season') draw();
      }
    } catch (e) { console.error(e); }
    return r;
  };

  /* ======================= 3) GÜNLÜK GÖREVLER ======================= */
  const DT_POOL = [{ k: 'mac', n: '1 maç oyna', need: 1 }, { k: 'gol', n: 'Gol ya da asist yap', need: 1 }, { k: 'galib', n: '1 maç kazan', need: 1 }, { k: 'hafta', n: '2 hafta tamamla', need: 2 }, { k: 'gunun', n: 'Günün Pozisyonu’nu oyna', need: 1 }, { k: 'antr', n: 'Özel antrenman yap', need: 1 }];
  function dt() {
    const A = acct(), d = dayKey();
    if (!A.dt20 || A.dt20.d !== d) { const n = Math.floor(Date.now() / 864e5), idx = [n % 6, (n + 2) % 6, (n + 4) % 6]; A.dt20 = { d, L: idx.map(i => ({ ...DT_POOL[i], cur: 0 })), done: 0 }; acctSave(); }
    return A.dt20;
  }
  function dtHit(k, v) {
    try {
      const D = dt(); let ch = 0; D.L.forEach(x => { if (x.k === k && x.cur < x.need) { x.cur = Math.min(x.need, x.cur + (v || 1)); ch = 1; if (x.cur >= x.need) { tokAdd(5, 'Günlük görev: ' + T(x.n)); } } });
      if (ch && !D.done && D.L.every(x => x.cur >= x.need)) { D.done = 1; tokAdd(10, 'Günün bütün görevleri'); }
      if (ch) acctSave();
    } catch (e) { }
  }
  window.dtHit20 = dtHit;
  function dtCard() {
    if (!live()) return ''; const D = dt();
    return `<div class="card dt20"><div class="row-b"><div class="eyebrow gold">📋 Günlük görevler</div><span class="tag">${D.L.filter(x => x.cur >= x.need).length}/3</span></div>${D.L.map(x => `<div class="dt20r ${x.cur >= x.need ? 'ok' : ''}"><span>${x.cur >= x.need ? '✅' : '⬜'} <span>${x.n}</span></span><b data-notr>${x.cur}/${x.need}</b></div>`).join('')}<div class="m">Her görev +5 🪙 · üçü birden +10 🪙 · her gün yenilenir</div></div>`;
  }
  const _we = weekEnd;
  weekEnd = function () { const p = g && g.phase === 'pro'; const r = _we.apply(this, arguments); if (p) dtHit('hafta'); return r; };
  if (typeof dpFinish === 'function') { const _dpf = dpFinish; dpFinish = function () { dtHit('gunun'); return _dpf.apply(this, arguments); }; }

  /* ======================= 10) KİLOMETRE TAŞLARI ======================= */
  const MS_G = [1, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500], MS_A = [1, 50, 100, 200, 300, 400, 500, 600];
  function msPush(key, t) { g.ms20 = g.ms20 || {}; if (g.ms20[key]) return; g.ms20[key] = g.season; L('🏅 ' + t); (g.msq20 = g.msq20 || []).push(t); if (M) (M.ms20 = M.ms20 || []).push(t); }

  /* ============ applyMatch: gözlemci, görevler, kilometre taşları ============ */
  const _am = applyMatch;
  applyMatch = function (e, info, res) {
    const g0 = g && g.ss ? tot('g') : 0, a0 = g && g.ss ? tot('ap') : 0;
    const r = _am.apply(this, arguments);
    try {
      const my = res && res.my; if (!my || !g) return r;
      if (my.played && !info.dp) {
        dtHit('mac'); if (my.g || my.a) dtHit('gol', 1); if (res.win) dtHit('galib');
        const S0 = g.scw && g.scw.s === g.season ? g.scw : null;
        if (S0 && !info.nt) {
          if (info.scout20) { const x = S0.L.find(y => y.id === info.scout20); if (x) x.i = cl(x.i + (my.rating - 6.4) * 14 + 3, 0, 100); }
          else if (Math.random() < .2 && S0.L.length) { const x = P(S0.L); x.i = cl(x.i + (my.rating - 6.4) * 7, 0, 100); }
        }
        const g1 = tot('g'), a1 = tot('ap');
        MS_G.forEach(n => { if (g0 < n && g1 >= n) msPush('g' + n, n === 1 ? 'Profesyonel kariyerindeki ilk golünü attın!' : `Kariyerindeki ${n}. golü attın!`); });
        MS_A.forEach(n => { if (a0 < n && a1 >= n) msPush('a' + n, n === 1 ? 'Profesyonel kariyerindeki ilk maçına çıktın!' : `Kariyerinde ${n}. maçına çıktın!`); });
        if (my.g >= 3) msPush('hat', 'Kariyerindeki ilk hat-trick!');
        if (info.eu && my.g) msPush('eu', 'Avrupa kupalarındaki ilk golün!');
        if (info.nt && !info.u21 && my.g) msPush('nt', 'Milli takım formasıyla ilk golün!');
        if (my.rating >= 9) msPush('r9', 'İlk kez 9+ maç puanı aldın!');
        if (e && e.k === 'C' && g.cup && g.cup.won) msPush('cup' + g.season, `${g.cup.n} kupasını kaldırdın!`);
      }
    } catch (x) { console.error(x); }
    return r;
  };

  /* ======================= 4) SERİ PENALTILAR ======================= */
  const soOK = () => M && M.info && M.info.ko && M.plays && M.src !== 'daily' && M.src !== 'train' && !M.so;
  function soResolve() {
    const so = M.so; if (!so || so.done) return;
    const scored = M.sc[0] > so.snap[0];
    M.sc = so.snap.slice(); M.my.g = so.g; M.my.sh = so.sh; M.my.a = so.a;
    M.feed = M.feed.filter(f => !(f.m >= 120 && /⚽|GOL|Gol/.test(f.t)));
    const pk = s => Math.random() < .74 + (s - 75) / 300;
    let a = scored ? 1 : 0, b = 0; const lines = [`1. penaltı · ${g.name}: ${scored ? '✅ GOL' : '❌ kaçtı'}`];
    if (pk(M.T.th.s)) b++;
    for (let i = 2; i <= 5; i++) { const u = pk(M.T.us.s), t = pk(M.T.th.s); if (u) a++; if (t) b++; lines.push(`${i}. penaltı · ${M.T.us.n} ${u ? '✅' : '❌'} · ${M.T.th.n} ${t ? '✅' : '❌'}`); if (a > b + (5 - i) || b > a + (5 - i)) break; }
    let k = 0; while (a === b && k++ < 20) { const u = pk(M.T.us.s), t = pk(M.T.th.s); if (u) a++; if (t) b++; }
    lines.forEach(t => M.feed.unshift({ m: 120, t, k: 'mut' }));
    M.feed.unshift({ m: 120, t: `Penaltılar: ${a}-${b} ${a > b ? '— kazandınız!' : '— elendiniz.'}`, k: a > b ? 'good' : 'bad' });
    so.done = 1; so.pens = [a, b]; so.mine = scored; M.pens = [a, b];
  }
  const _em = endMatch;
  endMatch = function () {
    if (soOK() && M.sc[0] === M.sc[1] && M.mi >= M.mom.length) {
      M.so = { snap: M.sc.slice(), g: M.my.g, sh: M.my.sh, a: M.my.a };
      M.mom.push({ min: 120, type: 'pen', so: 1 }); M.stage = 'live'; M.t = 120;
      M.feed.unshift({ m: 120, t: 'Maç berabere bitti: seri penaltılar! İlk penaltıyı sen kullanacaksın.', k: 'gold' });
      draw(); return;
    }
    if (M && M.so && !M.so.done) soResolve();
    return _em.apply(this, arguments);
  };
  const _shoot = shootout;
  shootout = function (m) { if (m && m.so && m.so.done) { m.pens = m.so.pens.slice(); return; } return _shoot.apply(this, arguments); };

  /* ======================= 5) SON DAKİKA DRAMI ======================= */
  const _mks = mkScene;
  mkScene = function (mo) {
    const s = _mks.apply(this, arguments);
    try {
      if (s && M && mo && !mo.so && M.src !== 'daily' && M.src !== 'train' && mo.min >= 85 && Math.abs(M.sc[0] - M.sc[1]) <= 1) { s.drama = 1; s.g0 = M.my.g; s.df = (s.df || 1) * 1.08; }
      if (s && M && mo && mo.so) s.so20 = 1;
    } catch (e) { }
    return s;
  };
  const _es = endScene;
  endScene = function (b, good) {
    const s = S, was = s && s.phase !== 'done';
    const r = _es.apply(this, arguments);
    try {
      if (was && s && M) {
        if (s.drama && M.my.g > (s.g0 || 0)) { M.drama20 = (M.drama20 || 0) + 1; M.feed.unshift({ m: s.min, t: '🔥 SON DAKİKA GOLÜ!', k: 'gold' }); if (g) g.rep = cl(g.rep + 1, 0, 100); }
        if (good && b && M.src !== 'daily' && M.src !== 'train' && !s.so20) (M.hlx = M.hlx || []).push({ min: s.min, t: b.t, s: b.s || '', goal: /^GOL/.test(b.t || '') ? 1 : 0, sc: s });
      }
    } catch (e) { }
    return r;
  };
  const _fm = finishMatch;
  finishMatch = function (m) {
    const r = _fm.apply(this, arguments);
    try {
      if (m && m.plays && m.res) {
        let d = (m.drama20 || 0) * .3; if (m.so && m.so.done) d += m.so.mine ? .2 : -.2;
        if (d) { m.rating = +cl(m.rating + d, 3, 10).toFixed(1); m.res.my.rating = m.rating; }
      }
    } catch (e) { }
    return r;
  };

  /* ======================= 6) EN İYİ ANLAR + tekrar ======================= */
  const _st = step;
  step = function (dt) {
    const r = _st.apply(this, arguments);
    try {
      const s = S;
      if (s && s.hlPlay && !s.rp) { if (!s.hlEnd) { s.hlEnd = 1; setTimeout(hlBack, 0); } return r; }
      if (s && M && !s.hlCap && s.phase === 'done' && s.good && s.rpGoal != null && !s.so20 && M.src !== 'daily' && M.src !== 'train') {
        let F = null, T0 = 0, c0 = 0, gl = 0;
        if (s.rp && s.rp.F) { F = s.rp.F; T0 = s.rp.T; c0 = s.rp.c0; gl = s.rp.goal; }
        else if (!(s.rpRec > 0) && s.fr && s.fr.length > 10) { const pre = (typeof V9 !== 'undefined' && V9.rpPre) || 2.5; F = s.fr.filter(f => f.c >= s.rpGoal - pre); if (F.length > 10) { T0 = F[F.length - 1].c - F[0].c; c0 = F[0].c; gl = s.rpGoal - c0; } else F = null; }
        if (F) { s.hlCap = 1; const h = (M.hlx || []).find(x => x.sc === s); (M.hl = M.hl || []).push({ S: s, F, T: T0, c0, goal: gl, min: s.min, t: h ? h.t : 'GOL' }); if (M.hl.length > 3) M.hl.shift(); }
      }
    } catch (e) { }
    return r;
  };
  function hlBack() { try { cancelAnimationFrame(RAF); } catch (e) { } if (S) S.hlPlay = 0; S = null; if (M) M.stage = 'post'; draw(); }
  window.hlPlay20 = function (i) {
    const h = M && M.hl && M.hl[i]; if (!h) return;
    S = h.S; S.rp = { F: h.F, i: 0, t: -.35, T: h.T, c0: h.c0, goal: h.goal }; S.rpReady = null; S.cel = null; S.hlPlay = 1; S.hlEnd = 0; S.phase = 'done'; S.rpRec = 0;
    M.stage = 'scene'; draw();
  };
  const _sc = sceneContinue;
  sceneContinue = function () {
    if (S && S.hlPlay) return hlBack();
    if (M && M.src === 'train') return trFinish(!!(S && S.good));
    const mo = M && M.mom && M.mom[M.mi - 1];
    if (mo && mo.so && M.so && !M.so.done) { soResolve(); }
    return _sc.apply(this, arguments);
  };

  /* maç sonu raporuna kartlar */
  const _mui = matchUI;
  matchUI = function () {
    let h = _mui.apply(this, arguments);
    try {
      if (M && M.stage === 'post' && M.res && M.src !== 'daily' && M.src !== 'train') {
        let add = '';
        const my = M.res.my;
        if (M.plays && my.rating >= 7.5) add += `<div class="card motm20"><div class="motm-i">🏅</div><div><div class="eyebrow gold">Maçın Adamı</div><div class="h3" data-notr>${esc(g.name)}</div><div class="m"><span>Puan</span> <b data-notr>${my.rating.toFixed(1)}</b>${my.g ? ` · ${my.g} <span>gol</span>` : ''}${my.a ? ` · ${my.a} <span>asist</span>` : ''}</div></div></div>`;
        const X = (M.hlx || []).slice().sort((a, b) => b.goal - a.goal).slice(0, 3);
        if (X.length) add += `<div class="card hl20"><div class="eyebrow gold">⭐ Maçın en iyi anların</div>${X.map(x => { const hi = (M.hl || []).findIndex(h0 => h0.S === x.sc); return `<div class="hl20r"><b data-notr>${x.min}'</b><span>${esc(x.t)}${x.s ? ' · ' + esc(x.s) : ''}</span>${hi >= 0 ? `<button class="chip" onclick="hlPlay20(${hi})">▶ <span>İzle</span></button>` : ''}</div>`; }).join('')}</div>`;
        if (M.ms20 && M.ms20.length) add += `<div class="card ms20">${M.ms20.map(t => `<div class="ms20r">🏅 <span>${esc(t)}</span></div>`).join('')}</div>`;
        if (M.info.scout20 && club(M.info.scout20)) add += `<div class="card"><div class="m">🔭 <span>${esc(clubName(club(M.info.scout20).n))} gözlemcisi raporunu yazdı.</span> ${my.rating >= 7 ? T('İzlenimleri olumlu.') : my.rating < 6 ? T('Pek etkilenmedi.') : T('Seni izlemeye devam edecek.')}</div></div>`;
        if (add) { const i = h.indexOf('<div class="feed">'); h = i > 0 ? h.slice(0, i) + add + h.slice(i) : h + add; }
      }
    } catch (e) { console.error(e); }
    return h;
  };

  /* ======================= 7) ÖZEL ANTRENMAN ======================= */
  const TR_T = { sut: ['fk', 'Serbest vuruş antrenmanı', 'Barajın üstünden kaleye: falsoyu ver.'], hiz: ['kontra', 'Hızlı hücum antrenmanı', 'Boş alana koş ve bitir.'], pas: ['build', 'Pas ve oyun kurma antrenmanı', 'Topu ileri taşı, doğru pası bul.'], tek: ['drib', 'Çalım antrenmanı', 'Bire birde rakibi geç.'], def: ['def', 'Savunma antrenmanı', 'Pas yolunu kes, topu kap.'], fiz: ['head', 'Hava topu antrenmanı', 'Ortaya yüksel, kafayı vur.'] };
  const trKey = () => g.season + ':' + g.week;
  const trFocus = () => g.focus || (g.pos === 'DF' ? 'def' : g.pos === 'MF' ? 'pas' : 'sut');
  function trCard() {
    if (!live() || g.wstage) return ''; const done = g.trW20 === trKey(), k = trFocus(), t = TR_T[k];
    return `<div class="card tr20"><div class="row-b"><div class="eyebrow gold">🏋️ Haftanın özel antrenmanı</div><span class="tag">${KN[k]}</span></div><h3>${t[1]}</h3><p class="m"><span>${t[2]}</span> <span>Başarırsan ${KN[k]} normal antrenmanın üç katı gelişir. Haftada bir kez, enerji harcamaz.</span></p>
    ${done ? `<div class="m">${g.trR20 ? '✅ Bu haftaki antrenmanı başardın.' : '☑️ Bu haftaki antrenmanı yaptın.'} <span>Gelecek hafta yenisi var.</span></div>` : `<div class="actions"><button class="btn" onclick="trStart20()">Antrenmana çık</button></div>`}</div>`;
  }
  window.trStart20 = function () {
    if (!live() || g.wstage || g.trW20 === trKey()) return;
    const k = trFocus(), t = TR_T[k], my = myClubId(), pool = (g.w[g.club.ct] || []).flat().filter(c => c.id !== my); const opp = P(pool); if (!opp) return;
    const info = { oid: opp.id, home: 1, comp: '🏋️ Antrenman', round: t[1] };
    try { M = mkMatch(null, info, { start: 1, off: 90 }); } catch (e) { M = null; return toast('Antrenman açılamadı'); }
    M.src = 'train'; M.adRetry = 1; M.mom = [{ min: 1, type: t[0] }]; M.mi = 0; M.ev = []; M.ei = 0; M.sc = [0, 0]; M.t = 1; M.feed = [{ m: 1, t: '🏋️ ' + t[1], k: 'gold' }];
    M.stage = 'live'; scr = 'match'; nextMoment();
  };
  function trFinish(ok) {
    const k = trFocus();
    try { cancelAnimationFrame(RAF); } catch (e) { }
    S = null; M = null; scr = 'game'; tab = 'en';
    g.trW20 = trKey(); g.trR20 = ok ? 1 : 0; xpAdd(k, ok ? .66 : .22); levelUp(); g.fit = clr(g.fit - 3, 0, 100);
    dtHit('antr'); sv(); draw(); toast(ok ? `🏋️ Harika antrenman! ${KN[k]} hızlı gelişiyor` : `🏋️ Antrenman bitti · ${KN[k]} biraz gelişti`);
  }
  const _en = enUI;
  enUI = function () { const h = _en.apply(this, arguments); try { return trCard() + h; } catch (e) { return h; } };

  /* ======================= 8) BASIN TOPLANTISI ======================= */
  const PRESS = {
    f20_press_good: { id: 'f20_press_good', t: 'Maçtan sonra basın toplantısı.', c: [
      { l: 'Takım arkadaşlarımı öv', f: () => { g.uyum = clr((g.uyum || 50) + 5, 0, 100); }, v: [0, 2, 0, 0] },
      { l: '“Daha iyisi gelecek” de', f: () => { g.rep = cl(g.rep + 2, 0, 100); g.mor = clr(g.mor + 3, 0, 100); g.uyum = clr((g.uyum || 50) - 2, 0, 100); }, v: [3, 0, 0, 0] },
      { l: 'Hocana ve taraftara teşekkür et', f: () => { g.hap = clr(g.hap + 2, 0, 100); g.rep = cl(g.rep + 1, 0, 100); }, v: [0, 1, 0, 1] }] },
    f20_press_bad: { id: 'f20_press_bad', t: 'Kötü geçen maçın ardından mikrofonlar sana uzatıldı.', c: [
      { l: 'Sorumluluğu üstlen', f: () => { g.uyum = clr((g.uyum || 50) + 4, 0, 100); g.rep = cl(g.rep + 1, 0, 100); g.mor = clr(g.mor - 2, 0, 100); }, v: [0, 3, 0, 0] },
      { l: 'Hakemi suçla', f: () => { g.rep = cl(g.rep - 1, 0, 100); if (Math.random() < .35 && g.con) { money(-Math.round(g.con.sal * .01), 'Disiplin cezası (hakem açıklaması)'); L('Hakem hakkındaki sözlerin disiplin cezası getirdi.'); } }, v: [2, 0, 0, 0] },
      { l: 'Eleştirilere sert cevap ver', f: () => { g.mor = clr(g.mor + 3, 0, 100); if (Math.random() < .4) { g.rep = cl(g.rep - 3, 0, 100); L('Sert sözlerin ertesi gün manşet oldu; taraftar ikiye bölündü.'); } }, v: [3, -2, 0, 0] },
      { l: 'Sessiz kal, sahada konuşurum', f: () => { g.mor = clr(g.mor - 1, 0, 100); }, v: [0, 1, 0, 0] }] },
  };
  Object.values(PRESS).forEach(e => EVMAP[e.id] = e);
  const _md = matchDone;
  matchDone = function () {
    const m = M; const r = _md.apply(this, arguments);
    try {
      if (m && m.src === 'week' && m.plays && m.res && g && !g.ev && g.phase === 'pro') {
        const my = m.res.my, big = m.info.eu || m.info.nt || (m.e && m.e.k === 'C' && (m.e.r || 0) >= 3) || m.info.ko;
        const good = my.rating >= 8, bad = my.rating <= 5.4 || (!m.res.win && !m.res.draw && big);
        if ((big || good || bad) && Math.random() < .55) {
          const id = good || (m.res.win && !bad) ? 'f20_press_good' : 'f20_press_bad';
          const d = PRESS[id]; g.ev = { id, x: {}, t: `${d.t} (${m.res.us} ${m.res.sc[0]}-${m.res.sc[1]} ${m.res.opp})` }; sv(); draw();
        }
      }
    } catch (e) { console.error(e); }
    return r;
  };

  /* ======================= 9) SOYUNMA ODASI ======================= */
  const LOCKER = [
    { id: 'f20_kaptan', a: [23, 34], once: 1, w: 2, f: () => g.club && g.role >= 3 && !g.captain && (g.uyum || 50) >= 55, t: 'Takım yeni kaptanını seçecek. Soyunma odasında gözler sana çevrildi.', c: [
      { l: 'Aday ol', f: () => { if (Math.random() < .35 + (g.uyum || 50) / 200 + g.rep / 400) { g.captain = 1; g.rep = cl(g.rep + 4, 0, 100); g.hap = clr(g.hap + 6, 0, 100); L('Takım arkadaşların seni kaptan seçti. Pazubandı artık sende.'); } else { g.mor = clr(g.mor - 4, 0, 100); L('Kaptanlık seçimini kıl payı kaybettin.'); } }, v: [3, 0, 0, 0] },
      { l: 'Tecrübeli ağabeye bırak', f: () => { g.uyum = clr((g.uyum || 50) + 6, 0, 100); }, v: [0, 3, 0, 0] }] },
    { id: 'f20_kavga', a: [18, 33], cd: 4, f: () => g.club && g.phase === 'pro', t: 'Antrenmanda bir takım arkadaşın sert bir müdahaleyle seni yere serdi. Soyunma odası gergin.', c: [
      { l: 'Üstüne yürü', f: () => { g.uyum = clr((g.uyum || 50) - 8, 0, 100); g.mor = clr(g.mor + 3, 0, 100); if (Math.random() < .3 && g.con) { money(-Math.round(g.con.sal * .01), 'Kulüp içi disiplin cezası'); L('Antrenmandaki kavga yüzünden kulüp para cezası kesti.'); } }, v: [3, -2, 0, 0] },
      { l: 'Sakin kal, hocaya anlat', f: () => { g.uyum = clr((g.uyum || 50) - 2, 0, 100); }, v: [0, 2, 0, 0] },
      { l: 'Akşam yemeğe çağır, barışın', f: () => { g.uyum = clr((g.uyum || 50) + 5, 0, 100); money(-3, 'Takım arkadaşıyla yemek'); }, v: [0, 3, 1, 0] }] },
    { id: 'f20_genc', a: [27, 37], cd: 5, f: () => g.club && g.role >= 2 && g.phase === 'pro', t: 'Altyapıdan yeni gelen genç bir oyuncu, maçtan sonra senden tavsiye istedi.', c: [
      { l: 'Ona ağabeylik yap', f: () => { g.uyum = clr((g.uyum || 50) + 4, 0, 100); g.hap = clr(g.hap + 3, 0, 100); g.rep = cl(g.rep + 1, 0, 100); L('Genç bir takım arkadaşına ağabeylik yapmaya başladın.'); }, v: [0, 3, 0, 1] },
      { l: '“Çok çalış” de ve geç', f: () => { }, v: [1, 0, 0, 0] }] },
    { id: 'f20_yildiz', a: [18, 30], cd: 4, f: () => g.club && g.role <= 2 && g.phase === 'pro', t: 'Takımın yıldızı antrenmanda sana pas atmıyor; yerini kapmandan korkuyor gibi.', c: [
      { l: 'Sahada cevap ver', f: () => { xpAdd(g.pos === 'DF' ? 'def' : 'sut', .3); g.form = cl(g.form + .2, 3, 10); g.uyum = clr((g.uyum || 50) - 2, 0, 100); }, v: [3, 0, 0, 0] },
      { l: 'Konuşup buzları erit', f: () => { g.uyum = clr((g.uyum || 50) + 6, 0, 100); }, v: [0, 3, 0, 0] },
      { l: 'Hocaya şikâyet et', f: () => { g.uyum = clr((g.uyum || 50) - 5, 0, 100); g.mor = clr(g.mor + 2, 0, 100); }, v: [2, -2, 0, 0] }] },
    { id: 'f20_dogumgunu', a: [18, 36], cd: 3, f: () => g.club && g.phase === 'pro', t: 'Takım arkadaşının doğum günü var; soyunma odasında sürpriz pasta hazırlanıyor.', c: [
      { l: 'Organizasyonu sen üstlen', f: () => { g.uyum = clr((g.uyum || 50) + 4, 0, 100); g.hap = clr(g.hap + 2, 0, 100); money(-2, 'Doğum günü sürprizi'); }, v: [0, 2, 0, 1] },
      { l: 'Sadece kutla', f: () => { g.uyum = clr((g.uyum || 50) + 1, 0, 100); }, v: [0, 1, 0, 0] }] },
  ];
  LOCKER.forEach(e => { AD_EV.push(e); EVMAP[e.id] = e; });

  /* ======================= 11) OYUNCU KARTI ======================= */
  const FLAGS = { 'Türkiye': '🇹🇷', 'İngiltere': '🇬🇧', 'İspanya': '🇪🇸', 'Almanya': '🇩🇪', 'İtalya': '🇮🇹', 'Fransa': '🇫🇷', 'Brezilya': '🇧🇷', 'Arjantin': '🇦🇷', 'Yunanistan': '🇬🇷', 'Sırbistan': '🇷🇸', 'Hırvatistan': '🇭🇷', 'Suudi Arabistan': '🇸🇦', 'Japonya': '🇯🇵', 'Güney Kore': '🇰🇷', 'ABD': '🇺🇸', 'Meksika': '🇲🇽', 'Mısır': '🇪🇬', 'Fas': '🇲🇦', 'Çin': '🇨🇳', 'Hollanda': '🇳🇱', 'Portekiz': '🇵🇹', 'Belçika': '🇧🇪' };
  let PCURL = '';
  function pcDraw() {
    const W = 600, H = 860, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const o = ovr(), tier = o >= 80 ? ['#f7e08a', '#c99a2e', '#3a2a06'] : o >= 70 ? ['#e9eef3', '#9aa6b2', '#1c2430'] : ['#e6b98c', '#9a6a3c', '#2b1a0c'];
    const c = g.club && club(g.club.id), col = c ? [c.c1, c.c2] : ['#1d3f8f', '#ffffff'];
    x.fillStyle = '#0b1118'; x.fillRect(0, 0, W, H);
    const path = () => { x.beginPath(); x.moveTo(60, 40); x.lineTo(W - 60, 40); x.quadraticCurveTo(W - 20, 40, W - 20, 90); x.lineTo(W - 20, H - 170); x.quadraticCurveTo(W / 2 + 120, H - 70, W / 2, H - 30); x.quadraticCurveTo(W / 2 - 120, H - 70, 20, H - 170); x.lineTo(20, 90); x.quadraticCurveTo(20, 40, 60, 40); x.closePath(); };
    const gr = x.createLinearGradient(0, 40, W, H); gr.addColorStop(0, tier[0]); gr.addColorStop(.55, tier[1]); gr.addColorStop(1, tier[0]);
    path(); x.fillStyle = gr; x.fill(); x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke();
    x.save(); path(); x.clip(); x.globalAlpha = .18; for (let i = -H; i < W + H; i += 46) { x.fillStyle = i % 92 ? col[0] : col[1]; x.beginPath(); x.moveTo(i, 40); x.lineTo(i + 22, 40); x.lineTo(i + 22 - H, H); x.lineTo(i - H, H); x.fill(); } x.restore();
    const ink = tier[2], D = '"Barlow Condensed",sans-serif';
    x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = `800 132px ${D}`; x.fillText(String(o), 130, 210);
    x.font = `700 46px ${D}`; x.fillText(g.pos, 130, 262);
    x.font = '56px sans-serif'; x.fillText(FLAGS[g.ntLock || g.ct] || '⚽', 130, 335);
    /* forma */
    x.save(); x.translate(390, 250); x.fillStyle = col[0]; x.beginPath(); x.moveTo(-90, -110); x.lineTo(-35, -130); x.quadraticCurveTo(0, -105, 35, -130); x.lineTo(90, -110); x.lineTo(125, -40); x.lineTo(85, -20); x.lineTo(80, 120); x.lineTo(-80, 120); x.lineTo(-85, -20); x.lineTo(-125, -40); x.closePath(); x.fill();
    x.strokeStyle = col[1]; x.lineWidth = 8; x.stroke(); x.fillStyle = col[1]; x.font = `800 92px ${D}`; x.fillText(String(g.num || (g.club && g.club.num) || 10), 0, 75); x.restore();
    const nm = g.name.toLocaleUpperCase(locOf()); x.fillStyle = ink; let fs = 64; x.font = `800 ${fs}px ${D}`; while (x.measureText(nm).width > W - 90 && fs > 30) { fs -= 2; x.font = `800 ${fs}px ${D}`; } x.fillText(nm, W / 2, 455);
    x.font = `600 28px ${D}`; x.globalAlpha = .8; x.fillText((c ? clubName(c.n) : T('Kulüpsüz')).toLocaleUpperCase(locOf()) + ' · ' + g.season, W / 2, 495); x.globalAlpha = 1;
    x.fillStyle = ink; x.globalAlpha = .35; x.fillRect(80, 520, W - 160, 3); x.globalAlpha = 1;
    K.forEach((k, i) => { const cx = i < 3 ? 75 : W / 2 + 15, cy = 590 + (i % 3) * 66; x.textAlign = 'right'; x.font = `800 52px ${D}`; x.fillText(String(g.st[k]), cx + 62, cy); x.textAlign = 'left'; const lb = T(KN[k]).toLocaleUpperCase(locOf()); let f2 = 32; x.font = `600 ${f2}px ${D}`; while (x.measureText(lb).width > 150 && f2 > 18) { f2 -= 2; x.font = `600 ${f2}px ${D}`; } x.fillText(lb, cx + 72, cy); });
    x.textAlign = 'center'; x.font = `700 22px ${D}`; x.globalAlpha = .7; x.fillText('MIRAS FC', W / 2, H - 70); x.globalAlpha = 1;
    return cv;
  }
  window.pcOpen20 = function () {
    let el = document.getElementById('pcard'); if (!el) { el = document.createElement('div'); el.id = 'pcard'; el.className = 'tut'; document.body.appendChild(el); }
    const cv = pcDraw(); PCURL = cv.toDataURL('image/png');
    el.hidden = false; el.innerHTML = `<div class="tutc card" style="text-align:center"><div class="tutt"><span class="eyebrow gold">🃏 Oyuncu kartın</span><button class="lnk" onclick="document.getElementById('pcard').hidden=true">Kapat ✕</button></div><img src="${PCURL}" alt="" style="width:min(78vw,340px);height:auto;display:block;margin:6px auto 10px"><div class="actions" style="justify-content:center"><button class="btn" onclick="pcShare20()">📤 Paylaş</button><button class="btn ghost" onclick="document.getElementById('pcard').hidden=true">Kapat</button></div></div>`;
    if (typeof i18nApply === 'function') i18nApply(el);
  };
  window.pcShare20 = async function () {
    try { const b = await (await fetch(PCURL)).blob(), f = new File([b], 'miras-fc-kart.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Miras FC', text: T('Oyuncu kartım') + ' · Miras FC' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    toast('Karta uzun basıp kaydedebilirsin');
  };
  const _car = carUI;
  carUI = function () { const h = _car.apply(this, arguments); if (!g || g.phase === 'child') return h; return `<div class="card pc20"><div class="row-b"><div><div class="eyebrow gold">🃏 Oyuncu kartın</div><div class="m">Genel gücün, özelliklerin ve kulübün tek kartta. Paylaş!</div></div><button class="btn" onclick="pcOpen20()">Kartı aç</button></div></div>` + h; };

  /* ======================= ana ekran kartları ======================= */
  const _ph = proHome;
  proHome = function () {
    const h = _ph.apply(this, arguments);
    try { if (!live()) return h; return h + dtCard() + goalCard() + scoutCard(); } catch (e) { console.error(e); return h; }
  };
  /* Tam Sürüm penceresine gözlemciler */
  if (typeof fullWall === 'function') { const _fw = fullWall; window.fullWall = fullWall = function (kind) { const r = _fw.apply(this, arguments); try { if (kind === 'season') { const el = document.querySelector('#fullw .fw-hero'), s = scoutWallHTML(); if (el && s) { el.insertAdjacentHTML('beforeend', s); if (typeof i18nApply === 'function') i18nApply(el); } } } catch (e) { } return r; }; }
  /* rehber adımları */
  if (window.GUIDE19) {
    const G = window.GUIDE19;
    G.tab_home = (G.tab_home || []).concat([['.card.dt20', 'Günlük görevler: her gün 3 küçük görev. Bitirince jeton kazanırsın.'], ['.card.goal20', 'Sezon hedeflerin: sezon sonunda tutturduğun her hedef ödül getirir.'], ['.card.scw20', 'Seni izleyen kulüpler: gözlemciler bazı maçlarında tribünde. İlgi %50’yi geçerse teklif gelir.']]);
    G.tab_en = [['.card.tr20', 'Haftanın özel antrenmanı: maçtaki vuruş ekranıyla oynanır. Başarırsan özelliğin hızlı gelişir.']].concat(G.tab_en || []);
    G.tab_car = [['.card.pc20', 'Oyuncu kartın: genel gücünü ve özelliklerini gösteren paylaşılabilir kart.']].concat(G.tab_car || []);
  }

  /* ======================= stil ======================= */
  const st = document.createElement('style');
  st.textContent = `
  .sc20tag{background:rgba(242,193,78,.16);color:var(--gold,#f2c14e);font-weight:700;font-size:12px;border-radius:8px;padding:4px 8px;margin-bottom:8px;display:inline-block}
  .sc20w{margin:10px 0 0;text-align:left;background:rgba(255,255,255,.04);border-radius:12px;padding:10px 12px}
  .sc20r{display:flex;justify-content:space-between;align-items:center;padding:4px 0}
  .dt20r{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)}.dt20r.ok{opacity:.65}
  .motm20{display:flex;gap:14px;align-items:center;border:1px solid rgba(242,193,78,.5);background:linear-gradient(135deg,rgba(242,193,78,.18),rgba(242,193,78,.03))}.motm-i{font-size:42px}
  .hl20r{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06)}.hl20r span{flex:1}
  .ms20r{font-weight:700;padding:4px 0;color:var(--gold,#f2c14e)}
  `;
  document.head.appendChild(st);

  /* son dakika: sahne çerçevesi */
  const _ds = drawScene;
  drawScene = function () {
    const r = _ds.apply(this, arguments);
    try {
      const s = S; if (!s || !(s.drama || s.so20) || s.phase === 'done' || (s.rp && s.rp.t >= 0)) return r;
      const cv = $('cv'); if (!cv) return r; const x = cv.getContext('2d'), W = CV.W, H = CV.H, p = (Math.sin(performance.now() / 180) + 1) / 2;
      x.save(); x.setTransform(CV.dpr, 0, 0, CV.dpr, 0, 0);
      x.strokeStyle = `rgba(255,${s.so20 ? 200 : 50},${s.so20 ? 60 : 40},${.35 + p * .45})`; x.lineWidth = 5 + p * 3; x.strokeRect(2.5, 2.5, W - 5, H - 5);
      const txt = T(s.so20 ? '🥅 SERİ PENALTILAR' : '⏱ SON DAKİKALAR'); x.font = '800 14px "Barlow Condensed",sans-serif'; const tw = x.measureText(txt).width + 20;
      x.fillStyle = s.so20 ? 'rgba(150,110,0,.85)' : 'rgba(170,20,20,.85)'; x.beginPath(); x.roundRect ? x.roundRect(W / 2 - tw / 2, H - 34, tw, 22, 11) : x.rect(W / 2 - tw / 2, H - 34, tw, 22); x.fill();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H - 23); x.restore();
    } catch (e) { }
    return r;
  };
})();
