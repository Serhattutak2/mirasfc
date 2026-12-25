// ============================================================
// 2.0 — OYUN AKIŞI
//  • Sade eylem listesi: şu an yapılamayanlar tek bir katlanır bölümde
//  • Sabah raporu: dün gece, stoklar, hava ve bugünün önerisi tek kartta
//  • Haftalık hedefler (Günün görevleri sayfasında, büyük ödül)
//  • İlk gece: fırtınada ilk kılavuzluk (kolay, öğretici)
//  • Ücretsiz kısım uzadı: Bölüm 2 bitince ve en az 10. gün, ya da 21. gün
// ============================================================

// ---------------------------------------------------------------- sade eylem listesi
const _eylemHtml20 = eylemHtml;
eylemHtml = function (liste) {
  EYL = liste;
  const acik = [], kapali = [];
  liste.forEach((e, i) => {
    if (e.bilgi) { acik.push(`<div class="bilgi">${e.bilgi}</div>`); return; }
    const ok = e.kosul === undefined || e.kosul;
    const ust = `${e.dk ? sureStr(e.dk) : ''}${e.en ? (e.dk ? ' · ' : '') + '⚡' + e.en : ''}`;
    if (ok) acik.push(`<button class="eylem${e.ana ? ' ana' : ''}" onclick="eylem(${i})"><span>${e.ad}</span>${ust ? `<small>${ust}</small>` : ''}</button>`);
    else kapali.push(`<div class="kilitli-eylem"><span>${e.ad}</span><em>${e.neden || ''}</em></div>`);
  });
  if (!kapali.length) return acik.join('');
  if (!acik.some(x => x.startsWith('<button'))) return acik.join('') + `<div class="kilitli-baslik">🔒 ${L('Şu an yapılamıyor', 'Not possible right now', 'No es posible ahora')}</div>` + kapali.join('');
  return acik.join('') + `<details class="kilitli-grup"><summary>🔒 ${L(`Şu an yapılamayanlar (${kapali.length})`, `Not available yet (${kapali.length})`, `Aún no disponibles (${kapali.length})`)}</summary>${kapali.join('')}</details>`;
};

// ---------------------------------------------------------------- sabah raporu
if (AYAR.rapor === undefined) AYAR.rapor = true;
function yemekSay() { return Object.keys(S.canta).filter(id => K[id] && K[id].yemek && !K[id].hatira).reduce((a, id) => a + S.canta[id], 0); }
const HAVA_IK = { acik:'☀️', bulutlu:'⛅', yagmur:'🌧️', firtina:'⛈️', sis:'🌫️' };
const HAVA_AD = { acik:['Açık', 'Clear', 'Despejado'], bulutlu:['Bulutlu', 'Cloudy', 'Nublado'], yagmur:['Yağmurlu', 'Rainy', 'Lluvioso'], firtina:['Fırtına', 'Storm', 'Tormenta'], sis:['Sisli', 'Foggy', 'Niebla'] };
const _sabah20 = sabah;
sabah = function () {
  const once = { seyir:S.seyir.length, puan:S.puan, gece:S.gece ? S.gece.yanan : 0, mor:S.g.mor };
  const r = _sabah20.apply(this, arguments);
  try { if (AYAR.rapor && !window.TANITIM && !S.bitti) sabahRaporu(once); } catch (e) {}
  return r;
};
function sabahRaporu(once) {
  const yandi = Math.round((once.gece || 0) / 60), gemi = S.seyir.length - once.seyir, yakit = (S.lamba.yakit || 0) + (S.canta.gaz || 0) * 10;
  const yemek = yemekSay(), su = S.canta.tsu || 0, odun = S.canta.odun || 0;
  const satir = (ik, ad, deger, kotu) => `<div class="rapor-satir${kotu ? ' kotu' : ''}"><span>${ik} ${ad}</span><b>${deger}</b></div>`;
  const oneri = yakit < 10 ? L('⛽ Yakıt bu gece yetmez! Batık gemide ya da koyda gaz yağı ara.', '⛽ Not enough fuel for tonight! Look for kerosene in the wreck or the cove.', '⛽ ¡No hay combustible para esta noche! Busca queroseno en el naufragio o en la cala.')
    : su < 2 ? L('💧 Suyun azaldı. Zeytinlikteki kaynaktan su doldur.', '💧 You\'re low on water. Fill up at the spring in the olive grove.', '💧 Te queda poca agua. Llena botellas en el manantial del olivar.')
    : yemek < 3 ? L('🍽️ Yiyecek az. Koyda balık tut ya da kıyıyı tara.', '🍽️ Food is low. Fish in the cove or comb the shore.', '🍽️ Queda poca comida. Pesca en la cala o recorre la orilla.')
    : S.yarin === 'firtina' ? L('⛈️ Yarın fırtına var. Bugün odun ve yakıt topla, tekneyi bağla.', '⛈️ A storm is coming tomorrow. Gather wood and fuel today.', '⛈️ Mañana hay tormenta. Hoy reúne leña y combustible.')
    : odun < 3 && mevsimId() === 'kis' ? L('🪵 Kışta odunsuz kalma. Zeytinlikten odun topla.', '🪵 Don\'t run out of wood in winter. Gather it in the olive grove.', '🪵 No te quedes sin leña en invierno. Recógela en el olivar.')
    : L('🗺️ Hazırlıkların tamam. Bugün keşfe çık ya da evini geliştir.', '🗺️ You\'re well stocked. Explore today or improve your home.', '🗺️ Estás bien abastecido. Explora hoy o mejora tu casa.');
  sirayaAl(`<h3><span>🌅</span>${L(`Gün ${S.gun} · Sabah raporu`, `Day ${S.gun} · Morning report`, `Día ${S.gun} · Informe de la mañana`)}</h3>
    <div class="rapor-ust">${M().ik} ${N(M().ad)} · ${HAVA_IK[S.hava] || ''} ${N(HAVA_AD[S.hava] || ['', ''])} → ${L('yarın', 'tomorrow', 'mañana')} ${HAVA_IK[S.yarin] || ''}</div>
    <div class="rapor-kutu"><div class="rapor-bas">🏮 ${L('Dün gece', 'Last night', 'Anoche')}</div>
      ${satir('🔥', L('Fener yandı', 'Light burned', 'La luz ardió'), yandi + ' ' + L('saat', 'h', 'h'), yandi < 9)}
      ${satir('🚢', L('Işığını gören gemi', 'Ships that saw your light', 'Barcos que vieron tu luz'), gemi)}
      ${satir('⭐', L('Puan', 'Score', 'Puntos'), (S.puan - once.puan >= 0 ? '+' : '') + (S.puan - once.puan))}</div>
    <div class="rapor-kutu"><div class="rapor-bas">🎒 ${L('Stoklar', 'Supplies', 'Provisiones')}</div>
      ${satir('⛽', L('Yakıt', 'Fuel', 'Combustible'), yakit + ' ' + L('saat', 'h', 'h'), yakit < 10)}
      ${satir('🍽️', L('Yiyecek', 'Food', 'Comida'), yemek, yemek < 3)}
      ${satir('💧', L('İçme suyu', 'Drinking water', 'Agua potable'), su, su < 2)}
      ${satir('🪵', L('Odun', 'Wood', 'Leña'), odun, odun < 2)}</div>
    <div class="rapor-oneri">${oneri}</div>
    <button class="eylem ana" onclick="kapat()"><span>${L('Güne başla', 'Start the day', 'Empezar el día')}</span></button>
    <button class="kapat" onclick="AYAR.rapor=false;ayarKaydet();kapat();toast(L('Sabah raporu kapatıldı (Ayarlar\\'dan açabilirsin).','Morning report off (turn it on in Settings).','Informe desactivado (actívalo en Ajustes).'))">${L('Bir daha gösterme', 'Don\'t show again', 'No mostrar más')}</button>`);
}

// ---------------------------------------------------------------- haftalık hedefler
const HAFTA_TIP = {
  gemi:   { ik:'🚢', n:[4, 6], ad:n => [`${n} gemi ışığını görsün`, `${n} ships see your light`, `Que ${n} barcos vean tu luz`], deger:() => S.seyir.length },
  tam:    { ik:'🔥', n:[5, 6], ad:n => [`Feneri ${n} gece sabaha kadar yak`, `Keep the light burning all night ${n} times`, `Mantén la luz toda la noche ${n} veces`], deger:() => S.ist.tamGece || 0 },
  kilavuz:{ ik:'🔦', n:[1, 2], ad:n => [`${n} gemiye fırtınada yol göster`, `Guide ${n} ship(s) through a storm`, `Guía ${n} barco(s) en la tormenta`], deger:() => S.kilavuz || 0, kosul:() => S.gun > 3 },
  sefer:  { ik:'⛵', n:[1, 1], ad:n => [`${n} kez denize açıl (sefer)`, `Make ${n} sea voyage`, `Haz ${n} travesía`], deger:() => S.ist.sefer || 0, kosul:() => (S.ist.sefer || 0) > 0 },
  puan:   { ik:'⭐', n:[20, 30], ad:n => [`${n} puan kazan`, `Earn ${n} points`, `Gana ${n} puntos`], deger:() => S.puan },
  gorev:  { ik:'📋', n:[10, 14], ad:n => [`${n} günlük görev bitir`, `Finish ${n} daily tasks`, `Completa ${n} tareas diarias`], deger:() => S.haftaGorev || 0 },
};
function haftaKur() {
  const no = Math.floor((S.gun - 1) / 7);
  if (S.hafta && S.hafta.no === no) return S.hafta;
  const havuz = Object.keys(HAFTA_TIP).filter(k => !HAFTA_TIP[k].kosul || HAFTA_TIP[k].kosul()).sort(() => Math.random() - .5).slice(0, 3);
  S.hafta = { no, alindi:false, hedef:havuz.map(t => { const d = HAFTA_TIP[t]; return { tip:t, n:rnd(d.n[0], d.n[1]), bas:d.deger() }; }) };
  return S.hafta;
}
function haftaDurum() { const h = haftaKur(); return h.hedef.map(g => ({ ...g, ilerleme:Math.max(0, HAFTA_TIP[g.tip].deger() - g.bas) })); }
function haftaKontrol() {
  if (!S || S.bitti) return; const h = haftaKur(); if (h.alindi) return;
  if (haftaDurum().every(g => g.ilerleme >= g.n)) {
    h.alindi = true; S.tuccar.kredi += 20; S.g.mor = kis(S.g.mor + 20);
    const od = { gaz:2, konserve:2, ilac:1 }; for (const [k, n] of Object.entries(od)) if (K[k]) ekle(k, n);
    S.haftaSeri = (S.haftaSeri || 0) + 1;
    sirayaAl(`<h3><span>🏆</span>${L('Haftalık hedef tamam!', 'Weekly goal complete!', '¡Objetivo semanal cumplido!')}</h3><div class="aciklama">${L('Liman İdaresi bu haftaki çalışmanı duydu ve erzak teknesiyle ödül gönderdi.', 'The Harbour Office heard about your week and sent a reward with the supply boat.', 'La Capitanía se enteró de tu semana y envió una recompensa con la barca.')}</div>
      <div class="odul-satir">💰 +20 · ⛽ +2 · 🥫 +2 · 💊 +1 · 🙂 +20</div><button class="eylem ana" onclick="kapat()"><span>${L('Harika', 'Great', 'Genial')}</span></button>`);
    try { basarimKontrol(); } catch (e) {}
  }
}
// günlük görev sayacı (haftalık "görev" hedefi için)
if (typeof ggKontrol === 'function') {
  const _ggK20 = ggKontrol;
  ggKontrol = function () {
    const once = S && S.gg ? S.gg.gorev.filter(g => g.ok).length : 0;
    const r = _ggK20.apply(this, arguments);
    const sonra = S && S.gg ? S.gg.gorev.filter(g => g.ok).length : 0;
    if (sonra > once) S.haftaGorev = (S.haftaGorev || 0) + (sonra - once);
    return r;
  };
}
const _ggAc20 = ggAc;
ggAc = function () {
  _ggAc20.apply(this, arguments);
  const s = $('sayfa'); if (!s) return;
  const h = haftaKur(), d = haftaDurum(), kalan = 7 - ((S.gun - 1) % 7);
  const div = document.createElement('div'); div.className = 'hafta-panel';
  div.innerHTML = `<div class="hafta-baslik">🏆 ${L('Haftalık hedef', 'Weekly goal', 'Objetivo semanal')} <small>${h.alindi ? '✅' : L(`${kalan} gün kaldı`, `${kalan} days left`, `quedan ${kalan} días`)}</small></div>` +
    d.map(g => { const t = HAFTA_TIP[g.tip], y = Math.min(100, Math.round(g.ilerleme / g.n * 100)); return `<div class="hafta-hedef${g.ilerleme >= g.n ? ' bitti' : ''}"><span>${t.ik} ${N(t.ad(g.n))}</span><small>${Math.min(g.ilerleme, g.n)}/${g.n}</small><div class="hafta-cubuk"><i style="width:${y}%"></i></div></div>`; }).join('') +
    `<div class="ipucu">${L('Üçü de bitince: 💰 20 lira, ⛽ 2 gaz, 🥫 2 konserve, 💊 ilaç ve büyük moral.', 'Finish all three: 💰 20 lira, ⛽ 2 kerosene, 🥫 2 tins, 💊 medicine and a big morale boost.', 'Completa los tres: 💰 20 liras, ⛽ 2 de queroseno, 🥫 2 latas, 💊 medicina y mucha moral.')}</div>`;
  const k = s.querySelector('button.kapat'); if (k) k.before(div); else s.appendChild(div);
};
setInterval(() => { try { if (S && $('giris').classList.contains('gizli')) haftaKontrol(); } catch (e) {} }, 2500);

// ---------------------------------------------------------------- ilk gece: öğretici kılavuzluk
if (typeof geceOlayi === 'function' && typeof kilavuzBaslat === 'function') {
  const _geceOlayi20 = geceOlayi;
  geceOlayi = function () {
    if (!S.ilkKilavuz && S.gun <= 2 && S.lamba.acik && !window.TANITIM) {
      S.ilkKilavuz = true; S.ilkKilavuzAktif = true; S.kilavuzGun = S.gun;
      S.kilavuzGemi = ['Küçük Ayşe', 'Little Ayşe', 'Pequeña Ayşe'];
      return 'ilkkilavuz';
    }
    return _geceOlayi20.apply(this, arguments);
  };
  Object.assign(OLAYLAR, {
    ilkkilavuz: { ik:'🌊', baslik:['İlk gece: ışıktaki tekne', 'First night: a boat in the light', 'Primera noche: un barco en la luz'],
      metin:()=>['Feneri yaktığın ilk gece, rüzgâr birden sertleşiyor. Karanlıkta küçük bir balıkçı teknesinin feneri sallanıyor: Küçük Ayşe. Koyun yerini bilmiyorlar; kayalara gidiyorlar! Bekçinin asıl işi budur: huzmeyi onlara çevir, koya kadar yol göster.',
                 'On your first night with the lamp lit, the wind suddenly rises. In the dark a small fishing boat\'s lantern sways: the Little Ayşe. They don\'t know where the cove is and they\'re heading for the rocks! This is the keeper\'s real job: turn the beam on them and guide them into the cove.',
                 'En tu primera noche con la lámpara encendida, el viento arrecia de golpe. En la oscuridad se balancea el farol de un pequeño pesquero: el Pequeña Ayşe. No saben dónde está la cala y van hacia las rocas. Este es el verdadero trabajo del farero: dirige el haz hacia ellos y guíalos hasta la cala.'],
      secenek:()=>[{ ad:['Huzmeyi çevir (öğretici)', 'Turn the beam (tutorial)', 'Girar el haz (tutorial)'], fn:()=>{ setTimeout(() => kilavuzBaslat(), 350); return null; } }] },
  });
  const _klvB20 = kilavuzBaslat;
  kilavuzBaslat = function () {
    const r = _klvB20.apply(this, arguments);
    if (S.ilkKilavuzAktif && typeof KLV !== 'undefined' && KLV) { KLV.zor = .5; KLV.sure = 60; KLV.firt = false; S.ilkKilavuzAktif = false; }
    return r;
  };
}

// ---------------------------------------------------------------- ücretsiz kısım uzadı
if (typeof tamGerekli === 'function') {
  tamGerekli = function () {
    if (!S || S.bitti || window.TANITIM || tamSurum()) return false;
    return ((S.bolum || 0) >= 2 && S.gun >= 10) || S.gun >= 21;
  };
}

// ---------------------------------------------------------------- ayarlar: sabah raporu düğmesi
const _ayarAc20 = ayarAc;
ayarAc = function () {
  _ayarAc20.apply(this, arguments);
  const s = $('sayfa'); const ilk = s.querySelector('button.eylem'); if (!ilk) return;
  const b = document.createElement('button'); b.className = 'eylem';
  b.innerHTML = `<span>🌅 ${L('Sabah raporu', 'Morning report', 'Informe de la mañana')}</span><small>${AYAR.rapor ? L('Açık', 'On', 'Activado') : L('Kapalı', 'Off', 'Desactivado')}</small>`;
  b.onclick = () => { AYAR.rapor = !AYAR.rapor; ayarKaydet(); kapat(); setTimeout(ayarAc, 320); };
  ilk.before(b);
};

// ---------------------------------------------------------------- performans: günlük sınırlı (kayıt küçük kalsın, oyun donmasın)
const GUNLUK_SINIR = 100;
function gunlukKirp() { try { if (S && S.gunluk && S.gunluk.length > GUNLUK_SINIR) S.gunluk.splice(0, S.gunluk.length - GUNLUK_SINIR); } catch (e) {} }
const _sabahK20 = sabah;
sabah = function () { const r = _sabahK20.apply(this, arguments); gunlukKirp(); return r; };
setInterval(gunlukKirp, 5000);
