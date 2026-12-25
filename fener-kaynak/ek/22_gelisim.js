// ============================================================
// 2.0 — FENER GELİŞTİRME AĞACI ve MEKTUPLAŞMA
//  • Lamba kartından "Fener atölyesi": 5 kalıcı geliştirme (sis düdüğü, saat mekanizması,
//    gümüş reflektör, paratoner, balkon ve boya). Her biri gerçek bir etki yapar.
//  • Fener kartından "Mektup yaz": 4 mektup arkadaşı, 3'er mektupluk küçük hikâyeler,
//    cevaplar 3 gün sonra erzak teknesiyle gelir (hediyeli).
// ============================================================

const ATOLYE = [
  { id:'duduk', ik:'📯', ad:['Sis düdüğü', 'Foghorn', 'Sirena de niebla'], ist:{ demir:2, bakirtel:1 }, sure:120,
    etki:['Sisli ve fırtınalı gecelerde gemi gördüğünde +2 puan; "düdük çal" seçeneği iki kat işe yarar.', 'On foggy and stormy nights, +2 points for each ship that sees you; "sound the horn" works twice as well.', 'En noches de niebla y tormenta, +2 puntos por cada barco; «tocar la sirena» funciona el doble.'] },
  { id:'saat', ik:'⚙️', ad:['Saat mekanizması', 'Clockwork drive', 'Mecanismo de relojería'], ist:{ demir:3, civi:2, yag:1 }, sure:150,
    etki:['Mercek kendi kendine döner: bütün gece yanan her sabah depoya 2 saatlik yakıt geri kazanırsın.', 'The lens turns by itself: every morning after a full night you recover 2 hours of fuel.', 'La lente gira sola: cada mañana tras una noche completa recuperas 2 horas de combustible.'] },
  { id:'reflektor', ik:'🔆', ad:['Gümüş reflektör', 'Silvered reflector', 'Reflector plateado'], ist:{ ayna:3, pcam:1, recine:1 }, sure:120,
    etki:['Fenerin verimi kalıcı olarak +8. Mercek tuzlansa bile ışık gemilere ulaşır.', 'Light efficiency permanently +8. Even with a salty lens, the light reaches the ships.', 'Eficiencia de la luz +8 para siempre. Aunque la lente tenga sal, la luz llega a los barcos.'] },
  { id:'paratoner', ik:'⚡', ad:['Paratoner', 'Lightning rod', 'Pararrayos'], ist:{ bakirtel:3, demir:1 }, sure:90,
    etki:['Fırtınalı gecelerden sonra mercek daha az kirlenir ve yıldırım korkusu biter (+moral).', 'After stormy nights the lens gets less dirty and the fear of lightning is gone (+morale).', 'Tras noches de tormenta la lente se ensucia menos y desaparece el miedo a los rayos (+moral).'] },
  { id:'balkon', ik:'🎨', ad:['Balkon ve kule boyası', 'Gallery and paint', 'Balcón y pintura'], ist:{ kereste:4, kirec:2, civi:2 }, sure:180,
    etki:['Kule uzaktan görünür: gemilerin geçme ihtimali artar, her sabah +2 moral.', 'The tower can be seen from afar: more ships pass by, +2 morale every morning.', 'La torre se ve desde lejos: pasan más barcos, +2 de moral cada mañana.'] },
];
const atolyeVar = (id) => !!(S.atolye && S.atolye[id]);
function atolyeAc() {
  S.atolye = S.atolye || {};
  const L_ = [];
  const dal = ATOLYE.map(a => `<div class="agac-dal${atolyeVar(a.id) ? ' var' : ''}"><b>${a.ik} ${N(a.ad)} ${atolyeVar(a.id) ? '✅' : ''}</b><small>${N(a.etki)}</small>${atolyeVar(a.id) ? '' : `<small>${L('Gerekli', 'Needs', 'Necesita')}: ${Object.entries(a.ist).map(([k, n]) => `${K[k].ik}${n} (${S.canta[k] || 0})`).join(' · ')}</small>`}</div>`).join('');
  for (const a of ATOLYE) if (!atolyeVar(a.id)) {
    const tamam = Object.entries(a.ist).every(([k, n]) => (S.canta[k] || 0) >= n);
    L_.push({ ad:L(`Yap: ${a.ik} ${a.ad[0]}`, `Build: ${a.ik} ${a.ad[1]}`, `Construir: ${a.ik} ${a.ad[2]}`), dk:a.sure, en:10, kosul:tamam && !gece(),
      neden: gece() ? L('Gece kulede çalışılmaz.', 'You can\'t work on the tower at night.', 'De noche no se trabaja en la torre.') : L('Malzeme eksik.', 'Missing materials.', 'Faltan materiales.'),
      fn:()=>{ for (const [k, n] of Object.entries(a.ist)) ekle(k, -n); S.atolye[a.id] = S.gun; S.puan += 3; S.g.mor = kis(S.g.mor + 8);
        gunlukYaz(`Fenere ${a.ad[0].toLowerCase()} yaptım.`, `I built a ${a.ad[1].toLowerCase()} for the lighthouse.`, `Construí ${a.ad[2].toLowerCase()} para el faro.`);
        try { basarimKontrol(); } catch (e) {}
        return [`${a.ik} ${a.ad[0]} hazır! ${a.etki[0]}`, `${a.ik} ${a.ad[1]} is ready! ${a.etki[1]}`, `¡${a.ik} ${a.ad[2]} listo! ${a.etki[2]}`]; } });
  }
  sayfaAc(`<h3><span>🛠️</span>${L('Fener atölyesi', 'Lighthouse workshop', 'Taller del faro')}</h3><div class="aciklama">${L('Kalıcı geliştirmeler. Malzemeleri batıkta, mağarada, pazarda ve kıyıda bulursun.', 'Permanent upgrades. Find materials in the wreck, the cave, the market and on the shore.', 'Mejoras permanentes. Encuentras materiales en el naufragio, la cueva, el mercado y la orilla.')} (${ATOLYE.filter(a => atolyeVar(a.id)).length}/${ATOLYE.length})</div><div class="agac">${dal}</div>${eylemHtml(L_)}${kapatBtn()}`);
}
const _lambaVerim22 = lambaVerim;
lambaVerim = function () { return Math.min(100, _lambaVerim22() + (atolyeVar('reflektor') ? 8 : 0)); };
const _sabah22 = sabah;
sabah = function () {
  const once = { seyir:S.seyir.length, firt:S.geceHava === 'firtina', sis:S.geceHava === 'sis', yanan:S.gece ? S.gece.yanan : 0, merc:S.lamba.mercek };
  const r = _sabah22.apply(this, arguments);
  try {
    const gemi = S.seyir.length > once.seyir;
    if (atolyeVar('duduk') && gemi && (once.firt || once.sis)) S.puan += 2;
    if (atolyeVar('saat') && once.yanan >= 540) S.lamba.yakit = (S.lamba.yakit || 0) + 2;
    if (atolyeVar('paratoner') && once.firt) { S.lamba.mercek = Math.min(100, S.lamba.mercek + 12); S.g.mor = kis(S.g.mor + 3); }
    if (atolyeVar('balkon')) { S.g.mor = kis(S.g.mor + 2); if (!S.gemiGecer && sans(.15)) S.gemiGecer = true; }
  } catch (e) {}
  return r;
};
if (typeof kilavuzSonuc === 'function') {
  const _ks22 = kilavuzSonuc;
  kilavuzSonuc = function (ok, duduk) { if (duduk && !ok && atolyeVar('duduk') && sans(.35)) ok = true; return _ks22.call(this, ok, duduk); };
}

// ---------------------------------------------------------------- mektuplaşma
const MEKTUP_DOST = {
  hasan:  { ik:'⚓', ad:['Hasan Reis (İzmir Liman Reisliği)', 'Hasan Reis (İzmir Harbour Office)', 'Hasan Reis (Capitanía de Esmirna)'], hediye:[{ gaz:2 }, { konserve:3 }, { gaz:2, ilac:1 }],
    cevap:[['"Mektubun elime geçti bekçi. Kumcuk\'un ışığını kaptanlar konuşuyor. Teknenin ambarına iki teneke gaz koydurdum."', '"Your letter reached me, keeper. The captains are talking about Kumcuk\'s light. I had two cans of kerosene put in the boat."', '«Tu carta me llegó, farero. Los capitanes hablan de la luz de Kumcuk. He mandado poner dos latas de queroseno en la barca».'],
           ['"Liman\'da senin adını anan çok. Yalnızlığa dayan; konserveler benden."', '"Many in the harbour speak your name. Hold out against the loneliness; the tins are on me."', '«En el puerto muchos hablan de ti. Aguanta la soledad; las latas corren de mi cuenta».'],
           ['"Bu son mektubum olabilir; emekli oluyorum. Ama şunu bil: bu kıyıda en iyi bekçi sendin."', '"This may be my last letter; I\'m retiring. But know this: you were the best keeper on this coast."', '«Puede que sea mi última carta; me jubilo. Pero que sepas esto: has sido el mejor farero de esta costa».']] },
  nermin: { ik:'📚', ad:['Nermin Hanım (İzmir\'de öğretmen)', 'Nermin Hanım (a teacher in İzmir)', 'Nermin Hanım (maestra en Esmirna)'], hediye:[{ kitap:1 }, { kahve:2 }, { kitap:1, tohum:1 }],
    cevap:[['"Öğrencilerime senin adanı anlattım; haritada bulmaya çalıştılar. Sana bir kitap yolluyorum, akşamları oku."', '"I told my pupils about your island; they tried to find it on the map. I\'m sending you a book for the evenings."', '«Les hablé a mis alumnos de tu isla; intentaron encontrarla en el mapa. Te envío un libro para las noches».'],
           ['"Çocuklar sana resim yaptı: kırmızı beyaz bir kule ve bir sürü gemi. Kahve de koydum, Kemeraltı\'ndan."', '"The children drew you pictures: a red and white tower and lots of ships. I added some coffee from Kemeraltı."', '«Los niños te han hecho dibujos: una torre roja y blanca y muchos barcos. Añadí café de Kemeraltı».'],
           ['"Bahar gelince sınıfça adana gelmek istiyoruz. Bu tohumları ek; geldiğimizde çiçek açsınlar."', '"When spring comes, the whole class wants to visit your island. Plant these seeds so they bloom when we arrive."', '«Cuando llegue la primavera, toda la clase quiere visitar tu isla. Planta estas semillas para que florezcan cuando lleguemos».']] },
  mehmet: { ik:'🗼', ad:['Mehmet (Bozcaada Feneri bekçisi)', 'Mehmet (keeper of Bozcaada Light)', 'Mehmet (farero de Bozcaada)'], hediye:[{ bez:2 }, { gaz:1, civi:2 }, { bakirtel:1, demir:1 }],
    cevap:[['"Meslektaş! Merceği sirkeli bezle sil, tuz tutmaz. Birkaç bez yolluyorum."', '"Colleague! Wipe the lens with a vinegar cloth and the salt won\'t stick. I\'m sending you some cloths."', '«¡Colega! Limpia la lente con un trapo con vinagre y no se le pegará la sal. Te mando unos trapos».'],
           ['"Geçen hafta fırtınada bir gemiyi kayalardan çevirdim. İkimizin ışığı bu denizde birbirine bakıyor."', '"Last week I turned a ship from the rocks in a storm. Our two lights look at each other across this sea."', '«La semana pasada aparté un barco de las rocas en plena tormenta. Nuestras dos luces se miran a través de este mar».'],
           ['"Sana bakır tel ve demir yolluyorum; telsizini ya da atölyeni onar. Işığın hiç sönmesin."', '"I\'m sending you copper wire and iron; fix your radio or your workshop. May your light never go out."', '«Te envío alambre de cobre y hierro; arregla tu radio o tu taller. Que tu luz no se apague nunca».']] },
  rifat:  { ik:'💰', ad:['Rıfat Efendi (Midilli\'de tüccar)', 'Rıfat Efendi (a merchant in Lesbos)', 'Rıfat Efendi (comerciante en Lesbos)'], hediye:[{ lira:6 }, { lira:8 }, { lira:12 }],
    cevap:[['"Zeytinyağın Midilli\'de çok beğenildi. Payını gönderiyorum: 6 lira."', '"Your olive oil was much admired in Lesbos. Here is your share: 6 lira."', '«Tu aceite gustó mucho en Lesbos. Te envío tu parte: 6 liras».'],
           ['"Bir İstanbul tüccarı adanın balını sordu. Şimdilik 8 lira avans."', '"A merchant from Istanbul asked about your island\'s honey. For now, an 8-lira advance."', '«Un comerciante de Estambul preguntó por la miel de tu isla. De momento, un adelanto de 8 liras».'],
           ['"Ortaklığımız bereketli oldu. 12 lira ve bir dua: Allah ışığını eksik etmesin."', '"Our partnership has prospered. 12 lira and a prayer: may God never dim your light."', '«Nuestra sociedad ha prosperado. 12 liras y una oración: que Dios nunca apague tu luz».']] },
};
function mektupAc() {
  S.mektuplar = S.mektuplar || { yolda:[], say:{}, son:0 };
  const m = S.mektuplar, L_ = [];
  const bekle = m.son && S.gun - m.son < 2;
  for (const [id, d] of Object.entries(MEKTUP_DOST)) {
    const n = m.say[id] || 0, yolda = m.yolda.some(x => x.id === id);
    if (n >= 3) { L_.push({ bilgi:`${d.ik} ${N(d.ad)} — ${L('mektuplaşma tamamlandı ✅', 'correspondence complete ✅', 'correspondencia completa ✅')}` }); continue; }
    L_.push({ ad:`${d.ik} ${N(d.ad)} (${n}/3)`, dk:40, en:2, kosul:!yolda && !bekle && !gece(),
      neden: yolda ? L('Cevabı bekleniyor (3 gün).', 'Waiting for the reply (3 days).', 'Esperando la respuesta (3 días).') : bekle ? L('Bugün yeterince yazdın; iki günde bir mektup.', 'You\'ve written enough today; one letter every two days.', 'Ya has escrito bastante hoy; una carta cada dos días.') : L('Gece lamba başındasın.', 'At night you\'re at the lamp.', 'De noche estás junto a la lámpara.'),
      fn:()=>{ m.yolda.push({ id, gun:S.gun + 3 }); m.son = S.gun; S.g.mor = kis(S.g.mor + 6);
        gunlukYaz(`${d.ad[0]} için bir mektup yazdım. Erzak teknesiyle gidecek.`, `I wrote a letter to ${d.ad[1]}. It will go with the supply boat.`, `Escribí una carta a ${d.ad[2]}. Irá con la barca de provisiones.`);
        return tr2('Mektubu yazıp mumla mühürledin. Erzak teknesi götürecek; cevabı üç gün sonra gelir. (+6 moral)', 'You wrote the letter and sealed it with wax. The supply boat will take it; the reply comes in three days. (+6 morale)', 'Escribiste la carta y la sellaste con cera. La barca la llevará; la respuesta llega en tres días. (+6 de moral)'); } });
  }
  sayfaAc(`<h3><span>✉️</span>${L('Mektup yaz', 'Write a letter', 'Escribir una carta')}</h3><div class="aciklama">${L('Yalnızlığa iyi gelir. Her cevap küçük bir hediyeyle gelir.', 'It helps with the loneliness. Every reply comes with a small gift.', 'Ayuda con la soledad. Cada respuesta llega con un pequeño regalo.')}</div>${eylemHtml(L_)}${kapatBtn()}`);
}
const _dunyaSabah22 = dunyaSabah;
dunyaSabah = function () {
  const r = _dunyaSabah22.apply(this, arguments).slice(); if (r[2] == null) r[2] = r[1];
  const m = S.mektuplar;
  if (m && m.yolda.length) {
    const gelen = m.yolda.filter(x => x.gun <= S.gun && S.hava !== 'firtina');
    m.yolda = m.yolda.filter(x => !gelen.includes(x));
    for (const g of gelen) {
      const d = MEKTUP_DOST[g.id], n = m.say[g.id] || 0; m.say[g.id] = n + 1;
      const hd = d.hediye[Math.min(n, 2)], c = d.cevap[Math.min(n, 2)];
      for (const [k, v] of Object.entries(hd)) { if (k === 'lira') S.tuccar.kredi += v; else if (K[k]) ekle(k, v); }
      S.g.mor = kis(S.g.mor + 10);
      const od = Object.entries(hd).map(([k, v]) => k === 'lira' ? '💰' + v : (K[k] ? K[k].ik + v : '')).join(' ');
      sirayaAl(`<h3><span>${d.ik}</span>${L('Mektup geldi!', 'A letter arrived!', '¡Ha llegado una carta!')}</h3><div class="aciklama">${N(d.ad)}</div><div class="mektup-kagit">${N(c)}</div><div class="odul-satir">${od} · 🙂 +10</div><button class="eylem ana" onclick="kapat()"><span>${L('Mektubu sakla', 'Keep the letter', 'Guardar la carta')}</span></button>`);
      gunlukYaz(`${d.ad[0]}'dan mektup: ${c[0]}`, `Letter from ${d.ad[1]}: ${c[1]}`, `Carta de ${d.ad[2]}: ${c[2]}`);
    }
  }
  return r;
};

// ---------------------------------------------------------------- kartlara düğmeler
const _ekYer22 = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYer22(id, e);
  if (id === 'lamba') e.push({ ad:L(`🛠️ Fener atölyesi (${ATOLYE.filter(a => atolyeVar(a.id)).length}/${ATOLYE.length})`, `🛠️ Lighthouse workshop (${ATOLYE.filter(a => atolyeVar(a.id)).length}/${ATOLYE.length})`, `🛠️ Taller del faro (${ATOLYE.filter(a => atolyeVar(a.id)).length}/${ATOLYE.length})`), dk:0, en:0, ozel:()=>{ kapat(); setTimeout(atolyeAc, 320); } });
  if (id === 'yatak' || id === 'masa') e.push({ ad:L('✉️ Mektup yaz', '✉️ Write a letter', '✉️ Escribir una carta'), dk:0, en:0, ozel:()=>{ kapat(); setTimeout(mektupAc, 320); } });
};

BASARIMLAR.push(
  { id:'atolye', ik:'🛠️', ad:['Usta Bekçi', 'Master Keeper', 'Farero maestro'], acik:['Fener atölyesindeki 5 geliştirmenin hepsini yap.', 'Build all 5 upgrades in the lighthouse workshop.', 'Construye las 5 mejoras del taller del faro.'], ok:()=>ATOLYE.every(a => atolyeVar(a.id)) },
  { id:'mektup', ik:'✉️', ad:['Kalem Dostları', 'Pen Friends', 'Amigos por carta'], acik:['Dört mektup arkadaşınla da mektuplaşmayı tamamla.', 'Complete your correspondence with all four pen friends.', 'Completa la correspondencia con tus cuatro amigos.'], ok:()=>!!(S.mektuplar && Object.keys(MEKTUP_DOST).every(k => (S.mektuplar.say[k] || 0) >= 3)) },
);
