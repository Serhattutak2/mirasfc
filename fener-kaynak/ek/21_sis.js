// ============================================================
// 2.0 — SİSİN İÇİNDEKİ IŞIK (yeni hikâye zinciri) ve SİS ADASI
//  8. günden sonra, fener yanarken bazı gecelerde sisin içinden Mors ışığı görünür.
//  Üç gecede gelen işaretler seni haritada olmayan Sis Adası'na götürür.
//  Adada yaşlı bir bekçi, Yorgos: kendi yaptığı küçük fenerle 10 yıldır gemileri uyarıyor.
//  Üç ziyaretlik hikâye, kalıcı ödül (Venedik aynası: fener verimi +6), başarım.
// ============================================================

const SIS_ADA = { id:'sisadasi', ad:['Sis Adası', 'Fog Island', 'Isla de la Niebla'], ik:'🌫️',
  acik:['Haritalarda yok. Kuzeybatıda, sisin hep oturduğu sığlıklarda küçük, kayalık bir ada.', 'It isn\'t on any chart. A small rocky island in the north-west shallows, where the fog always sits.', 'No aparece en ninguna carta. Una pequeña isla rocosa en los bajíos del noroeste, donde la niebla nunca se va.'],
  ganimet:[['kabuk', 2]] };
function sisAdaKaydet() { if (S && S.sis && S.sis.ada && !ISSIZ_ADALAR.some(a => a.id === 'sisadasi')) ISSIZ_ADALAR.push(SIS_ADA); }
function sisDurum() { if (!S.sis) S.sis = { asama:0, gun:0, ada:false, ziyaret:0 }; return S.sis; }

// ---------------------------------------------------------------- gece işaretleri
const _geceOlayi21 = geceOlayi;
geceOlayi = function () {
  const r = _geceOlayi21.apply(this, arguments); if (r) return r;
  if (window.TANITIM || !S.lamba.acik) return null;
  const d = sisDurum();
  if (d.asama < 3 && S.gun >= 8 && S.gun - d.gun >= 2 && S.kilavuzGun !== S.gun && (S.geceHava === 'sis' ? sans(.8) : sans(.22))) {
    d.gun = S.gun; return 'sinyal' + (d.asama + 1);
  }
  return null;
};
const MORS21 = { K:'−·−', U:'··−', M:'−−', C:'−·−·', G:'−−·', E:'·', L:'·−··', N:'−·', B:'−···', A:'·−', T:'−', I:'··', S:'···', O:'−−−', R:'·−·', Y:'−·−−', Z:'−−··' };
const morsYaz = (k) => k.split('').map(h => h === ' ' ? ' / ' : (MORS21[h] || '')).join(' ');
Object.assign(OLAYLAR, {
  sinyal1: { ik:'✨', baslik:['Sisin içinde bir ışık', 'A light in the fog', 'Una luz en la niebla'],
    metin:()=>[`Gece yarısına doğru kuzeybatıda, denizin ortasında küçük bir ışık yanıp sönüyor. Gemi değil; çok küçük ve hiç kıpırdamıyor. Defterine kısa ve uzun parlamaları yazıyorsun:<div class="sinyal">${morsYaz('KUMCUK')}</div>K-U-M-C-U-K. Biri, karanlıkta, senin adanın adını yazıyor.`,
               `Near midnight, a small light blinks out in the middle of the sea to the north-west. It isn't a ship: it's tiny and doesn't move. You write down the short and long flashes:<div class="sinyal">${morsYaz('KUMCUK')}</div>K-U-M-C-U-K. Someone out in the dark is spelling the name of your island.`,
               `Cerca de medianoche, al noroeste, una lucecita parpadea en medio del mar. No es un barco: es diminuta y no se mueve. Apuntas los destellos cortos y largos:<div class="sinyal">${morsYaz('KUMCUK')}</div>K-U-M-C-U-K. Alguien, en la oscuridad, está deletreando el nombre de tu isla.`],
    secenek:()=>[
      { ad:['Perdeyle cevap ver: "KİM?"', 'Answer with the shutter: "WHO?"', 'Responder con la pantalla: «¿QUIÉN?»'], fn:()=>{ const d = sisDurum(); d.asama = 1; S.g.mor = kis(S.g.mor + 4);
        gunlukYaz('Gece sisin içinden biri Mors ile "KUMCUK" yazdı. Lambanın perdesiyle "KİM?" diye sordum. Işık söndü.', 'In the night someone in the fog spelled "KUMCUK" in Morse. I asked "WHO?" with the lamp shutter. The light went out.', 'De noche alguien en la niebla deletreó «KUMCUK» en Morse. Pregunté «¿QUIÉN?» con la pantalla de la lámpara. La luz se apagó.');
        return ['Perdeyi açıp kapıyorsun: K-İ-M? Uzun bir sessizlik… sonra uzaktaki ışık söner. Ama biri seni gördü, bundan eminsin.', 'You open and close the shutter: W-H-O? A long silence… then the distant light goes out. But someone saw you, you\'re sure of it.', 'Abres y cierras la pantalla: ¿Q-U-I-É-N? Un largo silencio… y la luz lejana se apaga. Pero alguien te vio, estás seguro.']; } },
      { ad:['Sadece izle ve not al', 'Just watch and take notes', 'Solo observar y anotar'], fn:()=>{ sisDurum().asama = 1; gunlukYaz('Sisin içinde Mors ile "KUMCUK" yazan bir ışık gördüm.', 'I saw a light in the fog spelling "KUMCUK" in Morse.', 'Vi una luz en la niebla que deletreaba «KUMCUK» en Morse.'); return null; } },
    ] },
  sinyal2: { ik:'✨', baslik:['Işık yine orada', 'The light is back', 'La luz ha vuelto'],
    metin:()=>[`Aynı yerde, aynı saatte yine o ışık. Bu kez mesaj daha uzun:<div class="sinyal">${morsYaz('KAYALAR BATI')} … ${morsYaz('ISIK YAK')}</div>"Kayalar batıda… ışık yak." Bu, gemileri uyaran birinin dili. Bir bekçinin dili.`,
               `Same place, same hour, the light again. This time the message is longer:<div class="sinyal">${morsYaz('KAYALAR BATI')} … ${morsYaz('ISIK YAK')}</div>"Rocks to the west… keep the light." It's the language of someone who warns ships. A keeper's language.`,
               `Mismo lugar, misma hora, otra vez la luz. Esta vez el mensaje es más largo:<div class="sinyal">${morsYaz('KAYALAR BATI')} … ${morsYaz('ISIK YAK')}</div>«Rocas al oeste… mantén la luz». Es el lenguaje de alguien que avisa a los barcos. El lenguaje de un farero.`],
    secenek:()=>[{ ad:['Yönünü pusulayla işaretle', 'Mark its bearing with the compass', 'Marcar el rumbo con la brújula'], fn:()=>{ sisDurum().asama = 2; S.puan += 2;
      gunlukYaz('Işık yine geldi: "Kayalar batıda, ışık yak." Kerterizini aldım: kuzeybatı, üç mil kadar. Orada haritada hiçbir şey yok.', 'The light came again: "Rocks to the west, keep the light." I took a bearing: north-west, about three miles. There is nothing on the chart there.', 'La luz volvió: «Rocas al oeste, mantén la luz». Tomé la marcación: noroeste, unas tres millas. Allí no hay nada en la carta.');
      return ['Kerterizi aldın: kuzeybatı, üç mil. Haritada orada sadece boş deniz var. Ama ışık her gece aynı noktadan geliyor.', 'You took the bearing: north-west, three miles. The chart shows only empty sea there. Yet the light comes from the same spot every night.', 'Tomaste la marcación: noroeste, tres millas. La carta solo muestra mar abierto. Pero la luz sale del mismo punto cada noche.']; } }] },
  sinyal3: { ik:'🌫️', baslik:['"GEL"', '"COME"', '«VEN»'],
    metin:()=>[`Bu gece ışık yalnızca tek bir kelime yazıyor, defalarca, sabırla:<div class="sinyal">${morsYaz('GEL')} · ${morsYaz('GEL')} · ${morsYaz('GEL')}</div>Kuzeybatıdaki o noktayı deniz haritana işliyorsun: <b>Sis Adası</b>.`,
               `Tonight the light spells only one word, again and again, patiently:<div class="sinyal">${morsYaz('GEL')} · ${morsYaz('GEL')} · ${morsYaz('GEL')}</div>"GEL" — come. You mark that point in the north-west on your sea chart: <b>Fog Island</b>.`,
               `Esta noche la luz deletrea una sola palabra, una y otra vez, con paciencia:<div class="sinyal">${morsYaz('GEL')} · ${morsYaz('GEL')} · ${morsYaz('GEL')}</div>«GEL»: ven. Marcas ese punto del noroeste en tu carta náutica: <b>Isla de la Niebla</b>.`],
    secenek:()=>[{ ad:['Haritaya işle', 'Mark it on the chart', 'Marcarla en la carta'], fn:()=>{ const d = sisDurum(); d.asama = 3; d.ada = true; sisAdaKaydet(); if (!S.adalar.includes('sisadasi')) S.adalar.push('sisadasi');
      gunlukYaz('Işık "GEL" dedi. Sis Adası\'nı haritama işledim. Tekneyle bir gün sürer.', 'The light said "COME". I marked Fog Island on my chart. It is a day\'s sail.', 'La luz dijo «VEN». Marqué la Isla de la Niebla en mi carta. Es un día de navegación.');
      return ['🗺️ Sis Adası deniz haritana eklendi. Koydaki tekneyle sefere çıkabilirsin (sisli ya da sakin bir günde).', '🗺️ Fog Island has been added to your sea chart. Sail there with the boat from the cove (on a calm or foggy day).', '🗺️ La Isla de la Niebla se ha añadido a tu carta. Navega hasta allí con la barca de la cala (en un día tranquilo o con niebla).']; } }] },
});

// ---------------------------------------------------------------- keşif seferi Sis Adası'nı rastgele bulmasın
const _seferBasla21 = seferBasla;
seferBasla = function (hedef) {
  if (hedef === 'kesif') { const i = ISSIZ_ADALAR.findIndex(a => a.id === 'sisadasi'); if (i >= 0 && !(S.sis && S.sis.ada)) ISSIZ_ADALAR.splice(i, 1); }
  return _seferBasla21.apply(this, arguments);
};

// ---------------------------------------------------------------- adada: Yorgos
const SIS_ZIYARET = [
  { tr:'Sisten çıkan kayalık adaya çıkıyorsun. Tepede, taş ve tahta parçalarından yapılmış bir kulübe ve tepesinde bir petrol lambasıyla büyük bir ayna duruyor. Kapıda beyaz sakallı, çok yaşlı bir adam: "Geldin demek. Ben Yorgos. On yıldır bu kayadan gemilere ışık tutuyorum. Kumcuk Feneri karanlıkken bütün yük bendeydi."',
    en:'You land on the rocky island that rises from the fog. On the top stands a hut of stone and driftwood, with an oil lamp and a big mirror on its roof. At the door, a very old man with a white beard: "So you came. I am Yorgos. For ten years I have shown ships a light from this rock. While Kumcuk Light was dark, the whole burden was mine."',
    es:'Desembarcas en la isla rocosa que surge de la niebla. En lo alto hay una cabaña de piedra y madera de deriva, con un candil y un gran espejo en el tejado. En la puerta, un anciano de barba blanca: «Así que has venido. Soy Yorgos. Hace diez años que doy luz a los barcos desde esta roca. Mientras el faro de Kumcuk estaba apagado, toda la carga era mía».',
    ver:{ kabuk:2, lif:2 }, mor:10 },
  { tr:'Yorgos sana kulübesinin içini gösteriyor: duvarlarda yüzlerce çentik, her biri uyardığı bir gemi. "Oğlum Dimitri 1943\'te batı kayalarında boğuldu. O gece Kumcuk\'un ışığı yanmıyordu. O günden beri hiçbir gece ışığımı söndürmedim." Ayrılırken eline eski bir Venedik aynası tutuşturuyor: "Al. Benim gözlerim artık görmüyor; senin ışığın benimkinden uzağa gitmeli."',
    en:'Yorgos shows you inside his hut: hundreds of notches on the walls, each one a ship he warned. "My son Dimitri drowned on the western rocks in 1943. That night Kumcuk\'s light was dark. Since then I have not let my light go out a single night." As you leave, he presses an old Venetian mirror into your hands: "Take it. My eyes no longer see; your light must reach further than mine."',
    es:'Yorgos te enseña el interior de su cabaña: cientos de muescas en las paredes, cada una un barco al que avisó. «Mi hijo Dimitri se ahogó en las rocas del oeste en 1943. Esa noche la luz de Kumcuk estaba apagada. Desde entonces no he dejado que mi luz se apague ni una sola noche». Al despedirte, te pone en las manos un viejo espejo veneciano: «Tómalo. Mis ojos ya no ven; tu luz debe llegar más lejos que la mía».',
    ver:{ kristal:1 }, mor:12, venedik:true },
  { tr:'Bu kez kulübenin lambası sönük. Yorgos yatağında, ateşler içinde. "Işığı… yaktın mı dün gece?" diye fısıldıyor. Başında oturup sabaha kadar onunla konuşuyorsun.',
    en:'This time the hut\'s lamp is dark. Yorgos is in bed, burning with fever. "The light… did you keep it last night?" he whispers. You sit by him and talk with him until morning.',
    es:'Esta vez el candil de la cabaña está apagado. Yorgos está en la cama, ardiendo de fiebre. «La luz… ¿la mantuviste anoche?», susurra. Te sientas a su lado y hablas con él hasta el amanecer.',
    son:true },
];
const _varisAc21 = varisAc;
varisAc = function (hedef, kayit) {
  if (hedef !== 'ada:sisadasi') return _varisAc21.apply(this, arguments);
  S.varis = hedef;
  const d = sisDurum(), z = SIS_ZIYARET[Math.min(d.ziyaret, SIS_ZIYARET.length - 1)], L_ = [];
  let metin = `<div class="mektup-kagit">${dilNo() === 2 ? z.es : dilNo() === 1 ? z.en : z.tr}</div>`;
  if (d.bitti) metin = `<div class="aciklama">${L('Kulübe sessiz. Tepede, Yorgos\'un taşlarla işaretli mezarının başında küçük lamba hâlâ duruyor. Ona bir dua okuyup lambayı yakıyorsun.', 'The hut is silent. On the hilltop, by Yorgos\'s grave marked with stones, the little lamp still stands. You say a prayer for him and light it.', 'La cabaña está en silencio. En la cima, junto a la tumba de Yorgos marcada con piedras, sigue el pequeño candil. Rezas por él y lo enciendes.')}</div>`;
  if (!d.bitti && !S.varisKesif) {
    if (!z.son) L_.push({ ad:L('Yorgos\'la konuş', 'Talk with Yorgos', 'Hablar con Yorgos'), dk:0, en:0, ana:true, ozel:()=>{ S.varisKesif = true; d.ziyaret++;
        for (const [k, n] of Object.entries(z.ver || {})) if (K[k]) ekle(k, n);
        S.g.mor = kis(S.g.mor + (z.mor || 0));
        if (z.venedik) { S.lamba.venedik = true; kayit.push(['🪞 Venedik aynası: fenerin verimi kalıcı olarak +6.', '🪞 Venetian mirror: your light\'s efficiency is permanently +6.', '🪞 Espejo veneciano: la eficiencia de tu faro sube +6 para siempre.']); }
        gunlukYaz('Sis Adası: ' + z.tr.slice(0, 140) + '…', 'Fog Island: ' + z.en.slice(0, 140) + '…', 'Isla de la Niebla: ' + z.es.slice(0, 140) + '…');
        kayit.push([`🌫️ Sis Adası'nda Yorgos'la konuştun.`, '🌫️ You talked with Yorgos on Fog Island.', '🌫️ Hablaste con Yorgos en la Isla de la Niebla.']); varisAc(hedef, kayit); } });
    else {
      L_.push({ ad:L('İlaç ver (💊 1)', 'Give him medicine (💊 1)', 'Darle medicina (💊 1)'), dk:0, en:0, ana:true, kosul:var_('ilac'), neden:L('İlacın yok.', 'You have no medicine.', 'No tienes medicina.'), ozel:()=>sisSon(true, kayit) });
      L_.push({ ad:L('Yanında kal, elini tut', 'Stay with him, hold his hand', 'Quedarte con él, cogerle la mano'), dk:0, en:0, ozel:()=>sisSon(false, kayit) });
    }
  }
  L_.push({ ad:L('⛵ Eve dön', '⛵ Sail home', '⛵ Volver a casa'), dk:0, en:0, ana:!!S.varisKesif || !!d.bitti, ozel:()=>{ S.varis = null; S.varisKesif = false; donusAc(kayit, .5); } });
  sayfaAc(`<h3><span>🌫️</span>${N(SIS_ADA.ad)}</h3>${metin}${kayit.length ? `<div class="sefer-kayit">${kayit.map(k => `<div>${N(k)}</div>`).join('')}</div>` : ''}${eylemHtml(L_)}`);
};
function sisSon(ilac, kayit) {
  const d = sisDurum(); d.bitti = true; d.ziyaret = 3; S.varisKesif = true; S.g.mor = kis(S.g.mor + 15); S.puan += 10;
  if (ilac) { ekle('ilac', -1); d.yasadi = true; ekle('hazine'); ekle('kristal', 2);
    kayit.push(['💊 Ateşi sabaha doğru düştü. Yorgos, Kumcuk\'un ışığı yandıkça kendi lambasını artık rahatça söndürebileceğini söyledi ve sana defterini, bir kese altın ile iki kristal verdi.', '💊 His fever broke towards morning. Yorgos said that as long as Kumcuk\'s light burns he can finally let his own lamp rest, and gave you his logbook, a purse of gold and two crystals.', '💊 La fiebre bajó al amanecer. Yorgos dijo que, mientras arda la luz de Kumcuk, por fin puede dejar descansar su candil, y te dio su cuaderno, una bolsa de oro y dos cristales.']);
    gunlukYaz('Yorgos iyileşti. Artık iki bekçi var bu sularda.', 'Yorgos recovered. There are two keepers in these waters now.', 'Yorgos se recuperó. Ahora hay dos fareros en estas aguas.');
  } else { ekle('kristal', 2);
    kayit.push(['🕯️ Yorgos şafakta, gülümseyerek gözlerini kapadı. Onu tepeye, lambasının yanına gömdün. Defterinin son sayfasına bir not yazmıştı: "Kumcuk\'un yeni bekçisine — artık ışık sende."', '🕯️ Yorgos closed his eyes at dawn, smiling. You buried him on the hilltop beside his lamp. On the last page of his logbook he had written: "To Kumcuk\'s new keeper — the light is yours now."', '🕯️ Yorgos cerró los ojos al amanecer, sonriendo. Lo enterraste en la cima, junto a su candil. En la última página de su cuaderno había escrito: «Al nuevo farero de Kumcuk: ahora la luz es tuya».']);
    gunlukYaz('Yorgos öldü. Onu kendi lambasının yanına gömdüm. "Artık ışık sende" yazmış.', 'Yorgos died. I buried him beside his own lamp. "The light is yours now," he wrote.', 'Yorgos murió. Lo enterré junto a su propio candil. «Ahora la luz es tuya», escribió.'); }
  try { basarimKontrol(); } catch (e) {}
  varisAc('ada:sisadasi', kayit);
}
// Venedik aynası: fener verimi +6
const _lambaVerim21 = lambaVerim;
lambaVerim = function () { return Math.min(100, _lambaVerim21() + (S.lamba && S.lamba.venedik ? 6 : 0)); };

BASARIMLAR.push(
  { id:'sinyal', ik:'✨', ad:['Sisteki Işık', 'The Light in the Fog', 'La luz en la niebla'], acik:['Sisin içinden gelen işareti çöz ve Sis Adası\'nı haritaya işle.', 'Decode the signal from the fog and chart Fog Island.', 'Descifra la señal de la niebla y marca la Isla de la Niebla.'], ok:()=>!!(S.sis && S.sis.ada) },
  { id:'yorgos', ik:'🌫️', ad:['İki Bekçi', 'Two Keepers', 'Dos fareros'], acik:['Yorgos\'un hikâyesini sonuna kadar dinle.', 'Hear Yorgos\'s story to the end.', 'Escucha la historia de Yorgos hasta el final.'], ok:()=>!!(S.sis && S.sis.bitti) },
);
// kayıt yüklenince ada listesine ekle
setInterval(() => { try { if (S) sisAdaKaydet(); } catch (e) {} }, 2000);
