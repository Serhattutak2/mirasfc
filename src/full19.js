/* ============================================================
   MİRAS FC — v5.1 · Reklamsız model: ücretsiz dene + tek seferlik Tam Sürüm
   (Soy ve Beton modeli)
   1) Reklam yok. Ödüllü reklamla açılan her şey Tam Sürüm'de ücretsiz,
      deneme sürümünde Tam Sürüm penceresini açar.
   2) Ücretsiz bölüm: çocukluk, altyapı, ilk profesyonel imza ve ilk
      2 profesyonel sezon. 2. sezon bitince kariyer, satın alınana kadar
      durur (kayıt silinmez). Deneme sürümünde 1 kayıt yuvası.
   3) Jeton paketleri satıştan kalktı (jeton oyunda kazanılmaya devam eder).
      Tam Sürüm: Miras Paketi + her ay Altın Bilet + 3 yuva + 300 jeton hediye.
   4) Eski oyuncular: daha önce satın alma yapan herkese Tam Sürüm hediye;
      2. sezonu geçmiş kayıtları olanlara bir kez 7 gün ücretsiz Tam Sürüm.
   5) Yeni hayatta "Çocukluğunu yaşamak ister misin?" sorusu (atlanabilir).
   6) Ekran rehberi: her ekrana ilk girişte, ekrandaki her bölümü tek tek
      parlatarak ne işe yaradığını anlatır (önde toplu öğretici sayfası yok).
   ============================================================ */
(function () {
  const FREE_SEASONS = 2, TRIAL_MS = 7 * 864e5, GIFT_TOK = 300;
  SKU.full = 'com.serhattutak.mirasfc.full';
  const OLD_SKU = ['tok100', 'tok550', 'tok1200', 'tok2500', 'gold', 'miras', 'sub'].map(k => 'com.serhattutak.mirasfc.' + k);

  /* ---------- durum ---------- */
  window.isFull = function () { const A = acct(); return !!(A.full || A.sub || (A.trialUntil && Date.now() < A.trialUntil)); };
  const owned = () => { const A = acct(); return !!(A.full || A.sub); };
  const trialDays = () => { const A = acct(); return !owned() && A.trialUntil && Date.now() < A.trialUntil ? Math.max(1, Math.ceil((A.trialUntil - Date.now()) / 864e5)) : 0; };
  const proSeasons = x => (x = x || g) && x.seasons ? x.seasons.length : 0;
  const fullPrice = () => IAPST.prices.full || (LANG === 'tr' ? '99,99 ₺' : '$2.99');
  window.fullPrice19 = fullPrice;

  /* ---------- açılış: eski oyuncular ---------- */
  function bootGrand() {
    const A = acct(); let ch = 0;
    if (!A.tutDone) { A.tutDone = 1; ch = 1; } /* önde toplu öğretici artık yok: ekran rehberi var */
    A.tutMatch = 1; /* maç içi canlı rehber (coach18) zaten var */
    if (!A.guide) { A.guide = {}; ch = 1; }
    if (!A.full) {
      let paid = !!A.sub, past = 0;
      for (let i = 1; i <= 6; i++) { const s = ld(i); if (!s) continue; if (s.heirPass) paid = true; if (proSeasons(s) >= FREE_SEASONS) past = 1; }
      if (A.pass && A.pass.gold) paid = true;
      if (paid) { A.full = 1; A.grand = 1; A.grandNote = 1; ch = 1; }
      else if (past && !A.trialGiven) { A.trialGiven = 1; A.trialUntil = Date.now() + TRIAL_MS; A.trialNote = 1; ch = 1; }
    }
    if (ch) acctSave();
  }
  bootGrand();

  /* ---------- reklamlar kapalı ---------- */
  adInterNow = function () { }; adWeekTick = function () { }; adInterMaybe = function () { };
  AD.inter = function () { };
  AD.rewarded = function (kind, cb) { if (isFull()) return cb(); fullWall(kind); };
  adRewarded = function (kind, cb) { if (isFull()) { bpXP(5); return cb(); } fullWall(kind); };
  adSkipWeeks = function (n) { if (!isFull()) return fullWall('sim'); AD_SIM = 1; try { simWeeks(n); } finally { AD_SIM = 0; } };
  adTokens = function () { toast('Jetonu günlük ödül, başarımlar ve sezon ödülleriyle kazanırsın'); };

  /* ---------- satın alma ---------- */
  function grant(how) {
    const A = acct(), first = !A.full; A.full = 1; if (!A.fullGift) { A.fullGift = 1; A.tok += GIFT_TOK; } acctSave();
    const w = document.getElementById('fullw'); if (w) w.hidden = true;
    if (first) fullThanks(how);
    if (g && scr === 'season' && g.seasonPending) return seasonGo();
    if (scr === 'menu' || !g) menu(); else draw();
  }
  window.fullBuy = function () {
    const P = iapPlugin();
    if (!P) { const w0 = document.getElementById('fullw'); if (w0) w0.hidden = true; return ask('Bu web deneme sürümünde gerçek ödeme yok. Tam Sürüm test için açılsın mı? (Ücret alınmaz.)', () => grant('test'), 'Test et'); }
    if (IAPST.busy) return; IAPST.busy = 1; toast('🛒 App Store açılıyor…');
    P.purchaseProduct({ productIdentifier: SKU.full, productType: 'inapp', isConsumable: false, quantity: 1 })
      .then(tx => { IAPST.busy = 0; if (tx && (tx.transactionId || tx.productIdentifier)) grant('buy'); })
      .catch(e => { IAPST.busy = 0; const m = String(e && (e.message || e)); toast(/cancel/i.test(m) ? 'Satın alma iptal edildi' : /not found|invalid|product/i.test(m) ? 'Ürün App Store’da henüz hazır değil' : 'Ödeme tamamlanamadı'); });
  };
  async function scanPurchases(loud) {
    const P = iapPlugin(); if (!P) { if (loud) toast('Geri yükleme yalnızca App Store uygulamasında çalışır'); return; }
    try {
      if (loud) { toast('Satın alımların kontrol ediliyor…'); try { await P.restorePurchases(); } catch (e) { } }
      const r = await P.getPurchases(); const ids = (r && r.purchases || []).map(x => x.productIdentifier || x.productId || '');
      const A = acct();
      if (ids.includes(SKU.full)) { if (!A.full) return grant('restore'); if (loud) toast('Tam Sürüm zaten açık ✔'); return; }
      if (ids.some(x => OLD_SKU.includes(x))) { if (!A.full) { A.grand = 1; A.grandNote = 1; acctSave(); return grant('grand'); } if (loud) toast('Tam Sürüm zaten açık ✔'); return; }
      if (loud) toast(owned() ? 'Tam Sürüm zaten açık ✔' : 'Bu Apple hesabında Tam Sürüm satın alımı bulunamadı');
    } catch (e) { if (loud) toast('Geri yükleme şu an yapılamadı, birazdan tekrar dene'); }
  }
  window.fullRestore = () => scanPurchases(1);
  if (iapPlugin()) {
    const _pr = iapPrices; iapPrices = async function () { await _pr(); try { const r = await iapPlugin().getProducts({ productIdentifiers: [SKU.full], productType: 'inapp' }); (r.products || []).forEach(p => { if (p.identifier === SKU.full) IAPST.prices.full = p.priceString; }); } catch (e) { } };
    setTimeout(() => { iapPrices(); scanPurchases(0); }, 3000);
  }
  /* eski ürünler satılmıyor */
  buy = function (id) { if (id === 'full') return fullBuy(); fullWall('shop'); };
  IAP.buy = function (id, cb) { if (id === 'full') return fullBuy(); fullWall('shop'); };
  heirBuy = function (cb) { if (isFull()) { if (g) { g.heirPass = 1; sv(); } return cb ? cb() : draw(); } fullWall('heir'); };
  const _bp = bpCur; bpCur = function () { const p = _bp(); if (isFull() && !p.gold) { p.gold = 1; acctSave(); } return p; };

  /* ---------- Tam Sürüm penceresi ---------- */
  const WHY = {
    season: ['🔥', 'İki profesyonel sezonun bitti!', 'Transfer dönemi açılıyor; büyük kulüpler seni izliyor. Hikâyen burada bitmesin: kariyerin kaldığı yerden devam etsin.'],
    sim: ['⏩', 'Hızlı simülasyon Tam Sürüm’de', '4 haftayı ya da bütün sezonu tek dokunuşla oynat.'],
    slot: ['💾', 'Ek kayıt yuvaları Tam Sürüm’de', 'Deneme sürümünde 1 kayıt yuvası var. Tam Sürüm’de 3 ayrı hayat yaşayabilirsin.'],
    heir: ['👨‍👦', 'Kuşaklar boyu Miras Tam Sürüm’de', 'Çocuğunla, torununla devam et; soyun efsaneye dönüşsün.'],
    shop: ['⭐', 'Miras FC Tam Sürüm', 'Jeton paketleri yok, abonelik yok. Tek seferlik al, her şey açılsın.'],
    retry: ['↻', 'Pozisyon tekrarı Tam Sürüm’de', 'Tam Sürüm’de her maçta bir pozisyonu yeniden oynayabilirsin.'],
    def: ['⭐', 'Bu özellik Tam Sürüm’de', 'Tek seferlik satın al; reklam yok, abonelik yok.'],
  };
  const PERKS = [['⚽', 'Sınırsız kariyer', 'Transferler, Avrupa kupaları, milli takım, emeklilik'], ['👨‍👦', 'Kuşaklar boyu Miras', 'Çocuğunla ve torununla devam et'], ['📋', 'Teknik direktörlük ve kulüp sahipliği', 'Futbol bitince hayat devam eder'], ['⏩', 'Hızlı simülasyon', '4 hafta ya da bütün sezon tek dokunuşla'], ['↻', 'Her maçta 1 pozisyon tekrarı', 'Ayrıca ekstra enerji, hızlı tedavi, 2 kat ödüller'], ['💾', '3 kayıt yuvası', 'Aynı anda üç ayrı hayat'], ['🎟', 'Altın Bilet her ay dahil', 'Kariyer Biletinin altın ödülleri'], ['🪙', '300 jeton hoş geldin hediyesi', 'Bir kereye mahsus']];
  window.fullWall = function (kind) {
    let el = document.getElementById('fullw'); if (!el) { el = document.createElement('div'); el.id = 'fullw'; el.className = 'tut'; document.body.appendChild(el); }
    const w = WHY[kind] || WHY.def, td = trialDays();
    el.hidden = false;
    el.innerHTML = `<div class="tutc card fullwc"><div class="tutt"><span class="eyebrow gold">Tam Sürüm</span><button class="lnk" onclick="document.getElementById('fullw').hidden=true">Kapat ✕</button></div>
    <div class="fw-hero"><div class="fw-ic">${w[0]}</div><h2>${w[1]}</h2><p class="m">${w[2]}</p></div>
    ${td ? `<p class="m gold" style="text-align:center">Ücretsiz denemenin bitmesine <b data-notr>${td}</b> gün var.</p>` : ''}
    <button class="btn big fw-buy" onclick="fullBuy()"><span>Tam Sürümü Al</span> · <b data-notr>${fullPrice()}</b></button>
    <div class="m" style="text-align:center">Tek seferlik ödeme · Bütün kayıtların için geçerli</div>
    <ul class="fw-perks">${PERKS.map(p => `<li><span>${p[0]}</span><div><b>${p[1]}</b><small>${p[2]}</small></div></li>`).join('')}</ul>
    <div class="fw-no"><span>🚫 Reklam yok</span><span>🔁 Abonelik yok</span><span>💾 Kayıtların korunur</span></div>
    <div class="actions" style="justify-content:center"><button class="btn ghost" onclick="fullRestore()">Satın Alımları Geri Yükle</button><button class="btn ghost" onclick="document.getElementById('fullw').hidden=true">Şimdilik değil</button></div></div>`;
    if (typeof i18nApply === 'function') i18nApply(el);
  };
  function fullThanks(how) {
    let el = document.getElementById('fullw'); if (!el) { el = document.createElement('div'); el.id = 'fullw'; el.className = 'tut'; document.body.appendChild(el); }
    el.hidden = false;
    el.innerHTML = `<div class="tutc card fullwc"><div class="fw-hero"><div class="fw-ic">🏆</div><h2>${how === 'grand' ? 'Tam Sürüm senin, hediyemiz!' : 'Tam Sürüm açıldı!'}</h2><p class="m">${how === 'grand' ? 'Daha önce Miras FC’ye destek olduğun için Tam Sürüm ücretsiz açıldı. Teşekkürler!' : 'Desteğin için teşekkürler. Artık bütün kariyer, kuşaklar ve özellikler açık.'}</p><p class="lead gold">🪙 +${GIFT_TOK}</p></div>
    <div class="actions" style="justify-content:center"><button class="btn big" style="flex:1" onclick="document.getElementById('fullw').hidden=true">Devam ⚽</button></div></div>`;
    if (typeof i18nApply === 'function') i18nApply(el);
  }
  window.fullCardHTML = function () {
    const A = acct(), td = trialDays();
    if (owned()) return `<div class="card fullc on"><div class="row-b"><div><div class="eyebrow gold">⭐ Tam Sürüm</div><div class="m">Bütün özellikler açık · reklam yok</div></div><span class="fw-ok">✔</span></div></div>`;
    return `<div class="card fullc"><div class="eyebrow gold">⭐ Miras FC Tam Sürüm</div><p class="m">${td ? `Ücretsiz Tam Sürüm denemen sürüyor: <b data-notr>${td}</b> gün kaldı. Sonra satın alarak devam edebilirsin.` : 'İlk 2 profesyonel sezon ücretsiz. Beğenirsen tek seferlik satın al: sınırsız kariyer, kuşaklar boyu Miras, reklam yok.'}</p>
    <div class="actions"><button class="btn" onclick="fullBuy()"><span>Tam Sürümü Al</span> · <b data-notr>${fullPrice()}</b></button><button class="btn ghost" onclick="fullWall('shop')">Neler açılır?</button></div></div>`;
  };

  /* ---------- 2 sezon sınırı ---------- */
  const _sg = seasonGo;
  seasonGo = function () {
    if (g && !isFull() && proSeasons() >= FREE_SEASONS && (g.phase === 'pro' || g.phase === 'free')) { g.seasonPending = 1; scr = 'season'; sv(); draw(); return fullWall('season'); }
    return _sg.apply(this, arguments);
  };
  const _sUI = seasonUI;
  seasonUI = function () {
    let h = _sUI.apply(this, arguments);
    if (g && !isFull() && proSeasons() >= FREE_SEASONS && (g.phase === 'pro' || g.phase === 'free')) h = `<div class="card fullc lock"><div class="eyebrow gold">🔒 Ücretsiz bölüm tamamlandı</div><p class="m">İlk 2 profesyonel sezonunu oynadın. Kariyerine devam etmek için Tam Sürüm gerekir; kaydın burada seni bekler.</p><div class="actions"><button class="btn" onclick="fullBuy()"><span>Tam Sürümü Al</span> · <b data-notr>${fullPrice()}</b></button><button class="btn ghost" onclick="fullWall('season')">Neler açılır?</button></div></div>` + h;
    return h;
  };

  /* ---------- kayıt yuvaları ---------- */
  const _nw = nw;
  nw = function (i) { if (!isFull() && i > 1 && !ld(i)) return fullWall('slot'); return _nw.apply(this, arguments); };
  if (typeof scFreeSlot === 'function') { const _sf = scFreeSlot; scFreeSlot = function () { const n = _sf.apply(this, arguments); if (n && n > 1 && !isFull()) { fullWall('slot'); return 0; } return n; }; }

  /* ---------- menü ---------- */
  const _menu = menu;
  menu = function () {
    const r = _menu.apply(this, arguments);
    try {
      const w = document.querySelector('#app .wrap'); if (!w) return r;
      const A = acct();
      const bar = w.querySelector('.coinbar'); const t = document.createElement('div'); t.innerHTML = fullCardHTML(); const fc = t.firstElementChild;
      if (bar) bar.after(fc); else w.insertBefore(fc, w.children[2] || null);
      if (A.grandNote || A.trialNote) {
        const n = document.createElement('div'); n.className = 'card q fullnote';
        n.innerHTML = A.grandNote ? `<div class="eyebrow gold">🎁 Teşekkürler!</div><p class="m">Miras FC artık reklamsız. Daha önce destek olduğun için Tam Sürüm sana hediye.</p><button class="btn" onclick="acct().grandNote=0;acctSave();menu()">Harika</button>` : `<div class="eyebrow gold">🎁 Miras FC artık reklamsız</div><p class="m">Kariyerine kesintisiz devam edebilmen için 7 gün boyunca Tam Sürüm ücretsiz açık. Beğenirsen tek seferlik satın alabilirsin.</p><button class="btn" onclick="acct().trialNote=0;acctSave();menu()">Tamam</button>`;
        fc.before(n);
      }
      if (!isFull()) [...w.querySelectorAll('.card.slot')].forEach((c, i) => { if (i > 0 && !ld(i + 1)) { c.classList.add('locked'); const e = c.querySelector('.eyebrow'); if (e) e.insertAdjacentHTML('beforeend', ' · <span class="gold">🔒 Tam Sürüm</span>'); } });
      const tb = w.querySelector('[onclick^="tutOpen"]'); if (tb) { tb.setAttribute('onclick', 'guideReset19()'); tb.textContent = '📘 Rehber'; }
      if (typeof i18nApply === 'function') i18nApply(w);
    } catch (e) { console.error(e); }
    setTimeout(guideCheck, 160);
    return r;
  };

  /* ---------- mağaza ---------- */
  const _shop = shopUI;
  shopUI = function () {
    const h = _shop.apply(this, arguments), t = document.createElement('div'); t.innerHTML = h;
    [...t.querySelectorAll('.card')].forEach(c => {
      const e = c.querySelector('.eyebrow'), n = e ? e.textContent : '';
      if (/Jeton paketleri/.test(n)) c.remove();
      else if (/^Miras Paketi/.test(n)) c.innerHTML = `<div class="eyebrow">Miras Paketi</div><p class="m">${isFull() ? 'Tam Sürüm’e dahil: bütün kuşaklarla devam edebilirsin. ✨' : 'Kuşaklar boyu devam Tam Sürüm’e dahildir.'}</p>`;
    });
    t.querySelectorAll('[onclick^="adTokens"]').forEach(b => b.remove());
    t.querySelectorAll('[onclick^="buy(\'gold\')"]').forEach(b => { b.setAttribute('onclick', "fullWall('shop')"); b.textContent = T('Altın Bilet Tam Sürüm’e dahil'); });
    const top = t.querySelector('.shoph'); const f = document.createElement('div'); f.innerHTML = fullCardHTML(); if (top) top.after(f.firstElementChild); else t.prepend(f.firstElementChild);
    return t.innerHTML;
  };

  /* ---------- ayarlar ---------- */
  const _so = setOpen;
  setOpen = function () {
    const r = _so.apply(this, arguments), el = document.getElementById('setp'); if (!el) return r;
    const lang = [...el.querySelectorAll('.setg')].pop();
    if (lang && !el.querySelector('.fullr')) {
      const d = document.createElement('div'); d.className = 'fullr';
      d.innerHTML = `<div class="setg">Satın alma</div>
      <div class="setr"><span class="seti">⭐</span><span class="setn"><b>Tam Sürüm</b><small>${owned() ? 'Açık · teşekkürler!' : trialDays() ? 'Ücretsiz deneme sürüyor' : 'İlk 2 profesyonel sezon ücretsiz'}</small></span>${owned() ? '<span class="fw-ok">✔</span>' : `<button class="chip" onclick="setClose();fullWall('shop')">Aç</button>`}</div>
      <div class="setr"><span class="seti">🔄</span><span class="setn"><b>Satın Alımları Geri Yükle</b><small>Telefon değiştirdiysen ya da uygulamayı silip yüklediysen</small></span><button class="chip" onclick="fullRestore()">Geri yükle</button></div>
      <div class="setg">Rehber</div>
      <div class="setr"><span class="seti">🧭</span><span class="setn"><b>Ekran rehberi</b><small>Her ekranı tek tek yeniden anlat</small></span><button class="chip" onclick="setClose();guideReset19()">Baştan göster</button></div>`;
      lang.before(d);
      if (typeof i18nApply === 'function') i18nApply(d);
    }
    return r;
  };

  /* ---------- çocukluğu atla ---------- */
  const _mk = mk;
  mk = function () {
    const r = _mk.apply(this, arguments);
    setTimeout(() => { if (g && g.phase === 'child' && g.age < 1 && scr === 'game') childAsk(); }, 0);
    return r;
  };
  function childAsk() {
    let el = document.getElementById('fullw'); if (!el) { el = document.createElement('div'); el.id = 'fullw'; el.className = 'tut'; document.body.appendChild(el); }
    el.hidden = false; GD.hold = 1;
    el.innerHTML = `<div class="tutc card fullwc"><div class="fw-hero"><div class="fw-ic">🧒</div><h2>Çocukluğunu yaşamak ister misin?</h2><p class="m">Çocukluk; ailen, ilk topun, mahalle maçları ve altyapı seçmeleriyle geçer. İstersen bu yılları kendin yaşarsın, istersen direkt 16 yaşına, ilk profesyonel tekliflere geçeriz.</p></div>
    <div class="opts"><button class="opt" onclick="childChoice19(0)"><b>🧒 Evet, çocukluğumu yaşayayım</b><span>Her yılı ve dönüm noktalarını kendin seçersin</span></button>
    <button class="opt" onclick="childChoice19(1)"><b>⏩ Direkt geçelim</b><span>Kararlar senin için verilir; ilk sözleşme tekliflerinle başlarsın</span></button></div></div>`;
    if (typeof i18nApply === 'function') i18nApply(el);
  }
  window.childChoice19 = function (skip) {
    const el = document.getElementById('fullw'); if (el) el.hidden = true; GD.hold = 0;
    if (!skip || !g) { draw(); return; }
    const pick = n => Math.floor(Math.random() * Math.max(1, n));
    let k = 0;
    try {
      while (g.phase === 'child' && k++ < 40) {
        g.kchat = null;
        if (g.q) { const d = msDef(g.q); answerQ(d ? pick(visOpts(d.c).length) : 0); }
        let e = 0; while (g.ev && e++ < 12) choose(0);
        if (g.q) { const d = msDef(g.q); answerQ(d ? pick(visOpts(d.c).length) : 0); }
        if (g.phase === 'child') childYear();
      }
    } catch (e) { console.error(e); }
    g.kchat = null; sv(); draw(); toast('Çocukluğun geçti: artık 16 yaşındasın');
  };

  /* ---------- EKRAN REHBERİ ---------- */
  const GD = { on: 0, hold: 0, key: '', steps: [], i: 0 };
  window.GD19 = GD;
  const C = n => `card:${n}`;
  const GUIDE = {
    menu: [['.card.slot', 'Kayıt yuvası: yeni bir futbol hayatı burada başlar. “Yeni hayat”a bas; kayıtlı hayatına buradan devam edersin.'],
      ['.card.fullc', 'Tam Sürüm: ilk 2 profesyonel sezon ücretsiz. Beğenirsen tek seferlik satın alırsın; reklam ve abonelik yok.'],
      ['.card.coinbar', 'Miras Jetonu: günlük ödül, başarımlar ve sezon ödülleriyle kazanılır. Kararı geri almak, enerji ve tedavi gibi işlere harcanır.'],
      ['.card.scmenu', 'Senaryo Modu: hazır hikâyelerle (sakat yıldız, son dans…) hızlıca başla.'],
      ['.card.hallmenu', 'Miras Salonu: bitirdiğin hayatların ve efsanelerin burada saklanır.'],
      ['[onclick^="setOpen"]', 'Ayarlar: ses, oyun hızı, maç zorluğu, dil ve satın alımları geri yükleme.']],
    new: [[C(0), 'Kimlik: adını yaz, doğduğun ülkeyi ve şehrini seç. Kökenin sana ikinci bir milli takım hakkı verebilir.'],
      [C(1), 'Futbolcu: mevkin, oyun tarzın, vücut yapın ve kullandığın ayak. Tarzın, hangi özelliklerinin daha hızlı gelişeceğini belirler.'],
      [C(2), 'Hayat: ailenin durumu ve hayalin. Yoksul aile zor başlar ama hikâyesi güçlüdür; varlıklı aile kolay başlar.'],
      ['[onclick^="mk("]', 'Hazırsan buradan hayatına başla.']],
    child: [['.card:has([onclick^="childYear"])', 'Hikâyen: çocukluğun yıl yıl yazılır. “Bir yıl yaşa” ile ilerlersin; 5, 9, 12 ve 15 yaşında büyük kararlar gelir.'],
      ['.card.q', 'Karar anı: seçeneklerin altında ne kazandırıp ne götürdüğü yazar. Seçimin karakterini ve yeteneğini şekillendirir.'],
      ['#app .top', 'Üst çubuk: yaşın, paran ve jetonların. ☰ ile ana menüye dönersin; oyun her adımda kendini kaydeder.'],
      ['#nav', 'Alt menü: Ev (hikâyen), Hayat (ailen ve arkadaşların), Miras (geride bıraktıkların).']],
    tab_home: [['.card.q', 'Hayatından bir an: kararların kariyerini ve ilişkilerini etkiler. Seçenek altındaki etkileri oku.'],
      ['.card:has([onclick^="weekGo"])', 'Bu hafta: maçların ve enerjin. “Haftayı başlat” ile hafta oynanır; maçta kritik anlarda topu sen yönetirsin.'],
      ['[onclick*="adSkipWeeks"]', 'Hızlı ilerle: 4 haftayı ya da bütün sezonu otomatik oynatır (Tam Sürüm).'],
      ['.card.dpcard', 'Günün Pozisyonu: her gün yeni bir pozisyon, herkese ücretsiz. Başarırsan jeton kazanırsın.'],
      ['.card:has(.kpi)', 'Form, kondisyon ve moral: hocanın seni ilk 11’e koyup koymayacağını bunlar belirler.'],
      ['#app .top', 'Üst çubuk: yaşın, kulübün, genel gücün, enerjin ve paran. Enerjiye basınca harcama ekranı açılır.'],
      ['#nav', 'Alt menü: Antrenman, Fikstür, Kariyer, Hayat, Para ve Miras. Her sekmeye ilk girdiğinde orayı da tek tek anlatacağım.']],
    tab_en: [[C(0), 'Bu haftaki enerjin: aşağıdaki işlere sen harcarsın. Harcamadığın enerji dinlenmeye döner.'],
      [C(1), 'Antrenman: özelliklerini geliştirir ama kondisyonunu düşürür.'],
      [C(2), 'Toparlanma: dinlenme ve bakım. Sakatlık riskini azaltır, kondisyonu yükseltir.'],
      [C(3), 'Yaşam: ailen, partnerin ve arkadaşlarınla vakit. Mutluluğunu ve ilişkilerini güçlendirir.'],
      [C(4), 'İş: futbol dışı gelir ve fırsatlar.'],
      [C(5), 'Medya: ünün ve taraftar sevgisi. Dikkat, yanlış bir söz krize dönüşebilir.'],
      [C(7), 'Özel yetenekler: belirli seviyelere ulaşınca açılan özel hareketlerin.'],
      [C(8), 'Özellikler: şut, pas, hız, teknik, fizik… Hepsi birlikte genel gücünü oluşturur.']],
    tab_fix: [[C(0), 'Sezon takvimi: lig, kupa, Avrupa ve milli maçların. Üstteki düğmelerle lig tablosuna ve kupaya bakabilirsin.']],
    tab_car: [[C(0), 'Kulübün: sözleşmen, rolün ve maaşın. Rolün (as, rotasyon, yedek) ne kadar oynayacağını belirler.'],
      [C(1), 'Menajer: transfer ve sözleşme pazarlığında yanında olur; karşılığında komisyon alır.'],
      [C(2), 'Kariyer: kupaların, ödüllerin ve sezon sezon istatistiklerin.'],
      [C(4), 'Milli takım: formunu korursan çağrılırsın; büyük turnuvalar burada.'],
      [C(5), 'Yaşayan rakip: seninle aynı kuşaktan bir yıldız. Kariyerin boyunca seninle yarışır.']],
    tab_life: [[C(0), 'Ailen: anne, baba ve kardeşlerinle ilişkin. Onlara zaman ayırmak mutluluğunu artırır.'],
      [C(1), 'Partner ve çocuklar: evlenirsen ve çocuğun olursa mirasın onlara geçer.'],
      [C(2), 'Arkadaşların: zor günlerinde destek olurlar.']],
    tab_fin: [[C(0), 'Net servet: bütün paran, yatırımların ve mülklerin.'],
      [C(1), 'Bu yıl: gelirlerin ve giderlerin.'],
      [C(3), 'Gider kalemleri: ev, araba ve yaşam tarzı. Yüksek giderler serveti eritir.']],
    tab_leg: [[C(0), 'Miras Puanı: kariyerinle ve hayatınla geride bıraktığın iz.'],
      [C(1), 'Mirası devret: emekli olunca oyuna çocuğunla devam edebilirsin.'],
      [C(2), 'Miras Defteri: hayatının dönüm noktaları burada yazılı kalır.']],
    tab_own: [[C(0), 'Kulübün sahibi sensin: bütçe, kadro ve tesis kararları burada.']],
    tab_coach: [[C(0), 'Teknik direktörlük: kadronu kur, taktiğini seç, maçları kenardan yönet.']],
    offers: [[C(0), 'Teklifler: kulüpler seni istiyor. Rol (as, rotasyon, yedek), maaş ve süreye bak.'],
      ['.card.offer', 'Her kartta “İmzala” teklifi hemen kabul eder; “Pazarlık” seni masaya oturtur.'],
      ['[onclick^="declineOffers"]', 'Hiçbirini beğenmezsen reddedebilirsin; sonra yeni teklifler gelebilir.']],
    nego: [[C(0), 'Masadaki hava: sakin → kopma noktası. Sabır biterse kulüp masadan kalkar.'],
      [C(1), 'Talepler: maaşı, süreyi ve maddeleri − / + ile ayarla.'],
      [C(2), 'Teklifini ver ve sportif direktörün sözlerini oku. Anlaşma olunca “İmzala” çıkar.']],
    num: [[C(1), 'Forma numaranı seç. Koyu numaralar dolu; istersen sahibinden isteyebilirsin.']],
    season: [[C(0), 'Sezon sonu: sıralaman, golün, ortalaman ve sezon ödülün.'],
      ['[onclick^="seasonCont"]', '“Devam” ile yaz dönemine ve yeni sezona geçersin.']],
    shop: [['.card.shoph', 'Mağaza sekmeleri: Jeton, Bilet, Harca, Görünüm, Paketler ve Başarımlar.'],
      ['.card.fullc', 'Tam Sürüm: tek seferlik satın alma. Jeton paketi ya da abonelik yok.']],
  };
  window.GUIDE19 = GUIDE;
  function guideKey() {
    if (typeof scr === 'undefined') return '';
    if (scr === 'menu') return 'menu';
    if (!g) return scr === 'new' ? 'new' : '';
    if (scr === 'game') { if (g.ended && !g.heirDone) return ''; if (g.phase === 'child') return 'child'; return 'tab_' + tab; }
    return GUIDE[scr] ? scr : '';
  }
  function findEl(sel) {
    try {
      if (sel.startsWith('card:')) { const n = +sel.slice(5), w = document.querySelector('#app .wrap'); return w ? w.querySelectorAll(':scope > .card')[n] || null : null; }
      const el = document.querySelector(sel.startsWith('#nav') ? sel : (sel.startsWith('#app') ? sel : '#app ' + sel)); return el;
    } catch (e) { return null; }
  }
  const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
  function modalOpen() { return ['tut', 'setp', 'fullw', 'scdlg', 'hallp'].some(id => { const e = document.getElementById(id); return e && !e.hidden && getComputedStyle(e).display !== 'none'; }) || (() => { const d = document.getElementById('dlg'); return d && !d.hidden; })(); }
  window.guideCheck = function () {
    try {
      if (GD.on || GD.hold) return; const A = acct(); if (!A.guide) A.guide = {};
      const key = guideKey(); if (!key || A.guide[key]) return;
      if (modalOpen()) return setTimeout(guideCheck, 900);
      const steps = (GUIDE[key] || []).filter(s => visible(findEl(s[0])));
      if (!steps.length) return;
      A.guide[key] = 1; acctSave();
      GD.on = 1; GD.key = key; GD.steps = steps; GD.i = 0; guideShow();
    } catch (e) { console.error(e); }
  };
  function guideShow() {
    let ov = document.getElementById('guide'); if (!ov) { ov = document.createElement('div'); ov.id = 'guide'; document.body.appendChild(ov); }
    const s = GD.steps[GD.i]; let el = findEl(s[0]);
    if (!visible(el)) { return guideNext(); }
    const fixed = s[0].startsWith('#nav') || s[0] === '#app .top';
    const H = innerHeight, tall = !fixed && el.getBoundingClientRect().height > H * .5;
    if (tall) { el.scrollIntoView({ block: 'start' }); scrollBy(0, -90); }
    else if (!fixed) { const r0 = el.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > H - 90) el.scrollIntoView({ block: 'center' }); }
    const r0 = el.getBoundingClientRect(), r = tall ? { left: r0.left, top: r0.top, width: r0.width, height: Math.min(r0.height, H * .42) } : r0, pad = 6;
    const box = { x: Math.max(4, r.left - pad), y: Math.max(4, r.top - pad), w: Math.min(innerWidth - 8, r.width + pad * 2), h: Math.min(H - 8, r.height + pad * 2) };
    const below = box.y + box.h + 14, spaceB = H - below, spaceA = box.y - 14;
    const pos = spaceB >= 190 || spaceB >= spaceA ? `top:${Math.min(below, H - 200)}px` : `bottom:${Math.max(8, H - box.y + 14)}px`;
    const last = GD.i === GD.steps.length - 1;
    ov.hidden = false;
    ov.innerHTML = `<div class="gd-hole" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px"></div>
    <div class="gd-tip" style="${pos}"><div class="gd-h"><span class="eyebrow gold">🧭 Rehber</span><span class="m" data-notr>${GD.i + 1}/${GD.steps.length}</span></div>
    <p class="gd-t">${esc(s[1])}</p><div class="gd-a"><button class="lnk" onclick="guideEnd19(1)">Rehberi kapat</button><button class="btn" onclick="guideNext19()">${last ? 'Anladım ✓' : 'İleri →'}</button></div></div>`;
    if (typeof i18nApply === 'function') i18nApply(ov);
  }
  window.guideRefresh19 = () => { try { if (GD.on) guideShow(); } catch (e) { } };
  function guideNext() { GD.i++; if (GD.i >= GD.steps.length) return guideEnd(0); guideShow(); }
  function guideEnd(all) {
    const ov = document.getElementById('guide'); if (ov) { ov.hidden = true; ov.innerHTML = ''; }
    GD.on = 0; if (all) { const A = acct(); A.guideOff = 1; Object.keys(GUIDE).forEach(k => A.guide[k] = 1); acctSave(); toast('Rehberi Ayarlar’dan tekrar açabilirsin'); }
    setTimeout(guideCheck, 200);
  }
  window.guideNext19 = guideNext; window.guideEnd19 = guideEnd;
  window.guideReset19 = function () { const A = acct(); A.guide = {}; A.guideOff = 0; acctSave(); toast('Rehber açıldı: her ekranı yeniden tek tek anlatacağım'); if (scr === 'menu' || !g) menu(); else draw(); setTimeout(guideCheck, 250); };
  addEventListener('resize', () => { if (GD.on) guideShow(); });

  const _draw = draw;
  draw = function () {
    if (g && isFull() && !g.heirPass) g.heirPass = 1; /* Tam Sürüm: kuşaklar boyu devam */
    const r = _draw.apply(this, arguments);
    if (GD.on) setTimeout(() => { if (!GD.on) return; if (guideKey() !== GD.key) { const ov = document.getElementById('guide'); if (ov) ov.hidden = true; GD.on = 0; guideCheck(); } else guideShow(); }, 60);
    else setTimeout(guideCheck, 160);
    return r;
  };

  /* ---------- stil ---------- */
  const st = document.createElement('style');
  st.textContent = `
  #guide{position:fixed;inset:0;z-index:9990}
  #guide .gd-hole{position:fixed;border-radius:14px;border:2px solid var(--gold,#f2c14e);box-shadow:0 0 0 9999px rgba(4,8,16,.74),0 0 22px rgba(242,193,78,.55);pointer-events:none;transition:all .22s ease;animation:gdp 1.6s ease-in-out infinite}
  @keyframes gdp{50%{box-shadow:0 0 0 9999px rgba(4,8,16,.74),0 0 34px rgba(242,193,78,.85)}}
  #guide .gd-tip{position:fixed;left:14px;right:14px;max-width:420px;margin:0 auto;background:var(--card,#16202c);border:1px solid rgba(242,193,78,.45);border-radius:16px;padding:14px 16px;box-shadow:0 12px 40px rgba(0,0,0,.5);animation:gdin .25s ease}
  @keyframes gdin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  #guide .gd-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
  #guide .gd-t{margin:0 0 12px;font-size:15px;line-height:1.45}
  #guide .gd-a{display:flex;justify-content:space-between;align-items:center;gap:10px}
  #guide .gd-a .btn{min-width:120px}
  .fullwc{max-height:92vh;overflow:auto}
  .fw-hero{text-align:center;margin:4px 0 10px}.fw-hero h2{margin:6px 0}.fw-ic{font-size:44px;line-height:1}
  .fw-perks{list-style:none;padding:0;margin:8px 0;display:grid;gap:7px}
  .fw-perks li{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.04);border-radius:10px;padding:7px 10px}
  .fw-perks li>span{font-size:20px;width:26px;text-align:center}.fw-perks b{display:block;font-size:14px}.fw-perks small{opacity:.7;font-size:12px}
  .fw-no{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;font-size:12px;opacity:.85;margin:6px 0 10px}
  .fw-buy{width:100%}
  .fw-ok{color:var(--gold,#f2c14e);font-size:22px;font-weight:800}
  .card.fullc{border:1px solid rgba(242,193,78,.45);background:linear-gradient(135deg,rgba(242,193,78,.12),rgba(242,193,78,.02))}
  .card.fullc.on{padding-top:10px;padding-bottom:10px}
  .card.slot.locked{opacity:.72}
  `;
  document.head.appendChild(st);
})();
