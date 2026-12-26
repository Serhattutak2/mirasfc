// ============================================================
// 2.1 — TEKRAR OYNATAN SİSTEMLER
//  • Günün Denemesi: her gün herkes için aynı ada, 3 gece hayatta kal, skorunu geç
//  • Kış etkinliği (15 Aralık – 15 Ocak, gerçek tarih): kar, yılbaşı çamı, günlük kış hediyesi
//  • Fotoğraf modu: arayüzü gizle, saati seç, fotoğrafı kaydet/paylaş
//  • Hatırlatma bildirimleri (izin verilirse; uygulama kapalıyken)
// ============================================================

// ---------------------------------------------------------------- Günün Denemesi
window.MEYDAN = false;
function meydanTohum() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function meydanKayit() { AYAR.meydan = AYAR.meydan || {}; return AYAR.meydan; }
function meydanBasla() {
  const tohum = meydanTohum();
  window.MEYDAN = true; KAYIT = 'fener-meydan';
  Math.random = mulberry(tohum);
  const kar = Object.keys(KARAKTERLER); const k = kar[tohum % kar.length];
  yeniOyun('normal', k); ESKI = null;
  $('giris').classList.add('gizli'); $('son-ekran').classList.add('gizli');
  KUYRUK.length = 0; try { _kapat16(); } catch (e) {}
  SAHNE_ANAHTAR = ''; ciz();
  const b = document.createElement('div'); b.id = 'tanitimBant';
  b.innerHTML = `<span>🎯 ${L('Günün Denemesi', 'Daily Challenge', 'Reto diario')} · ${L('3 gece hayatta kal', 'survive 3 nights', 'sobrevive 3 noches')}</span><button onclick="meydanBitir(false)">${L('Bitir', 'End', 'Terminar')}</button>`;
  document.body.appendChild(b);
  setTimeout(() => sirayaAl(`<h3><span>🎯</span>${L('Günün Denemesi', 'Daily Challenge', 'Reto diario')}</h3><div class="aciklama">${L('Bugün herkes aynı adada, aynı havayla ve aynı şansla oynuyor. 3 geceyi atlat: her gemi, her tam gece ve sabaha kalan sağlığın puan getirir. Skorunu paylaş, yarın yeni ada!', 'Today everyone plays the same island, with the same weather and the same luck. Survive 3 nights: every ship, every full night and the health you have left score points. Share your score, new island tomorrow!', 'Hoy todos juegan la misma isla, con el mismo tiempo y la misma suerte. Sobrevive 3 noches: cada barco, cada noche completa y la salud que te quede dan puntos. ¡Comparte tu puntuación; mañana, isla nueva!')}</div><div class="odul-satir">🏅 ${L('En iyi skorun', 'Your best', 'Tu mejor')}: ${meydanKayit()[tohum] || 0}</div><button class="eylem ana" onclick="kapat()"><span>${L('Başla', 'Start', 'Empezar')}</span></button>`), 400);
}
function meydanSkor() { return Math.max(0, Math.round(S.puan + S.seyir.length * 10 + (S.ist.tamGece || 0) * 15 + (S.bitti ? 0 : S.g.sag / 2) + (S.kilavuz || 0) * 20)); }
function meydanBitir(sag) {
  if (!window.MEYDAN || window.MEYDAN_SON) return; window.MEYDAN_SON = true;
  const tohum = meydanTohum(), skor = sag ? meydanSkor() : Math.round(meydanSkor() / 2), m = meydanKayit(), eniyi = Math.max(m[tohum] || 0, skor);
  m[tohum] = eniyi; if (sag) m.basari = true; m.seri = (m.son === tohum - 1 || m.son === tohum) ? (m.seri || 0) + (m.son === tohum ? 0 : 1) : 1; m.son = tohum; ayarKaydet();
  try { localStorage.removeItem('fener-meydan'); } catch (e) {}
  const metin = `🎯 ${L('Fener — Günün Denemesi', 'Fener — Daily Challenge', 'Fener — Reto diario')} ${String(tohum).slice(6)}.${String(tohum).slice(4, 6)}\n🏮 ${L('Skor', 'Score', 'Puntos')}: ${skor}\n🚢 ${S.seyir.length} · 🔥 ${S.ist.tamGece || 0} · ❤️ ${Math.round(S.g.sag)}`;
  window.KARNE = metin;
  sayfaAc(`<h3><span>${sag ? '🏆' : '🌊'}</span>${sag ? L('3 gece tamam!', '3 nights done!', '¡3 noches superadas!') : L('Deneme bitti', 'Challenge over', 'Reto terminado')}</h3>
    <div class="rapor-kutu"><div class="rapor-satir"><span>🏮 ${L('Bugünkü skorun', 'Today\'s score', 'Puntuación de hoy')}</span><b>${skor}</b></div><div class="rapor-satir"><span>🏅 ${L('Bugünün en iyisi', 'Today\'s best', 'Mejor de hoy')}</span><b>${eniyi}</b></div><div class="rapor-satir"><span>📆 ${L('Seri', 'Streak', 'Racha')}</span><b>${m.seri} ${L('gün', 'days', 'días')}</b></div></div>
    <button class="eylem ana" onclick="karnePaylas()"><span>📤 ${L('Skoru paylaş', 'Share your score', 'Compartir puntuación')}</span></button>
    <button class="eylem" onclick="location.reload()"><span>🏠 ${L('Ana menü', 'Main menu', 'Menú principal')}</span></button>`);
}
const _bitir26 = bitir;
bitir = function () { if (window.MEYDAN) { S.bitti = true; return meydanBitir(false); } return _bitir26.apply(this, arguments); };
setInterval(() => { try { if (window.MEYDAN && !window.MEYDAN_SON && S && S.gun >= 4 && !sayfaAcikMi()) meydanBitir(true); } catch (e) {} }, 1500);
// denemede: kayıt yuvaları, günlük hediye, ödeme ekranı ve sinema yok
if (typeof girisOdulKontrol === 'function') { const _go26 = girisOdulKontrol; girisOdulKontrol = function () { if (window.MEYDAN) return; return _go26.apply(this, arguments); }; }
if (typeof tamGerekli === 'function') { const _tg26 = tamGerekli; tamGerekli = function () { if (window.MEYDAN) return false; return _tg26.apply(this, arguments); }; }
// kapat sarmalayıcısı: deneme sonu sayfası açık kalsın
const _kapat26 = kapat;
kapat = function () { if (window.MEYDAN_SON) return; return _kapat26.apply(this, arguments); };
(() => { const a = $('bGirisAyar'); if (!a) return; const b = document.createElement('button'); b.id = 'bMeydan'; b.onclick = meydanBasla; a.before(b);
  const yaz = () => { const e = meydanKayit()[meydanTohum()]; b.textContent = '🎯 ' + L('Günün Denemesi', 'Daily Challenge', 'Reto diario') + (e ? ` · 🏅${e}` : ''); }; yaz(); setInterval(yaz, 2500); })();

// ---------------------------------------------------------------- kış etkinliği
function kisEtkinligi() { const d = new Date(), m = d.getMonth() + 1, g = d.getDate(); return (m === 12 && g >= 15) || (m === 1 && g <= 15); }
function karYag(ac) {
  let k = $('karKatman');
  if (!ac) { if (k) k.remove(); return; }
  if (k) return;
  k = document.createElement('div'); k.id = 'karKatman';
  k.innerHTML = Array.from({ length:26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${7 + (i % 5) * 1.6}s;animation-delay:-${(i * 1.3) % 9}s;font-size:${9 + (i % 4) * 3}px">❄</i>`).join('');
  document.body.appendChild(k);
}
setInterval(() => { try { const ac = kisEtkinligi() && AYAR.kar !== false && !document.body.classList.contains('fotomod'); karYag(ac); } catch (e) {} }, 3000);
function kisHediye() {
  if (!kisEtkinligi() || window.TANITIM || window.MEYDAN || document.body.classList.contains('fotomod') || !S || S.bitti || sayfaAcikMi() || KUYRUK.length || !$('giris').classList.contains('gizli')) return;
  const bugun = bugunStr(); if (AYAR.kisHediye === bugun) return;
  AYAR.kisHediye = bugun; ayarKaydet();
  const od = [{ gaz:1, kahve:2 }, { battaniye:1, kibrit:3 }, { konserve:2, ilac:1 }, { gaz:2 }, { kahve:1, inci:1 }][new Date().getDate() % 5];
  for (const [k, n] of Object.entries(od)) if (K[k]) ekle(k, n);
  sirayaAl(`<h3><span>🎄</span>${L('Kış hediyesi', 'Winter gift', 'Regalo de invierno')}</h3><div class="aciklama">${L('Kış etkinliği boyunca (15 Aralık – 15 Ocak) her gün kulenin kapısında bir hediye seni bekliyor.', 'During the winter event (15 December – 15 January) a gift waits for you at the tower door every day.', 'Durante el evento de invierno (15 de diciembre – 15 de enero) cada día te espera un regalo en la puerta de la torre.')}</div><div class="odul-satir">${Object.entries(od).filter(([k]) => K[k]).map(([k, n]) => K[k].ik + n).join(' · ')}</div><button class="eylem ana" onclick="kapat();ciz()"><span>${L('Teşekkürler', 'Thanks', 'Gracias')}</span></button>`);
}
setInterval(() => { try { kisHediye(); } catch (e) {} }, 3500);
Object.assign(YERKART, { yilbasi: { ad:['Yılbaşı çamı', 'New Year pine', 'Pino de Año Nuevo'], ik:'🎄', acik:['Kulenin önüne diktiğin küçük bir çam. Süsledikçe içini ısıtıyor.', 'A small pine you set up by the tower. It warms your heart as you decorate it.', 'Un pequeño pino junto a la torre. Te reconforta al decorarlo.'] } });
const _dunyaKartlari26 = dunyaKartlari;
dunyaKartlari = function (y) { const l = _dunyaKartlari26(y); if (y === 'fener' && kisEtkinligi()) l.push('yilbasi'); return l; };
const _ekYer26 = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYer26(id, e);
  if (id === 'yilbasi') {
    S.susle = S.susle || 0;
    e.push({ bilgi:L(`Süs: ${'✨'.repeat(Math.min(5, S.susle))} (${S.susle}/5)`, `Decorations: ${'✨'.repeat(Math.min(5, S.susle))} (${S.susle}/5)`, `Adornos: ${'✨'.repeat(Math.min(5, S.susle))} (${S.susle}/5)`) });
    e.push({ ad:L('Çamı süsle (kabuk, kozalak, bez)', 'Decorate the pine (shells, cones, cloth)', 'Decorar el pino (conchas, piñas, trapo)'), dk:30, en:3, ana:true, kosul:S.susGun !== S.gun && S.susle < 5,
      neden: S.susle >= 5 ? L('Çam tamamen süslendi.', 'The pine is fully decorated.', 'El pino está completamente decorado.') : L('Bugün süsledin.', 'You decorated it today.', 'Ya lo decoraste hoy.'),
      fn:()=>{ S.susGun = S.gun; S.susle++; S.g.mor = kis(S.g.mor + 8); if (S.susle >= 5) { ekle('kahve', 2); ekle('konserve', 2); }
        return S.susle >= 5 ? tr2('Çam pırıl pırıl! Yeni yılın ilk ışığı da senin fenerinden. (+8 moral, 🎁 kahve ve konserve)', 'The pine is sparkling! The first light of the new year comes from your lighthouse. (+8 morale, 🎁 coffee and tins)', '¡El pino brilla! La primera luz del año nuevo sale de tu faro. (+8 de moral, 🎁 café y latas)')
          : tr2('Deniz kabuklarını iplere dizip çama astın. (+8 moral)', 'You strung shells and hung them on the pine. (+8 morale)', 'Ensartaste conchas y las colgaste en el pino. (+8 de moral)'); } });
  }
};

// ---------------------------------------------------------------- fotoğraf modu
function fotoAc() {
  if (!UC || !UC.r) { toast(L('Fotoğraf modu için 3B grafik açık olmalı (Ayarlar).', 'Photo mode needs 3D graphics turned on (Settings).', 'El modo foto necesita los gráficos 3D activados (Ajustes).')); return; }
  try { kapat(); } catch (e) {}
  window.FOTO = { dk:S ? S.dk : 0 };
  document.body.classList.add('fotomod'); setTimeout(() => { try { ucBoyut(); } catch (e) {} }, 0);
  const p = document.createElement('div'); p.id = 'fotoPanel';
  const saat = [[6.5, '🌅', ['Şafak', 'Dawn', 'Alba']], [12, '☀️', ['Öğle', 'Noon', 'Mediodía']], [19.2, '🌇', ['Gün batımı', 'Sunset', 'Atardecer']], [22.5, '🌙', ['Gece', 'Night', 'Noche']]];
  p.innerHTML = `<div class="foto-saat">${saat.map(s => `<button onclick="fotoSaat(${s[0]})">${s[1]}<small>${N(s[2])}</small></button>`).join('')}</div><div class="foto-alt"><button onclick="fotoKapat()">✕</button><button class="foto-cek" onclick="fotoModCek()">📷</button><span></span></div>`;
  document.body.appendChild(p);
}
function fotoSaat(h) { if (!S) return; const gun = Math.floor(window.FOTO.dk / 1440); S.dk = gun * 1440 + Math.round(h * 60); if (h > 18 || h < 7) { S.lamba.acik = S.lamba.acik || S.lamba.yakit > 0; } SAHNE_ANAHTAR = ''; try { ucGuncelle(); } catch (e) {} }
function fotoKapat() { document.body.classList.remove('fotomod'); try { ucBoyut(); } catch (e) {} const p = $('fotoPanel'); if (p) p.remove(); if (S && window.FOTO) S.dk = window.FOTO.dk; window.FOTO = null; SAHNE_ANAHTAR = ''; ciz(); }
function fotoModCek() {
  try {
    if (UC.kp) UC.kp.render(0); else UC.r.render(UC.sahne, UC.kam);
    const url = UC.r.domElement.toDataURL('image/jpeg', .92);
    const f = document.createElement('div'); f.className = 'foto-flas'; document.body.appendChild(f); setTimeout(() => f.remove(), 400);
    fotoKapat();
    setTimeout(() => {
      sayfaAc(`<h3><span>📷</span>${L('Fotoğraf', 'Photo', 'Foto')}</h3><img class="foto-sonuc" src="${url}" alt=""><div class="ipucu">${L('Kaydetmek için fotoğrafa uzun bas.', 'Long-press the photo to save it.', 'Mantén pulsada la foto para guardarla.')}</div>
        <button class="eylem ana" onclick="fotoPaylas()"><span>📤 ${L('Paylaş', 'Share', 'Compartir')}</span></button>${kapatBtn()}`);
      window.FOTO_URL = url;
    }, 350);
  } catch (e) { toast(L('Fotoğraf çekilemedi.', 'Could not take the photo.', 'No se pudo hacer la foto.')); fotoKapat(); }
}
async function fotoPaylas() {
  try {
    const b = await (await fetch(window.FOTO_URL)).blob(); const dosya = new File([b], 'fener.jpg', { type:'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files:[dosya] })) { await navigator.share({ files:[dosya], text:L('Kumcuk Feneri — Fener: Ada\'da Hayatta Kal', 'Kumcuk Light — Fener: Island Survival Story', 'Faro de Kumcuk — Fener') }); return; }
  } catch (e) { return; }
  toast(L('Kaydetmek için fotoğrafa uzun bas.', 'Long-press the photo to save it.', 'Mantén pulsada la foto para guardarla.'));
}

// ---------------------------------------------------------------- hatırlatma bildirimleri
function bildirimEklenti() { try { const C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform()) return null; return (C.Plugins && C.Plugins.LocalNotifications) || (C.registerPlugin ? C.registerPlugin('LocalNotifications') : null); } catch (e) { return null; } }
async function bildirimIzin() {
  const P = bildirimEklenti(); if (!P) { toast(L('Bildirimler telefondaki uygulamada çalışır.', 'Notifications work in the phone app.', 'Las notificaciones funcionan en la app del teléfono.')); return false; }
  try { const r = await P.requestPermissions(); AYAR.bildirim = r && r.display === 'granted'; ayarKaydet(); return AYAR.bildirim; } catch (e) { return false; }
}
async function bildirimKur() {
  const P = bildirimEklenti(); if (!P || !AYAR.bildirim) return;
  try {
    await P.cancel({ notifications:[{ id:101 }, { id:102 }, { id:103 }] }).catch(() => {});
    const simdi = Date.now(), aksam = new Date(); aksam.setHours(19, 30, 0, 0); if (aksam.getTime() - simdi < 3 * 3600e3) aksam.setDate(aksam.getDate() + 1);
    const n = [
      { id:101, at:aksam, t:L('🏮 Akşam oluyor bekçi', '🏮 Evening is falling, keeper', '🏮 Cae la tarde, farero'), b:L('Kumcuk Feneri karanlıkta. Gemiler senin ışığını bekliyor.', 'Kumcuk Light is dark. The ships are waiting for your light.', 'El faro de Kumcuk está a oscuras. Los barcos esperan tu luz.') },
      { id:102, at:new Date(simdi + 3 * 864e5), t:L('🌊 Sisin içinde bir ışık…', '🌊 A light in the fog…', '🌊 Una luz en la niebla…'), b:L('Kumcuk\'ta seni bekleyen bir sır var. Hikâye kaldığın yerde.', 'A secret is waiting for you on Kumcuk. Your story is right where you left it.', 'Un secreto te espera en Kumcuk. Tu historia sigue donde la dejaste.') },
      { id:103, at:new Date(simdi + 7 * 864e5), t:L('⛈️ Fırtına yaklaşıyor', '⛈️ A storm is coming', '⛈️ Se acerca una tormenta'), b:L('Fener bir haftadır sönük. Kule seni bekliyor.', 'The light has been out for a week. The tower is waiting for you.', 'El faro lleva una semana apagado. La torre te espera.') },
    ];
    await P.schedule({ notifications:n.map(x => ({ id:x.id, title:x.t, body:x.b, schedule:{ at:x.at, allowWhileIdle:true } })) });
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { const P = bildirimEklenti(); if (!P || !AYAR.bildirim) return; if (document.hidden) bildirimKur(); else P.cancel({ notifications:[{ id:101 }, { id:102 }, { id:103 }] }).catch(() => {}); });
// 2. sabah, bir kez izin iste (önce açıklama)
setInterval(() => {
  try {
    if (AYAR.bildirimSoruldu || document.body.classList.contains('fotomod') || !bildirimEklenti() || !S || S.gun < 2 || window.TANITIM || window.MEYDAN || sayfaAcikMi() || KUYRUK.length || !$('giris').classList.contains('gizli')) return;
    AYAR.bildirimSoruldu = true; ayarKaydet();
    sirayaAl(`<h3><span>🔔</span>${L('Hatırlatma ister misin?', 'Want a reminder?', '¿Quieres recordatorios?')}</h3><div class="aciklama">${L('Akşam olduğunda "fener karanlıkta" diye nazikçe hatırlatalım. En fazla günde bir bildirim; Ayarlar\'dan kapatabilirsin.', 'We\'ll gently remind you in the evening that "the light is dark". At most one notification a day; turn it off in Settings.', 'Te recordaremos con suavidad al anochecer que «el faro está a oscuras». Como mucho una notificación al día; desactívalo en Ajustes.')}</div>
      <button class="eylem ana" onclick="kapat();bildirimIzin()"><span>🔔 ${L('Evet, hatırlat', 'Yes, remind me', 'Sí, recuérdamelo')}</span></button><button class="kapat" onclick="kapat()">${L('Şimdi değil', 'Not now', 'Ahora no')}</button>`);
  } catch (e) {}
}, 5000);

// ---------------------------------------------------------------- ayarlar
const _ayarAc26 = ayarAc;
ayarAc = function () {
  _ayarAc26.apply(this, arguments);
  const s = $('sayfa'); const ilk = s.querySelector('button.eylem'); if (!ilk) return;
  const kutu = document.createElement('div');
  kutu.innerHTML = `<button class="eylem" onclick="fotoAc()"><span>📷 ${L('Fotoğraf modu', 'Photo mode', 'Modo foto')}</span><small>${L('Feneri istediğin saatte çek', 'Capture the lighthouse at any hour', 'Fotografía el faro a cualquier hora')}</small></button>` +
    (bildirimEklenti() ? `<button class="eylem" onclick="(async()=>{ if(AYAR.bildirim){ AYAR.bildirim=false; ayarKaydet(); const P=bildirimEklenti(); P&&P.cancel({notifications:[{id:101},{id:102},{id:103}]}).catch(()=>{}); } else { await bildirimIzin(); } kapat(); setTimeout(ayarAc,320); })()"><span>🔔 ${L('Hatırlatmalar', 'Reminders', 'Recordatorios')}</span><small>${AYAR.bildirim ? L('Açık', 'On', 'Activado') : L('Kapalı', 'Off', 'Desactivado')}</small></button>` : '') +
    (kisEtkinligi() ? `<button class="eylem" onclick="AYAR.kar=AYAR.kar===false;ayarKaydet();kapat();setTimeout(ayarAc,320)"><span>❄️ ${L('Kar yağışı', 'Snowfall', 'Nieve')}</span><small>${AYAR.kar === false ? L('Kapalı', 'Off', 'Desactivado') : L('Açık', 'On', 'Activado')}</small></button>` : '');
  ilk.before(kutu);
};
BASARIMLAR.push(
  { id:'meydan', ik:'🎯', ad:['Günün Bekçisi', 'Keeper of the Day', 'Farero del día'], acik:['Bir Günün Denemesi\'nde 3 geceyi atlat.', 'Survive 3 nights in a Daily Challenge.', 'Sobrevive 3 noches en un reto diario.'], ok:()=>!!(AYAR.meydan && AYAR.meydan.basari) },
  { id:'yilbasi', ik:'🎄', ad:['Yeni Yıl Işığı', 'New Year Light', 'Luz de Año Nuevo'], acik:['Yılbaşı çamını tamamen süsle.', 'Fully decorate the New Year pine.', 'Decora por completo el pino de Año Nuevo.'], ok:()=>(S.susle || 0) >= 5 },
);
// fotoğraf modunda kamera tam ekran kadrajı kullanır
const _ucBoyut26 = ucBoyut;
ucBoyut = function () {
  _ucBoyut26.apply(this, arguments);
  try {
    if (!UC.r || !document.body.classList.contains('fotomod')) return;
    const w = window.innerWidth, h = window.innerHeight, k = 1.15, W = w * k, H = h * k;
    UC.kam.setViewOffset(W, H, (W - w) / 2, H / 2 - h * .42, w, h); UC.kam.updateProjectionMatrix();
  } catch (e) {}
};
