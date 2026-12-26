// ============================================================
// 2.1 — YENİ İÇERİK
//  • Dalış mini oyunu (Batık Gemi): nefesini tut, sandıkları topla, köpekbalığından kaç
//  • Işıkla gece balıkçılığı (Fener lambası kartı, gece)
//  • Kaçakçı gecesi: 3 farklı yol, 3 farklı son
//  • Büyük Fırtına Haftası: 3 gün fırtına, kule hasarı, onarım yarışı
//  • Kumcuk Şenliği (bahar/yaz): yarışmalar ve pazar
// ============================================================

// ---------------------------------------------------------------- dalış
Object.assign(YERKART, {
  dalis: { ad:['Dalış noktası', 'Dive spot', 'Punto de buceo'], ik:'🤿', acik:['Batığın deniz altındaki ambarı. Nefesini tutup sandıklara inebilirsin.', 'The wreck\'s flooded hold. Hold your breath and dive for the crates.', 'La bodega inundada del naufragio. Contén la respiración y bucea hasta las cajas.'] },
  hasar:  { ad:['Kule hasarı', 'Tower damage', 'Daños en la torre'], ik:'🧱', acik:['Fırtına kuleyi dövüyor. Çatlaklar büyümeden onar.', 'The storm is battering the tower. Repair the cracks before they grow.', 'La tormenta golpea la torre. Repara las grietas antes de que crezcan.'] },
});
const DALIS_ODUL = [['gaz', 2, 14], ['konserve', 2, 16], ['demir', 2, 14], ['civi', 3, 14], ['bakirtel', 1, 12], ['ayna', 1, 8], ['inci', 1, 8], ['ilac', 1, 8], ['hazine', 1, 3]];
function dalisOdul() { let t = DALIS_ODUL.reduce((a, x) => a + x[2], 0) * Math.random(); for (const x of DALIS_ODUL) { t -= x[2]; if (t <= 0 && K[x[0]]) return [x[0], x[1]]; } return ['civi', 2]; }
let DLS = null;
function dalisBaslat() {
  if (!AYAR.mini) { const n = sans(.7) ? rnd(1, 3) : 0; return dlsBitir(n, n === 0); }
  sayfaAc(`<h3><span>🤿</span>${L('Batığa dalış', 'Dive into the wreck', 'Buceo en el naufragio')}</h3>
    <div class="aciklama">${L('Parmağını sürükle: dalgıç oraya yüzer. Sandıklara dokun, köpekbalığından uzak dur ve <b>hava bitmeden</b> yüzeye çık!', 'Drag your finger: the diver swims there. Touch the crates, keep away from the shark and surface <b>before your air runs out</b>!', 'Arrastra el dedo: el buzo nada hacia allí. Toca las cajas, aléjate del tiburón y sube <b>antes de quedarte sin aire</b>.')}</div>
    <canvas id="dlsTuval" class="klv-tuval"></canvas><div class="klv-alt"><span id="dlsHava"></span><button class="kapat" onclick="dalisSon(true)">${L('Yüzeye çık', 'Surface', 'Subir')}</button></div>`);
  const cv = $('dlsTuval'), ctx = cv && cv.getContext && cv.getContext('2d');
  if (!ctx) return dlsBitir(sans(.6) ? 2 : 0, false);
  const W = Math.min(340, (cv.parentElement.clientWidth || 340) - 8), H = Math.round(W * 1.2), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.scale(dpr, dpr); cv.style.touchAction = 'none';
  const sandik = Array.from({ length:3 }, (_, i) => ({ x:W * (.18 + i * .32) + (Math.random() - .5) * 30, y:H * (.72 + Math.random() * .18), al:false }));
  DLS = { W, H, ctx, sandik, d:{ x:W * .5, y:24 }, hedef:null, hava:(var_('gozluk') ? 24 : 16), maks:(var_('gozluk') ? 24 : 16), kop:{ x:0, y:H * .5, v:1 }, son:performance.now(), t0:performance.now(), bitti:false, alinan:0, vur:0 };
  const nokta = (ev) => { const b = cv.getBoundingClientRect(); DLS.hedef = { x:(ev.clientX - b.left) * W / b.width, y:(ev.clientY - b.top) * H / b.height }; };
  cv.addEventListener('pointerdown', (ev) => { ev.preventDefault(); nokta(ev); });
  cv.addEventListener('pointermove', (ev) => { if (ev.buttons || ev.pointerType === 'touch') nokta(ev); });
  requestAnimationFrame(dalisKare);
}
function dalisKare(now) {
  const k = DLS; if (!k || k.bitti) return;
  if (!$('dlsTuval')) { dalisSon(true); return; }
  const dt = Math.min(.05, (now - k.son) / 1000); k.son = now; const t = (now - k.t0) / 1000;
  const d = k.d;
  if (k.hedef) { const dx = k.hedef.x - d.x, dy = k.hedef.y - d.y, u = Math.hypot(dx, dy); if (u > 2) { const v = Math.min(u, 95 * dt); d.x += dx / u * v; d.y += dy / u * v; } }
  d.y = Math.max(14, Math.min(k.H - 10, d.y)); d.x = Math.max(10, Math.min(k.W - 10, d.x));
  k.hava -= dt * (d.y > 30 ? 1 : -4); k.hava = Math.min(k.maks, k.hava);
  // köpekbalığı
  const kb = k.kop; kb.x += kb.v * (62 + t * 2) * dt; if (kb.x > k.W + 30) kb.v = -1; if (kb.x < -30) kb.v = 1; kb.y = k.H * .5 + Math.sin(t * .8) * k.H * .14;
  if (k.vur <= 0 && Math.hypot(d.x - kb.x, d.y - kb.y) < 24) { k.hava -= 6; k.vur = 1.2; d.y = Math.max(14, d.y - 40); sesEfekt && sesEfekt('hata'); }
  k.vur -= dt;
  for (const s of k.sandik) if (!s.al && Math.hypot(d.x - s.x, d.y - s.y) < 20) { s.al = true; k.alinan++; }
  if (k.hava <= 0) return dalisSon(false);
  if (d.y <= 16 && k.alinan > 0 && t > 2) return dalisSon(true);
  dalisCiz(t);
  const h = $('dlsHava'); if (h) h.textContent = `🫧 ${Math.max(0, Math.ceil(k.hava))} · 📦 ${k.alinan}/3`;
  requestAnimationFrame(dalisKare);
}
function dalisCiz(t) {
  const { ctx, W, H, d, kop, sandik } = DLS;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2d6f8f'); g.addColorStop(.35, '#164a66'); g.addColorStop(1, '#06192a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, W, 12);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(200,235,255,.05)'; ctx.beginPath(); ctx.moveTo(W * (.1 + i * .2) + Math.sin(t + i) * 10, 0); ctx.lineTo(W * (.15 + i * .2), H); ctx.lineTo(W * (.05 + i * .2), H); ctx.fill(); }
  // batık gövde
  ctx.fillStyle = '#1f2a2e'; ctx.beginPath(); ctx.moveTo(0, H * .8); ctx.lineTo(W * .7, H * .66); ctx.lineTo(W, H * .74); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  ctx.fillStyle = '#3a2c1c'; ctx.fillRect(0, H - 10, W, 10);
  for (const s of sandik) if (!s.al) { ctx.fillStyle = '#8a5a2b'; ctx.fillRect(s.x - 10, s.y - 8, 20, 16); ctx.strokeStyle = '#d9a441'; ctx.strokeRect(s.x - 10, s.y - 8, 20, 16); }
  // köpekbalığı
  ctx.save(); ctx.translate(kop.x, kop.y); ctx.scale(kop.v, 1);
  ctx.fillStyle = '#7d8b96'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-30, -8); ctx.lineTo(-30, 8); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(6, -16); ctx.lineTo(10, -6); ctx.fill(); ctx.restore();
  // dalgıç
  ctx.fillStyle = DLS.vur > 0 && Math.floor(t * 10) % 2 ? '#ff8a7a' : '#f2c66d'; ctx.beginPath(); ctx.arc(d.x, d.y, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9dfc9'; ctx.fillRect(d.x - 3, d.y + 6, 6, 10);
  if (Math.random() < .3) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(d.x + 4, d.y - 10 - Math.random() * 8, 2, 0, 7); ctx.fill(); }
  // hava çubuğu
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(W - 14, 20, 8, H * .5); ctx.fillStyle = DLS.hava < 6 ? '#ff6b5b' : '#9fe3ff';
  const o = Math.max(0, DLS.hava / DLS.maks); ctx.fillRect(W - 14, 20 + H * .5 * (1 - o), 8, H * .5 * o);
}
function dalisSon(cikti) { const k = DLS; if (!k || k.bitti) return; k.bitti = true; DLS = null; dlsBitir(k.alinan, !cikti); }
function dlsBitir(n, bogulma) {
  S.dalisGun = S.gun; S.g.en = Math.max(0, S.g.en - 12); S.g.isi = Math.max(0, S.g.isi - 12);
  const odul = []; if (!bogulma) for (let i = 0; i < n; i++) { const [id, a] = dalisOdul(); ekle(id, a); odul.push(K[id].ik + a); }
  if (bogulma) { S.g.sag = Math.max(5, S.g.sag - 15); n = 0; }
  S.ist.dalis = (S.ist.dalis || 0) + (bogulma ? 0 : n);
  try { kapat(); } catch (e) {}
  const m = bogulma ? L('Ciğerlerin yanarak yüzeye fırladın; elindekileri bırakmak zorunda kaldın. (−15 sağlık)', 'You burst to the surface with burning lungs and had to let go of everything. (−15 health)', 'Saliste a la superficie con los pulmones ardiendo y tuviste que soltarlo todo. (−15 de salud)')
    : n ? L(`Yüzeye çıktın! Sandıklardan çıkanlar: ${odul.join(' ')}`, `You surfaced! From the crates: ${odul.join(' ')}`, `¡Has salido! De las cajas: ${odul.join(' ')}`) : L('Eli boş çıktın.', 'You came up empty-handed.', 'Saliste con las manos vacías.');
  setTimeout(() => { sirayaAl(`<h3><span>🤿</span>${L('Dalış', 'Dive', 'Buceo')}</h3><div class="aciklama">${m}</div><button class="eylem ana" onclick="kapat()"><span>${L('Devam', 'Continue', 'Continuar')}</span></button>`); ciz(); kaydet(); try { basarimKontrol(); } catch (e) {} }, 320);
}

// ---------------------------------------------------------------- kaçakçı gecesi
Object.assign(OLAYLAR, {
  kacakci: { ik:'🚤', baslik:['Kaçakçı gecesi', 'Smugglers\' night', 'Noche de contrabandistas'],
    metin:()=>['Gece yarısı koydan ışıksız bir motorun sesi geliyor. Feneri görüp yanaşan kaba saçlı bir adam kapını çalıyor: "Bekçi, bu gece bizi görmedin. Karşılığında hakkını veririz." Arkadaki teknede yük sandıklarının yanında… battaniyelere sarılmış çocuklar var.',
               'At midnight you hear an unlit motor in the cove. A rough-haired man who saw your light knocks on your door: "Keeper, you didn\'t see us tonight. We\'ll make it worth your while." In the boat behind him, beside the cargo crates… there are children wrapped in blankets.',
               'A medianoche se oye un motor sin luces en la cala. Un hombre de pelo hirsuto que vio tu faro llama a tu puerta: «Farero, esta noche no nos has visto. Te compensaremos». En la barca, junto a las cajas de carga… hay niños envueltos en mantas.'],
    secenek:()=>[
      { ad:['Jandarmaya haber ver', 'Report them to the gendarmerie', 'Avisar a la gendarmería'], fn:()=>{ S.kacak = 'ihbar'; S.kacakGun = S.gun + 3; S.puan += 5;
        gunlukYaz('Kaçakçıları jandarmaya bildirdim. Çocukları düşünmeden edemiyorum.', 'I reported the smugglers. I can\'t stop thinking about the children.', 'Denuncié a los contrabandistas. No dejo de pensar en los niños.');
        return ['Telsizden ve erzak teknesiyle haber yolladın. Adam küfrederek teknesine koştu. Birkaç gün içinde ne olduğunu öğreneceksin.', 'You sent word by radio and with the supply boat. The man ran to his boat, cursing. You\'ll learn what happened in a few days.', 'Avisaste por radio y con la barca. El hombre corrió a su barca maldiciendo. En unos días sabrás qué pasó.']; } },
      { ad:['Sus ve parayı al (💰 +25)', 'Keep quiet and take the money (💰 +25)', 'Callar y aceptar el dinero (💰 +25)'], fn:()=>{ S.kacak = 'rusvet'; S.tuccar.kredi += 25; S.g.mor = kis(S.g.mor - 12); S.mufPuan = (S.mufPuan || 0) - 5;
        gunlukYaz('Kaçakçılardan para aldım. Fenerin ışığı bu gece bana ağır geldi.', 'I took the smugglers\' money. Tonight the light felt heavy on me.', 'Acepté el dinero de los contrabandistas. Esta noche la luz me pesó.');
        return ['Adam bir deste banknotu masana bıraktı ve karanlığa karıştı. 25 lira… ama o çocukların yüzleri aklından çıkmıyor. (−12 moral)', 'The man left a wad of notes on your table and vanished into the dark. 25 lira… but you can\'t forget those children\'s faces. (−12 morale)', 'El hombre dejó un fajo de billetes en tu mesa y desapareció en la oscuridad. 25 liras… pero no olvidas las caras de esos niños. (−12 de moral)']; } },
      { ad:['Çocuklara yardım et (🥫2 💧2)', 'Help the children (🥫2 💧2)', 'Ayudar a los niños (🥫2 💧2)'], kosul:(S.canta.konserve || 0) >= 2 && (S.canta.tsu || 0) >= 2, neden:['2 konserve ve 2 su gerekli.', 'You need 2 tins and 2 water.', 'Necesitas 2 latas y 2 de agua.'],
        fn:()=>{ ekle('konserve', -2); ekle('tsu', -2); S.kacak = 'yardim'; S.kacakGun = S.gun + 4; S.g.mor = kis(S.g.mor + 20);
        gunlukYaz('Teknedeki çocuklara yiyecek ve su verdim. Kaçakçı bakışlarını kaçırdı; anneleri elimi öptü.', 'I gave food and water to the children in the boat. The smuggler looked away; their mother kissed my hand.', 'Di comida y agua a los niños de la barca. El contrabandista apartó la mirada; su madre me besó la mano.');
        return ['Battaniyeleri açtığında çocukların aç olduğunu görüyorsun. Konserveleri ve suyu dağıtıyorsun. Kadınlardan biri elini öpüp "Midilli\'ye, akrabalara gidiyoruz" diye fısıldıyor. (+20 moral)', 'Opening the blankets, you see the children are starving. You hand out tins and water. One of the women kisses your hand and whispers, "We\'re going to family in Lesbos." (+20 morale)', 'Al abrir las mantas ves que los niños tienen hambre. Repartes latas y agua. Una de las mujeres te besa la mano y susurra: «Vamos con la familia a Lesbos». (+20 de moral)']; } },
    ] },
});
const _geceOlayi25 = geceOlayi;
geceOlayi = function () {
  const r = _geceOlayi25.apply(this, arguments); if (r) return r;
  if (!S.kacak && S.gun >= 12 && S.lamba.acik && !window.TANITIM && S.geceHava !== 'firtina' && sans(.12)) return 'kacakci';
  return null;
};

// ---------------------------------------------------------------- büyük fırtına haftası ve şenlik
Object.assign(OLAYLAR, {
  firtinahaftasi: { ik:'🌀', baslik:['Büyük Fırtına geliyor', 'The Great Storm is coming', 'Llega la Gran Tormenta'],
    metin:()=>['📻 "Meteoroloji uyarıyor: Kuzey Ege\'de üç gün sürecek, yılın en şiddetli fırtınası!" Gökyüzü daha şimdiden bakır renginde. Kule bu üç günü atlatmalı; her gece hasar alacak. Yakıtı, odunu ve onarım malzemesini (kereste, çivi) şimdiden topla.',
               '📻 "Met office warning: the year\'s most violent storm, lasting three days, is hitting the North Aegean!" The sky is already copper-coloured. The tower must survive these three days; it will take damage every night. Gather fuel, wood and repair materials (timber, nails) now.',
               '📻 «Aviso meteorológico: ¡la tormenta más violenta del año, de tres días, llega al norte del Egeo!». El cielo ya tiene color cobre. La torre debe aguantar estos tres días; cada noche sufrirá daños. Reúne ya combustible, leña y material de reparación (madera, clavos).'],
    secenek:()=>[{ ad:['Hazırlığa başla', 'Start preparing', 'Empezar a prepararse'], fn:()=>{ S.fh = { kalan:3, hasar:0, max:0 }; return null; } }] },
  senlik: { ik:'🎉', baslik:['Kumcuk Şenliği', 'The Kumcuk Festival', 'La fiesta de Kumcuk'],
    metin:()=>['Sabah koya renkli kayıklar yanaşıyor: komşu adaların köylüleri her yıl yaptıkları şenlik için bu kez Kumcuk\'u seçmiş! "Fenerin yeniden yandığını duyduk" diyorlar. Kıyıya tezgâhlar kuruluyor, bir kemençe çalmaya başlıyor. Bir yarışmaya katılabilirsin.',
               'In the morning colourful boats come into the cove: the villagers of the nearby islands have chosen Kumcuk for their yearly festival! "We heard the light was burning again," they say. Stalls go up on the shore and a fiddle starts to play. You can enter one contest.',
               'Por la mañana llegan a la cala barcas de colores: ¡los aldeanos de las islas vecinas han elegido Kumcuk para su fiesta anual! «Supimos que el faro volvía a arder», dicen. Montan puestos en la orilla y empieza a sonar un violín. Puedes participar en un concurso.'],
    secenek:()=>[
      { ad:['Kayık yarışı (⚡ enerji)', 'Rowing race (⚡ energy)', 'Regata de remo (⚡ energía)'], fn:()=>senlikSonuc('kurek', S.g.en >= 50 ? .75 : .35) },
      { ad:['Balık tutma yarışı (🎣)', 'Fishing contest (🎣)', 'Concurso de pesca (🎣)'], kosul:var_('olta'), neden:['Olta gerekli.', 'You need a fishing rod.', 'Necesitas una caña.'], fn:()=>senlikSonuc('olta', .65) },
      { ad:['Fener hikâyeleri anlat', 'Tell lighthouse stories', 'Contar historias del faro'], fn:()=>senlikSonuc('hikaye', .55 + Math.min(.3, S.seyir.length / 60)) },
    ] },
});
function senlikSonuc(tur, p) {
  S.senlik = S.gun; const kaz = sans(p);
  S.g.mor = kis(S.g.mor + (kaz ? 25 : 12)); S.tuccar.kredi += kaz ? 15 : 3; ekle('konserve', 2); if (kaz) { ekle('kahve', 2); ekle('ilac', 1); }
  gunlukYaz(`Kumcuk Şenliği! ${kaz ? 'Yarışmayı kazandım.' : 'Kazanamadım ama çok güldüm.'}`, `The Kumcuk Festival! ${kaz ? 'I won the contest.' : 'I didn\'t win, but I laughed a lot.'}`, `¡La fiesta de Kumcuk! ${kaz ? 'Gané el concurso.' : 'No gané, pero me reí mucho.'}`);
  try { basarimKontrol(); } catch (e) {}
  return kaz ? ['🏆 Kazandın! Köylüler seni omuzlarında taşıdı; ödül olarak 15 lira, kahve, ilaç ve konserve verdiler. Şenlik sabaha kadar sürdü. (+25 moral)', '🏆 You won! The villagers carried you on their shoulders and gave you 15 lira, coffee, medicine and tins. The festival went on till dawn. (+25 morale)', '🏆 ¡Ganaste! Los aldeanos te llevaron a hombros y te dieron 15 liras, café, medicina y latas. La fiesta duró hasta el amanecer. (+25 de moral)']
    : ['Kıl payı kaybettin ama herkes alkışladı. Teselli olarak 3 lira ve iki konserve verdiler; gece boyunca horon tepildi. (+12 moral)', 'You lost by a whisker, but everyone cheered. They gave you 3 lira and two tins as consolation; people danced all night. (+12 morale)', 'Perdiste por poco, pero todos aplaudieron. Te dieron 3 liras y dos latas de consuelo; se bailó toda la noche. (+12 de moral)'];
}
EK_OLAYLAR.unshift(() => {
  if (window.TANITIM) return null;
  if (!S.fh && S.gun >= 25 && mevsimId() !== 'yaz' && sans(.2)) return 'firtinahaftasi';
  if (!S.senlik && S.gun >= 65 && (mevsimId() === 'ilkbahar' || mevsimId() === 'yaz') && S.hava !== 'firtina' && sans(.25)) return 'senlik';
  return null;
});
const _sabah25 = sabah;
sabah = function () {
  const fh = S.fh && S.fh.kalan > 0 ? S.fh : null;
  if (fh) S.yarin = 'firtina';
  const r = _sabah25.apply(this, arguments);
  try {
    if (fh) {
      fh.kalan--; fh.hasar++; fh.max = Math.max(fh.max, fh.hasar); S.lamba.mercek = Math.max(10, S.lamba.mercek - 10);
      if (fh.kalan > 0) S.yarin = 'firtina';
      else if (!fh.bitti) {
        fh.bitti = true;
        const iyi = fh.hasar <= 1;
        if (iyi) { S.tuccar.kredi += 15; S.mufPuan = (S.mufPuan || 0) + 10; S.g.mor = kis(S.g.mor + 20); ekle('gaz', 2); }
        else S.g.mor = kis(S.g.mor - 8);
        sirayaAl(`<h3><span>🌈</span>${L('Büyük Fırtına dindi', 'The Great Storm is over', 'La Gran Tormenta ha pasado')}</h3><div class="aciklama">${iyi ? L('Kule dimdik ayakta! Liman İdaresi, fırtına boyunca ışığın hiç sönmediğini duyup ödül gönderdi: 💰15, ⛽2, +10 hizmet puanı.', 'The tower stands tall! The Harbour Office heard your light never went out and sent a reward: 💰15, ⛽2, +10 service points.', '¡La torre sigue en pie! La Capitanía supo que tu luz nunca se apagó y envió una recompensa: 💰15, ⛽2, +10 puntos de servicio.') : L('Fırtına geçti ama kule yaralı. Kalan çatlakları zamanla onarmalısın.', 'The storm has passed, but the tower is scarred. You\'ll have to repair the remaining cracks over time.', 'La tormenta pasó, pero la torre está herida. Tendrás que reparar las grietas que quedan.')}</div><button class="eylem ana" onclick="kapat()"><span>${L('Devam', 'Continue', 'Continuar')}</span></button>`);
        try { basarimKontrol(); } catch (e) {}
      }
    }
  } catch (e) {}
  return r;
};

// ---------------------------------------------------------------- kartlar ve eylemler
const _dunyaKartlari25 = dunyaKartlari;
dunyaKartlari = function (y) {
  const l = _dunyaKartlari25(y);
  if (y === 'gemi') l.push('dalis');
  if (y === 'fener' && S.fh && S.fh.hasar > 0) l.push('hasar');
  return l;
};
const _ekYer25 = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYer25(id, e);
  if (id === 'dalis') {
    e.push({ bilgi:L(`Hava: ${var_('gozluk') ? '24 sn (dalış gözlüğüyle)' : '16 sn'} · Günde bir dalış`, `Air: ${var_('gozluk') ? '24 s (with goggles)' : '16 s'} · One dive a day`, `Aire: ${var_('gozluk') ? '24 s (con gafas)' : '16 s'} · Una inmersión al día`) });
    e.push({ ad:L('🤿 Dal', '🤿 Dive', '🤿 Bucear'), dk:45, en:12, ana:true, kosul:!gece() && S.hava !== 'firtina' && S.dalisGun !== S.gun && S.g.en >= 15,
      neden: gece() ? L('Gece dalınmaz.', 'You can\'t dive at night.', 'De noche no se bucea.') : S.hava === 'firtina' ? L('Fırtınada dalmak ölüm demek.', 'Diving in a storm means death.', 'Bucear con tormenta es la muerte.') : S.dalisGun === S.gun ? L('Bugün yeterince daldın.', 'You\'ve dived enough today.', 'Ya has buceado bastante hoy.') : L('Çok yorgunsun.', 'You\'re too tired.', 'Estás demasiado cansado.'),
      ozel:()=>{ kapat(); setTimeout(dalisBaslat, 320); } });
  }
  if (id === 'hasar' && S.fh) {
    e.push({ bilgi:L(`Hasar: ${'🧱'.repeat(S.fh.hasar)} (${S.fh.hasar})`, `Damage: ${'🧱'.repeat(S.fh.hasar)} (${S.fh.hasar})`, `Daños: ${'🧱'.repeat(S.fh.hasar)} (${S.fh.hasar})`) });
    e.push({ ad:L('Çatlağı onar (🪵 kereste 1, 🔩 çivi 2)', 'Repair a crack (🪵 1 timber, 🔩 2 nails)', 'Reparar una grieta (🪵 1 madera, 🔩 2 clavos)'), dk:90, en:12, ana:true,
      kosul:(S.canta.kereste || 0) >= 1 && (S.canta.civi || 0) >= 2, neden:L('Kereste ve çivi gerekli (gemi, zeytinlik).', 'You need timber and nails (wreck, olive grove).', 'Necesitas madera y clavos (naufragio, olivar).'),
      fn:()=>{ ekle('kereste', -1); ekle('civi', -2); S.fh.hasar = Math.max(0, S.fh.hasar - 1); S.puan += 2; return tr2('Çatlağı kireçli harç ve tahtayla kapattın.', 'You sealed the crack with lime mortar and planks.', 'Sellaste la grieta con mortero de cal y tablas.'); } });
  }
  if (id === 'lamba' && gece() && S.lamba.acik) {
    e.push({ ad:L('🎣 Işığı denize çevir, balık çek', '🎣 Shine the light on the water and fish', '🎣 Apuntar la luz al mar y pescar'), dk:60, en:8,
      kosul:var_('olta') && S.isikBalik !== S.gun, neden: !var_('olta') ? L('Olta gerekli.', 'You need a fishing rod.', 'Necesitas una caña.') : L('Bu gece zaten tuttun.', 'You already fished tonight.', 'Ya pescaste esta noche.'),
      fn:()=>{ S.isikBalik = S.gun; const n = rnd(2, 3); ekle('balik', n); const nadir = sans(.3); if (nadir) ekle('ahtapot', 1);
        return tr2(`Işığa toplanan balıklar oltaya hücum etti: 🐟${n}${nadir ? ' ve bir 🐙 ahtapot!' : ''}`, `Fish drawn to the light swarmed your line: 🐟${n}${nadir ? ' and an 🐙 octopus!' : ''}`, `Los peces atraídos por la luz atacaron el anzuelo: 🐟${n}${nadir ? ' ¡y un 🐙 pulpo!' : ''}`); } });
  }
};
// kaçakçı sonuçları
const _dunyaSabah25 = dunyaSabah;
dunyaSabah = function () {
  const r = _dunyaSabah25.apply(this, arguments);
  try {
    if (S.kacakGun && S.gun >= S.kacakGun) {
      S.kacakGun = 0;
      if (S.kacak === 'ihbar') { S.tuccar.kredi += 15; S.mufPuan = (S.mufPuan || 0) + 8;
        sirayaAl(`<h3><span>🚓</span>${L('Jandarmadan haber', 'News from the gendarmerie', 'Noticias de la gendarmería')}</h3><div class="mektup-kagit">${L('"Kaçakçılar Çandarlı açıklarında yakalandı. Teknedeki aileler güvende, Midilli\'deki akrabalarına teslim edilecek. Bekçiye teşekkürle 15 lira ödül." — Dikili Jandarma Karakolu', '"The smugglers were caught off Çandarlı. The families on board are safe and will be handed over to their relatives in Lesbos. A reward of 15 lira, with thanks to the keeper." — Dikili Gendarmerie', '«Los contrabandistas fueron capturados frente a Çandarlı. Las familias a bordo están a salvo y serán entregadas a sus familiares en Lesbos. Recompensa de 15 liras, con gratitud al farero». — Gendarmería de Dikili')}</div><button class="eylem ana" onclick="kapat()"><span>${L('İçim rahatladı', 'What a relief', 'Qué alivio')}</span></button>`); }
      if (S.kacak === 'yardim') { ekle('battaniye', 1); ekle('inci', 2); S.g.mor = kis(S.g.mor + 10);
        sirayaAl(`<h3><span>💌</span>${L('Midilli\'den bir paket', 'A parcel from Lesbos', 'Un paquete de Lesbos')}</h3><div class="mektup-kagit">${L('Erzak teknesi bir paket getirdi: el örgüsü bir battaniye, iki inci ve çocuk eliyle yazılmış bir not: "Feneri yakan amcaya. Biz geldik. Teşekkürler."', 'The supply boat brought a parcel: a hand-knitted blanket, two pearls and a note in a child\'s hand: "To the man who lights the lamp. We made it. Thank you."', 'La barca trajo un paquete: una manta tejida a mano, dos perlas y una nota con letra infantil: «Para el señor que enciende el faro. Llegamos. Gracias».')}</div><button class="eylem ana" onclick="kapat()"><span>${L('Notu sakla', 'Keep the note', 'Guardar la nota')}</span></button>`); }
    }
  } catch (e) {}
  return r;
};
BASARIMLAR.push(
  { id:'dalgic', ik:'🤿', ad:['Dalgıç', 'Diver', 'Buceador'], acik:['Batıktan 10 sandık çıkar.', 'Bring up 10 crates from the wreck.', 'Saca 10 cajas del naufragio.'], ok:()=>(S.ist.dalis || 0) >= 10 },
  { id:'kacakci', ik:'🚤', ad:['Vicdan', 'Conscience', 'Conciencia'], acik:['Kaçakçı gecesinde teknedeki çocuklara yardım et.', 'Help the children on the smugglers\' boat.', 'Ayuda a los niños de la barca de los contrabandistas.'], ok:()=>S.kacak === 'yardim' },
  { id:'buyukfirtina', ik:'🌀', ad:['Kule Ayakta', 'The Tower Stands', 'La torre en pie'], acik:['Büyük Fırtına\'yı en fazla bir hasarla atlat.', 'Survive the Great Storm with at most one damage.', 'Supera la Gran Tormenta con como mucho un daño.'], ok:()=>!!(S.fh && S.fh.bitti && S.fh.hasar <= 1) },
  { id:'senlik', ik:'🎉', ad:['Şenlik', 'Festival', 'Fiesta'], acik:['Kumcuk Şenliği\'ne katıl.', 'Take part in the Kumcuk Festival.', 'Participa en la fiesta de Kumcuk.'], ok:()=>!!S.senlik },
);
