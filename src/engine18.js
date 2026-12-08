/* ============================================================
   MİRAS FC — SADE MAÇ (v5.2) · New Star Soccer tarzı
   Kullanıcı isteği: "aşırı basitleştir, grafik New Star Soccer gibi".
   - Görüntü: yukarıdan 2B saha (3B kapalı; engine17 derlemede yok).
   - Tek hareket: parmağını çek-bırak → top hemen gider (pas ya da şut).
     "TOPA BAS" ekranı hiçbir yerde açılmaz; vuruşun kalitesi okun
     gücünden (sarı/yeşil = iyi, kırmızı = fazla sert) ve yetenekten gelir.
     Araya rakip giriyorsa ya da pas uzunsa top kendiliğinden havadan gider.
     Serbest vuruşta top kendiliğinden barajın üstünden falsolu gider.
   - Arkadaşa koşu verme kalktı, ekrandaki sayaç/rüzgâr/ofsayt çizgisi
     ve uzun açıklamalar kalktı. Dokun = top sür, çek = pas/şut.
   ============================================================ */
{
  /* arkadaşa koşu komutu yok */
  runCmds = function () { return 0; };
  const pw18 = () => { const s = S; return (s && s.stickPw) || 1; };
  /* TOPA BAS yerine anında vuruş */
  const _dp18 = doPath;
  doPath = function (P, ev0) {
    const r = _dp18.apply(this, arguments), s = S;
    if (!s || s.phase !== 'tap' || !s.pend) return r;
    const pd = s.pend, ev = pd.ev, pw = pw18(), car = s.car || s.me, me = car === s.me;
    const fk = s.type === 'fk' && s.dead, pen = s.type === 'pen';
    let q, oy = 0, ox = 0;
    if (ev.k === 'shot') {
      const sk = me ? st(s.head ? 'fiz' : 'sut') : (car.r || 70);
      const sweet = pw >= .8 && pw <= 1.55 ? .14 : pw < .8 ? -.1 + (pw - .5) * .3 : -(pw - 1.55) * .6;
      q = cl(.56 + (sk - 70) / 110 + sweet + rf(-.12, .12), .2, 1);
      if (fk) { oy = .4; ox = (s.ball.x < 34 ? 1 : -1) * rf(.35, .6); }
      if (pen) q = cl(q + .05, .3, 1);
    } else {
      const sk = me ? st('pas') : (car.r || 70), risk = (ev.dang || []).reduce((m, d) => Math.max(m, d.p || 0), 0), L = plen(pd.P);
      q = cl(.62 + (sk - 65) / 90 + rf(-.08, .08) - Math.max(0, pw - 1.6) * .3, .35, .95);
      if (risk > .22 || L > 30 || fk) oy = .55;
    }
    flash(q > .85 ? '✨ MÜKEMMEL' : q > .62 ? '👍 İYİ VURUŞ' : q > .42 ? '🙂 İDARE EDER' : '😅 KÖTÜ VURUŞ');
    if (me) M.my.tq = (M.my.tq || 0) + q;
    s.pend = null; s.tp = null; s.msg = '';
    return launchPath(pd.P, ev, q, oy, ox);
  };
  /* tek satır açıklama */
  drawHint = function () {
    const s = S; if (!s) return '';
    if (s.type === 'pen') return T('🎯 Penaltı: parmağını çek, okun ucunu kalenin köşesine götür, bırak.');
    if (s.type === 'fk' && s.dead) return T('🎯 Serbest vuruş: kaleye doğru çek-bırak. Top barajın üstünden falsolu gider.');
    return T('🏹 Çek-bırak: arkadaşına pas ya da kaleye şut · 👆 Dokun: top sür');
  };
  /* alttaki kural çipleri kalkar */
  const _ctl18 = ctlHTML;
  ctlHTML = function () { return String(_ctl18.apply(this, arguments)).replace(/<div class="v5leg">[\s\S]*?<\/div>/, ''); };
  /* ilk maç ipuçları sadeleşir */
  if (typeof TUTM !== 'undefined' && Array.isArray(TUTM)) TUTM.splice(0, TUTM.length,
    '🏹 Parmağını sahaya koy, ÇEK ve BIRAK: okun ucu topun gideceği yer.',
    '👟 Ok arkadaşında biterse pas · ⚽ kaleye uzanırsa şut.',
    '📏 Az çek = yumuşak · çok çek = sert (ok kırmızıysa fazla sert).',
    '👆 Top sürmek için boş alana DOKUN.');
}
