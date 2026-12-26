// ============================================================
// 2.0 — BEKÇİ MİRASI
//  Oyun bitince bir sonraki bekçiye bir emanet bırakırsın. Yeni oyun o emanetle,
//  önceki bekçinin notuyla başlar. Her bitirilen oyun "miras" sayısını artırır;
//  3 ve 6 mirasta ek başlangıç bonusu.
// ============================================================
const MIRAS_SEC = [
  { id:'yakit',   ik:'⛽', ad:['Yakıt deposu', 'Fuel store', 'Depósito de combustible'], ver:{ gaz:3 }, not:['Depoya birkaç teneke gaz bıraktım. İlk geceler en zorudur.', 'I left a few cans of kerosene in the store. The first nights are the hardest.', 'Dejé unas latas de queroseno en el depósito. Las primeras noches son las más duras.'] },
  { id:'erzak',   ik:'🥫', ad:['Erzak sandığı', 'Supply chest', 'Baúl de provisiones'], ver:{ konserve:4, tsu:3 }, not:['Merdiven altına bir sandık konserve ve su sakladım.', 'I hid a chest of tins and water under the stairs.', 'Escondí un baúl con latas y agua bajo la escalera.'] },
  { id:'ilac',    ik:'💊', ad:['İlaç çantası', 'Medicine bag', 'Botiquín'], ver:{ ilac:2, bez:2 }, not:['Ateşlenirsen dolaptaki çantaya bak.', 'If you get a fever, look in the bag in the cupboard.', 'Si te da fiebre, mira la bolsa del armario.'] },
  { id:'alet',    ik:'🧰', ad:['Alet kutusu', 'Toolbox', 'Caja de herramientas'], ver:{ civi:4, demir:2, bakirtel:1 }, not:['Atölye için ne lazımsa kutuda.', 'Whatever the workshop needs is in the box.', 'Todo lo que necesita el taller está en la caja.'] },
];
function mirasDurum() { AYAR.miras = AYAR.miras || { say:0, bekleyen:null }; return AYAR.miras; }
const _bitir23 = bitir;
bitir = function (son) {
  const r = _bitir23.apply(this, arguments);
  try {
    if (window.TANITIM) return r;
    const m = mirasDurum(); m.say = (m.say || 0) + 1; ayarKaydet();
    const el = $('sonMetin'); if (!el) return r;
    const kim = (KARAKTERLER[S.karakter || 'halil'] || KARAKTERLER.halil).ad, gun = S.gun;
    const d = document.createElement('div'); d.className = 'karne';
    d.innerHTML = `<div class="karne-baslik">🗝️ ${L('Bekçi mirası', 'The keeper\'s legacy', 'El legado del farero')}</div>
      <div style="font-size:13px;opacity:.85;margin-bottom:6px">${L('Bir sonraki bekçiye bir emanet bırak. Yeni oyunun bununla başlayacak.', 'Leave something for the next keeper. Your next game starts with it.', 'Deja algo para el próximo farero. Tu próxima partida empezará con ello.')}</div>
      <div class="miras-sec">${MIRAS_SEC.map(x => `<button class="eylem" onclick="mirasBirak('${x.id}','${kim}',${gun})"><span>${x.ik} ${N(x.ad)}</span></button>`).join('')}</div>`;
    el.after(d);
  } catch (e) {}
  return r;
};
function mirasBirak(id, kim, gun) {
  const m = mirasDurum(); m.bekleyen = { id, kim, gun }; ayarKaydet();
  document.querySelectorAll('.miras-sec button').forEach(b => { b.disabled = true; });
  toast(L('Emanet bırakıldı. Bir sonraki bekçi onu bulacak.', 'Legacy left. The next keeper will find it.', 'Legado dejado. El próximo farero lo encontrará.'));
}
const _yeniOyun23 = yeniOyun;
yeniOyun = function () {
  const r = _yeniOyun23.apply(this, arguments);
  try {
    if (window.TANITIM || window.MEYDAN) return r;
    const m = mirasDurum();
    if (m.bekleyen) {
      const x = MIRAS_SEC.find(a => a.id === m.bekleyen.id);
      if (x) {
        for (const [k, n] of Object.entries(x.ver)) if (K[k]) ekle(k, n);
        const kim = m.bekleyen.kim, gun = m.bekleyen.gun;
        gunlukYaz(`Kulede bir not buldum: "${x.not[0]}" — ${kim}, ${gun} gün bekçi.`, `I found a note in the tower: "${x.not[1]}" — ${kim}, keeper for ${gun} days.`, `Encontré una nota en la torre: «${x.not[2]}» — ${kim}, farero durante ${gun} días.`);
        S.mirasNot = [`🗝️ Önceki bekçiden emanet: ${x.ik} ${x.ad[0]}. "${x.not[0]}" — ${kim}`, `🗝️ A legacy from the previous keeper: ${x.ik} ${x.ad[1]}. "${x.not[1]}" — ${kim}`, `🗝️ Legado del farero anterior: ${x.ik} ${x.ad[2]}. «${x.not[2]}» — ${kim}`];
      }
      m.bekleyen = null; ayarKaydet();
    }
    if (m.say >= 3) { ekle('kibrit', 3); ekle('bez', 1); }
    if (m.say >= 6) { ekle('gaz', 1); S.g.mor = kis(S.g.mor + 10); }
  } catch (e) {}
  return r;
};
// emanet notunu ilk fırsatta göster
setInterval(() => { try { if (S && S.mirasNot && $('giris').classList.contains('gizli') && !sayfaAcikMi() && !KUYRUK.length) { const n = S.mirasNot; S.mirasNot = null; sirayaAl(`<h3><span>🗝️</span>${L('Bir emanet', 'A legacy', 'Un legado')}</h3><div class="mektup-kagit">${N(n)}</div><button class="eylem ana" onclick="kapat()"><span>${L('Teşekkürler, bekçi', 'Thank you, keeper', 'Gracias, farero')}</span></button>`); } } catch (e) {} }, 2000);
BASARIMLAR.push({ id:'miras3', ik:'🗝️', ad:['Bekçiler Zinciri', 'A Chain of Keepers', 'Una cadena de fareros'], acik:['Üç oyunu bitir; her birinde bir emanet bırak.', 'Finish three games, leaving a legacy each time.', 'Termina tres partidas dejando un legado cada vez.'], ok:()=>(AYAR.miras && AYAR.miras.say >= 3) });
