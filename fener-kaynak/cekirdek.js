"use strict";
// ================================================================ DİL VE AYARLAR
// Ayarlar oyundan bağımsız saklanır (dil, ses, yazı boyutu, bulunan sonlar).
const AYAR_ANAHTAR = 'fener-ayar';
const AYAR = Object.assign({ dil:'tr', ortam:true, efekt:true, ses:.6, yazi:'normal', anim:true, ipucu:true, muzik:true, mini:true, sonlar:[], basarim:[] }, (() => {
  try { return JSON.parse(localStorage.getItem(AYAR_ANAHTAR) || '{}'); } catch (e) { return {}; }
})());
const ayarKaydet = () => { try { localStorage.setItem(AYAR_ANAHTAR, JSON.stringify(AYAR)); } catch (e) {} };

// L('türkçe', 'english') — kod içindeki her mesaj bu yolla iki dilli yazılır.
const _sb = (s) => typeof sablonla === 'function' ? sablonla(s) : s;
const L = (tr, en, es) => _sb(AYAR.dil === 'en' ? (en === undefined ? tr : en) : AYAR.dil === 'es' ? (es ?? en ?? tr) : tr);
// N(['tr','en']) — veri tablolarındaki iki dilli alanlar dizi olarak tutulur.
const N = (o) => _sb(Array.isArray(o) ? (AYAR.dil === 'en' ? (o[1] ?? o[0]) : AYAR.dil === 'es' ? (o[2] ?? o[1] ?? o[0]) : o[0]) : (o ?? ''));
// L3(): üç dilli metin seçimi için dizin (0 tr, 1 en, 2 es)
const dilNo = () => AYAR.dil === 'en' ? 1 : AYAR.dil === 'es' ? 2 : 0;

// ================================================================ KARAKTERLER
// Üç bekçi, üç geçmiş, ortak bir kötü: Sabri Bey. Metinlerdeki {AD}, {YAKIN} gibi
// işaretler oynanan karakterin bilgileriyle doldurulur (bkz. sablonla).
const KARAKTERLER = {
  halil: {
    ad:'Halil', ik:'⚙️', unvan:['Gemi makinisti','Ship\'s engineer', 'Maquinista naval'],
    ozet:['Ege Yıldızı yangınından sağ çıkan makinist. Yanındaki çırağı Osman\'ı kurtaramadı.','The engineer who survived the Ege Yıldızı fire. He couldn\'t save his apprentice Osman.', 'El maquinista que sobrevivió al incendio del Ege Yıldızı. No pudo salvar a su aprendiz Osman.'],
    yetenek:['Zanaat 2. seviyeden başlar: alet ve onarım işleri hızlı.','Starts with Craft level 2: tools and repairs go faster.', 'Empieza con Artesanía nivel 2: las herramientas y reparaciones van más rápido.'],
    bec:{ zanaat:22 }, hatira:['hatira1','hatira2','hatira3'], affet:'hatira3',
    t:{ AD_ACC:['Halil\'i','Halil', 'Halil'], AD_DAT:['Halil\'e','Halil', 'Halil'], AD_GEN:['Halil\'in','Halil\'s', 'de Halil'], ES_DAT1:['Karıma','my wife', 'mi esposa'], YAKIN_IDI:['Elif\'ti','Elif', 'Elif'], AD:['Halil','Halil', 'Halil'], HITAP:['Halil Usta','Master Halil', 'Maestro Halil'], USTA:['Usta','Master', 'Maestro'], YAKIN:['Elif','Elif', 'Elif'], YAKIN_GEN:['Elif\'in','Elif\'s', 'de Elif'], YAKIN_DAT:['Elif\'e','Elif', 'Elif'],
        ES:['Ayşe','Ayşe', 'Ayşe'], ES_HANIM:['Ayşe Hanım','Mrs Ayşe', 'la señora Ayşe'], ES_HANIM_DAT:['Ayşe Hanım\'a','Mrs Ayşe', 'a la señora Ayşe'], ES_TANIM:['Karın Ayşe Hanım','Your wife, Mrs Ayşe', 'Tu esposa, la señora Ayşe'], ES_DAT:['Karına','your wife', 'tu esposa'], BABA:['baba','Dad', 'papá'], KAYIP:['Osman','Osman', 'Osman'], SUC:['Ege Yıldızı','Ege Yıldızı', 'Ege Yıldızı'],
        he:['o','he', 'él'], his:['onun','his', 'su'], him:['onu','him', 'lo'], He:['O','He', 'Él'], His:['Onun','His', 'Su'] } },
  zeynep: {
    ad:'Zeynep', ik:'🎣', unvan:['Balıkçı kızı','Fisherman\'s daughter', 'Hija de pescador'],
    ozet:['Babası Rüstem Reis bir fırtına gecesi kayboldu. O gece kıyıdaki fener sönüktü. Zeynep bir daha hiçbir fenerin sönmeyeceğine ant içti.','Her father, Captain Rüstem, vanished on a stormy night. The coastal light was dark that night. Zeynep swore no lighthouse would go dark again.', 'Su padre, el capitán Rüstem, desapareció una noche de tormenta. El faro de la costa estaba apagado esa noche. Zeynep juró que ningún faro volvería a apagarse.'],
    yetenek:['Balıkçılık 2. seviyeden başlar; gelgiti iyi okur, sular yükselince daha az zarar görür.','Starts with Fishing level 2; reads the tide well and takes less harm when it rises.', 'Empieza con Pesca nivel 2; lee bien la marea y sufre menos daño cuando sube.'],
    bec:{ balik:22 }, hatira:['hatiraZ1','hatiraZ2','hatiraZ3'], affet:'hatiraZ3',
    t:{ AD_ACC:['Zeynep\'i','Zeynep', 'Zeynep'], AD_DAT:['Zeynep\'e','Zeynep', 'Zeynep'], AD_GEN:['Zeynep\'in','Zeynep\'s', 'de Zeynep'], ES_DAT1:['Anneme','my mother', 'mi madre'], YAKIN_IDI:['Ali\'ydi','Ali', 'Ali'], AD:['Zeynep','Zeynep', 'Zeynep'], HITAP:['Zeynep Abla','Miss Zeynep', 'Señorita Zeynep'], USTA:['Abla','Miss', 'Señorita'], YAKIN:['Ali','Ali', 'Ali'], YAKIN_GEN:['Ali\'nin','Ali\'s', 'de Ali'], YAKIN_DAT:['Ali\'ye','Ali', 'Ali'],
        ES:['Hatice','Hatice', 'Hatice'], ES_HANIM:['Hatice Hanım','Mrs Hatice', 'la señora Hatice'], ES_HANIM_DAT:['Hatice Hanım\'a','Mrs Hatice', 'a la señora Hatice'], ES_TANIM:['Annen Hatice Hanım','Your mother, Mrs Hatice', 'Tu madre, la señora Hatice'], ES_DAT:['Annene','your mother', 'tu madre'], BABA:['abla','sis', 'hermana'], KAYIP:['Rüstem Reis','Captain Rüstem', 'el capitán Rüstem'], SUC:['Karaburun Feneri','Karaburun Light', 'el Faro de Karaburun'],
        he:['o','she', 'ella'], his:['onun','her', 'su'], him:['onu','her', 'la'], He:['O','She', 'Ella'], His:['Onun','Her', 'Su'] } },
  fatma: {
    ad:'Fatma', ik:'🌿', unvan:['Köy ebesi','Village midwife', 'Partera del pueblo'],
    ozet:['Bir kış gecesi bir anneyle bebeğini kurtaramadı; ilaçlar hiç gelmemişti. Köy onu suçladı. Fatma kimsenin olmadığı bir yere gitmek istedi.','One winter night she couldn\'t save a mother and her baby; the medicine never arrived. The village blamed her. Fatma wanted to go where no one was.', 'Una noche de invierno no pudo salvar a una madre y a su bebé; la medicina nunca llegó. El pueblo la culpó. Fatma quiso irse a donde no hubiera nadie.'],
    yetenek:['Şifacılık 2. seviyeden başlar; otları tanır, hastalıklar kısa sürer.','Starts with Healing level 2; knows the herbs, illnesses pass faster.', 'Empieza con Curación nivel 2; conoce las hierbas y las enfermedades pasan antes.'],
    bec:{ sifa:22 }, hatira:['hatiraF1','hatiraF2','hatiraF3'], affet:'hatiraF3',
    t:{ AD_ACC:['Fatma\'yı','Fatma', 'Fatma'], AD_DAT:['Fatma\'ya','Fatma', 'Fatma'], AD_GEN:['Fatma\'nın','Fatma\'s', 'de Fatma'], ES_DAT1:['Kocama','my husband', 'mi marido'], YAKIN_IDI:['Can\'dı','Can', 'Can'], AD:['Fatma','Fatma', 'Fatma'], HITAP:['Fatma Hanım','Mrs Fatma', 'Señora Fatma'], USTA:['Fatma Ana','Mother Fatma', 'Madre Fatma'], YAKIN:['Can','Can', 'Can'], YAKIN_GEN:['Can\'ın','Can\'s', 'de Can'], YAKIN_DAT:['Can\'a','Can', 'Can'],
        ES:['Mehmet','Mehmet', 'Mehmet'], ES_HANIM:['Mehmet Bey','Mr Mehmet', 'el señor Mehmet'], ES_HANIM_DAT:['Mehmet Bey\'e','Mr Mehmet', 'al señor Mehmet'], ES_TANIM:['Kocan Mehmet Bey','Your husband, Mr Mehmet', 'Tu marido, el señor Mehmet'], ES_DAT:['Kocana','your husband', 'tu marido'], BABA:['anne','Mum', 'mamá'], KAYIP:['Emine ve bebeği','Emine and her baby', 'Emine y su bebé'], SUC:['Kınık ilaç sevkiyatı','the Kınık medicine shipment', 'el envío de medicinas de Kınık'],
        he:['o','she', 'ella'], his:['onun','her', 'su'], him:['onu','her', 'la'], He:['O','She', 'Ella'], His:['Onun','Her', 'Su'] } },
};
const KR = () => KARAKTERLER[(typeof S !== 'undefined' && S && S.karakter) || 'halil'];
function sablonla(s) {
  if (typeof s !== 'string' || s.indexOf('{') < 0) return s;
  const t = KR().t, i = AYAR.dil === 'en' ? 1 : AYAR.dil === 'es' ? 2 : 0;
  return s.replace(/\{(\w+)\}/g, (m, k) => t[k] ? (t[k][i] ?? t[k][1]) : m);
}

// ================================================================ EŞYA KARTLARI
const K = {
  odun:    { ad:['Odun','Firewood', 'Leña'], ik:'🪵', acik:['Kuru dal ve sahile vurmuş tahta. Ocakta yanar.','Dry branches and driftwood. Burns in the hearth.', 'Ramas secas y madera de deriva. Arde en el hogar.'] },
  dal:     { ad:['Uzun dal','Long branch', 'Rama larga'], ik:'🌿', acik:['Esnek ve sağlam. Alet sapı olur.','Flexible and strong. Makes a good handle.', 'Flexible y fuerte. Sirve de buen mango.'] },
  lif:     { ad:['Bitki lifi','Plant fibre', 'Fibra vegetal'], ik:'🧵', acik:['Çalılardan sökülmüş lif. İp ve olta için.','Fibre stripped from shrubs. For cord and fishing line.', 'Fibra arrancada de los arbustos. Para cuerda y sedal.'] },
  cakil:   { ad:['Çakıl taşı','Pebble', 'Guijarro'], ik:'🪨', acik:['Sert bir taş. Yontulabilir, bir şeyleri ezebilir.','A hard stone. Can be knapped or used to grind.', 'Una piedra dura. Se puede tallar o usar para moler.'] },
  kabuk:   { ad:['Deniz kabuğu','Seashell', 'Concha'], ik:'🐚', acik:['Güzel bir kabuk. Bakması iyi geliyor.','A pretty shell. Looking at it helps.', 'Una concha bonita. Mirarla ayuda.'], moral:3 },
  inci:    { ad:['İnci','Pearl', 'Perla'], ik:'⚪', acik:['Bir istiridyenin içinden çıktı. Kime vereceksin, bilmiyorsun.','Found inside an oyster. You do not know who you would give it to.', 'Encontrada dentro de una ostra. No sabes a quién se la darías.'], moral:6 },
  kristal: { ad:['Kristal','Crystal', 'Cristal'], ik:'💎', acik:['Mağaranın duvarından koptu. Telsiz ustaları bunlarla alıcı yapardı.','Broken from the cave wall. Radio men built receivers with these.', 'Arrancado de la pared de la cueva. Los radioaficionados hacían receptores con estos.'], moral:3 },
  civi:    { ad:['Paslı çivi','Rusty nail', 'Clavo oxidado'], ik:'📌', acik:['Gemi enkazından. Bükülünce kanca olur.','From the wreck. Bend it and it becomes a hook.', 'Del naufragio. Dóblalo y será un anzuelo.'] },
  halat:   { ad:['Halat','Rope', 'Cuerda'], ik:'🪢', acik:['Islak ama sağlam.','Wet but strong.', 'Mojada pero resistente.'] },
  sise:    { ad:['Boş şişe','Empty bottle', 'Botella vacía'], ik:'🍾', acik:['Su ya da yağ taşımak için. Çok değerli.','For carrying water or oil. Very valuable.', 'Para llevar agua o aceite. Muy valiosa.'] },
  kibrit:  { ad:['Kibrit','Match', 'Cerilla'], ik:'🔥', acik:['Her biri bir ateş demek. İdareli kullan.','Each one is a fire. Use them sparingly.', 'Cada una es un fuego. Úsalas con moderación.'] },
  kumas:   { ad:['Eski kumaş','Old cloth', 'Tela vieja'], ik:'🧶', acik:['Köy evlerinden kalma. Kesilirse temiz bez olur.','Left in the village houses. Cut it into clean rags.', 'Abandonada en las casas del pueblo. Córtala en trapos limpios.'] },
  bez:     { ad:['Temiz bez','Clean rag', 'Trapo limpio'], ik:'🩹', acik:['Yara sarmak ya da fenerin merceğini silmek için.','For dressing wounds or wiping the lighthouse lens.', 'Para vendar heridas o limpiar la lente del faro.'] },
  ilac:    { ad:['İlaç kutusu','Medicine box', 'Caja de medicinas'], ik:'💊', acik:['Gemi doktorunun çantasından. Ağır hastalıklarda tek umut.','From the ship doctor\'s bag. The only hope against serious illness.', 'Del maletín del médico del barco. La única esperanza contra una enfermedad grave.'] },
  kahve:   { ad:['Kahve','Coffee', 'Café'], ik:'☕', acik:['Bir paket Türk kahvesi. Ocakta tatlı suyla demlenir.','A packet of Turkish coffee. Brew it with fresh water on the hearth.', 'Un paquete de café turco. Prepáralo con agua dulce en el hogar.'] },
  ayna:    { ad:['Ayna parçası','Mirror shard', 'Trozo de espejo'], ik:'🪞', acik:['Gümüş kaplı ayna parçası. Fenerin reflektörünü onarabilir.','A silvered mirror shard. Could repair the lamp\'s reflector.', 'Un trozo de espejo plateado. Podría reparar el reflector de la lámpara.'] },
  cakmak:  { ad:['Çakmaktaşı','Flint striker', 'Eslabón de pedernal'], ik:'🪨', acik:['Çakmaktaşı ve paslı bir çivi. Kibrit bitince ateşi bununla yakarsın; biraz uğraştırır.','Flint and a rusty nail. When the matches run out, this lights your fire, with some effort.', 'Pedernal y un clavo oxidado. Cuando se acaben las cerillas, esto encenderá tu fuego, con algo de esfuerzo.'], alet:true },
  barometre:{ ad:['Barometre','Barometer', 'Barómetro'], ik:'🧭', acik:['Kaptanın pirinç barometresi. Yarının havasını söyler.','The captain\'s brass barometer. It tells tomorrow\'s weather.', 'El barómetro de latón del capitán. Te dice el tiempo de mañana.'], alet:true },
  anahtar: { ad:['Paslı anahtar','Rusty key', 'Llave oxidada'], ik:'🗝️', acik:['Bakır kutunun içinden çıktı. Üzerinde bir kadırga kazılı.','Found in the copper box. A galley is engraved on it.', 'Encontrada en la caja de cobre. Lleva grabada una galera.'] },
  bakirtel:{ ad:['Bakır tel','Copper wire', 'Alambre de cobre'], ik:'➰', acik:['Yeşillenmiş ama sağlam bakır tel. Telsiz bobini için gerekli.','Green with age but sound. Needed for the radio coil.', 'Verde por los años pero en buen estado. Necesario para la bobina de la radio.'] },
  pil:     { ad:['Eski akü','Old battery', 'Batería vieja'], ik:'🔋', acik:['Nikos\'un sakladığı yedek telsiz aküsü. Hâlâ biraz şarjı var.','Nikos\'s spare radio battery. Still holds some charge.', 'La batería de repuesto de la radio de Nikos. Aún conserva algo de carga.'] },
  anten:   { ad:['Anten','Antenna', 'Antena'], ik:'📡', acik:['Halat ve dallarla kurulmuş bir anten.','An antenna rigged from rope and branches.', 'Una antena hecha con cuerda y ramas.'] },
  sayfa:   { ad:['Günlük sayfası','Journal page', 'Página del diario'], ik:'📄', acik:['Eski bir el yazısı. Kayıp bekçinin günlüğünden.','Old handwriting. From the lost keeper\'s journal.', 'Letra antigua. Del diario del farero desaparecido.'] },
  bicak:   { ad:['Taş bıçak','Stone knife', 'Cuchillo de piedra'], ik:'🔪', acik:['Kaba ama keskin. Aletlerin temeli.','Crude but sharp. The basis of all tools.', 'Tosco pero afilado. La base de todas las herramientas.'], alet:true },
  mizrak:  { ad:['Mızrak','Spear', 'Arpón'], ik:'🗡️', acik:['Sığ suda balık avlamak için.','For spearing fish in the shallows.', 'Para arponear peces en los bajíos.'], alet:true },
  olta:    { ad:['Olta','Fishing rod', 'Caña de pescar'], ik:'🎣', acik:['Kayalardan balık tutmak için. Sabır ister.','For fishing from the rocks. Takes patience.', 'Para pescar desde las rocas. Requiere paciencia.'], alet:true },
  havan:   { ad:['Taş havan','Stone mortar', 'Mortero de piedra'], ik:'🥣', acik:['Zeytin ezmek için oyulmuş taş.','A hollowed stone for crushing olives.', 'Una piedra hueca para machacar aceitunas.'], alet:true },
  comlek:  { ad:['Çömlek','Clay pot', 'Olla de barro'], ik:'🏺', acik:['Köyden kalma, çatlak ama su tutuyor. Çay ve çorba için.','Cracked but holds water. For tea and soup.', 'Agrietada pero retiene el agua. Para té y sopa.'], alet:true },
  battaniye:{ ad:['Yün battaniye','Wool blanket', 'Manta de lana'], ik:'🧣', acik:['Gemi kamarasından. Gece uykuda üşümezsin.','From the ship\'s cabin. You won\'t freeze in your sleep.', 'Del camarote del barco. No te helarás mientras duermes.'], alet:true },
  balik:   { ad:['Çiğ balık','Raw fish', 'Pescado crudo'], ik:'🐟', acik:['Ocakta pişirmek en iyisi. Çiğ yemek risklidir.','Best cooked on the hearth. Eating it raw is risky.', 'Mejor cocinado en el hogar. Comerlo crudo es arriesgado.'], yemek:{tok:10,su:-3}, risk:.35, pisir:'pbalik', bozul:24 },
  pbalik:  { ad:['Pişmiş balık','Cooked fish', 'Pescado cocinado'], ik:'🍢', acik:['Sıcak, doyurucu, kokusu bile moral verir.','Hot and filling. Even the smell lifts you.', 'Caliente y saciante. Hasta el olor te anima.'], yemek:{tok:32,moral:4}, bozul:48 },
  midye:   { ad:['Midye','Mussels', 'Mejillones'], ik:'🦪', acik:['Kayalardan söküldü. Pişirmeden yemek tehlikeli.','Pried off the rocks. Dangerous raw.', 'Arrancados de las rocas. Peligrosos crudos.'], yemek:{tok:6}, risk:.3, pisir:'pmidye', bozul:24 },
  pmidye:  { ad:['Pişmiş midye','Cooked mussels', 'Mejillones cocidos'], ik:'🍲', acik:['Küçük ama tuzlu ve lezzetli.','Small but salty and good.', 'Pequeños pero salados y buenos.'], yemek:{tok:14,su:-2,moral:2}, bozul:36 },
  ahtapot: { ad:['Ahtapot','Octopus', 'Pulpo'], ik:'🐙', acik:['Resifin oyuklarından. Çiğ yenmez.','From the reef holes. Not to be eaten raw.', 'De los agujeros del arrecife. No se come crudo.'], yemek:{tok:12}, risk:.4, pisir:'pahtapot', bozul:24 },
  pahtapot:{ ad:['Izgara ahtapot','Grilled octopus', 'Pulpo a la brasa'], ik:'🍖', acik:['Ege\'nin en güzel yemeği.','The finest dish of the Aegean.', 'El mejor plato del Egeo.'], yemek:{tok:34,moral:8}, bozul:48 },
  yumurta: { ad:['Martı yumurtası','Gull egg', 'Huevo de gaviota'], ik:'🥚', acik:['Kayalık burundaki yuvalardan.','From the nests on the headland.', 'De los nidos del cabo.'], yemek:{tok:10}, risk:.15, pisir:'pyumurta', bozul:120 },
  pyumurta:{ ad:['Haşlanmış yumurta','Boiled egg', 'Huevo cocido'], ik:'🍳', acik:['Basit ama besleyici.','Simple but nourishing.', 'Sencillo pero nutritivo.'], yemek:{tok:18,moral:2}, bozul:72 },
  kurubalik:{ ad:['Kuru balık','Dried fish', 'Pescado seco'], ik:'🐠', acik:['Çardakta kurutulmuş. Aylarca bozulmaz ama tuzlu.','Dried on the rack. Keeps for months, but salty.', 'Secado en el tendedero. Dura meses, pero es salado.'], yemek:{tok:22,su:-4} },
  balikyagi:{ ad:['Balık yağı','Fish oil', 'Aceite de pescado'], ik:'🧴', acik:['Kazanda eritilmiş. Fenerde ~3 saat yanar, kokusu berbat.','Rendered in the cauldron. Burns ~3 hours, smells awful.', 'Derretido en el caldero. Arde unas 3 horas y huele fatal.'], yakit:3, bos:'sise' },
  zeytin:  { ad:['Zeytin','Olives', 'Aceitunas'], ik:'🫒', acik:['Acı ama karın doyurur. Ezilirse yağ verir.','Bitter but filling. Crushed, they give oil.', 'Amargas pero saciantes. Machacadas, dan aceite.'], yemek:{tok:4,su:-1} },
  konserve:{ ad:['Konserve','Tinned food', 'Conserva'], ik:'🥫', acik:['Gemiden kalan erzak. Etli fasulye.','Supplies from the ship. Beans with meat.', 'Provisiones del barco. Alubias con carne.'], yemek:{tok:38,moral:6} },
  corba:   { ad:['Balık çorbası','Fish soup', 'Sopa de pescado'], ik:'🍜', acik:['Sıcak, tuzlu, zeytinli. Bir anneyi hatırlatır.','Hot, salty, with olives. It reminds you of a mother.', 'Caliente, salada, con aceitunas. Te recuerda a una madre.'], yemek:{tok:40,su:18,moral:12}, bozul:24 },
  adacayi: { ad:['Adaçayı','Sage', 'Salvia'], ik:'🌱', acik:['Yamaçta yetişir. Çayı üşütmeye iyi gelir.','Grows on the slope. Its tea helps a chill.', 'Crece en la ladera. Su té alivia el resfriado.'] },
  kekik:   { ad:['Kekik','Thyme', 'Tomillo'], ik:'🍃', acik:['Çayı mide bozukluğuna birebir.','Its tea settles a bad stomach.', 'Su té calma el estómago revuelto.'] },
  cayA:    { ad:['Adaçayı çayı','Sage tea', 'Té de salvia'], ik:'🍵', acik:['Sıcacık. Üşütmeyi geçirir.','Warming. Cures a chill.', 'Reconfortante. Cura el resfriado.'], icecek:{su:22,moral:3}, bos:'sise', cure:'usutme' },
  cayK:    { ad:['Kekik çayı','Thyme tea', 'Té de tomillo'], ik:'🍵', acik:['Acı ama midene iyi gelecek.','Bitter, but good for your stomach.', 'Amargo, pero bueno para el estómago.'], icecek:{su:22,moral:2}, bos:'sise', cure:'zehir' },
  tsu:     { ad:['Tatlı su','Fresh water', 'Agua dulce'], ik:'💧', acik:['Bir şişe temiz su.','A bottle of clean water.', 'Una botella de agua limpia.'], icecek:{su:38}, bos:'sise' },
  tuzlu:   { ad:['Deniz suyu','Seawater', 'Agua de mar'], ik:'🌊', acik:['İçilmez. Ocakta kaynatılırsa tatlı suya dönüşür. Yara temizlemeye de yarar.','Undrinkable. Boil it on the hearth for fresh water. Also cleans wounds.', 'No se puede beber. Hiérvela en el hogar para obtener agua dulce. También limpia heridas.'], icecek:{su:-12,saglik:-4}, bos:'sise', pisir:'tsu', pisirAd:['Kaynat','Boil', 'Hervir'], pisirSure:45 },
  gaz:     { ad:['Gaz yağı','Kerosene', 'Queroseno'], ik:'🛢️', acik:['Fener deposundan son bidonlar. Bir bidon bir gece yeter.','The last cans from the store. One can lasts a night.', 'Las últimas latas del almacén. Una lata dura una noche.'], yakit:10 },
  yag:     { ad:['Zeytinyağı','Olive oil', 'Aceite de oliva'], ik:'🫙', acik:['Elle sıkılmış yağ. Fenerde yaklaşık 4 saat yanar.','Hand-pressed oil. Burns about 4 hours in the lamp.', 'Aceite prensado a mano. Arde unas 4 horas en la lámpara.'], yakit:4, bos:'sise' },
  hatira1: { ad:['Annemin mektubu','Mother\'s letter', 'Carta de madre'], ik:'💌', acik:['“Oğlum, deniz seni bana geri getirecek.” Bir kez okunur, sonra rüzgâra verilir.','“My son, the sea will bring you back to me.” Read it once, then give it to the wind.', '“Hijo mío, el mar te traerá de vuelta a mí.” Léela una vez y luego dásela al viento.'], hatira:35 },
  hatira2: { ad:['Kızımın resmi','My daughter\'s drawing', 'El dibujo de mi hija'], ik:'🖍️', acik:['Elif\'in çizdiği fener. Altında “babam” yazıyor.','A lighthouse Elif drew. Underneath: “my dad”.', 'Un faro que dibujó Elif. Debajo: “mi papá”.'], hatira:35 },
  hatira3: { ad:['Osman\'ın künyesi','Osman\'s tag', 'La chapa de Osman'], ik:'🏷️', acik:['Yangından sonra cebinde bulduğun künye. Hiç bırakamadın.','The tag you found in your pocket after the fire. You never let it go.', 'La chapa que encontraste en tu bolsillo después del incendio. Nunca la has soltado.'], hatira:20 },
  mektup:  { ad:['Şişedeki mektup','Message in a bottle', 'Mensaje en una botella'], ik:'📜', acik:['Sahile vuran bir şişeden çıktı.','Out of a bottle that washed ashore.', 'Salido de una botella que llegó a la orilla.'] },
};

const DURUMLAR = {
  kesik:   { ad:['Kesik','Cut', 'Corte'], ik:'🩸', acik:['Kayalarda derin bir kesik. Temizlenmezse üç günde iltihaplanır.','A deep cut from the rocks. Untreated, it festers within three days.', 'Un corte profundo de las rocas. Sin tratar, se infecta en tres días.'] },
  iltihap: { ad:['İltihaplı yara','Infected wound', 'Herida infectada'], ik:'🦠', acik:['Yara şişti, ateşin çıktı. Sağlığın hızla düşüyor. İlaç gerek.','The wound is swollen and you have a fever. Health is falling fast. You need medicine.', 'La herida está hinchada y tienes fiebre. La salud cae rápido. Necesitas medicina.'] },
  zehir:   { ad:['Zehirlenme','Food poisoning', 'Intoxicación'], ik:'🤢', acik:['Midene kramplar giriyor, susuzluk artıyor. Kekik çayı ya da ilaç iyi gelir.','Cramps, rising thirst. Thyme tea or medicine helps.', 'Calambres y una sed creciente. El té de tomillo o la medicina ayudan.'] },
  usutme:  { ad:['Üşütme','Chill', 'Resfriado'], ik:'🤧', acik:['Titriyorsun, çabuk yoruluyorsun. Adaçayı çayı ve sıcak bir ocak iyi gelir.','You shiver and tire quickly. Sage tea and a warm hearth help.', 'Tiritas y te cansas enseguida. El té de salvia y un hogar caliente ayudan.'] },
};

// ================================================================ YERLER
const YERLER = {
  fener: { ad:['Fener Kulesi','The Lighthouse', 'El Faro'], ik:'🗼', acik:['Taş kule, küçük bir oda, soğuk bir ocak. Burası evin.','A stone tower, a small room, a cold hearth. This is home.', 'Una torre de piedra, un cuarto pequeño, un hogar frío. Esto es tu casa.'], kartlar:['lamba','ocak','yatak','telsiz'], varis:['Fener Kulesi\'ne döndün.','You return to the lighthouse.', 'Vuelves al faro.'] },
  koy:   { ad:['Küçük Koy','The Cove', 'La Cala'], ik:'🏖️', acik:['Dalgalar sahile ne getirirse. Batık geminin direği ileride görünüyor.','Whatever the waves bring. The wreck\'s mast stands out beyond.', 'Lo que traigan las olas. Más allá asoma el mástil del naufragio.'], kartlar:['sahil','kayalar','deniz'], varis:['Koya vardın.','You reach the cove.', 'Llegas a la cala.'] },
  zeytin:{ ad:['Eski Zeytinlik','Old Olive Grove', 'Viejo Olivar'], ik:'🌳', acik:['Yaşlı zeytin ağaçları. Yakında bir kaynak şırıldıyor.','Ancient olive trees. A spring murmurs nearby.', 'Olivos milenarios. Cerca murmura un manantial.'], kartlar:['agaclar','calilik','kaynak'], varis:['Eski zeytinliğe vardın.','You reach the old olive grove.', 'Llegas al viejo olivar.'] },
  burun: { ad:['Kayalık Burun','Rocky Headland', 'Cabo Rocoso'], ik:'🪨', acik:['Rüzgârın en sert vurduğu yer. Martılar, otlar ve sarp kayalar.','Where the wind hits hardest. Gulls, herbs and sheer rock.', 'Donde el viento golpea más fuerte. Gaviotas, hierbas y roca pelada.'], kartlar:['yuvalar','yamac'], varis:['Kayalık buruna tırmandın. Rüzgâr yüzüne çarpıyor.','You climb the headland. The wind slaps your face.', 'Subes al cabo. El viento te da en la cara.'] },
  gemi:  { ad:['Batık Gemi','The Wreck', 'El Naufragio'], ik:'⚓', acik:['Erzak gemisi kayalara oturmuş, yan yatmış. Her fırtına biraz daha dağıtıyor.','The supply ship lies on its side on the rocks. Every storm tears off a little more.', 'El barco de provisiones yace de costado sobre las rocas. Cada tormenta le arranca un poco más.'], kartlar:['ambar','kamara'], varis:['Yan yatmış geminin güvertesine tırmandın.','You climb onto the tilted deck.', 'Trepas a la cubierta inclinada.'] },
  koyk:  { ad:['Terk Edilmiş Köy','Abandoned Village', 'Pueblo Abandonado'], ik:'🏚️', acik:['On yıl önce boşalmış bir köy. Kapılar açık, avlularda incir ağaçları.','A village empty for ten years. Doors open, fig trees in the yards.', 'Un pueblo vacío desde hace diez años. Puertas abiertas, higueras en los patios.'], kartlar:['evler','kuyu'], varis:['Terk edilmiş köyün dar sokaklarına girdin.','You walk into the narrow lanes of the empty village.', 'Entras en las callejuelas del pueblo vacío.'] },
  resif: { ad:['Mercan Resifi','Coral Reef', 'Arrecife de Coral'], ik:'🪸', acik:['Sular çekilince ortaya çıkan resif. Dipte eski bir kadırga.','A reef revealed at low tide. An old galley lies below.', 'Un arrecife que aparece con la marea baja. Debajo yace una vieja galera.'], kartlar:['oyuklar','kadirga'], gelgit:true, varis:['Islak kumun üstünden resife yürüdün.','You walk across the wet sand to the reef.', 'Cruzas la arena mojada hasta el arrecife.'] },
  magara:{ ad:['Gizli Mağara','Hidden Cave', 'Cueva Oculta'], ik:'🕳️', acik:['Ağzı sadece cezirde açılan bir mağara. Soğuk ve yankılı.','A cave whose mouth opens only at low tide. Cold and echoing.', 'Una cueva cuya boca solo se abre con la marea baja. Fría y con eco.'], kartlar:['duvarlar','kapi'], gelgit:true, varis:['Mağaranın ağzından içeri süzüldün.','You slip into the cave mouth.', 'Te deslizas por la boca de la cueva.'] },
  adacik:{ ad:['Kum Dilimi','Sand Sliver', 'Lengua de Arena'], ik:'🏝️', acik:['Resifin ötesinde, cezirde yürünebilen bir adacık. Foklar ve rüzgâr.','An islet past the reef, reachable on foot at low tide. Seals and wind.', 'Un islote más allá del arrecife, accesible a pie con la marea baja. Focas y viento.'], kartlar:['tasyigini','kumsal2','foklar'], gelgit:true, varis:['Islak kumun üstünden adacığa geçtin. Foklar başlarını kaldırıp sana baktı.','You cross the wet sand to the islet. The seals raise their heads at you.', 'Cruzas la arena mojada hasta el islote. Las focas levantan la cabeza al verte.'] },
};
const YOL = { 'fener-koy':30, 'fener-zeytin':45, 'koy-zeytin':45, 'fener-burun':30, 'koy-burun':30, 'koy-gemi':20, 'koy-resif':25, 'koy-magara':35, 'zeytin-koyk':30, 'resif-adacik':20 };

const YERKART = {
  lamba:  { ad:['Fener lambası','Lighthouse lamp', 'Lámpara del faro'], ik:'🏮', sinif:'fener', acik:['Adanın tek umudu. Her gece yanmalı.','The island\'s only hope. It must burn every night.', 'La única esperanza de la isla. Debe arder cada noche.'] },
  ocak:   { ad:['Ocak','Hearth', 'Hogar'], ik:'🔥', acik:['Isınmak ve pişirmek için.','For warmth and cooking.', 'Para calentarse y cocinar.'] },
  yatak:  { ad:['Yatak','Bed', 'Cama'], ik:'🛏️', acik:['Sert bir şilte.','A hard mattress.', 'Un colchón duro.'] },
  telsiz: { ad:['Telsiz','Radio'], ik:'📻', acik:['Fenerin telsizi. Yıldırım bobinini ve aküsünü yakmış.','The lighthouse radio. Lightning burnt its coil and battery.', 'La radio del faro. Un rayo quemó su bobina y su batería.'] },
  kerem:  { ad:['Kerem','Kerem'], ik:'🧑', acik:['Kıyıdan çıkardığın genç denizci.','The young sailor you pulled from the surf.', 'El joven marinero que sacaste del oleaje.'] },
  sahil:  { ad:['Sahil','Beach', 'Playa'], ik:'🏝️', acik:['Fırtınadan sonra sahile daha çok şey vurur.','More washes up after a storm.', 'Después de una tormenta llega más.'] },
  kayalar:{ ad:['Kayalar','Rocks', 'Rocas'], ik:'🪨', acik:['Midyeler ve çakıllar.','Mussels and pebbles.', 'Mejillones y guijarros.'] },
  deniz:  { ad:['Deniz','The sea', 'El mar'], ik:'🌊', acik:['Balık var ama yakalamak için alet gerek.','There are fish, but you need tools.', 'Hay peces, pero necesitas herramientas.'] },
  agaclar:{ ad:['Zeytin ağaçları','Olive trees', 'Olivos'], ik:'🌳', acik:['Yüz yıllık ağaçlar.','Century-old trees.', 'Árboles centenarios.'] },
  calilik:{ ad:['Çalılık','Scrub', 'Matorral'], ik:'🌾', acik:['Lif ve dal.','Fibre and branches.', 'Fibra y ramas.'] },
  kaynak: { ad:['Kaynak','Spring', 'Manantial'], ik:'⛲', acik:['Adadaki tek tatlı su kaynağı.','The only freshwater spring on the island.', 'El único manantial de agua dulce de la isla.'] },
  yuvalar:{ ad:['Martı yuvaları','Gull nests', 'Nidos de gaviota'], ik:'🪺', acik:['Sarp kayalarda yuvalar. Martılar saldırgan.','Nests on sheer rock. The gulls are fierce.', 'Nidos en roca escarpada. Las gaviotas son feroces.'] },
  yamac:  { ad:['Otlu yamaç','Herb slope', 'Ladera de hierbas'], ik:'🌱', acik:['Adaçayı ve kekik kokuyor.','It smells of sage and thyme.', 'Huele a salvia y tomillo.'] },
  ambar:  { ad:['Gemi ambarı','Cargo hold', 'Bodega de carga'], ik:'📦', acik:['Yarısı su dolu. Sandıklar, çuvallar, kırık fıçılar.','Half flooded. Crates, sacks, broken barrels.', 'Medio inundada. Cajas, sacos, barriles rotos.'] },
  kamara: { ad:['Kaptan kamarası','Captain\'s cabin', 'Camarote del capitán'], ik:'🚪', acik:['Eğik bir koridorun sonunda.','At the end of a slanting corridor.', 'Al final de un pasillo inclinado.'] },
  evler:  { ad:['Boş evler','Empty houses', 'Casas vacías'], ik:'🏚️', acik:['Toz, örümcek ağı, unutulmuş eşyalar.','Dust, cobwebs, forgotten things.', 'Polvo, telarañas, cosas olvidadas.'] },
  kuyu:   { ad:['Eski kuyu','Old well', 'Pozo viejo'], ik:'🪣', acik:['Dibinde hâlâ biraz su var.','There is still some water at the bottom.', 'Todavía queda algo de agua en el fondo.'] },
  oyuklar:{ ad:['Resif oyukları','Reef holes', 'Agujeros del arrecife'], ik:'🪸', acik:['Ahtapotlar ve istiridyeler. Mercanlar keskin.','Octopus and oysters. The coral is sharp.', 'Pulpos y ostras. El coral corta.'] },
  kadirga:{ ad:['Kadırga enkazı','Galley wreck', 'Restos de la galera'], ik:'🛶', acik:['Kumun altından çıkan kararmış kaburgalar.','Blackened ribs rising from the sand.', 'Cuadernas ennegrecidas que salen de la arena.'] },
  duvarlar:{ ad:['Kristal duvarlar','Crystal walls', 'Paredes de cristal'], ik:'💎', acik:['Işıkta parlayan damarlar.','Veins that glitter in the light.', 'Vetas que brillan con la luz.'] },
  kapi:   { ad:['Kapılı oda','Locked door', 'Puerta cerrada'], ik:'🔒', acik:['Kayaya oyulmuş demir bir kapı. Kilitli.','An iron door set into the rock. Locked.', 'Una puerta de hierro encajada en la roca. Cerrada con llave.'] },
  oda:    { ad:['Nikos\'un odası','Nikos\'s room', 'El cuarto de Nikos'], ik:'🕯️', acik:['Bir masa, sönmüş bir kandil, duvarda bir delikanlının fotoğrafı.','A table, a dead oil lamp, a young man\'s photo on the wall.', 'Una mesa, un candil apagado, la foto de un joven en la pared.'] },
  tasyigini:{ ad:['Taş yığını','Cairn', 'Montículo de piedras'], ik:'🪦', acik:['Adacığın en yüksek yerinde, özenle dizilmiş taşlar.','Stones carefully stacked on the islet\'s highest point.', 'Piedras apiladas con cuidado en el punto más alto del islote.'] },
  kumsal2:{ ad:['Adacık kumsalı','Islet beach', 'Playa del islote'], ik:'🐚', acik:['Akıntının getirdiği her şey burada birikiyor.','Everything the current carries ends up here.', 'Todo lo que arrastra la corriente acaba aquí.'] },
  foklar: { ad:['Fok kayalığı','Seal rocks', 'Rocas de las focas'], ik:'🦭', acik:['Akdeniz fokları güneşleniyor.','Monk seals basking in the sun.', 'Focas monje tomando el sol.'] },
  cardak: { ad:['Kurutma çardağı','Drying rack', 'Tendedero de pescado'], ik:'🎋', acik:['Balıklar rüzgârda kuruyor.','Fish drying in the wind.', 'Pescado secándose al viento.'] },
  sarnic: { ad:['Yağmur sarnıcı','Rain cistern', 'Aljibe de lluvia'], ik:'🛢', acik:['Taş ve harçla örülmüş bir su haznesi.','A stone and mortar water tank.', 'Un depósito de agua de piedra y mortero.'] },
  tuzak:  { ad:['Balık tuzağı','Fish trap', 'Nasa'], ik:'🪤', acik:['Sığlıkta, dallardan örülmüş bir sepet.','A woven basket in the shallows.', 'Una cesta tejida en los bajíos.'] },
  kazan:  { ad:['Yağ kazanı','Oil cauldron', 'Caldero de aceite'], ik:'⚗️', acik:['Ocağın yanında isli bir çömlek düzeneği.','A sooty pot rig beside the hearth.', 'Un caldero tiznado junto al hogar.'] },
};

const TARIFLER = [
  { id:'bicak',  ver:{bicak:1}, ist:{cakil:2}, sure:30, en:4 },
  { id:'cakmak', ver:{cakmak:1}, ist:{cakil:2, civi:1, lif:1}, sure:30, en:3 },
  { id:'mizrak', ver:{mizrak:1}, ist:{dal:1}, alet:['bicak'], sure:45, en:5 },
  { id:'olta',   ver:{olta:1}, ist:{dal:1, lif:2, civi:1}, sure:30, en:3 },
  { id:'havan',  ver:{havan:1}, ist:{cakil:3}, alet:['bicak'], sure:60, en:8 },
  { id:'yag',    ver:{yag:1}, ist:{zeytin:6, sise:1}, alet:['havan'], sure:60, en:6 },
  { id:'bez',    ver:{bez:2}, ist:{kumas:1}, alet:['bicak'], sure:20, en:1 },
  { id:'anten',  ver:{anten:1}, ist:{halat:1, dal:2, civi:2}, alet:['bicak'], sure:60, en:5 },
  { id:'cayK',   ver:{cayK:1}, ist:{kekik:2, tsu:1}, alet:['comlek'], ates:true, sure:30, en:1 },
  { id:'cayA',   ver:{cayA:1}, ist:{adacayi:2, tsu:1}, alet:['comlek'], ates:true, sure:30, en:1 },
  { id:'corba',  ver:{corba:1}, ist:{balik:1, tsu:1, zeytin:2}, iade:{sise:1}, alet:['comlek'], ates:true, sure:60, en:2 },
];

const YAPILAR = {
  cardak: { yer:'fener', ist:{ dal:4, lif:3, halat:1 }, sure:90, en:10, acik:['Balığı kurutursan aylarca bozulmaz. Kışa hazırlığın anahtarı.','Dried fish keeps for months. The key to surviving winter.', 'El pescado seco dura meses. La clave para sobrevivir al invierno.'] },
  sarnic: { yer:'fener', ist:{ cakil:8, civi:2 }, sure:120, en:14, acik:['Yağmurlu günlerde su toplar.','Collects water on rainy days.', 'Recoge agua los días de lluvia.'] },
  tuzak:  { yer:'koy', ist:{ dal:3, lif:4, civi:1 }, sure:60, en:8, acik:['Her sabah içine balık girmiş olabilir.','There may be fish in it every morning.', 'Puede haber peces dentro cada mañana.'] },
  kazan:  { yer:'fener', ist:{ cakil:4, civi:2 }, alet:['comlek'], sure:60, en:6, acik:['Balıktan fener yağı eritmeyi sağlar.','Lets you render lamp oil from fish.', 'Te permite sacar aceite para la lámpara del pescado.'] },
};

const HAVALAR = { acik:{ ad:['Açık','Clear', 'Despejado'], ik:'☀️' }, bulutlu:{ ad:['Bulutlu','Cloudy', 'Nublado'], ik:'⛅' }, yagmur:{ ad:['Yağmurlu','Rain', 'Lluvia'], ik:'🌧️' }, firtina:{ ad:['Fırtına','Storm', 'Tormenta'], ik:'⛈️' } };

const MEVSIM_GUN = 30;
const MEVSIMLER = {
  sonbahar:{ ad:['Sonbahar','Autumn', 'Otoño'], ik:'🍂', hava:[.36,.30,.20,.14], soguk:0,   balik:1,   gemi:.35, ot:3, yumurta:0, zeytin:true },
  kis:     { ad:['Kış','Winter', 'Invierno'],      ik:'❄️', hava:[.22,.30,.26,.22], soguk:.7,  balik:.7,  gemi:.15, ot:1, yumurta:0, zeytin:false },
  ilkbahar:{ ad:['İlkbahar','Spring','Primavera'], ik:'🌸', hava:[.45,.32,.16,.07], soguk:.15, balik:1.1, gemi:.4,  ot:4, yumurta:3, zeytin:false },
  yaz:     { ad:['Yaz','Summer', 'Verano'],      ik:'☀️', hava:[.66,.24,.06,.04], soguk:-.2, balik:1.2, gemi:.55, ot:2, yumurta:1, zeytin:false },
};
const MSIRA = ['sonbahar','kis','ilkbahar','yaz'];

const BECERILER = {
  balik: { ad:['Balıkçılık','Fishing', 'Pesca'], ik:'🎣' },
  topla: { ad:['Toplayıcılık','Foraging', 'Recolección'], ik:'🧺' },
  zanaat:{ ad:['Zanaat','Craft', 'Artesanía'], ik:'🔨' },
  sifa:  { ad:['Şifacılık','Healing', 'Curación'], ik:'🌿' },
  dayan: { ad:['Dayanıklılık','Endurance', 'Resistencia'], ik:'💪' },
};
const ESIK = [0, 8, 22, 45, 80, 130];

// [başlangıç, en çok, günlük yenilenme]
const STOK = {
  sahil:[6,8,()=>2], midye:[8,10,()=>3], cakil:[12,12,()=>4], zeytin:[45,45,()=>0], odun:[10,12,()=>2],
  lif:[8,10,()=> mevsimId() === 'kis' ? 1 : 3], ot:[6,8,()=> M().ot], yumurta:[0,6,()=> M().yumurta],
  ahtapot:[5,6,()=>1], istiridye:[6,8,()=>2], kadirga:[12,12,()=>0], evler:[14,14,()=>0], kristal:[6,6,()=>0], kumsal2:[5,6,()=>1],
};

const ZORLUK = {
  kolay: { ad:['Sakin Deniz','Calm Sea', 'Mar en Calma'], ik:'🌤️', acik:['Hikâyenin tadını çıkar. İhtiyaçlar yavaş azalır, yiyecekler geç bozulur. Ölüm yok: sağlığın biterse ağır bayılır, kendine gelirsin.','Enjoy the story. Needs drop slowly, food spoils late. No death: if your health runs out you collapse and come to.', 'Disfruta de la historia. Las necesidades bajan despacio y la comida tarda en estropearse. Sin muerte: si te quedas sin salud, te desmayas y despiertas.'],
           tuket:.6, bozul:2, yara:.5, olum:false, erzak:60, hedef:30, hedefGun:35, gemi:1.3, ekle:{ gaz:1, konserve:3, tsu:2, sise:2, kibrit:4, olta:1 } },
  normal:{ ad:['Bekçi','Keeper', 'Farero'], ik:'🏮', acik:['Dengeli. Plan yaparsan yaşarsın; kış zorlar ama affeder.','Balanced. Plan and you\'ll live; winter is hard but forgiving.', 'Equilibrado. Si planificas, vivirás; el invierno es duro pero perdona.'],
           tuket:.72, bozul:1.25, yara:.8, olum:true, erzak:90, hedef:40, hedefGun:30, gemi:1, ekle:{ konserve:1, sise:1, tsu:1, kibrit:2 } },
  zor:   { ad:['Fırtına','Tempest', 'Temporal'], ik:'⛈️', acik:['Acımasız. Kaynaklar kıt, hatalar affedilmez.','Merciless. Resources are scarce and mistakes are not forgiven.', 'Despiadado. Los recursos escasean y los errores no se perdonan.'],
           tuket:1.1, bozul:.8, yara:1.2, olum:true, erzak:120, hedef:50, hedefGun:40, gemi:.8, ekle:{ gaz:-1, konserve:-1 } },
};

// Seyir defteri: gece geçen gemiler
const GEMI_ADLARI = [
  ['Ayvalık balıkçısı Nazlı','Nazlı, a fishing boat from Ayvalık', 'Nazlı, un pesquero de Ayvalık'], ['Yunan şilebi Eleni','Greek freighter Eleni', 'Carguero griego Eleni'], ['Marmara vapuru Bandırma','Marmara steamer Bandırma', 'Vapor del Mármara Bandırma'],
  ['Sünger teknesi Bodrum','Sponge boat Bodrum', 'Barco esponjero Bodrum'], ['İtalyan tankeri Santa Lucia','Italian tanker Santa Lucia', 'Petrolero italiano Santa Lucia'], ['Posta gemisi Ege','Mail ship Ege', 'Barco correo Ege'],
  ['Kıyı emniyeti motoru','Coast guard launch', 'Lancha de guardacostas'], ['Yük gemisi Kardeşler','Cargo ship Kardeşler', 'Carguero Kardeşler'], ['Kaçakçı motoru Gece Kuşu','Smuggler boat Night Bird', 'Barco contrabandista Pájaro Nocturno'],
  ['Balıkçı gırgırı Üç Kardeş','Purse seiner Three Brothers', 'Cerquero Tres Hermanos'], ['Şilep Karadeniz','Freighter Karadeniz', 'Carguero Karadeniz'], ['Yolcu vapuru Ankara','Passenger steamer Ankara', 'Vapor de pasajeros Ankara'],
  ['Yunan kayığı Agios Nikolaos','Greek caique Agios Nikolaos', 'Caique griego Agios Nikolaos'], ['Tuz teknesi Çamaltı','Salt barge Çamaltı', 'Barcaza de sal Çamaltı'], ['İngiliz yatı Seagull','British yacht Seagull', 'Yate británico Seagull'],
];

// ================================================================ HİKÂYE METİNLERİ
const PROLOG = [
  { ik:'🔥', baslik:["Ege Yıldızı, 1951","Ege Yıldızı, 1951"],
    metin:["Makine dairesinde kazan borusu patladığında Halil Usta yirmi yıllık makinistti. Dumanın içinde yanındaki çocuğun sesini duydu: “Usta!” Halil kapıya kadar süründü. Osman süremedi.<br><br>Soruşturma bir hafta sürdü. Şirket “makinist dikkatsizliği” dedi. Halil itiraz etmedi. Kendisi de öyle sanıyordu.",
           "When the boiler pipe burst in the engine room, Halil had been a ship's engineer for twenty years. Through the smoke he heard the boy beside him: “Master!” Halil crawled to the door. Osman didn't make it.<br><br>The inquiry took a week. The company said “engineer's negligence”. Halil didn't argue. He believed it too.", "Cuando reventó la tubería de la caldera en la sala de máquinas, Halil llevaba veinte años de maquinista. Entre el humo oyó al muchacho a su lado: “¡Maestro!” Halil se arrastró hasta la puerta. Osman no lo consiguió.<br><br>La investigación duró una semana. La compañía dijo “negligencia del maquinista”. Halil no lo discutió. Él también lo creía."] },
  { ik:'🗼', baslik:["Kumcuk Adası, Kasım 1953","Kumcuk Island, November 1953", "Isla de Kumcuk, noviembre de 1953"],
    metin:["İki yıl sonra Halil bir dilekçe yazdı: “Denize bakan ama kimsenin hayatını elime vermeyen bir iş.” Ona Ege'nin ortasındaki Kumcuk Feneri'ni verdiler.<br><br>İzmir'de karısı Ayşe ve sekiz yaşındaki kızı Elif kaldı. Elif babasına bir fener resmi çizdi. Ayşe hiçbir şey demedi, sadece sarıldı.<br><br>Adaya bırakılırken kayıkçı fısıldadı: “Önceki bekçi on yıl önce kayboldu. Bazı geceler fener kendiliğinden yanarmış.”",
           "Two years later Halil wrote a petition: “A job that faces the sea but puts no one's life in my hands.” They gave him Kumcuk Lighthouse, in the middle of the Aegean.<br><br>His wife Ayşe and eight-year-old daughter Elif stayed in İzmir. Elif drew him a lighthouse. Ayşe said nothing, just held him.<br><br>As the boatman left him on the island, he whispered: “The last keeper vanished ten years ago. Some nights, they say, the light comes on by itself.”", "Dos años después Halil escribió una solicitud: “Un trabajo frente al mar que no ponga la vida de nadie en mis manos.” Le dieron el faro de Kumcuk, en medio del Egeo.<br><br>Su esposa Ayşe y su hija Elif, de ocho años, se quedaron en Esmirna. Elif le dibujó un faro. Ayşe no dijo nada, solo lo abrazó.<br><br>Al dejarlo en la isla, el barquero susurró: “El último farero desapareció hace diez años. Dicen que algunas noches la luz se enciende sola.”"] },
  { ik:'⛈️', baslik:["İlk fırtına","The first storm", "La primera tormenta"],
    metin:["Adadaki ilk haftasında bir fırtına koptu. Erzak gemisi koyun ağzındaki kayalara oturdu. Mürettebat sandalla kaçtı ama fenerdeki Halil'i göremediler. Aynı gece bir yıldırım telsizi yaktı.<br><br>Sabah olduğunda Halil, elinde iki bidon gaz yağıyla, dünyanın en yalnız insanıydı.<br><br>Bir sonraki erzak gemisi <b>{ERZAK} gün</b> sonra gelecek.",
           "In his first week on the island a storm broke. The supply ship ran onto the rocks at the mouth of the cove. The crew fled in the boat, but they never saw Halil up in the tower. That same night lightning burnt out the radio.<br><br>When morning came Halil, with two cans of kerosene in his hands, was the loneliest man in the world.<br><br>The next supply ship arrives in <b>{ERZAK} days</b>.", "En su primera semana en la isla estalló una tormenta. El barco de provisiones encalló en las rocas a la entrada de la cala. La tripulación huyó en el bote, pero nunca vieron a Halil en lo alto de la torre. Esa misma noche un rayo quemó la radio.<br><br>Cuando llegó la mañana, Halil, con dos latas de queroseno en las manos, era el hombre más solo del mundo.<br><br>El próximo barco de provisiones llega en <b>{ERZAK} días</b>."] },
];

const RUYALAR = [
  { mor:-6, metin:["Rüyamda yine makine dairesindeydim. Duman, alev. Osman “Usta!” diye bağırıyordu. Uyandığımda ellerim titriyordu.","I dreamt of the engine room again. Smoke, flames. Osman shouting “Master!” I woke with my hands shaking.", "Volví a soñar con la sala de máquinas. Humo, llamas. Osman gritando “¡Maestro!”. Me desperté con las manos temblando."] },
  { mor:8,  metin:["Elif'i gördüm. Kordon'da koşuyordu, elinde fener resmi. “Babam ışık yakıyor” diyordu herkese.","I saw Elif running along the Kordon with her lighthouse drawing, telling everyone: “My dad lights the light.”", "Vi a Elif corriendo por el Kordon con su dibujo del faro, diciéndole a todos: “Mi papá enciende la luz.”"] },
  { mor:2,  metin:["Ayşe'nin sesini duydum: “Halil, denizden kaçarak denizi unutamazsın.” Haklıydı. Hep haklıydı.","I heard Ayşe: “Halil, you can't forget the sea by running from it.” She was right. She was always right.", "Oí a Ayşe: “Halil, no puedes olvidar el mar huyendo de él.” Tenía razón. Siempre tenía razón."] },
  { mor:-8, metin:["Osman'ın annesi rüyama girdi. Hiçbir şey demedi. Sadece baktı.","Osman's mother came to me in a dream. She said nothing. She only looked.", "La madre de Osman vino a mí en un sueño. No dijo nada. Solo me miró."] },
  { mor:6,  metin:["Babamın kayığındaydım, çocuktum. “Işık olan yerde insan kaybolmaz, Halil” derdi.","I was a boy in my father's boat. “Where there's a light, no one is lost, Halil,” he used to say.", "Era un niño en la barca de mi padre. “Donde hay una luz, nadie se pierde, Halil”, solía decir."] },
  { mor:-4, metin:["Kazan dairesinde bir adam rapor yırtıyordu. Yüzünü göremedim. Sadece altın bir yüzük.","In the boiler room a man was tearing up a report. I couldn't see his face. Only a gold ring.", "En la sala de calderas un hombre rompía un informe. No le vi la cara. Solo un anillo de oro."] },
  { mor:10, metin:["Fenerin ışığı karanlıkta bir gemiye çarptı, gemi döndü. Güvertede Osman vardı. El salladı.","The beam struck a ship in the dark and it turned away from the rocks. Osman was on deck. He waved.", "El haz alcanzó un barco en la oscuridad y este se apartó de las rocas. Osman estaba en cubierta. Saludaba con la mano."] },
  { mor:5,  metin:["Nikos diye biriyle fenerin balkonunda oturuyorduk. Konuşmadık. Gerek yoktu.","I was sitting on the gallery with a man called Nikos. We didn't speak. There was no need.", "Estaba sentado en la galería con un hombre llamado Nikos. No hablábamos. No hacía falta."] },
];

const SAYFALAR = [
  { yer:'koyk', metin:["12 Mart 1943. Köyden son aile de gitti. Ekmek yok, savaş var. “Sen de gel Nikos” dediler. Gidemem. Yannis'in teknesi bir gün bu ışığı arayacak.","12 March 1943. The last family has left the village. No bread, and the war. “Come with us, Nikos,” they said. I can't. One day Yannis's boat will look for this light.", "12 de marzo de 1943. La última familia ha dejado el pueblo. No hay pan, y la guerra. “Ven con nosotros, Nikos”, dijeron. No puedo. Un día la barca de Yannis buscará esta luz."] },
  { yer:'koyk', metin:["2 Nisan 1943. Muhtarın evinde eski bir harita buldum. Resifin altında bir Osmanlı kadırgası çizili. Yanına “bakır kutu — kaptanın anahtarı” yazılmış.","2 April 1943. In the headman's house I found an old map. An Ottoman galley is drawn under the reef. Beside it: “copper box — the captain's key”.", "2 de abril de 1943. En la casa del alcalde encontré un mapa antiguo. Bajo el arrecife hay dibujada una galera otomana. Al lado: “caja de cobre: la llave del capitán”."] },
  { yer:'resif', metin:["19 Mayıs 1943. Sular en çok çekildiğinde kadırganın kaburgaları görünüyor. Kumun altında yeşillenmiş bir bakır kutu var. Yarın kazacağım.","19 May 1943. At the lowest tide the galley's ribs show. A green copper box lies under the sand. I'll dig tomorrow.", "19 de mayo de 1943. Con la marea más baja asoman las cuadernas de la galera. Una caja de cobre verde yace bajo la arena. Mañana cavaré."] },
  { yer:'burun', metin:["7 Haziran 1943. Fener bazı geceler kendiliğinden yanıyor. Ben yakmadım. Yannis mi? Yoksa ben mi delirdim?","7 June 1943. Some nights the lamp lights itself. I didn't light it. Yannis? Or have I gone mad?", "7 de junio de 1943. Algunas noches la lámpara se enciende sola. Yo no la encendí. ¿Yannis? ¿O me he vuelto loco?"] },
  { yer:'magara', metin:["30 Haziran 1943. Kutudaki anahtar mağaradaki kapıyı açıyor. Yannis'i orada bulamam ama yolu orada. Beni arayan olursa: kapının ardındayım. — N. Kalafatis","30 June 1943. The key from the box opens the door in the cave. I won't find Yannis there, but the way to him is there. If anyone looks for me: I'm behind the door. — N. Kalafatis", "30 de junio de 1943. La llave de la caja abre la puerta de la cueva. Allí no encontraré a Yannis, pero allí está el camino hacia él. Si alguien me busca: estoy tras la puerta. N. Kalafatis"] },
];

const MEKTUPLAR = [
  { yazan:["Bir bekçi, Bozcaada","A keeper, Bozcaada", "Un farero, Bozcaada"], metin:["Resife sular çekilince git. Ama su yükselmeden dön, yoksa yüzmek zorunda kalırsın.","Go to the reef at low tide. But be back before it rises, or you'll swim.", "Ve al arrecife con la marea baja. Pero vuelve antes de que suba, o tendrás que nadar."], hediye:'civi' },
  { yazan:["Adsız","Anonymous", "Anónimo"], metin:["Kibritleri kuru tut. Ben ilk haftada yarısını ıslattım. Sana bir tane gönderiyorum.","Keep your matches dry. I soaked half of mine the first week. Here's one for you.", "Mantén secas tus cerillas. Yo empapé la mitad la primera semana. Aquí tienes una."], hediye:'kibrit' },
  { yazan:["Mehmet, Ayvalık","Mehmet, Ayvalık"], metin:["Zeytini taşla ez, şişeye süz. Fenerin dört saat yanar.","Crush olives with a stone, strain them into a bottle. Your lamp burns four hours.", "Machaca las aceitunas con una piedra y cuélalas en una botella. Tu lámpara arderá cuatro horas."], hediye:'zeytin' },
  { yazan:["Maria, Sakız","Maria, Chios", "María, Quíos"], metin:["Burada da yalnızım. Bu şişe sana ulaşırsa ikimiz de yalnız değiliz demektir.","I am alone here too. If this bottle reaches you, then neither of us is alone.", "Yo también estoy sola aquí. Si esta botella te llega, ninguno de los dos está solo."], hediye:'kabuk' },
  { yazan:["Hasan Kaptan","Captain Hasan", "Capitán Hasan"], metin:["Merceği her gün sil. Tuzlu cam ışığı yutar.","Wipe the lens every day. Salty glass swallows the light.", "Limpia la lente cada día. El cristal salado se traga la luz."], hediye:'kumas' },
  { yazan:["Bir çocuk, Çeşme","A child, Çeşme", "Un niño, Çeşme"], metin:["Babam denize gitti. Bu şişeyi bulan fenerci, babamı görürsen eve gelsin de.","My dad went to sea. Lighthouse man, if you see him, tell him to come home.", "Mi papá se fue al mar. Señor del faro, si lo ves, dile que vuelva a casa."], hediye:'kabuk' },
];
// Senin attığın şişelere gelen cevaplar
const CEVAPLAR = [
  ["Şişen Midilli'ye vurdu. Bir balıkçı karısı yazıyor: “Senin ışığını kocam her gece görüyor. Allah razı olsun.”","Your bottle reached Lesbos. A fisherman's wife writes: “My husband sees your light every night. God bless you.”", "Tu botella llegó a Lesbos. Escribe la mujer de un pescador: “Mi marido ve tu luz cada noche. Dios te bendiga.”"],
  ["Cevap Bozcaada'dan: “Biz de buradayız bekçi. Yalnız değilsin.”","A reply from Bozcaada: “We're here too, keeper. You're not alone.”", "Una respuesta desde Bozcaada: “Aquí también estamos, farero. No estás solo.”"],
  ["Kıyı emniyetinden bir er yazmış: “Mektubunu komutana götürdüm. Kumcuk'ta biri var diye kayda geçtik.”","A coast guard private writes: “I took your letter to the commander. We've logged that someone is on Kumcuk.”", "Escribe un soldado de guardacostas: “Llevé tu carta al comandante. Hemos anotado que hay alguien en Kumcuk.”"],
  ["Çocuk el yazısı: “Fener amca, ben de büyüyünce fenerci olacağım.”","A child's handwriting: “Lighthouse man, when I grow up I'll be a keeper too.”", "Una letra de niño: “Señor del faro, cuando sea mayor yo también seré farero.”"],
];

const BOLUMLER = [
  { ik:'⛈️', ad:["Fırtınadan Sonra","After the Storm", "Después de la Tormenta"], giris:["Hayatta kal ve feneri yak. Önce temel ihtiyaçlar.","Survive and light the lamp. Basic needs first.", "Sobrevive y enciende la lámpara. Primero lo básico."],
    gorev:[
      { ad:["Lambaya yakıt koy","Put fuel in the lamp", "Pon combustible en la lámpara"], ok:()=>S.ist.yakit > 0 },
      { ad:["Feneri bir gece boyunca yak","Keep the light burning all night", "Mantén la luz encendida toda la noche"], ok:()=>S.ist.tamGece >= 1 },
      { ad:["Batık geminin ambarını ara","Search the wreck's hold", "Registra la bodega del naufragio"], ok:()=>S.ist.ambar > 0 },
      { ad:["Bir olta yap","Make a fishing rod", "Haz una caña de pescar"], ok:()=>var_('olta') || S.ist.olta > 0 },
    ],
    son:["İlk gece fenerin ışığı denize düştüğünde ellerimin titremesi durdu. İki yıldır ilk kez bir işe yaradığımı hissettim.","The first night, when the beam fell on the sea, my hands stopped shaking. For the first time in two years I felt useful.", "La primera noche, cuando el haz cayó sobre el mar, dejaron de temblarme las manos. Por primera vez en dos años me sentí útil."] },
  { ik:'🎋', ad:["Adaya Kök Salmak","Putting Down Roots", "Echar Raíces"], giris:["Ada uzun bir bekleyiş demek. Yiyecek sakla, su biriktir, çevreni tanı.","The island means a long wait. Store food, collect water, learn your surroundings.", "La isla significa una larga espera. Guarda comida, recoge agua, conoce tu entorno."],
    gorev:[
      { ad:["Kurutma çardağı kur","Build a drying rack", "Construye un tendedero"], ok:()=>!!S.yapi.cardak },
      { ad:["5 kuru balık topla","Collect 5 dried fish", "Reúne 5 pescados secos"], ok:()=>S.ist.kurubalik >= 5, ilerleme:()=>`${Math.min(5, S.ist.kurubalik)}/5` },
      { ad:["Yağmur sarnıcı kur","Build a rain cistern", "Construye un aljibe de lluvia"], ok:()=>!!S.yapi.sarnic },
      { ad:["Kayıp bekçiden bir iz bul","Find a trace of the lost keeper", "Encuentra un rastro del farero desaparecido"], ok:()=>S.sayfaNo >= 1 },
    ],
    son:["Ada artık sadece hapishanem değil. Çardakta balıklar sallanıyor, sarnıçta yağmur suyu var. Ama o sayfa… Bu adada benden önce biri daha yalnız kalmış. Adı Nikos.","The island is no longer just my prison. Fish sway on the rack, rain fills the cistern. But that page… someone was alone here before me. His name was Nikos.", "La isla ya no es solo mi prisión. El pescado se mece en el tendedero, la lluvia llena el aljibe. Pero esa página… alguien estuvo solo aquí antes que yo. Se llamaba Nikos."] },
  { ik:'📄', ad:["Kayıp Bekçi","The Lost Keeper", "El Farero Desaparecido"], giris:["Nikos Kalafatis 1943'te bu feneri bekliyordu. Sonra kayboldu. Sayfaları izle.","Nikos Kalafatis kept this light in 1943. Then he vanished. Follow his pages.", "Nikos Kalafatis cuidó esta luz en 1943. Luego desapareció. Sigue sus páginas."],
    gorev:[
      { ad:["Nikos'un 5 sayfasını bul ve oku","Find and read Nikos's 5 pages", "Encuentra y lee las 5 páginas de Nikos"], ok:()=>S.sayfaNo >= 5, ilerleme:()=>`${S.sayfaNo}/5` },
      { ad:["Kadırgadan bakır kutuyu çıkar","Dig the copper box out of the galley", "Desentierra la caja de cobre de la galera"], ok:()=>!!S.bakirKutu },
      { ad:["Mağaradaki kapıyı aç","Open the door in the cave", "Abre la puerta de la cueva"], ok:()=>!!S.odaAcik },
    ],
    son:["Kapının ardında Nikos'un dünyası vardı: oğlu Yannis'in fotoğrafı, haritalar ve fenerin sırrı. Geriye tek soru kaldı: Nikos nereye gitti?","Behind the door was Nikos's world: a photo of his son Yannis, maps, and the secret of the lamp. One question remained: where did Nikos go?", "Tras la puerta estaba el mundo de Nikos: una foto de su hijo Yannis, mapas y el secreto de la lámpara. Quedaba una pregunta: ¿adónde fue Nikos?"] },
  { ik:'🏝️', ad:["Nikos'un Yolu","Nikos's Path", "El Camino de Nikos"], giris:["Odadaki harita resifin ötesindeki küçük bir adacığı gösteriyor: Kum Dilimi. Sadece sular çekikken geçilir.","The map in the room shows a tiny islet past the reef: Sand Sliver. Reachable only at low tide.", "El mapa del cuarto muestra un islote diminuto pasado el arrecife: la Lengua de Arena. Solo se llega con la marea baja."],
    gorev:[
      { ad:["Kum Dilimi'ne geç","Cross to Sand Sliver", "Cruza a la Lengua de Arena"], ok:()=>S.ist.adacik > 0 },
      { ad:["Taş yığınını incele","Examine the cairn", "Examinar el montículo"], ok:()=>!!S.nikosSon },
    ],
    son:["Nikos oğlunu hiç bulamadı ama ışığı hiç bırakmadı. Belki insan bir hayatın borcunu ancak böyle öder.","Nikos never found his son, but he never let the light go out. Perhaps that's the only way to repay a life.", "Nikos nunca encontró a su hijo, pero nunca dejó que la luz se apagara. Quizá esa sea la única forma de pagar una vida."] },
  { ik:'📻', ad:["Sessiz Telsiz","The Silent Radio", "La Radio Muda"], giris:["Fenerin telsizi yanmış. Parçaları bulursan İzmir'e ses ulaştırabilirsin.","The radio is burnt out. Find the parts and your voice could reach İzmir.", "La radio está quemada. Encuentra las piezas y tu voz podría llegar a Esmirna."],
    gorev:[
      { ad:["Kristal bul","Find a crystal", "Encuentra un cristal"], ok:()=>var_('kristal') || S.telsiz },
      { ad:["Bakır tel bul","Find copper wire", "Encuentra alambre de cobre"], ok:()=>var_('bakirtel') || S.telsiz },
      { ad:["Akü bul","Find a battery", "Encuentra una batería"], ok:()=>var_('pil') || S.telsiz },
      { ad:["Anten yap","Make an antenna", "Haz una antena"], ok:()=>var_('anten') || S.telsiz },
      { ad:["Telsizi onar","Repair the radio", "Reparar la radio"], ok:()=>!!S.telsiz },
      { ad:["Gece İzmir'e ulaş","Reach İzmir at night", "Contacta con Esmirna de noche"], ok:()=>!!S.leyla.ulasti },
    ],
    son:["Cızırtının içinden bir kadın sesi: “Kumcuk Feneri, burası İzmir. Sizi duyuyoruz!” Telsizin başında çocuk gibi ağladım.","A woman's voice through the static: “Kumcuk Light, this is İzmir. We hear you!” I wept at the radio like a child.", "Una voz de mujer entre la estática: “Faro de Kumcuk, aquí Esmirna. ¡Te oímos!” Lloré ante la radio como un niño."] },
  { ik:'🏮', ad:["Son Işık","The Last Light", "La Última Luz"], giris:["Hikâye sende. Kurtarma gemisini bekle; kararını o gün vereceksin.","The story is yours. Wait for the rescue ship; you'll decide on that day.", "La historia es tuya. Espera al barco de rescate; ese día decidirás."],
    gorev:[ { ad:["Kurtarılana kadar hayatta kal","Survive until rescue", "Sobrevive hasta el rescate"], ok:()=>false } ], son:null },
];

// Kerem ile geceleri yapılan konuşmalar
const KEREM_SOHBET = [
  ["“Adım Kerem. Çeşmeliyim. Mehtap adında bir yük motorunda ateşçiydim. Fırtına bizi ikiye böldü… Ötekiler? Bilmiyorum, {USTA}. Bilmiyorum.”",
   "“My name's Kerem. From Çeşme. I was a stoker on a freighter called Mehtap. The storm split us in two… The others? I don't know, {USTA}. I don't know.”", "“Me llamo Kerem. De Çeşme. Era fogonero en un carguero llamado Mehtap. La tormenta nos partió en dos… ¿Los demás? No lo sé, {USTA}. No lo sé.”"],
  ["Kerem ocağın başında ellerine baktı. “Ellerin… yanık izi bunlar. Kazan yanığı. Gemici misin sen?” Halil ona Ege Yıldızı'nı anlattı. Osman'ı anlattı. Kerem uzun süre sustu.",
   "By the hearth Kerem looked at your hands. “Those are burns. Boiler burns. You were a seaman?” Halil told him about Ege Yıldızı. About Osman. Kerem was silent for a long time.", "Junto al hogar, Kerem te miró las manos. “Eso son quemaduras. De caldera. ¿Eras marino?” Halil le habló del Ege Yıldızı. De Osman. Kerem se quedó callado mucho rato."],
  ["“Ege Yıldızı… Ben o şirkette çalıştım, Usta. Sabri Bey'in şirketinde. Yangından sonra beni işten attılar. Çünkü çenemi tutmuyordum.”",
   "“Ege Yıldızı… I worked for that company, Master. Sabri Bey's company. After the fire they sacked me. Because I wouldn't keep my mouth shut.”", "“El Ege Yıldızı… Yo trabajé para esa compañía, Maestro. La compañía de Sabri Bey. Después del incendio me echaron. Porque no quise callarme.”"],
  ["Kerem ateşe bakarak konuştu: “Kazan borularının raporunu ben yazdım. Yangından üç ay önce. Sabri Bey ‘masraf’ dedi, raporu önümde yırttı. Altın yüzüklü eliyle.<br><br>O yangın senin suçun değildi, Usta. Osman'ı Sabri Bey'in cimriliği öldürdü.”<br><br>Halil iki yıldır ilk kez hıçkıra hıçkıra ağladı.",
   "Kerem spoke to the fire: “I wrote the report on those boiler pipes. Three months before the fire. Sabri Bey said ‘expense’ and tore it up in front of me. With his gold-ringed hand.<br><br>That fire wasn't your fault, Master. Sabri Bey's greed killed Osman.”<br><br>For the first time in two years, Halil wept.", "Kerem le habló al fuego: “Yo escribí el informe sobre esas tuberías de la caldera. Tres meses antes del incendio. Sabri Bey dijo ‘gastos’ y lo rompió delante de mí. Con su mano del anillo de oro.<br><br>Ese incendio no fue culpa tuya, Maestro. La codicia de Sabri Bey mató a Osman.”<br><br>Por primera vez en dos años, Halil lloró."],
  ["“Annem Çeşme'de beni ölü sanıyor. Buradan çıkarsak önce ona gideceğim. Sonra mahkemeye. Bu sefer susmayacağım, {USTA}. Sen de susma.”",
   "“My mother in Çeşme thinks I'm dead. If we get off this rock I'll go to her first. Then to the court. This time I won't keep quiet, {USTA}. Don't you either.”", "“Mi madre en Çeşme me cree muerto. Si salimos de esta roca iré primero a verla. Luego al tribunal. Esta vez no me callaré, {USTA}. Tú tampoco.”"],
];
const KEREM_GECE = [
  ["Kerem bir türkü mırıldandı. Ocağın ışığı yüzünde dans etti.","Kerem hummed a folk song. The firelight danced on his face.", "Kerem tarareaba una canción popular. La luz del fuego bailaba en su cara."],
  ["“{USTA}, ışığı ben bekleyeyim bu gece. Sen uyu.”","“{USTA}, I'll watch the light tonight. You sleep.”", "“{USTA}, esta noche vigilo yo la luz. Tú duerme.”"],
  ["Kerem fırtınayı dinledi: “Mehtap'takiler de bir fener görseydi…”","Kerem listened to the storm: “If only the Mehtap crew had seen a light…”", "Kerem escuchaba la tormenta: “Si la tripulación del Mehtap hubiera visto una luz…”"],
];

// Telsiz: Leyla ile konuşmalar
const LEYLA = [
  ["“Kumcuk Feneri, burası İzmir Liman Telsizi, ben Leyla. Sizi bir aydır ölü sanıyorduk! {ES_HANIM_DAT} haber vereceğim. Kurtarma gemisi hava izin verir vermez yola çıkacak.”",
   "“Kumcuk Light, this is İzmir Harbour Radio, Leyla speaking. We thought you'd been dead for a month! I'll tell {ES_HANIM}. A rescue ship will sail as soon as the weather allows.”", "“Faro de Kumcuk, aquí Radio Puerto de Esmirna, habla Leyla. ¡Creíamos que llevabas un mes muerto! Se lo diré a {ES_HANIM}. Un barco de rescate zarpará en cuanto el tiempo lo permita.”"],
  ["“{ES_HANIM} bu sabah geldi, sana not bıraktı: ‘{YAKIN} her gece pencereden denize bakıp fener arıyor. Biz iyiyiz. Sen dayan.’”",
   "“{ES_HANIM} came this morning and left you a note: ‘Every night {YAKIN} looks out the window for your light. We're fine. Hold on.’”", "“{ES_HANIM} vino esta mañana y te dejó una nota: ‘Cada noche {YAKIN} busca tu luz desde la ventana. Estamos bien. Aguanta.’”"],
  ["“{SUC} davası yeniden açılıyormuş; adı Sabri Bey diye geçiyor. Savcılık tanık arıyor. Bir şey biliyorsan, {HITAP}, şimdi tam zamanı.”",
   "“They're reopening the {SUC} case; a Sabri Bey is named. The prosecutor is looking for witnesses. If you know something, {HITAP}, now is the time.”", "“Están reabriendo el caso de {SUC}; se nombra a un tal Sabri Bey. El fiscal busca testigos. Si sabes algo, {HITAP}, ahora es el momento.”"],
  ["“Kıyı emniyeti dün gece sizin ışığınızı raporlamış: ‘Kumcuk yanıyor.’ Artık bütün Ege biliyor.”",
   "“The coast guard logged your light last night: ‘Kumcuk is burning.’ The whole Aegean knows now.”", "“Los guardacostas anotaron tu luz anoche: ‘Kumcuk arde.’ Ya lo sabe todo el Egeo.”"],
];

// Sonlar (bulunan sonlar ayarlarda saklanır)
const SONLAR = {
  eve:      { ik:'🚢', ad:["Eve Dönüş","Homecoming", "El regreso"] },
  bekci:    { ik:'🗼', ad:["Son Bekçi","The Last Keeper", "El Último Farero"] },
  elif:     { ik:'🏮', ad:["{YAKIN_GEN} Feneri","{YAKIN_GEN} Lighthouse", "El faro {YAKIN_GEN}"] },
  karanlik: { ik:'🌑', ad:["Karanlık Anlaşma","The Dark Bargain", "El trato oscuro"] },
  sondu:    { ik:'🕯️', ad:["Fener Söndü","The Light Went Out", "La luz se apagó"] },
};

// ================================================================ KARAKTERE ÖZEL HİKÂYE
const PROLOGLAR = {
  halil: PROLOG,
  zeynep: [
    { ik:'⛵', baslik:["Karaburun, 1950","Karaburun, 1950"],
      metin:["Zeynep on dokuz yaşındaydı. Babası Rüstem Reis o sabah ağlarını toplarken “Akşama dönerim kızım” demişti.<br><br>O gece poyraz çıktı. Karaburun Feneri karanlıktı. Rüstem Reis'in kayığı sabah kayalarda bulundu; kendisi hiç bulunamadı.<br><br>Fener bekçisi “lamba arızalıydı” dedi. Kimse sorgulamadı.",
             "Zeynep was nineteen. That morning, hauling his nets, her father Captain Rüstem said, “I'll be back by evening, girl.”<br><br>That night the north wind rose. Karaburun Light was dark. Rüstem's boat was found on the rocks the next morning; he was never found.<br><br>The keeper said “the lamp was broken”. No one asked further.", "Zeynep tenía diecinueve años. Esa mañana, recogiendo las redes, su padre el capitán Rüstem dijo: “Volveré antes de que anochezca, hija.”<br><br>Esa noche se levantó el viento del norte. El faro de Karaburun estaba apagado. La barca de Rüstem apareció en las rocas a la mañana siguiente; a él nunca lo encontraron.<br><br>El farero dijo que “la lámpara estaba rota”. Nadie preguntó más."] },
    { ik:'🗼', baslik:["Kumcuk Adası, Kasım 1953","Kumcuk Island, November 1953", "Isla de Kumcuk, noviembre de 1953"],
      metin:["Üç yıl boyunca Zeynep limanda ağ ördü ve her gece başka bir fenere baktı. Sonra İzmir'deki fenerler idaresine gitti: “Kimsenin istemediği bir fener verin.”<br><br>Annesi Hatice Hanım ağladı. On yaşındaki kardeşi Ali ablasına bir pusula verdi: “Kaybolursan bununla bul yolunu.”<br><br>Kayıkçı fısıldadı: “Önceki bekçi on yıl önce kayboldu. Bazı geceler fener kendiliğinden yanarmış.”",
             "For three years Zeynep mended nets at the harbour and watched a different lighthouse every night. Then she went to the lighthouse office in İzmir: “Give me a light nobody wants.”<br><br>Her mother, Hatice, wept. Her ten-year-old brother Ali gave his sister a compass: “If you get lost, find your way with this.”<br><br>The boatman whispered: “The last keeper vanished ten years ago. Some nights the light comes on by itself.”", "Durante tres años Zeynep remendó redes en el puerto y miró cada noche un faro distinto. Luego fue a la oficina de faros de Esmirna: “Denme una luz que nadie quiera.”<br><br>Su madre, Hatice, lloró. Su hermano Ali, de diez años, le dio una brújula: “Si te pierdes, encuentra el camino con esto.”<br><br>El barquero susurró: “El último farero desapareció hace diez años. Algunas noches la luz se enciende sola.”"] },
    { ik:'⛈️', baslik:["İlk fırtına","The first storm", "La primera tormenta"], metin:PROLOG[2].metin.map(m => m.replace('fenerdeki Halil\'i','fenerdeki Zeynep\'i').replace('Halil, elinde','Zeynep, elinde').replace('never saw Halil','never saw Zeynep').replace('Halil, with','Zeynep, with')) },
  ],
  fatma: [
    { ik:'🕯️', baslik:["Kınık köyü, 1952","Kınık village, 1952", "Pueblo de Kınık, 1952"],
      metin:["Fatma otuz yıldır köyün ebesiydi. Yüzlerce bebeği o tutmuştu ilk kez.<br><br>O kış Emine'nin doğumu zor geçti. Kasabaya istenen ilaç sandığı üç haftadır yoldaydı; hiç gelmedi. Sabaha karşı hem Emine hem bebeği gitti.<br><br>Köy “ebe beceremedi” dedi. Fatma da öyle sandı.",
             "Fatma had been the village midwife for thirty years. She had been the first to hold hundreds of babies.<br><br>That winter Emine's labour went badly. The medicine crate ordered from town had been on its way for three weeks; it never came. Before dawn both Emine and her baby were gone.<br><br>The village said “the midwife failed”. Fatma believed it too.", "Fatma había sido la partera del pueblo durante treinta años. Había sido la primera en sostener a cientos de bebés.<br><br>Ese invierno el parto de Emine fue mal. La caja de medicinas pedida a la ciudad llevaba tres semanas en camino; nunca llegó. Antes del amanecer, Emine y su bebé se habían ido.<br><br>El pueblo dijo “la partera falló”. Fatma también lo creyó."] },
    { ik:'🗼', baslik:["Kumcuk Adası, Kasım 1953","Kumcuk Island, November 1953", "Isla de Kumcuk, noviembre de 1953"],
      metin:["Bir yıl kimsenin yüzüne bakamadı. Sonra fenerler idaresine gidip kimsenin istemediği Kumcuk Feneri'ni istedi.<br><br>Kocası Mehmet Bey “deli misin” dedi; sonra sustu, bavulunu taşıdı. On iki yaşındaki oğlu Can annesinin ebe çantasını kendi elleriyle kapadı.<br><br>Kayıkçı fısıldadı: “Önceki bekçi on yıl önce kayboldu. Bazı geceler fener kendiliğinden yanarmış.”",
             "For a year she couldn't look anyone in the face. Then she went to the lighthouse office and asked for Kumcuk Light, which no one wanted.<br><br>Her husband Mehmet said “are you mad”; then fell silent and carried her case. Her twelve-year-old son Can closed his mother's midwife bag with his own hands.<br><br>The boatman whispered: “The last keeper vanished ten years ago. Some nights the light comes on by itself.”", "Durante un año no pudo mirar a nadie a la cara. Luego fue a la oficina de faros y pidió el faro de Kumcuk, que nadie quería.<br><br>Su marido Mehmet dijo “¿estás loca?”; luego se calló y le llevó la maleta. Su hijo Can, de doce años, cerró con sus propias manos el maletín de partera de su madre.<br><br>El barquero susurró: “El último farero desapareció hace diez años. Algunas noches la luz se enciende sola.”"] },
    { ik:'⛈️', baslik:["İlk fırtına","The first storm", "La primera tormenta"], metin:PROLOG[2].metin.map(m => m.replace('fenerdeki Halil\'i','fenerdeki Fatma\'yı').replace('Halil, elinde','Fatma, elinde').replace('never saw Halil','never saw Fatma').replace('Halil, with','Fatma, with')) },
  ],
};

const RUYALAR_K = {
  halil: RUYALAR,
  zeynep: [
    { mor:-6, metin:["Babamın kayığındaydım. Karanlıkta bir fener arıyorduk. Yoktu. Hiç yoktu.","I was in my father's boat. We were searching the dark for a lighthouse. It wasn't there. It was never there.", "Estaba en la barca de mi padre. Buscábamos un faro en la oscuridad. No estaba. Nunca estuvo."] },
    { mor:8, metin:["Ali pusulayı sallıyordu: “Abla, iğne hep seni gösteriyor!”","Ali was shaking the compass: “Sis, the needle always points at you!”", "Ali agitaba la brújula: “¡Hermana, la aguja siempre te señala a ti!”"] },
    { mor:2, metin:["Annem ağ örüyordu. “Deniz alır ama geri de verir kızım” dedi. İnanmak istedim.","Mother was mending nets. “The sea takes, but it gives back too, girl,” she said. I wanted to believe her.", "Madre remendaba redes. “El mar quita, pero también devuelve, hija”, dijo. Quise creerla."] },
    { mor:-8, metin:["Karaburun'un bekçisini gördüm. Bana bakmadı. Cebinde para şıngırdıyordu.","I saw the Karaburun keeper. He wouldn't look at me. Coins jingled in his pocket.", "Vi al farero de Karaburun. No quería mirarme. Le tintineaban monedas en el bolsillo."] },
    { mor:-4, metin:["Altın yüzüklü bir el bekçiye bir zarf uzatıyordu. Yüzünü göremedim.","A gold-ringed hand was passing the keeper an envelope. I couldn't see the face.", "Una mano con anillo de oro le pasaba un sobre al farero. No pude ver la cara."] },
    { mor:10, metin:["Babam bir dalganın üstünde duruyordu, gülüyordu: “Işığını gördüm, Zeynep.”","My father stood on a wave, laughing: “I saw your light, Zeynep.”", "Mi padre estaba de pie sobre una ola, riendo: “Vi tu luz, Zeynep.”"] },
  ],
  fatma: [
    { mor:-6, metin:["Emine'nin elini tutuyordum. “İlaç geliyor” dedim. Gelmedi.","I was holding Emine's hand. “The medicine is coming,” I said. It never came.", "Sostenía la mano de Emine. “La medicina ya viene”, le dije. Nunca llegó."] },
    { mor:8, metin:["Can okulda “annem fener bekçisi” diyordu. Herkes ona bakıyordu.","At school Can was saying “my mother keeps a lighthouse”. Everyone was looking at him.", "En la escuela Can decía “mi madre cuida un faro”. Todos lo miraban."] },
    { mor:2, metin:["Mehmet sessizce çorba koyuyordu önüme. Hiç sormadı. Hep bekledi.","Mehmet was quietly ladling soup for me. He never asked. He always waited.", "Mehmet me servía sopa en silencio. Nunca preguntaba. Siempre esperaba."] },
    { mor:-8, metin:["Emine'nin annesi kapımın önünde duruyordu. Hiçbir şey demedi.","Emine's mother stood at my door. She said nothing.", "La madre de Emine estaba en mi puerta. No dijo nada."] },
    { mor:-4, metin:["Bir depoda ilaç sandıkları açılıyordu. Altın yüzüklü bir el para sayıyordu.","In a warehouse, medicine crates were being opened. A gold-ringed hand was counting money.", "En un almacén abrían cajas de medicinas. Una mano con anillo de oro contaba dinero."] },
    { mor:10, metin:["Bir bebek ağlıyordu, sağlıklı, güçlü. Annesi gülüyordu. Sonra fark ettim: Emine'ydi.","A baby was crying, healthy and strong. Its mother was laughing. Then I saw: it was Emine.", "Un bebé lloraba, sano y fuerte. Su madre reía. Entonces lo vi: era Emine."] },
  ],
};

// Kerem konuşmaları: 0 ve 4 ortak, 1-3 karaktere özel
const KEREM_K = {
  halil: KEREM_SOHBET,
  zeynep: [
    KEREM_SOHBET[0],
    ["Kerem senin ağ örüşüne baktı: “Balıkçı eli bu. Kimin kızısın sen?” Ona Rüstem Reis'i anlattın. Karaburun Feneri'ni. O geceyi. Kerem uzun süre sustu.",
     "Kerem watched you mend a net: “Those are a fisher's hands. Whose daughter are you?” You told him about Captain Rüstem. About Karaburun Light. That night. Kerem was silent a long time.", "Kerem te miraba remendar una red: “Son manos de pescadora. ¿De quién eres hija?” Le hablaste del capitán Rüstem. Del faro de Karaburun. De aquella noche. Kerem se quedó callado mucho rato."],
    ["“Karaburun… Ben o yıl Sabri Bey'in motorlarında ateşçiydim, Abla. Kaçak mal taşıyan motorlarda. O gece biz oradaydık.”",
     "“Karaburun… That year I was a stoker on Sabri Bey's boats, Miss. The ones running contraband. We were there that night.”", "“Karaburun… Aquel año yo era fogonero en los barcos de Sabri Bey, señorita. Los que pasaban contrabando. Esa noche estábamos allí.”"],
    ["Kerem ateşe bakarak konuştu: “Lamba arızalı değildi. Sabri Bey bekçiye bir zarf verdi, ‘bu gece söndür’ dedi. Motorlarımız sahil emniyetine görünmesin diye. Baban o karanlıkta kayalara çarptı.<br><br>Senin suçun değil, babanın da değil. Sabri Bey'in.”<br><br>Zeynep üç yıldır ilk kez hıçkıra hıçkıra ağladı.",
     "Kerem spoke to the fire: “The lamp wasn't broken. Sabri Bey gave the keeper an envelope: ‘put it out tonight’. So our boats wouldn't be seen by the coast guard. Your father hit the rocks in that dark.<br><br>It wasn't your fault, nor your father's. It was Sabri Bey's.”<br><br>For the first time in three years, Zeynep wept.", "Kerem le habló al fuego: “La lámpara no estaba rota. Sabri Bey le dio un sobre al farero: ‘apágala esta noche’. Para que los guardacostas no vieran nuestros barcos. Tu padre chocó contra las rocas en esa oscuridad.<br><br>No fue culpa tuya, ni de tu padre. Fue de Sabri Bey.”<br><br>Por primera vez en tres años, Zeynep lloró."],
    KEREM_SOHBET[4],
  ],
  fatma: [
    KEREM_SOHBET[0],
    ["Kerem, yarasını saran ellerine baktı: “Ebe elleri bunlar. Annem de ebeydi. Siz neden buradasınız Ana?” Ona Emine'yi anlattın. Gelmeyen ilacı. Kerem uzun süre sustu.",
     "Kerem watched your hands dress his wound: “A midwife's hands. My mother was one too. Why are you here, Mother?” You told him about Emine. About the medicine that never came. Kerem was silent a long time.", "Kerem miraba tus manos curándole la herida: “Manos de partera. Mi madre también lo era. ¿Por qué estás aquí, madre?” Le hablaste de Emine. De la medicina que nunca llegó. Kerem se quedó callado mucho rato."],
    ["“Kınık… O sandıkları ben taşıdım, Ana. Sabri Bey'in kamyonunda. Ama kasabaya değil; İzmir'de bir depoya.”",
     "“Kınık… I carried those crates, Mother. In Sabri Bey's lorry. But not to the town; to a warehouse in İzmir.”", "“Kınık… Yo cargué esas cajas, madre. En el camión de Sabri Bey. Pero no a la ciudad: a un almacén de Esmirna.”"],
    ["Kerem ateşe bakarak konuştu: “Sabri Bey o kış ilaçları karaborsaya sattı. Üç köyün ilacını. Sizinki de onların içindeydi. Ben sesimi çıkarınca işten attı.<br><br>Emine'yi siz öldürmediniz Ana. Sabri Bey'in açgözlülüğü öldürdü.”<br><br>Fatma bir yıldır ilk kez hıçkıra hıçkıra ağladı.",
     "Kerem spoke to the fire: “That winter Sabri Bey sold the medicine on the black market. Three villages' worth. Yours was among it. When I spoke up he sacked me.<br><br>You didn't kill Emine, Mother. Sabri Bey's greed did.”<br><br>For the first time in a year, Fatma wept.", "Kerem le habló al fuego: “Ese invierno Sabri Bey vendió la medicina en el mercado negro. La de tres pueblos. La del tuyo también. Cuando hablé, me despidió.<br><br>Tú no mataste a Emine, madre. La mató la codicia de Sabri Bey.”<br><br>Por primera vez en un año, Fatma lloró."],
    KEREM_SOHBET[4],
  ],
};
const GERCEK_GUNLUK = {
  halil: ['Kerem gerçeği anlattı: Ege Yıldızı\'nın kazan raporunu Sabri Bey yırtmış. Osman\'ı ben öldürmemişim. İki yıldır ilk kez rahat nefes aldım.','Kerem told me the truth: Sabri Bey tore up the Ege Yıldızı boiler report. I didn\'t kill Osman. For the first time in two years I can breathe.', 'Kerem me contó la verdad: Sabri Bey rompió el informe de la caldera del Ege Yıldızı. Yo no maté a Osman. Por primera vez en dos años puedo respirar.'],
  zeynep: ['Kerem gerçeği anlattı: Karaburun Feneri o gece rüşvetle söndürülmüş. Sabri Bey\'in parasıyla. Babamı karanlık değil, bir adamın açgözlülüğü öldürmüş.','Kerem told me the truth: Karaburun Light was put out that night with a bribe. Sabri Bey\'s money. It wasn\'t the dark that killed my father, but one man\'s greed.', 'Kerem me contó la verdad: aquella noche apagaron el faro de Karaburun con un soborno. El dinero de Sabri Bey. No fue la oscuridad la que mató a mi padre, sino la codicia de un hombre.'],
  fatma: ['Kerem gerçeği anlattı: Kınık\'ın ilaçlarını Sabri Bey karaborsaya satmış. Emine\'yi ben öldürmemişim. Bir yıldır ilk kez rahat nefes aldım.','Kerem told me the truth: Sabri Bey sold Kınık\'s medicine on the black market. I didn\'t kill Emine. For the first time in a year I can breathe.', 'Kerem me contó la verdad: Sabri Bey vendió la medicina de Kınık en el mercado negro. Yo no maté a Emine. Por primera vez en un año puedo respirar.'],
};
const IFADE_METIN = {
  halil: ['Kerem mikrofona eğildi: “Adım Kerem Aydın. Ege Yıldızı\'nın kazan raporunu ben yazdım.”','Kerem leaned to the microphone: “My name is Kerem Aydın. I wrote the Ege Yıldızı boiler report.”', 'Kerem se acercó al micrófono: “Me llamo Kerem Aydın. Yo escribí el informe de la caldera del Ege Yıldızı.”'],
  zeynep: ['Kerem mikrofona eğildi: “Adım Kerem Aydın. 1950\'de Karaburun Feneri\'nin rüşvetle söndürüldüğü gece Sabri Bey\'in motorundaydım.”','Kerem leaned to the microphone: “My name is Kerem Aydın. In 1950, the night Karaburun Light was bribed dark, I was on Sabri Bey\'s boat.”', 'Kerem se acercó al micrófono: “Me llamo Kerem Aydın. En 1950, la noche en que sobornaron al faro de Karaburun para que se apagara, yo estaba en el barco de Sabri Bey.”'],
  fatma: ['Kerem mikrofona eğildi: “Adım Kerem Aydın. 1952 kışında Kınık\'ın ilaç sandıklarını Sabri Bey\'in deposuna ben taşıdım.”','Kerem leaned to the microphone: “My name is Kerem Aydın. In the winter of 1952 I carried Kınık\'s medicine crates to Sabri Bey\'s warehouse.”', 'Kerem se acercó al micrófono: “Me llamo Kerem Aydın. En el invierno de 1952 llevé las cajas de medicinas de Kınık al almacén de Sabri Bey.”'],
};
// Karaktere özel hatıra kartları
Object.assign(K, {
  hatiraZ1: { ad:['Babamın pusulası','Father\'s compass', 'La brújula de padre'], ik:'🧭', acik:['Rüstem Reis\'in pirinç pusulası. Ali\'nin elinden geldi.','Captain Rüstem\'s brass compass. It came from Ali\'s hand.', 'La brújula de latón del capitán Rüstem. Te la dio Ali.'], hatira:35 },
  hatiraZ2: { ad:['Ali\'nin mektubu','Ali\'s letter', 'La carta de Ali'], ik:'✉️', acik:['“Abla, büyüyünce ben de reis olacağım. Sen ışığı yak, ben yolu bulurum.”','“Sis, when I grow up I\'ll be a captain too. You light the light, I\'ll find the way.”', '“Hermana, cuando sea mayor yo también seré capitán. Tú enciende la luz y yo encontraré el camino.”'], hatira:35 },
  hatiraZ3: { ad:['Babamın ağ iğnesi','Father\'s netting needle', 'La aguja de redes de padre'], ik:'🪡', acik:['Kayığın içinde bulunan tek şey. Hiç bırakamadın.','The only thing found in the boat. You never let it go.', 'Lo único que encontraron en la barca. Nunca la has soltado.'], hatira:20 },
  hatiraF1: { ad:['Ebe çantam','My midwife bag', 'Mi maletín de partera'], ik:'👜', acik:['Otuz yılın çantası. Can kendi elleriyle kapadı.','Thirty years in one bag. Can closed it with his own hands.', 'Treinta años en un maletín. Can lo cerró con sus propias manos.'], hatira:35 },
  hatiraF2: { ad:['Can\'ın tahta atı','Can\'s wooden horse', 'El caballito de madera de Can'], ik:'🐴', acik:['Can\'ın küçükken oynadığı at. “Yalnız kalma anne” diye cebine koymuş.','The horse Can played with as a boy. “Don\'t be alone, Mum,” he said, putting it in your pocket.', 'El caballo con el que Can jugaba de pequeño. “No estés sola, mamá”, dijo, metiéndotelo en el bolsillo.'], hatira:35 },
  hatiraF3: { ad:['Emine\'nin yazması','Emine\'s headscarf', 'El pañuelo de Emine'], ik:'🧕', acik:['O gece Emine\'nin başından düşen yazma. Hiç bırakamadın.','The headscarf that slipped from Emine\'s head that night. You never let it go.', 'El pañuelo que se le cayó a Emine aquella noche. Nunca lo has soltado.'], hatira:20 },
});
const AFFET_GUNLUK = {
  halil: ['Osman\'ın künyesini avucumda sıktım, sonra denize bıraktım. Belki affetmek böyle bir şeydir.','I squeezed Osman\'s tag in my palm, then gave it to the sea. Maybe forgiving looks like this.', 'Apreté la chapa de Osman en la palma y luego se la di al mar. Quizá perdonar sea así.'],
  zeynep: ['Babamın ağ iğnesini dalgalara bıraktım. “Seni hep arayacağım baba, ama artık ağlamadan.”','I gave my father\'s netting needle to the waves. “I\'ll always look for you, Dad, but without tears now.”', 'Di la aguja de redes de mi padre a las olas. “Siempre te buscaré, papá, pero ya sin lágrimas.”'],
  fatma: ['Emine\'nin yazmasını denize bıraktım. Rüzgâr onu bir kuş gibi aldı götürdü.','I gave Emine\'s headscarf to the sea. The wind took it away like a bird.', 'Di el pañuelo de Emine al mar. El viento se lo llevó como a un pájaro.'],
};

// ================================================================ SON METİNLERİ (karaktere göre)
const ADALET = {
  halil: ['Kerem\'in ifadesiyle Sabri Bey hüküm giydi. Osman\'ın annesi Halil\'e bir mektup yazdı; tek satır: “Oğlumun hakkını aldın.”', 'On Kerem\'s testimony Sabri Bey was convicted. Osman\'s mother wrote Halil a letter of one line: “You got justice for my son.”', 'Con el testimonio de Kerem, Sabri Bey fue condenado. La madre de Osman le escribió a Halil una carta de una sola línea: “Hiciste justicia a mi hijo.”'],
  zeynep: ['Kerem\'in ifadesiyle Sabri Bey hüküm giydi; Karaburun\'un eski bekçisi de rüşveti itiraf etti. Zeynep babasının adını Kum Dilimi\'ndeki taşa, Nikos ile Yannis\'in yanına kazıdı.', 'On Kerem\'s testimony Sabri Bey was convicted; the old Karaburun keeper confessed to the bribe. Zeynep carved her father\'s name on the stone on Sand Sliver, beside Nikos and Yannis.', 'Con el testimonio de Kerem, Sabri Bey fue condenado; el viejo farero de Karaburun confesó el soborno. Zeynep grabó el nombre de su padre en la piedra de la Lengua de Arena, junto a Nikos y Yannis.'],
  fatma: ['Kerem\'in ifadesiyle Sabri Bey hüküm giydi. Kınık\'tan bir mektup geldi; altında Emine\'nin annesinin imzası vardı: “Seni suçladığımız için bizi affet.”', 'On Kerem\'s testimony Sabri Bey was convicted. A letter came from Kınık, signed by Emine\'s mother: “Forgive us for blaming you.”', 'Con el testimonio de Kerem, Sabri Bey fue condenado. Llegó una carta de Kınık, firmada por la madre de Emine: “Perdónanos por haberte culpado.”'],
};
function SON_METINLERI(son, o) {
  const k = S.karakter || 'halil';
  let tr = '', en = '', es = '';
  if (son === 'eve') {
    tr = 'Gemi koydan ayrılırken {AD} son kez fenere baktı. Kule akşam güneşinde kızarıyordu; kimse yakmayacaktı artık.<br><br>';
    en = 'As the ship left the cove {AD} looked back at the lighthouse one last time. The tower glowed in the evening sun; no one would light it now.<br><br>';
    es = 'Mientras el barco salía de la cala, {AD} miró el faro por última vez. La torre brillaba al sol de la tarde; ya nadie la encendería.<br><br>';
    if (o.kerem) { tr += 'Kerem yanında, küpeşteye yaslanmış Çeşme\'yi soruyordu. '; en += 'Kerem stood beside {him} at the rail, asking about Çeşme. '; es += 'Kerem, a su lado en la borda, preguntaba por Çeşme. '; }
    if (o.gercek) { tr += o.ifade ? 'Bir ay sonra Sabri Bey mahkemeye çıktı. {AD} ilk kez başı dik tanık kürsüsüne çıktı.<br><br>' : '{AD} artık biliyordu: {KAYIP} için suçlu kendisi değildi. Bu yetiyordu.<br><br>'; en += o.ifade ? 'A month later Sabri Bey stood trial. For the first time {AD} took the witness stand with {his} head held high.<br><br>' : '{AD} knew now: {he} wasn\'t to blame for {KAYIP}. That was enough.<br><br>'; es += o.ifade ? 'Un mes después juzgaron a Sabri Bey. Por primera vez, {AD} subió al estrado de los testigos con la cabeza alta.<br><br>' : 'Ahora {AD} lo sabía: no tenía la culpa de lo de {KAYIP}. Con eso bastaba.<br><br>'; }
    tr += 'İzmir rıhtımında {YAKIN} koşup boynuna atladı: “Işığını gördüm {BABA}! Her gece gördüm!” Görmemişti; Kumcuk çok uzaktı. Ama {AD} inandı.';
    en += 'On the İzmir quay {YAKIN} ran and hugged {him}: “I saw your light, {BABA}! Every night!” Not true; Kumcuk was too far. But {AD} believed it.';
    es += 'En el muelle de Esmirna, {YAKIN} corrió a abrazarle: “¡Vi tu luz, {BABA}! ¡Todas las noches!” No era verdad; Kumcuk estaba demasiado lejos. Pero {AD} lo creyó.';
  } else if (son === 'bekci' || son === 'elif') {
    tr = '{AD} gemiye binmedi. “Fener bekçisiz kalamaz,” dedi kaptana. “{ES_DAT1} söyleyin: baharda gelsinler.”<br><br>Bahar geldiğinde erzak gemisi iki yolcu getirdi. {YAKIN} iskeleye atlar atlamaz fenere koştu; {ES} ağır ağır yürüdü, adaya baktı ve gülümsedi: “Demek kaçtığın yer burasıymış.”<br><br>';
    en = '{AD} didn\'t board. “The light needs a keeper,” {he} told the captain. “Tell {ES_DAT1}: come in the spring.”<br><br>When spring came the supply ship brought two passengers. {YAKIN} ran for the tower the moment the boat touched the jetty; {ES} walked slowly, looked at the island and smiled: “So this is where you ran to.”<br><br>';
    es = '{AD} no subió al barco. “El faro necesita un farero”, le dijo al capitán. “Díganle a {ES_DAT1} que vengan en primavera.”<br><br>Cuando llegó la primavera, el barco de provisiones trajo dos pasajeros. {YAKIN} corrió hacia la torre en cuanto el bote tocó el muelle; {ES} caminó despacio, miró la isla y sonrió: “Así que aquí es adonde huiste.”<br><br>';
    if (son === 'elif') { tr += ADALET[k][0] + '<br><br>Yıllar sonra, 1979\'da, Kumcuk Feneri\'nin bekçisi {YAKIN_IDI}. Her akşam lambayı yakmadan önce, Nikos\'un ve {AD_GEN} aynı deftere yazdığı son sayfayı okurdu: <i>Işığı bırakma.</i>'; en += ADALET[k][1] + '<br><br>Years later, in 1979, the keeper of Kumcuk Light was {YAKIN}. Every evening before lighting the lamp, {YAKIN} read the last page that Nikos and {AD} had written in the same notebook: <i>Don\'t let the light go out.</i>'; es += (ADALET[k][2] || ADALET[k][1]) + '<br><br>Años después, en 1979, el farero de Kumcuk era {YAKIN}. Cada tarde, antes de encender la lámpara, {YAKIN} leía la última página que Nikos y {AD} habían escrito en el mismo cuaderno: <i>No dejes que se apague la luz.</i>'; }
    else { tr += '{AD}, Nikos\'un defterine kendi sayfasını ekledi. Kumcuk Feneri o yıldan sonra bir gece bile sönmedi.'; en += '{AD} added {his} own page to Nikos\'s notebook. From that year on, Kumcuk Light never went dark for a single night.'; es += '{AD} añadió su propia página al cuaderno de Nikos. Desde ese año, el faro de Kumcuk no se apagó ni una sola noche.'; }
    if (o.nazli) { tr += '<br><br>Ama bazı geceler, batı kayalıklarına bakarken {AD} bir sandalın adını fısıldardı: Nazlı.'; en += '<br><br>But some nights, looking at the western rocks, {AD} whispered the name of a boat: Nazlı.'; es += '<br><br>Pero algunas noches, mirando las rocas del oeste, {AD} susurraba el nombre de una barca: Nazlı.'; }
  } else if (son === 'karanlik') {
    tr = 'Rıza\'nın motoru Midilli\'ye doğru giderken {AD} arkasına bakmadı. O gece Kumcuk karanlıktı. Ertesi gece de.<br><br>{AD} bir daha hiç denize açılmadı. Yıllarca Selanik\'te bir limanda gece bekçiliği yaptı. Her gece pencereden denize baktı.<br><br>Hiçbir zaman ışık görmedi.';
    en = 'As Rıza\'s boat headed for Lesbos, {AD} didn\'t look back. That night Kumcuk was dark. And the night after.<br><br>{AD} never went to sea again. For years {he} was a night watchman in a Thessaloniki harbour. Every night {he} looked out of the window at the sea.<br><br>{He} never saw a light.';
    es = 'Mientras la lancha de Rıza ponía rumbo a Lesbos, {AD} no miró atrás. Esa noche Kumcuk estuvo a oscuras. Y la siguiente.<br><br>{AD} no volvió a hacerse a la mar. Durante años fue vigilante nocturno en un puerto de Salónica. Cada noche miraba el mar por la ventana.<br><br>Nunca vio una luz.';
  } else if (son === 'sal') {
    tr = 'Dördüncü günün şafağında bir Yunan balıkçı teknesi salı gördü. {AD_ACC} güverteye çektiklerinde konuşamıyordu; sadece doğuyu, Kumcuk\'un olduğu yeri gösterdi.<br><br>' + (o.kerem ? 'Kerem\'le birlikte Sakız\'dan Çeşme\'ye geçtiler. Kerem\'in annesi iskelede bayıldı. ' : '') + 'İzmir\'e varınca {ES} sadece bir şey sordu: “Fener ne olacak?”<br><br>{AD} cevap veremedi. O kış Kumcuk karanlık kaldı.' + (o.gercek ? ' Ama Sabri Bey\'in davasında {AD} ilk kez başı dik konuştu.' : '');
    en = 'At dawn on the fourth day a Greek fishing boat spotted the raft. When they hauled {AD} aboard {he} couldn\'t speak; {he} only pointed east, to where Kumcuk lay.<br><br>' + (o.kerem ? '{He} and Kerem crossed from Chios to Çeşme. Kerem\'s mother fainted on the quay. ' : '') + 'In İzmir, {ES} asked only one thing: “What will happen to the light?”<br><br>{AD} had no answer. That winter Kumcuk stayed dark.' + (o.gercek ? ' But at Sabri Bey\'s trial, {AD} spoke with {his} head held high for the first time.' : '');
    es = 'Al amanecer del cuarto día, un pesquero griego avistó la balsa. Cuando subieron a {AD} a bordo no podía hablar; solo señalaba al este, hacia donde estaba Kumcuk.<br><br>' + (o.kerem ? 'Con Kerem cruzó de Quíos a Çeşme. La madre de Kerem se desmayó en el muelle. ' : '') + 'En Esmirna, {ES} solo preguntó una cosa: “¿Qué pasará con el faro?”<br><br>{AD} no tuvo respuesta. Ese invierno Kumcuk se quedó a oscuras.' + (o.gercek ? ' Pero en el juicio de Sabri Bey, {AD} habló por primera vez con la cabeza alta.' : '');
  } else if (son === 'yannis') {
    tr = YANNIS_SON[0]; en = YANNIS_SON[1]; es = YANNIS_SON[2] || YANNIS_SON[1];
  } else if (S.denizde) {
    tr = 'Sal üçüncü gecenin fırtınasında dağıldı. {AD} bir tahtaya sarıldı, sonra o da elinden kaydı.<br><br>Haftalar sonra Midilli kıyısına bir şişe vurdu. İçinde {AD_GEN} el yazısıyla tek satır vardı: <i>{YAKIN_DAT} söyleyin, ışığı arıyordum.</i>';
    en = 'The raft broke apart in the storm on the third night. {AD} clung to a plank, and then that slipped away too.<br><br>Weeks later a bottle washed up on Lesbos. Inside, one line in {AD_GEN} hand: <i>Tell {YAKIN} I was looking for the light.</i>';
    es = 'La balsa se deshizo en la tormenta de la tercera noche. {AD} se aferró a un tablón, y luego también se le escapó.<br><br>Semanas después, una botella llegó a la costa de Lesbos. Dentro, una sola línea con la letra {AD_GEN}: <i>Decidle a {YAKIN} que buscaba la luz.</i>';
  } else {
    const neden = S.g.su < 5 ? ['Susuzluk','Thirst','La sed'] : S.g.tok < 5 ? ['Açlık','Hunger','El hambre'] : S.g.isi < 20 ? ['Soğuk','Cold','El frío'] : S.durum.iltihap ? ['İltihaplı yara','An infected wound','Una herida infectada'] : S.durum.zehir ? ['Zehirlenme','Food poisoning','Una intoxicación'] : ['Hastalık','Illness','La enfermedad'];
    tr = `${neden[0]} {AD_ACC} ${S.gun}. günde aldı.<br><br>Bahar geldiğinde erzak gemisi fenerde sadece bir defter buldu. İlk sayfada Nikos\'un el yazısı vardı. Son sayfada {AD_GEN}.<br><br>Yeni bekçi defteri okudu ve o akşam lambayı yaktı.`;
    en = `${neden[1]} took {AD} on day ${S.gun}.<br><br>When spring came the supply ship found only a notebook in the lighthouse. Nikos\'s handwriting on the first page. {AD_GEN} on the last.<br><br>The new keeper read it and lit the lamp that evening.`;
    es = `${neden[2]} se llevó a {AD} el día ${S.gun}.<br><br>Cuando llegó la primavera, el barco de provisiones solo encontró un cuaderno en el faro. En la primera página, la letra de Nikos. En la última, la {AD_GEN}.<br><br>El nuevo farero lo leyó y esa misma tarde encendió la lámpara.`;
  }
  if (S.album && S.album.length && ['eve','bekci','elif','yannis','sal'].includes(son)) {
    tr += `<br><br>📔 Nikos'un makinesiyle çektiği ${S.album.length} fotoğrafı {YAKIN} ile sayfa sayfa çevirdiler. “${S.album[0].k[0]}” fotoğrafında {YAKIN} durdu ve uzun uzun baktı.`;
    en += `<br><br>📔 {YAKIN} and {AD} turned through the ${S.album.length} photos taken with Nikos's camera, page by page. At “${S.album[0].k[1]}”, {YAKIN} stopped and looked for a long time.`;
    es += `<br><br>📔 {YAKIN} y {AD} pasaron una a una las ${S.album.length} fotos hechas con la cámara de Nikos. En “${S.album[0].k[2] || S.album[0].k[1]}”, {YAKIN} se detuvo y miró largo rato.`;
  }
  if (S.hz && S.hz.bildirildi && son !== 'karanlik') { tr += '<br><br>İzmir Müzesi\'nde bir vitrin: altın Venedik dukaları ve gümüş bir haç. Kartın altında küçük bir not: <i>Bulan: {AD}, Kumcuk Feneri bekçisi.</i>'; en += '<br><br>A display case in the İzmir Museum: gold Venetian ducats and a silver cross. On the label, a small note: <i>Found by {AD}, keeper of Kumcuk Light.</i>'; es += '<br><br>Una vitrina en el Museo de Esmirna: ducados venecianos de oro y una cruz de plata. En la etiqueta, una pequeña nota: <i>Hallado por {AD}, farero de Kumcuk.</i>'; }
  return [tr, en, es];
}

// ================================================================ MOTOR: DURUM VE ZAMAN
let S = null;
let KAYIT = 'fener-v05';

// --- yardımcılar
const kis = (v) => Math.max(0, Math.min(100, v));
const saatStr = (dk) => { const m = ((dk % 1440) + 1440) % 1440; return String(Math.floor(m/60)).padStart(2,'0') + ':' + String(m%60).padStart(2,'0'); };
const saat = () => Math.floor((S.dk % 1440) / 60);
const gece = () => { const h = saat(); return h >= 20 || h < 6; };
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const sans = (p) => Math.random() < p;
const sec = (havuz) => { const top = havuz.reduce((a,b)=>a+b[1],0); let r = Math.random()*top; for (const [id,w] of havuz) { r -= w; if (r <= 0) return id; } return havuz[0][0]; };
const var_ = (id, n=1) => (S.canta[id]||0) >= n;
const isim = (id, n) => (n > 1 ? n + ' ' : '') + N(K[id].ad);
const Z = () => ZORLUK[S.zorluk || 'normal'];
const mevsimId = (gun = S.gun) => MSIRA[Math.floor((gun - 1) / MEVSIM_GUN) % 4];
const M = () => MEVSIMLER[mevsimId()];
const mevsimGunu = (gun = S.gun) => ((gun - 1) % MEVSIM_GUN) + 1;
const sev = (b) => { const x = S.bec[b] || 0; let l = 0; for (let i = 1; i < ESIK.length; i++) if (x >= ESIK[i]) l = i; return l; };
const stokVar = (k) => (S.stok[k] || 0) > 0;
const stokAl = (k) => { S.stok[k] = Math.max(0, (S.stok[k] || 0) - 1); };
const stokDurum = (k) => { const v = S.stok[k] || 0, max = STOK[k][1]; return v <= 0 ? L('Tükendi','Gone', 'Agotado') : v <= max * .25 ? L('Az kaldı','Scarce', 'Escaso') : v <= max * .6 ? L('Orta','Some', 'Algo') : L('Bol','Plenty', 'Abundante'); };
const gunlukYaz = (tr, en, es) => S.gunluk.push({ gun:S.gun, m:es === undefined ? [tr, en] : [tr, en, es] });
const vicdan = (n) => { S.vicdan = (S.vicdan || 0) + n; };
const zSure = (dk) => Math.round(dk * (1 - sev('zanaat') * .1) / 5) * 5;

function ekle(id, n=1) {
  S.canta[id] = (S.canta[id]||0) + n;
  if (K[id] && K[id].bozul) {
    const l = S.taze[id] = S.taze[id] || [];
    if (n > 0) for (let i = 0; i < n; i++) l.push(S.dk + K[id].bozul * 60 * Z().bozul);
    else l.splice(0, -n);
    l.sort((a,b)=>a-b);
    if (!l.length) delete S.taze[id];
  }
  if (S.canta[id] <= 0) { delete S.canta[id]; delete S.taze[id]; }
}
function bulguYaz(liste) {
  const say = {};
  liste.forEach(id => { say[id] = (say[id]||0) + 1; ekle(id); });
  return Object.keys(say).map(id => K[id].ik + ' ' + isim(id, say[id])).join(', ');
}
function beceri(b, x=1) {
  const once = sev(b); S.bec[b] = (S.bec[b] || 0) + x; const sonra = sev(b);
  if (sonra > once) { toast(`${BECERILER[b].ik} ${N(BECERILER[b].ad)} ${L('seviye','level', 'nivel')} ${sonra}!`); gunlukYaz(`${BECERILER[b].ad[0]} konusunda elim alıştı. (Seviye ${sonra})`, `I'm getting good at ${BECERILER[b].ad[1].toLowerCase()}. (Level ${sonra})`, `Estoy mejorando en ${N(BECERILER[b].ad).toLowerCase()}. (Nivel ${sonra})`); }
}

// --- gelgit: cezir her 12 sa 25 dk'da bir, ~3 saat sürer
const GG = { bas:9*60, aralik:745, yarim:90 };
const gelgitMerkez = (t) => GG.bas + Math.round((t - GG.bas) / GG.aralik) * GG.aralik;
const cekik = (t = S.dk) => Math.abs(t - gelgitMerkez(t)) <= GG.yarim;
function gelgitBilgi() {
  const t = S.dk, m = gelgitMerkez(t);
  if (cekik(t)) return { cekik:true, kalan: m + GG.yarim - t, saat: saatStr(m + GG.yarim), seviye: Math.abs(t - m) / GG.yarim };
  const n = m - GG.yarim > t ? m : m + GG.aralik;
  const ilerleme = 1 - Math.min(1, (n - GG.yarim - t) / (GG.aralik - 2 * GG.yarim));
  return { cekik:false, kalan: n - GG.yarim - t, saat: saatStr(n - GG.yarim), seviye: 1 + Math.sin(ilerleme * Math.PI) * .6 };
}

function havaSec(ilk) {
  const p = M().hava; let r = Math.random(), i = 0;
  while (i < 3 && r > p[i]) { r -= p[i]; i++; }
  S.hava = ilk ? 'bulutlu' : ['acik','bulutlu','yagmur','firtina'][i];
  S.geceHava = S.hava === 'firtina' || (S.hava === 'yagmur' && sans(.4)) ? 'firtina' : S.hava;
  // yarının havası (barometre için)
  S.yarin = (() => { let r2 = Math.random(), j = 0; const q = M().hava; while (j < 3 && r2 > q[j]) { r2 -= q[j]; j++; } return ['acik','bulutlu','yagmur','firtina'][j]; })();
}

// --- yeni oyun
function yeniOyun(zorluk = 'normal', karakter = 'halil') {
  S = {
    surum:7, zorluk, karakter, dk:6*60, gun:1, yer:'fener',
    g:{ tok:70, su:65, en:85, isi:60, sag:100, mor:55 },
    canta:{ gaz:2, kibrit:6, konserve:2, sise:1, tsu:1, odun:2 },
    durum:{}, ates:0, lamba:{ yakit:0, acik:false, mercek:100, ayna:false, otomatik:false },
    gece:{ yanan:0 }, puan:0, hava:'bulutlu', geceHava:'bulutlu', yarin:'bulutlu',
    son:[ 'Sabah. Erzak gemisi koyun ağzında kayalara oturmuş. Lambaya yakıt koy, akşam feneri yak.', 'Morning. The supply ship lies on the rocks at the cove mouth. Fuel the lamp and light it tonight.', 'Amanece. El barco de provisiones yace en las rocas a la entrada de la cala. Pon combustible en la lámpara y enciéndela esta noche.' ],
    gunluk:[], mektupNo:0, sayfaNo:0, gemiStok:14, bakti:{}, bitti:false,
    stok:{}, bec:{}, yapi:{}, kurutma:[], sarnicSu:0, tuzakBalik:0, taze:{}, gemiGecer:true, ipucu:true, olay:null, sandik:false,
    bolum:0, ist:{ yakit:0, tamGece:0, ambar:0, olta:0, kurubalik:0, adacik:0, kamara:0 }, ruyaNo:0, uyudu:false,
    vicdan:0, seyir:[], siseler:[], kerem:null, riza:{ asama:0 }, leyla:{ ulasti:false, no:0, ifade:false }, fok:0,
    gorulen:{},
  };
  for (const k in STOK) S.stok[k] = STOK[k][0];
  for (const [id, n] of Object.entries(Z().ekle)) ekle(id, n);
  for (const h of KR().hatira) ekle(h, 1);
  Object.assign(S.bec, KR().bec);
  S.taze = {};
  for (const id in S.canta) if (K[id].bozul) S.taze[id] = Array(S.canta[id]).fill(S.dk + K[id].bozul * 60 * Z().bozul);
  gunlukYaz('Gemi battı, telsiz yandı. Elimde iki bidon gaz yağı, iki konserve ve bir şişe su var. Bu gece feneri yakmalıyım.', 'The ship is wrecked, the radio burnt out. I have two cans of kerosene, two tins and a bottle of water. Tonight I must light the lamp.', 'El barco ha naufragado y la radio se quemó. Tengo dos latas de queroseno, dos conservas y una botella de agua. Esta noche debo encender la lámpara.');
  havaSec(true);
  adaKur();
}
const kaydet = () => { try { if (S && !S.bitti) localStorage.setItem(KAYIT, JSON.stringify(S)); } catch(e) {} };
const yukle = () => { try { const v = localStorage.getItem(KAYIT); return v ? JSON.parse(v) : null; } catch(e) { return null; } };
const kayitSil = () => { try { localStorage.removeItem(KAYIT); } catch(e) {} };
const sonYaz = (tr, en, es) => { S.son = es === undefined ? [tr, en] : [tr, en, es]; };

// --- zaman akışı
function ilerle(dk, opt={}) {
  const adim = Math.ceil(dk / 15);
  for (let i = 0; i < adim && !S.bitti; i++) { tik(opt); if (S.zorla) break; }
}

function tik(opt) {
  const g = S.g, uyku = !!opt.uyku, zt = Z().tuket;
  const disarida = S.yer !== 'fener';
  const geceMi = gece();
  const havaSimdi = geceMi ? S.geceHava : S.hava;
  const D = S.durum, ms = M();
  g.tok -= (uyku ? .4 : .75) * zt;
  g.su  -= (uyku ? .6 : (S.hava === 'acik' && !geceMi ? (mevsimId() === 'yaz' ? 1.9 : 1.5) : 1.1)) * zt;
  g.en  += opt.bayilma ? 2.2 : uyku ? 4.2 : -(.6 + (opt.agir ? 1.4 : 0)) * zt;
  let isi = 0;
  if (S.ates > 0 && !disarida) isi += 2.6;
  else if (S.kor > 0 && !disarida) isi += 1.3;
  if (geceMi) isi -= (disarida ? 1.8 : .6) + ms.soguk * (disarida ? 1.2 : .7);
  else isi += g.isi < 65 - ms.soguk * 30 ? .6 : -ms.soguk * .5;
  if (uyku && var_('battaniye') && !disarida) isi += 1;
  if (disarida && havaSimdi === 'yagmur') isi -= 1;
  if (disarida && havaSimdi === 'firtina') isi -= 2;
  if (S.yer === 'magara') isi -= .8;
  g.isi += isi < 0 ? isi * zt : isi;
  // hastalıklar
  const sif = sev('sifa');
  if (D.kesik) { g.sag -= .1; if (S.dk - D.kesik.bas > 4320) { delete D.kesik; D.iltihap = { bas:S.dk }; sonYaz('Kesik iltihaplandı. Ateşin çıktı! İlaç bulmalısın.', 'The cut is infected. You have a fever! You need medicine.', 'El corte se ha infectado. ¡Tienes fiebre! Necesitas medicina.'); } }
  if (D.iltihap) { g.sag -= .35; g.en -= .3; }
  if (D.zehir) { g.su -= .9; g.sag -= .3; if (S.dk >= D.zehir.bit - sif * 60) { delete D.zehir; sonYaz('Miden sonunda yatıştı.', 'Your stomach finally settles.', 'Por fin se te asienta el estómago.'); } }
  if (D.usutme) { g.en -= .4; g.mor -= .1; if (S.dk >= D.usutme.bit - sif * 240) { delete D.usutme; sonYaz('Üşütme geçti.', 'The chill has passed.', 'El resfriado ha pasado.'); } }
  if (!D.usutme && g.isi < 25 && sans(.05)) { D.usutme = { bas:S.dk, bit:S.dk + 2880 }; sonYaz('Titremeye başladın. Üşüttün.', 'You start shivering. You\'ve caught a chill.', 'Empiezas a tiritar. Te has resfriado.'); }
  if (g.tok <= 0 || g.su <= 0) g.sag -= 1.1;
  if (g.isi < 20) g.sag -= .7;
  if (g.tok > 40 && g.su > 40 && g.isi > 35 && !D.iltihap && !D.zehir) g.sag += .35 + sif * .08;
  g.mor -= S.huzur ? .06 : .12;
  if (havaSimdi === 'firtina') g.mor -= .15;
  if (S.ates > 0 && !disarida && geceMi) g.mor += .2;
  if (S.kerem && S.kerem.durum === 'iyi' && !disarida) g.mor += .05;
  dunyaTik(opt, disarida, geceMi, havaSimdi);
  for (const k in g) g[k] = kis(g[k]);
  if (S.ates > 0) S.ates = Math.max(0, S.ates - 15);
  if (S.kor > 0 && S.ates <= 0) S.kor = Math.max(0, S.kor - 15);
  if (geceMi && S.lamba.acik) {
    if (S.lamba.yakit > 0) { S.lamba.yakit = Math.max(0, S.lamba.yakit - .25); S.gece.yanan += 15; }
    if (S.lamba.yakit <= 0) S.lamba.acik = false;
  }
  S.dk += 15;
  const yeniH = saat(), tam = S.dk % 60 === 0;
  if (tam) bozulmaKontrol();
  if (yeniH === 18 && tam && S.gemiGecer && S.ipucu) {
    sonYaz('Akşamüstü ufukta ince bir duman göründü. Bu gece bir gemi geçebilir!', 'At dusk a thin trail of smoke on the horizon. A ship may pass tonight!', 'Al anochecer, un hilo de humo en el horizonte. ¡Puede que pase un barco esta noche!');
    gunlukYaz('Ufukta bir geminin dumanını gördüm. Bu gece fener mutlaka yanmalı.', 'I saw a ship\'s smoke on the horizon. The light must burn tonight.', 'Vi el humo de un barco en el horizonte. La luz debe arder esta noche.');
  }
  if (yeniH === 20 && tam) {
    // Kerem iyileşmişse ve fenerdeyse lambayı o yakar
    const keremYakar = S.kerem && S.kerem.durum === 'iyi' && (var_('kibrit') || S.ates > 0 || var_('cakmak'));
    if ((S.lamba.otomatik || keremYakar) && !S.lamba.acik && S.lamba.yakit > 0 && S.riza.geceGun !== S.gun) {
      S.lamba.acik = true; if (!S.lamba.otomatik && S.ates <= 0 && var_('kibrit')) ekle('kibrit', -1);
      sonYaz(S.lamba.otomatik ? 'Güneş battı. Nikos\'un düzeneği lambayı kendiliğinden tutuşturdu.' : 'Güneş battı. Kerem feneri yaktı.', S.lamba.otomatik ? 'Sunset. Nikos\'s mechanism lit the lamp by itself.' : 'Sunset. Kerem lit the lamp.', S.lamba.otomatik ? 'Se pone el sol. El mecanismo de Nikos encendió la lámpara solo.' : 'Se pone el sol. Kerem encendió la lámpara.');
    } else sonYaz('Güneş battı. ' + (S.lamba.acik ? 'Fenerin ışığı denizi tarıyor.' : 'Fener karanlık. Gemiler adayı göremez.'), 'Sunset. ' + (S.lamba.acik ? 'The beam sweeps the sea.' : 'The tower is dark. Ships can\'t see the island.'), 'Se pone el sol. ' + (S.lamba.acik ? 'El haz de luz barre el mar.' : 'La torre está a oscuras. Los barcos no pueden ver la isla.'));
  }
  if (yeniH === 6 && tam) sabah();
  if (yeniH >= 21 && yeniH <= 23 && tam && !uyku && !S.olay && S.geceOlayGun !== S.gun) { const go = geceOlayi(); if (go) { S.geceOlayGun = S.gun; S.olay = go; } }
  if (YERLER[S.yer].gelgit && !cekik() && !(S.yer === 'adacik' && S.sandalYer === 'adacik')) suBasti();
  if (g.sag <= 0) { olum(); return; }
  if (!uyku && !opt.bayilma && !S.zorla) {
    let neden = null;
    if (g.en <= 0) neden = 'yorgunluk';
    else if (g.isi <= 8) neden = 'soguk';
    else if (g.su <= 0 && sans(.12)) neden = 'susuzluk';
    else if (g.tok <= 0 && sans(.06)) neden = 'aclik';
    if (neden) { S.bayilma = neden; S.zorla = true; }
  }
}

function bozulmaKontrol() {
  const giden = [];
  for (const id in S.taze) {
    const l = S.taze[id]; let n = 0;
    while (l.length && l[0] <= S.dk) { l.shift(); n++; }
    if (n) { S.canta[id] = (S.canta[id]||0) - n; if (S.canta[id] <= 0) delete S.canta[id]; giden.push(isim(id, n)); }
    if (!l.length) delete S.taze[id];
  }
  if (giden.length) { S.g.mor = kis(S.g.mor - 2); sonYaz('Kokmaya başladı, attın: ' + giden.join(', ') + '.', 'It started to stink, you threw it out: ' + giden.join(', ') + '.', 'Empezó a oler mal y lo tiraste: ' + giden.join(', ') + '.'); }
}

function bayil(neden) {
  const sure = rnd(8, 12) * 15;
  const yer = S.yer, disarida = yer !== 'fener', geceMi = gece();
  S.bayilma = 0; S.zorla = false;
  const NEDEN = { yorgunluk:['Bitkinlikten','From exhaustion','Del agotamiento'], soguk:['Soğuktan','From the cold','Del frío'], susuzluk:['Susuzluktan','From thirst','De la sed'], aclik:['Açlıktan','From hunger','Del hambre'] }[neden] || ['Bitkinlikten','From exhaustion','Del agotamiento'];
  ilerle(sure, { uyku:true, bayilma:true });
  if (S.bitti) return;
  const not = [];
  if (disarida) {
    S.g.isi = kis(S.g.isi - (geceMi ? 18 : 8) - M().soguk * 10);
    if (!S.durum.usutme && sans(geceMi || M().soguk > .5 ? .55 : .25)) { S.durum.usutme = { bas:S.dk, bit:S.dk + 2880 }; not.push(L('üşüttün','you caught a chill', 'te resfriaste')); }
    const yemek = Object.keys(S.canta).filter(id => K[id].yemek && id !== 'konserve');
    if (yemek.length && sans(.4)) { const id = yemek[rnd(0, yemek.length - 1)]; ekle(id, -1); not.push(L(`martılar ${K[id].ad[0].toLowerCase()} kapmış`, `gulls took your ${K[id].ad[1].toLowerCase()}`, `las gaviotas se llevaron tu ${N(K[id].ad).toLowerCase()}`)); }
    if (sans(.15) && !S.durum.kesik && !S.durum.iltihap) { S.durum.kesik = { bas:S.dk }; not.push(L('düşerken bir yerini kesmişsin','you cut yourself as you fell', 'te cortaste al caer')); }
  } else S.g.isi = kis(S.g.isi - 4);
  S.g.mor = kis(S.g.mor - 10); S.g.sag = kis(S.g.sag - 5);
  if (S.yer !== yer) not.push(L('su seni koya sürüklemiş','the tide dragged you to the cove', 'la marea te arrastró hasta la cala'));
  const tr = `${NEDEN[0]} gözlerin karardı ve yere yığıldın. Saat ${saatStr(S.dk)} olunca kendine geldin` + (not.length ? ': ' + not.join(', ') + '.' : '.');
  const en = `${NEDEN[1]} everything went black and you collapsed. You came to at ${saatStr(S.dk)}` + (not.length ? ': ' + not.join(', ') + '.' : '.');
  const es = `${NEDEN[2]}, todo se volvió negro y te desplomaste. Volviste en ti a las ${saatStr(S.dk)}` + (not.length ? ': ' + not.join(', ') + '.' : '.');
  S.son = [tr, en, es];
  gunlukYaz(`${NEDEN[0]} bayıldım. Kendime daha iyi bakmalıyım.`, `${NEDEN[1]} I passed out. I must look after myself better.`, `${NEDEN[2]} me desmayé. Debo cuidarme mejor.`);
  sayfaAc(`<h3><span>😵</span>${L('Bayıldın','You fainted', 'Te desmayaste')}</h3><div class="aciklama">${L(tr, en, es)}</div><div class="ipucu">${L('Enerjin, ısın, suyun ya da tokluğun sıfıra yaklaşırsa bayılırsın. Dışarıda bayılmak çok daha tehlikeli.','You faint if energy, warmth, water or food gets close to zero. Fainting outdoors is far more dangerous.', 'Te desmayas si la energía, el calor, el agua o la comida se acercan a cero. Desmayarse al aire libre es mucho más peligroso.')}</div><button class="kapat" onclick="kapat()">${L('Kalk','Get up', 'Levantarse')}</button>`);
}

function suBasti() {
  const kayip = Object.keys(S.canta).filter(id => !K[id].alet && !K[id].hatira);
  let tr = 'Su yükseldi! Koya yüzerek döndün. Bitkin ve sırılsıklamsın.', en = 'The tide came in! You swam back to the cove, soaked and exhausted.', es = '¡Subió la marea! Volviste a nado a la cala, empapado y agotado.';
  if (kayip.length && sans(.35)) { const id = kayip[rnd(0, kayip.length-1)]; ekle(id, -1); tr += ` Akıntı ${K[id].ad[0].toLowerCase()} kaptı.`; en += ` The current took your ${K[id].ad[1].toLowerCase()}.`; es += ` La corriente se llevó: ${N(K[id].ad).toLowerCase()}.`; }
  if (sans(.2 * Z().yara) && !S.durum.kesik && !S.durum.iltihap) { S.durum.kesik = { bas:S.dk }; tr += ' Mercanlar bacağını kesti.'; en += ' The coral cut your leg.'; es += ' El coral te cortó la pierna.'; }
  const zk = S.karakter === 'zeynep' ? .5 : 1;
  S.g.en = kis(S.g.en - 15 * zk); S.g.isi = kis(S.g.isi - 20 * zk); S.g.mor = kis(S.g.mor - 5);
  S.yer = 'koy'; S.son = [tr, en, es]; S.zorla = true;
}

const UN = (p) => { const h = Z().hedef; return p >= h ? L('Efsane','Legend', 'Leyenda') : p >= h * .7 ? L('Tanınıyor','Well known', 'Muy conocido') : p >= h * .4 ? L('Konuşuluyor','Talked about', 'Se habla de ti') : p >= h * .15 ? L('Duyulmuş','Heard of', 'Han oído de ti') : L('Bilinmiyor','Unknown', 'Desconocido'); };

function sabah() {
  const dun = { yanan:S.gece.yanan, gemi:S.gemiGecer, firt:S.geceHava === 'firtina' };
  S.gun += 1;
  const saatYandi = dun.yanan / 60, merc = lambaVerim();
  let p = 0, tr, en, es;
  if (saatYandi >= 9) S.ist.tamGece++;
  const gemiAdi = dun.gemi ? GEMI_ADLARI[rnd(0, GEMI_ADLARI.length - 1)] : null;
  if (saatYandi >= 9 && merc >= 45) {
    if (dun.gemi) {
      p = 4 + (dun.firt ? 2 : 0) + (S.geceHava === 'sis' ? 2 : 0) + (S.lamba.ayna ? 1 : 0);
      tr = dun.firt ? `Fırtınada fener bütün gece yandı. Gece yarısı ${gemiAdi[0]} kayalardan son anda döndü.` : `Fener bütün gece yandı. ${gemiAdi[0]} geçerken düdüğünü iki kez çaldı. Beni gördüler!`;
      en = dun.firt ? `The light burned all night through the storm. At midnight the ${gemiAdi[1]} turned from the rocks just in time.` : `The light burned all night. The ${gemiAdi[1]} sounded its horn twice as it passed. They saw me!`;
      es = dun.firt ? `La luz ardió toda la noche en la tormenta. A medianoche el ${gemiAdi[2] || gemiAdi[1]} esquivó las rocas en el último momento.` : `La luz ardió toda la noche. El ${gemiAdi[2] || gemiAdi[1]} tocó la sirena dos veces al pasar. ¡Me vieron!`;
      S.seyir.push({ gun:S.gun - 1, ad:gemiAdi, firt:dun.firt });
      S.g.mor = kis(S.g.mor + 12); if (S.seyir.length % 10 === 0) vicdan(1);
    } else { p = S.lamba.ayna ? 1 : 0; tr = 'Fener bütün gece yandı. Deniz boştu, ama ışık yerindeydi.'; en = 'The light burned all night. The sea was empty, but the light was there.'; es = 'La luz ardió toda la noche. El mar estaba vacío, pero la luz seguía ahí.'; S.g.mor = kis(S.g.mor + 3); }
  } else if (saatYandi >= 9) { p = dun.gemi ? 1 : 0; tr = 'Fener bütün gece yandı ama tuz tutmuş mercekten ışık zayıf çıktı.'; en = 'The lamp burned all night, but the salt-crusted lens dimmed it.'; es = 'La lámpara ardió toda la noche, pero la lente cubierta de sal la apagaba.'; }
  else if (saatYandi >= 4) { p = dun.gemi ? 1 : 0; tr = `Fener ancak ${Math.round(saatYandi)} saat yanabildi.` + (dun.gemi ? ' Gece yarısından sonra bir gemiyi kaçırdım.' : ''); en = `The lamp lasted only ${Math.round(saatYandi)} hours.` + (dun.gemi ? ' I missed a ship after midnight.' : ''); es = `La lámpara solo duró ${Math.round(saatYandi)} horas.` + (dun.gemi ? ' Después de medianoche se me escapó un barco.' : ''); }
  else { p = dun.gemi ? -1 : 0; tr = dun.gemi ? 'Fener karanlıktı. Gece bir geminin ışıkları geçti ve durmadan gitti.' : 'Fener yanmadı.'; en = dun.gemi ? 'The tower was dark. A ship\'s lights passed in the night and never stopped.' : 'The lamp was not lit.'; es = dun.gemi ? 'La torre estaba a oscuras. Las luces de un barco pasaron en la noche y no se detuvieron.' : 'La lámpara no se encendió.'; if (dun.gemi) S.g.mor = kis(S.g.mor - 10); }
  if (saatYandi > 0) S.lamba.mercek = Math.max(0, merc - (dun.firt ? 30 : 18));
  S.puan = Math.max(0, S.puan + p);
  S.gece.yanan = 0;
  // Rıza'nın gecesi: fener söndü mü?
  if (S.riza.geceGun === S.gun - 1) S.riza.geceYandi = saatYandi > 1;
  for (const k in STOK) S.stok[k] = Math.min(STOK[k][1], (S.stok[k]||0) + STOK[k][2]());
  if (dun.firt) S.stok.sahil = Math.min(STOK.sahil[1], S.stok.sahil + 4);
  let ekTr = '', ekEn = '', ekEs = '';
  if (dun.firt && S.gemiStok > 0) { S.gemiStok = Math.max(0, S.gemiStok - 3); ekTr += ' Fırtına batık gemiyi biraz daha dağıttı.'; ekEn += ' The storm broke up more of the wreck.'; ekEs += ' La tormenta deshizo un poco más el naufragio.'; }
  if (dun.firt) S.sandik = true;
  if ((S.hava === 'yagmur' || dun.firt) && S.yer === 'fener' && var_('sise')) { const n = Math.min(2, S.canta.sise); ekle('sise', -n); ekle('tsu', n); ekTr += ` Yağmur, pencereye koyduğun ${n} şişeyi doldurdu.`; ekEn += ` The rain filled ${n} bottle(s) you left on the sill.`; ekEs += ` La lluvia llenó ${n} botella(s) que dejaste en la ventana.`; }
  if (S.yapi.sarnic && (S.hava === 'yagmur' || S.hava === 'firtina' || dun.firt)) S.sarnicSu = Math.min(8, S.sarnicSu + (dun.firt ? 4 : 3));
  if (S.yapi.tuzak && S.tuzakBalik < 3 && sans(.5 * M().balik + sev('balik') * .04)) S.tuzakBalik++;
  if (mevsimGunu() === 1) {
    if (mevsimId() === 'sonbahar') S.stok.zeytin = STOK.zeytin[1];
    const MT = { kis:['Kış geldi. Poyraz kemiklerime işliyor. Odun ve kuru yiyecek olmadan bu mevsim çıkmaz.','Winter is here. The north wind cuts to the bone. Without wood and dried food I won\'t last.','Ha llegado el invierno. El viento del norte se me mete en los huesos. Sin leña ni comida seca no aguantaré.'], ilkbahar:['İlkbahar! Burundaki martılar yumurtlamaya başladı.','Spring! The gulls on the headland are laying.','¡Primavera! Las gaviotas del cabo han empezado a poner.'], yaz:['Yaz geldi. Kaynak azalıyor ama denizde gemiler çoğaldı.','Summer. The spring runs low, but there are more ships at sea.','Verano. El manantial baja, pero hay más barcos en el mar.'], sonbahar:['Yine sonbahar. Zeytinler karardı.','Autumn again. The olives have darkened.','Otra vez otoño. Las aceitunas se han oscurecido.'] }[mevsimId()];
    gunlukYaz(MT[0], MT[1], MT[2]); ekTr += ` ${M().ik} ${M().ad[0]} başladı.`; ekEn += ` ${M().ik} ${M().ad[1]} has begun.`; ekEs += ` ${M().ik} Ha empezado: ${N(M().ad).toLowerCase()}.`;
  } else if (mevsimId() === 'sonbahar' && mevsimGunu() === 25) gunlukYaz('Geceler soğuyor. Kış yaklaşıyor: odun, kuru balık ve yağ biriktirmeliyim.', 'The nights are getting cold. Winter is coming: I need wood, dried fish and oil.', 'Las noches refrescan. Llega el invierno: necesito leña, pescado seco y aceite.');
  // Kerem: her sabah
  { const km = keremSabah(); if (km) { ekTr += ' ' + km[0]; ekEn += ' ' + km[1]; ekEs += ' ' + (km[2] ?? km[1]); } const bm = bahceSabah(); if (bm) { ekTr += ' ' + bm[0]; ekEn += ' ' + bm[1]; ekEs += ' ' + (bm[2] ?? bm[1]); } }
  S.gece.yanmisti = saatYandi > 0;
  { const dm = dunyaSabah(); ekTr += dm[0]; ekEn += dm[1]; ekEs += dm[2] ?? dm[1]; }
  { const em = evSabah(); ekTr += em[0]; ekEn += em[1]; ekEs += em[2] ?? em[1]; }
  // hava, gemi, olaylar
  S.hava = S.yarin; S.geceHava = S.hava === 'firtina' || (S.hava === 'yagmur' && sans(.4)) ? 'firtina' : S.hava;
  { let r2 = Math.random(), j = 0; const q = M().hava; while (j < 3 && r2 > q[j]) { r2 -= q[j]; j++; } S.yarin = havaOzel(['acik','bulutlu','yagmur','firtina'][j]); }
  S.gemiGecer = sans(Math.min(.9, M().gemi * Z().gemi * (S.hava === 'sis' ? 1.3 : 1)));
  S.donmus = mevsimId() === 'kis' && sans(.35);
  S.ipucu = sans(.7);
  S.dunFirt = dun.firt;
  S.olay = olaySec();
  const ruh = S.g.mor > 65 ? ['İçimde bir umut var.','There is hope in me.','Tengo esperanza.'] : S.g.mor > 35 ? ['Yorgunum ama dayanıyorum.','I\'m tired, but holding on.','Estoy cansado, pero aguanto.'] : ['Bazen kimsenin gelmeyeceğini düşünüyorum.','Sometimes I think no one will ever come.','A veces pienso que nunca vendrá nadie.'];
  const havaN = { acik:['Bugün gökyüzü açık.','The sky is clear today.', 'Hoy el cielo está despejado.'], bulutlu:['Bulutlar alçak.','Low clouds.', 'Nubes bajas.'], yagmur:['Yağmur başladı.','Rain has started.', 'Ha empezado a llover.'], firtina:['Ufukta kara bulutlar, fırtına geliyor.','Black clouds on the horizon; a storm is coming.', 'Nubes negras en el horizonte; se acerca una tormenta.'], sis:['Ada süt gibi bir sisin içinde. Gemilerin fenere bu gece çok ihtiyacı olacak.','The island is wrapped in milky fog. Ships will need the light badly tonight.', 'La isla está envuelta en una niebla lechosa. Esta noche los barcos necesitarán mucho la luz.'], sicak:['Sıcak dalgası! Hava kızgın bir fırın gibi; su çabuk tükenecek.','A heat wave! The air is like an oven; water will run out fast.', '¡Ola de calor! El aire es como un horno; el agua se acabará rápido.'], dolu:['Gökyüzü kurşuni. Dolu yağabilir; dışarıda dikkat.','A leaden sky. Hail may fall; take care outside.', 'Un cielo plomizo. Puede caer granizo; ten cuidado fuera.'] }[S.hava] || ['','',''];
  gunlukYaz(`${tr}${ekTr} ${havaN[0]} ${ruh[0]}`, `${en}${ekEn} ${havaN[1]} ${ruh[1]}`, `${es ?? en}${ekEs} ${havaN[2] ?? havaN[1]} ${ruh[2]}`);
  S.son = [`Gün ${S.gun} başladı. ${tr}${ekTr}`, `Day ${S.gun} begins. ${en}${ekEn}`, `Empieza el día ${S.gun}. ${es ?? en}${ekEs}`];
  const RY = RUYALAR_K[S.karakter || 'halil'];
  if (S.uyudu && S.ruyaNo < RY.length && sans(.35)) {
    const r = RY[S.ruyaNo++]; S.g.mor = kis(S.g.mor + r.mor);
    S.gunluk.push({ gun:S.gun, m:['Rüya: ' + r.metin[0], 'Dream: ' + r.metin[1], 'Sueño: ' + (r.metin[2] || r.metin[1])] });
    S.son[0] += ' Gece bir rüya gördün (günlükte).'; S.son[1] += ' You had a dream (see journal).'; S.son[2] += ' Esta noche soñaste algo (mira el diario).';
  }
  S.uyudu = false;
  // kurtuluş koşulları → olay olarak sorulur
  const kurtar = (S.leyla.kurtarmaGunu && S.gun >= S.leyla.kurtarmaGunu) ? 'telsiz' : S.gun >= Z().erzak ? 'erzak' : (S.puan >= Z().hedef && S.gun >= Z().hedefGun) ? 'un' : null;
  if (kurtar && !S.sonsuz) { S.kurtarmaTur = kurtar; S.olay = 'kurtarma'; }
}

function olum() {
  if (!Z().olum) {
    const g = S.g;
    g.sag = 30; g.tok = Math.max(g.tok, 25); g.su = Math.max(g.su, 25); g.isi = Math.max(g.isi, 35); g.en = Math.max(g.en, 20); g.mor = kis(g.mor - 15);
    S.durum = {}; S.dk += 240;
    gunlukYaz('Ölümün kıyısından döndüm. {YAKIN_GEN} sesini duydum sanki: “Kalk {BABA}.”', 'I came back from the edge of death. I thought I heard {YAKIN}: “Get up, {BABA}.”', 'Volví del borde de la muerte. Me pareció oír a {YAKIN}: “Levántate, {BABA}.”');
    sonYaz('Her şey karardı… Saatler sonra güçlükle kendine geldin. Sağlığın çok düşük.', 'Everything went dark… hours later you barely came to. Your health is very low.', 'Todo se volvió negro… horas después volviste en ti a duras penas. Tu salud está muy baja.');
    S.zorla = true; S.agirBayilma = true;
    return;
  }
  bitir('sondu');
}

// ================================================================ EYLEMLER
// Her eylem: { ad, dk, en, ana?, kosul?, neden?, opt?, once?, fn → [tr,en] | string | undefined }
function yap(dk, enerji, fn, opt={}, once) {
  if (S.bitti) return;
  if (once) once();
  const once_g = Object.assign({}, S.g);
  const en = Math.max(0, Math.round(enerji * (1 - sev('dayan') * .08)));
  S.g.en = kis(S.g.en - en);
  S.zorla = false; S.bayilma = 0;
  if (en > 0 && S.g.en <= 0) S.bayilma = 'yorgunluk';
  else ilerle(dk, opt);
  if (!S.bitti && !S.zorla && !S.bayilma) {
    const m = fn();
    if (Array.isArray(m)) S.son = m; else if (m) S.son = [m, m];
    if (en >= 4) beceri('dayan', .3);
  }
  S.zorla = false;
  kapat();
  if (S.bitti) { ciz(); return; }
  if (S.agirBayilma) { S.agirBayilma = false; sayfaAc(`<h3><span>💫</span>${L('Ölümün kıyısında','At death\'s door', 'A las puertas de la muerte')}</h3><div class="aciklama">${L('Her şey karardı. Saatler sonra güçlükle gözlerini açtın. Sakin Deniz modunda ölmezsin ama bu bir uyarı.','Everything went dark. Hours later you barely opened your eyes. In Calm Sea you can\'t die, but this is a warning.', 'Todo se volvió negro. Horas después abriste los ojos a duras penas. En Mar en Calma no puedes morir, pero esto es un aviso.')}</div><button class="kapat" onclick="kapat()">${L('Kalk','Get up', 'Levantarse')}</button>`); }
  else if (S.bayilma) bayil(S.bayilma);
  else if (S.olay) olayGoster();
  gorevKontrol(); basarimKontrol();
  degisimGoster(once_g);
  ciz(); kaydet();
  sesEfekt('eylem');
}
const tr2 = (tr, en, es) => es === undefined ? [tr, en] : [tr, en, es];

// toplama: stok düşer, toplayıcılık becerisi fazladan bulgu şansı verir
function topla(stokK, liste, xp=1) {
  stokAl(stokK);
  if (liste.length && sans(sev('topla') * .12)) liste.push(liste[0]);
  beceri('topla', xp);
  return bulguYaz(liste);
}
const stokKosul = (k, bos) => ({ kosul: stokVar(k), neden: bos || L('Burada şimdilik bir şey kalmadı. Yarın yenilenir.','Nothing left here for now. It recovers tomorrow.', 'Aquí ya no queda nada por ahora. Mañana se recupera.') });
const sk = (k) => ` (${stokDurum(k)})`;
function yaralan(p) {
  if (mevsimId() === 'kis' && S.yer !== 'fener') p *= 1.6;
  if (sans(p * Z().yara) && !S.durum.kesik && !S.durum.iltihap) { S.durum.kesik = { bas:S.dk }; S.g.sag = kis(S.g.sag - 6); return L(' 🩸 Elini derin kestin!',' 🩸 You cut your hand badly!', ' 🩸 ¡Te has hecho un corte feo en la mano!'); }
  return '';
}
function sayfaBul(yer, p) {
  const i = S.sayfaNo + (S.canta.sayfa || 0);
  if (i < SAYFALAR.length && SAYFALAR[i].yer === yer && sans(p)) { ekle('sayfa'); return L(' Bir taşın altında eski bir günlük sayfası buldun! 📄',' Under a stone you find an old journal page! 📄', ' ¡Bajo una piedra encuentras una vieja página de diario! 📄'); }
  return '';
}
const sayfaIpucu = () => S.sayfaNo < SAYFALAR.length ? N(YERLER[SAYFALAR[S.sayfaNo].yer].ad) : null;

function sahilTara() {
  const havuz = [['odun',30],['cakil',22],['kabuk',12],['dal',8],['sise',10],['civi',10],['konserve',3]];
  if (S.hava === 'firtina' || S.hava === 'yagmur') havuz.push(['odun',15],['sise',6]);
  const l = []; for (let i = 0, n = rnd(1,3); i < n; i++) l.push(sec(havuz));
  let m = L('Sahili taradın: ','You comb the beach: ', 'Recorres la playa:') + topla('sahil', l) + '.';
  if (S.sandik) { S.sandik = false; m += L(' Fırtınanın getirdiği bir sandık! İçinden: ',' A crate brought in by the storm! Inside: ', ' ¡Una caja traída por la tormenta! Dentro:') + bulguYaz(['konserve','kibrit','kibrit', sec([['sise',1],['halat',1],['kumas',1]])]) + '.'; }
  if (S.fok && sans(.12)) m += L(' Kıyıda Mavi sana bir balık bırakmış! ',' Mavi has left you a fish on the shore! ', ' ¡Mavi te ha dejado un pez en la orilla!') + bulguYaz(['balik']);
  if (sans(S.gun <= 3 && S.mektupNo === 0 ? .45 : .1) && S.mektupNo < MEKTUPLAR.length) { ekle('mektup'); m += L(' Kumda mühürlü bir şişe parlıyor! 📜',' A sealed bottle glints in the sand! 📜', ' ¡Una botella sellada brilla en la arena! 📜'); }
  return m;
}
function ambarAra() {
  S.gemiStok--; S.ist.ambar++;
  if (S.hayvan && !S.hayvan.tavuk && S.ist.ambar >= 3 && sans(.4)) { S.hayvan.tavuk = 2; S.g.mor = kis(S.g.mor + 10); gunlukYaz('Ambarda bir kafeste iki tavuk buldum, hâlâ yaşıyorlar! Adlarını Hanım ve Paşa koydum.','I found two hens alive in a cage in the hold! I named them Hanım and Paşa.', '¡Encontré dos gallinas vivas en una jaula de la bodega! Las llamé Hanım y Paşa.'); return tr2('Ambarın köşesinde ezik bir kafes… içinde iki tavuk, hâlâ yaşıyor! 🐔 Onları fenere götürdün. Yem verirsen yumurtlarlar.','In a corner of the hold, a crushed cage… two hens inside, still alive! 🐔 You take them to the lighthouse. Feed them and they\'ll lay.', 'En un rincón de la bodega, una jaula aplastada… ¡dentro, dos gallinas todavía vivas! 🐔 Las llevas al faro. Si les das de comer, pondrán huevos.'); }
  const havuz = [['konserve',18],['civi',14],['kibrit',10],['halat',8],['ilac',7],['kahve',8],['ayna',11],['sise',10],['kumas',9],['bakirtel',3],['tohum',5]];
  const l = [sec(havuz)]; if (sans(.4)) l.push(sec(havuz));
  return L('Ambarı aradın: ','You search the hold: ', 'Registras la bodega:') + bulguYaz(l) + '.' + yaralan(.12) + (S.gemiStok <= 3 ? L(' Ambar neredeyse boşaldı.',' The hold is almost empty.', ' La bodega está casi vacía.') : '');
}
function mektupOku() {
  const mk = MEKTUPLAR[S.mektupNo % MEKTUPLAR.length]; S.mektupNo++;
  ekle('mektup', -1); ekle('sise'); ekle(mk.hediye);
  S.g.mor = kis(S.g.mor + 15);
  gunlukYaz(`Denizden bir mektup geldi: “${mk.metin[0]}” — ${mk.yazan[0]}`, `A letter came from the sea: “${mk.metin[1]}” — ${mk.yazan[1]}`, `Llegó una carta del mar: “${mk.metin[2] || mk.metin[1]}” — ${mk.yazan[2] || mk.yazan[1]}`);
  sayfaAc(`<h3><span>📜</span>${N(mk.yazan)}</h3><div class="aciklama mektup">“${N(mk.metin)}”</div>
    <div class="ipucu">${L('Şişenin içinden','Inside the bottle', 'Dentro de la botella')}: ${K[mk.hediye].ik} ${N(K[mk.hediye].ad)} · ${L('Moral','Morale', 'Moral')} +15 · 🍾</div>
    <div class="ipucu">${L('Sen de koyda boş bir şişeye mektup koyup denize atabilirsin.','You can throw your own message in a bottle from the cove.', 'Puedes lanzar tu propio mensaje en una botella desde la cala.')}</div>
    <button class="kapat" onclick="kapat()">${L('Kapat','Close', 'Cerrar')}</button>`);
  ciz(); kaydet();
}
function sayfaOku() {
  const s = SAYFALAR[S.sayfaNo]; S.sayfaNo++;
  ekle('sayfa', -1); S.g.mor = kis(S.g.mor + 4);
  gunlukYaz(`Nikos'un günlüğünden bir sayfa (${S.sayfaNo}/5): “${s.metin[0]}”`, `A page from Nikos's journal (${S.sayfaNo}/5): “${s.metin[1]}”`, `Una página del diario de Nikos (${S.sayfaNo}/5): “${s.metin[2] || s.metin[1]}”`);
  const sonraki = sayfaIpucu();
  sayfaAc(`<h3><span>📄</span>${L('Sayfa','Page', 'Página')} ${S.sayfaNo} / 5</h3><div class="aciklama mektup">“${N(s.metin)}”</div>
    <div class="ipucu">${sonraki ? L('Kenarda soluk bir not: “devamı → ','A faded note in the margin: “continued → ', 'Una nota desvaída en el margen: “continúa →') + sonraki + '”' : L('Bütün sayfaları topladın. Mağaradaki kapıyı hatırla…','You have all the pages. Remember the door in the cave…', 'Tienes todas las páginas. Recuerda la puerta de la cueva…')}</div>
    <button class="kapat" onclick="kapat()">${L('Kapat','Close', 'Cerrar')}</button>`);
  gorevKontrol(); ciz(); kaydet();
}

// ---------------------------------------------------------------- YER KARTLARI
const yerKartlari = (y) => YERLER[y].kartlar
  .map(k => k === 'kapi' && S.odaAcik ? 'oda' : k)
  .concat(y === 'fener' && S.kerem && ['yarali','ates','iyi'].includes(S.kerem.durum) ? ['kerem'] : [])
  .concat(Object.keys(YAPILAR).filter(k => S.yapi[k] && YAPILAR[k].yer === y))
  .concat(dunyaKartlari(y));
const komsular = (a) => Object.keys(YOL).map(k => k.split('-')).filter(p => p.includes(a)).map(p => [p[0] === a ? p[1] : p[0], YOL[p.join('-')]]).filter(([y]) => y !== 'adacik' || S.harita);

function yerEylemleri(id) {
  const e = [], g = gece();
  const firt = (g ? S.geceHava : S.hava) === 'firtina';
  switch (id) {
    case 'lamba': {
      const yk = S.lamba.yakit % 1 ? S.lamba.yakit.toFixed(1) : S.lamba.yakit;
      e.push({ bilgi: L(`Depoda ${yk} saatlik yakıt. ${S.lamba.acik ? 'Yanıyor.' : 'Sönük.'} Bir gece ~10 saat sürer.<br>Mercek: %${Math.round(S.lamba.mercek)}${S.lamba.mercek < 45 ? ' — ışık zayıf, merceği sil!' : ''}`, `${yk} hours of fuel in the tank. ${S.lamba.acik ? 'Burning.' : 'Unlit.'} A night is ~10 hours.<br>Lens: ${Math.round(S.lamba.mercek)}%${S.lamba.mercek < 45 ? ' — the light is weak, wipe the lens!' : ''}`, `${yk} horas de combustible en el depósito. ${S.lamba.acik ? 'Encendida.' : 'Apagada.'} Una noche son unas 10 horas.<br>Lente: ${Math.round(S.lamba.mercek)}%${S.lamba.mercek < 45 ? ' — la luz es débil, ¡limpia la lente!' : ''}`) + (S.lamba.otomatik ? L('<br>Nikos\'un rüzgâr düzeneği: yakıt varsa akşam kendiliğinden yanar.','<br>Nikos\'s wind mechanism: with fuel, the lamp lights itself at dusk.', '<br>El mecanismo de viento de Nikos: con combustible, la lámpara se enciende sola al anochecer.') : '') });
      if (var_('gaz')) e.push({ ad:L('Gaz yağı koy (+10 saat)','Add kerosene (+10 h)', 'Echar queroseno (+10 h)'), dk:15, en:1, fn:()=>{ ekle('gaz',-1); S.lamba.yakit += 10; S.ist.yakit++; sesEfekt('sivi'); return tr2('Lambanın deposunu gaz yağıyla doldurdun.','You fill the lamp tank with kerosene.', 'Llenas el depósito de la lámpara con queroseno.'); } });
      for (const yid of ['yag','balikyagi']) if (var_(yid)) e.push({ ad:L(`${K[yid].ad[0]} koy (+${K[yid].yakit} saat)`, `Add ${K[yid].ad[1].toLowerCase()} (+${K[yid].yakit} h)`, `Echar ${N(K[yid].ad).toLowerCase()} (+${K[yid].yakit} h)`), dk:15, en:1, fn:()=>{ ekle(yid,-1); ekle('sise'); S.lamba.yakit += K[yid].yakit; S.ist.yakit++; if (yid === 'balikyagi') S.g.mor = kis(S.g.mor - 2); return tr2('Yağı lambaya döktün. Şişe geri çantanda.','You pour the oil into the lamp. The bottle goes back in your bag.', 'Viertes el aceite en la lámpara. La botella vuelve a tu bolsa.'); } });
      if (!S.lamba.acik) {
        const kaynak = S.ates > 0 ? 'ocak' : var_('kibrit') ? 'kibrit' : var_('cakmak') ? 'cakmak' : null;
        e.push({ ad:L('Feneri yak','Light the lamp', 'Encender la lámpara') + (kaynak === 'ocak' ? L(' (ocaktan)',' (from the hearth)', ' (desde el hogar)') : kaynak === 'cakmak' ? L(' (çakmaktaşıyla)',' (with flint)', ' (con pedernal)') : ''), dk: kaynak === 'cakmak' ? 30 : 15, en:1, ana:true, kosul: S.lamba.yakit > 0 && !!kaynak, neden: S.lamba.yakit <= 0 ? L('Lambada yakıt yok.','No fuel in the lamp.', 'No hay combustible en la lámpara.') : L('Kibritin yok. Ocakta ateş varsa ondan yakabilir ya da çakmaktaşı yapabilirsin.','No matches. Light it from a burning hearth, or craft a flint striker.', 'No hay cerillas. Enciéndela desde un hogar encendido o fabrica un eslabón de pedernal.'),
          fn:()=>{ if (kaynak === 'kibrit') ekle('kibrit',-1); if (kaynak === 'cakmak' && !sans(.75)) return tr2('Kıvılcımlar fitili tutturamadı. Bir daha dene.','The sparks won\'t catch the wick. Try again.', 'Las chispas no prenden la mecha. Inténtalo otra vez.'); S.lamba.acik = true; sesEfekt('ates'); return g ? tr2('Fener yandı. Işık karanlık denizi tarıyor.','The lamp catches. The beam sweeps the dark sea.', 'La lámpara prende. El haz barre el mar oscuro.') : tr2('Lambayı yaktın. Güneş batınca yakıt harcamaya başlayacak.','You light the lamp. It starts burning fuel at sunset.', 'Enciendes la lámpara. Empieza a quemar combustible al ponerse el sol.'); } });
      }
      else e.push({ ad:L('Feneri söndür','Put out the lamp', 'Apagar la lámpara'), dk:5, en:0, fn:()=>{ S.lamba.acik = false; return tr2('Feneri söndürdün.','You put out the lamp.', 'Apagas la lámpara.'); } });
      e.push({ ad:L('Merceği sil (bez)','Wipe the lens (rag)', 'Limpiar la lente (trapo)'), dk:30, en:3, kosul: var_('bez') && S.lamba.mercek < 100, neden: !var_('bez') ? L('Temiz bez gerekli (kumaştan üret).','You need a clean rag (craft from cloth).', 'Necesitas un trapo limpio (fabrícalo con tela).') : L('Mercek zaten temiz.','The lens is already clean.', 'La lente ya está limpia.'),
        fn:()=>{ ekle('bez',-1); S.lamba.mercek = 100; return tr2('Merceği tuzdan arındırdın. Cam pırıl pırıl.','You clean the salt off the lens. The glass gleams.', 'Le quitas la sal a la lente. El cristal reluce.'); } });
      if (!S.lamba.ayna) e.push({ ad:L('Reflektörü onar (2 ayna + çivi)','Repair reflector (2 mirrors + nail)', 'Reparar el reflector (2 espejos + clavo)'), dk:90, en:8, kosul: var_('ayna',2) && var_('civi'), neden:L(`Gerekli: 2 ayna parçası (${S.canta.ayna||0}), 1 çivi (${S.canta.civi||0}). Batık gemide bulunur.`, `Needs 2 mirror shards (${S.canta.ayna||0}), 1 nail (${S.canta.civi||0}). Found in the wreck.`, `Necesita 2 trozos de espejo (${S.canta.ayna||0}) y 1 clavo (${S.canta.civi||0}). Se encuentran en el naufragio.`),
        fn:()=>{ ekle('ayna',-2); ekle('civi',-1); S.lamba.ayna = true; gunlukYaz('Fenerin reflektörünü gemiden çıkan aynalarla onardım.','I repaired the reflector with mirrors from the wreck.', 'Reparé el reflector con espejos del naufragio.'); return tr2('Reflektör onarıldı! Tam yanan her gece daha değerli.','Reflector repaired! Every full night now counts for more.', '¡Reflector reparado! Ahora cada noche completa cuenta más.'); } });
      if (g && S.hava === 'acik' || g && S.geceHava === 'acik') {
        const bugun = S.bakti.yildiz === S.gun;
        e.push({ ad:L('Balkondan yıldızları seyret','Watch the stars from the gallery', 'Mirar las estrellas desde la galería'), dk:30, en:0, kosul:!bugun, neden:L('Bu gece yeterince seyrettin.','You\'ve watched enough tonight.', 'Ya has mirado bastante esta noche.'), fn:()=>{ S.bakti.yildiz = S.gun; S.g.mor = kis(S.g.mor + 6);
          if (sans(.25)) { S.g.mor = kis(S.g.mor + 8); S.g.en = kis(S.g.en + 10); return tr2('Bir yıldız kaydı! {YAKIN} için bir dilek tuttun. (Moral +14, Enerji +10)','A shooting star! You make a wish for {YAKIN}. (Morale +14, Energy +10)', '¡Una estrella fugaz! Pides un deseo por {YAKIN}. (Moral +14, Energía +10)'); }
          return tr2('Samanyolu bütün göğü kaplamış. Biraz huzur buldun.','The Milky Way fills the sky. You find a little peace.', 'La Vía Láctea llena el cielo. Encuentras algo de paz.'); } });
      }
      break;
    }
    case 'ocak': {
      e.push({ bilgi: S.ates > 0 ? L(`Ateş yanıyor, ${S.ates} dk daha.`, `The fire burns for ${S.ates} more min.`, `El fuego arderá ${S.ates} min más.`) : S.kor > 0 ? L('Külün altında kor var; odun atınca kibritsiz canlanır.','Embers glow under the ash; add wood to revive without a match.', 'Hay brasas bajo la ceniza; añade leña para reavivarlo sin cerilla.') : L('Ocak soğuk.','The hearth is cold.', 'El hogar está frío.') });
      const cakar = S.ates > 0 || S.kor > 0 ? 'kor' : var_('kibrit') ? 'kibrit' : var_('cakmak') ? 'cakmak' : null;
      e.push({ ad: S.ates > 0 ? L('Odun at (+60 dk)','Add wood (+60 min)', 'Añadir leña (+60 min)') : cakar === 'cakmak' ? L('Çakmaktaşıyla ateş yak','Light a fire with flint', 'Encender fuego con pedernal') : L('Ateş yak (odun + kibrit)','Light a fire (wood + match)', 'Encender fuego (leña + cerilla)'), dk: cakar === 'cakmak' ? 30 : 15, en: cakar === 'cakmak' ? 4 : 2, ana:true,
        kosul: var_('odun') && !!cakar, neden: !var_('odun') ? L('Odunun yok. Sahilden ya da zeytinlikten topla.','No wood. Gather some at the beach or the grove.', 'No hay leña. Recoge en la playa o en el olivar.') : L('Kibritin yok. Üret menüsünden çakmaktaşı yapabilirsin.','No matches. Craft a flint striker.', 'No hay cerillas. Fabrica un eslabón de pedernal.'),
        fn:()=>{ if (cakar === 'cakmak' && !sans(.7)) return tr2('Kıvılcımlar kuru otu tutuşturamadı. Bir daha dene.','The sparks won\'t catch the tinder. Try again.', 'Las chispas no prenden la yesca. Inténtalo otra vez.'); ekle('odun',-1); if (cakar === 'kibrit') ekle('kibrit',-1); S.ates += 60; S.kor = 0; sesEfekt('ates'); return tr2('Ocakta ateş çıtırdıyor.','The fire crackles in the hearth.', 'El fuego crepita en el hogar.'); } });
      if (S.ates > 0 && !S.kor) e.push({ ad:L('Közü küle göm (gece boyu ısıtır)','Bank the embers (warm all night)', 'Cubrir las brasas (calor toda la noche)'), dk:10, en:1, kosul:var_('odun',2), neden:L('2 odun gerekli.','Needs 2 wood.', 'Necesita 2 de leña.'),
        fn:()=>{ ekle('odun',-2); S.kor = 600; return tr2('Közü külle örttün. Ocak bütün gece hafifçe ısıtacak ve sabah ateşi kibritsiz canlandırabileceksin.','You cover the embers with ash. The hearth will give gentle warmth all night, and you can revive the fire without a match in the morning.', 'Cubres las brasas con ceniza. El hogar dará un calor suave toda la noche y por la mañana podrás reavivar el fuego sin cerilla.'); } });
      for (const id2 of Object.keys(S.canta)) {
        const k = K[id2];
        if (k.pisir) e.push({ ad:`${k.pisirAd ? N(k.pisirAd) : L('Pişir','Cook', 'Cocinar')}: ${N(k.ad)}`, dk:k.pisirSure||30, en:1, kosul:S.ates > 0, neden:L('Önce ateşi yak.','Light the fire first.', 'Enciende primero el fuego.'),
          fn:()=>{ ekle(id2,-1); ekle(k.pisir); return `${N(k.ad)} → ${K[k.pisir].ik} ${N(K[k.pisir].ad)}`; } });
      }
      if (var_('kahve')) e.push({ ad:L('Kahve demle','Brew coffee', 'Preparar café'), dk:20, en:0, kosul: S.ates > 0 && var_('tsu'), neden: S.ates > 0 ? L('Tatlı su gerekli.','You need fresh water.', 'Necesitas agua dulce.') : L('Önce ateşi yak.','Light the fire first.', 'Enciende primero el fuego.'),
        fn:()=>{ ekle('kahve',-1); ekle('tsu',-1); ekle('sise'); S.g.en = kis(S.g.en + 25); S.g.mor = kis(S.g.mor + 10); S.g.su = kis(S.g.su + 10); return tr2('Köpüklü bir kahve. Bir an kendini evinde sandın.','A frothy coffee. For a moment you thought you were home.', 'Un café espumoso. Por un momento creíste estar en casa.'); } });
      break;
    }
    case 'yatak': {
      const h = saat(), kalan = ((6*60 - (S.dk % 1440)) + 1440) % 1440;
      if (h >= 18 || h < 6) e.push({ ad:L('Sabaha kadar uyu','Sleep until morning', 'Dormir hasta la mañana'), dk:kalan, en:0, ana:true, opt:{uyku:true}, once:()=>{ S.uyudu = true; }, fn:()=> [L('Uyandın. ','You wake. ', 'Te despiertas.') + N(S.son), L('Uyandın. ','You wake. ', 'Te despiertas.') + N(S.son)] });
      e.push({ ad:L('2 saat kestir','Nap for 2 hours', 'Siesta de 2 horas'), dk:120, en:0, opt:{uyku:true}, fn:()=>tr2('Biraz kestirdin.','You take a short nap.', 'Echas una cabezada.') });
      e.push({ ad:L('Bir saat bekle','Wait an hour', 'Esperar una hora'), dk:60, en:0, fn:()=>tr2('Pencereden denizi seyrederek bir saat geçirdin.','You spend an hour watching the sea from the window.', 'Pasas una hora mirando el mar desde la ventana.') });
      if (var_('battaniye')) e.push({ bilgi:L('🧣 Battaniyen var: uykuda üşümezsin.','🧣 You have a blanket: you stay warm while sleeping.', '🧣 Tienes una manta: no pasas frío mientras duermes.') });
      break;
    }
    case 'telsiz': telsizEylemleri(e); break;
    case 'kerem': keremEylemleri(e); break;
    case 'bahce': bahceEylemleri(e); break;
    case 'sal': salEylemleri(e); break;
    case 'sahil': e.push({ ad:L('Sahili tara','Comb the beach', 'Recorrer la playa') + sk('sahil'), dk:45, en:5, ana:true, ...stokKosul('sahil', L('Sahil taranmış. Yarın ya da bir fırtınadan sonra yeni şeyler vurur.','Already combed. More washes up tomorrow or after a storm.', 'Ya la has recorrido. Mañana o después de una tormenta llegará más.')), fn:sahilTara });
      if (var_('sise')) e.push({ ad:L('Şişeye mektup koyup denize at','Throw a message in a bottle', 'Lanzar un mensaje en una botella'), dk:20, en:1, fn:()=>{ ekle('sise',-1); S.siseler.push(S.gun + rnd(3,7)); S.g.mor = kis(S.g.mor + 4); gunlukYaz('Şişeye bir mektup koyup denize attım. Belki biri okur.','I put a letter in a bottle and threw it into the sea. Maybe someone will read it.', 'Metí una carta en una botella y la lancé al mar. Quizá alguien la lea.'); return tr2('Şişe dalgaların arasında kayboldu. Belki bir gün cevap gelir.','The bottle disappears among the waves. Maybe one day a reply will come.', 'La botella desaparece entre las olas. Quizá algún día llegue una respuesta.'); } });
      break;
    case 'kayalar':
      e.push({ ad:L('Midye topla','Gather mussels', 'Recoger mejillones') + sk('midye'), dk:30, en:4, ana:true, ...stokKosul('midye'), fn:()=>L('Kayalardan söktün: ','You pry off: ', 'Arrancas:') + topla('midye', Array(rnd(1,3)).fill('midye')) + '.' });
      e.push({ ad:L('Çakıl topla','Gather pebbles', 'Recoger guijarros') + sk('cakil'), dk:20, en:2, ...stokKosul('cakil'), fn:()=>L('Topladın: ','You gather: ', 'Recoges:') + topla('cakil', Array(rnd(1,3)).fill('cakil')) + '.' });
      break;
    case 'deniz':
      e.push({ ad:L('Oltayla balık tut','Fish with the rod', 'Pescar con caña'), dk:60, en:4, ana:true, kosul:var_('olta'), neden:L('Olta gerekli (Üret).','You need a fishing rod (Craft).', 'Necesitas una caña de pescar (Fabricar).'),
        fn:()=>{ beceri('balik'); return sans((firt ? .25 : .6) * M().balik + sev('balik') * .07) ? L('Oltaya vurdu: ','A bite: ', 'Pican:') + bulguYaz(Array(rnd(1, 2 + (sev('balik') >= 3 ? 1 : 0))).fill('balik')) + '.' : tr2('Bir saat bekledin, balık vurmadı.','An hour passes. Nothing bites.', 'Pasa una hora. No pica nada.'); } });
      e.push({ ad:L('Mızrakla avlan','Spear fishing', 'Pesca con arpón'), dk:45, en:7, kosul:var_('mizrak'), neden:L('Mızrak gerekli (Üret).','You need a spear (Craft).', 'Necesitas un arpón (Fabricar).'),
        fn:()=>{ beceri('balik'); return (sans(.36 * M().balik + sev('balik') * .07) ? L('Sığlıkta bir balık yakaladın! ','You spear a fish in the shallows! ', '¡Arponeas un pez en los bajíos!') + bulguYaz(['balik']) + '.' : L('Balıklar hep son anda kaçtı.','The fish dart away every time.', 'Los peces escapan cada vez.')) + yaralan(.08); } });
      e.push({ ad:L('Şişeye deniz suyu doldur','Fill a bottle with seawater', 'Llenar una botella con agua de mar'), dk:10, en:1, kosul:var_('sise'), neden:L('Boş şişe gerekli.','You need an empty bottle.', 'Necesitas una botella vacía.'), fn:()=>{ ekle('sise',-1); ekle('tuzlu'); return tr2('Şişeyi deniz suyuyla doldurdun. Kaynatmadan içme.','You fill the bottle with seawater. Don\'t drink it unboiled.', 'Llenas la botella con agua de mar. No la bebas sin hervir.'); } });
      e.push({ ad:L('Denize gir','Go for a swim', 'Ir a nadar'), dk:30, en:3, fn:()=>{ S.g.mor = kis(S.g.mor + 6); S.g.isi = kis(S.g.isi - (S.hava === 'acik' && mevsimId() !== 'kis' ? 4 : 18)); return tr2('Tuzlu su iyi geldi ama üşüdün.','The salt water feels good, but you\'re cold.', 'El agua salada sienta bien, pero tienes frío.'); } });
      break;
    case 'agaclar':
      e.push({ ad:L('Zeytin topla','Pick olives', 'Coger aceitunas') + sk('zeytin'), dk:30, en:4, ana:true, ...stokKosul('zeytin', M().zeytin ? L('Bu sezonun zeytinleri bitti.','This season\'s olives are gone.', 'Las aceitunas de esta temporada se han acabado.') : L('Zeytin mevsimi sonbahar. Dallar boş.','Olives come in autumn. The branches are bare.', 'Las aceitunas llegan en otoño. Las ramas están desnudas.')), fn:()=>L('Topladın: ','You pick: ', 'Coges:') + topla('zeytin', Array(rnd(3,5)).fill('zeytin')) + '.' });
      e.push({ ad:L('Kuru dal kır','Break dry branches', 'Partir ramas secas') + sk('odun'), dk:30, en:5, ...stokKosul('odun'), fn:()=>L('Topladın: ','You gather: ', 'Recoges:') + topla('odun', ['odun', ...Array(rnd(0,1)).fill('odun'), ...Array(rnd(0,1)).fill('dal')]) + '.' });
      break;
    case 'calilik': e.push({ ad:L('Dal ve lif topla','Gather branches and fibre', 'Recoger ramas y fibra') + sk('lif'), dk:30, en:4, ana:true, ...stokKosul('lif'), fn:()=>L('Topladın: ','You gather: ', 'Recoges:') + topla('lif', [...Array(rnd(1,2)).fill('lif'), ...Array(rnd(0,1)).fill('dal')]) + '.' }); break;
    case 'kaynak':
      if (S.donmus) { e.push({ bilgi:L('Kaynağın ağzı gece buz tutmuş.','The spring froze over in the night.', 'El manantial se heló durante la noche.') }); e.push({ ad:L('Buzu kır','Break the ice', 'Romper el hielo'), dk:30, en:5, ana:true, fn:()=>{ S.donmus = false; S.g.isi = kis(S.g.isi - 6); return tr2('Taşla vura vura buzu kırdın. Eller buz kesti ama su akıyor.','You hammer the ice with a stone. Your hands are frozen, but the water flows.', 'Golpeas el hielo con una piedra. Tienes las manos heladas, pero el agua corre.'); } }); break; }
      e.push({ ad:L('Kaynaktan iç','Drink from the spring', 'Beber del manantial'), dk:15, en:0, ana:true, fn:()=>{ const yaz = mevsimId() === 'yaz'; S.g.su = kis(S.g.su + (yaz ? 18 : 30)); sesEfekt('sivi'); return yaz ? tr2('Kaynak incelmiş, damla damla içtin.','The spring is a trickle; you drink drop by drop.', 'El manantial es un hilo de agua; bebes gota a gota.') : tr2('Buz gibi su. Kana kana içtin.','Ice-cold water. You drink your fill.', 'Agua helada. Bebes hasta saciarte.'); } });
      e.push({ ad:L('Şişeyi doldur','Fill a bottle', 'Llenar una botella'), dk:10, en:0, kosul:var_('sise'), neden:L('Boş şişe gerekli.','You need an empty bottle.', 'Necesitas una botella vacía.'), fn:()=>{ ekle('sise',-1); ekle('tsu'); return tr2('Şişeyi tatlı suyla doldurdun.','You fill the bottle with fresh water.', 'Llenas la botella con agua dulce.'); } });
      break;
    case 'yuvalar':
      e.push({ ad:L('Yumurta ara','Look for eggs', 'Buscar huevos') + sk('yumurta'), dk:45, en:6, ana:true, ...stokKosul('yumurta', M().yumurta ? L('Yuvalar boş. Yarın yine bak.','The nests are empty. Look again tomorrow.', 'Los nidos están vacíos. Vuelve a mirar mañana.') : L('Martılar sadece ilkbaharda yumurtlar.','The gulls only lay in spring.', 'Las gaviotas solo ponen en primavera.')), fn:()=> (sans(.6) ? L('Yuvalardan aldın: ','From the nests: ', 'De los nidos:') + topla('yumurta', Array(rnd(1,2)).fill('yumurta')) + '.' : L('Martılar seni kovaladı, eli boş döndün.','The gulls drive you off empty-handed.', 'Las gaviotas te echan con las manos vacías.')) + yaralan(firt ? .3 : .1) });
      break;
    case 'yamac':
      e.push({ ad:L('Ot topla','Gather herbs', 'Recoger hierbas') + sk('ot'), dk:30, en:3, ana:true, ...stokKosul('ot'), fn:()=>L('Topladın: ','You gather: ', 'Recoges:') + topla('ot', [...Array(rnd(1,2) + (S.karakter === 'fatma' ? 1 : 0)).fill('adacayi'), ...Array(rnd(1,2)).fill('kekik')]) + '.' + sayfaBul('burun', .35) + yaralan(firt ? .25 : .03) });
      break;
    case 'ambar':
      e.push({ bilgi: S.gemiStok > 0 ? L(`Ambarda daha ${S.gemiStok > 8 ? 'epey' : S.gemiStok > 3 ? 'biraz' : 'çok az'} şey var. Fırtınalar enkazı dağıtıyor.`, `There's still ${S.gemiStok > 8 ? 'plenty' : S.gemiStok > 3 ? 'some' : 'very little'} in the hold. Storms are breaking it up.`, `Aún queda ${S.gemiStok > 8 ? 'mucho' : S.gemiStok > 3 ? 'algo' : 'muy poco'} en la bodega. Las tormentas la están destrozando.`) : L('Ambar boş.','The hold is empty.', 'La bodega está vacía.') });
      e.push({ ad:L('Ambarı ara','Search the hold', 'Registrar la bodega'), dk:45, en:6, ana:true, kosul:S.gemiStok > 0, neden:L('Ambar boş.','The hold is empty.', 'La bodega está vacía.'), fn:ambarAra });
      break;
    case 'kamara':
      e.push({ ad:L('Kamarayı ara','Search the cabin', 'Registrar el camarote'), dk:30, en:3, ana:true, kosul:S.ist.kamara < 3, neden:L('Kamarada başka işe yarar bir şey kalmadı.','Nothing useful left in the cabin.', 'No queda nada útil en el camarote.'),
        fn:()=>{ S.ist.kamara++;
          if (S.ist.kamara === 1) { ekle('battaniye'); ekle('kibrit', 2); S.g.mor = kis(S.g.mor + 5); return tr2('Kaptanın dolabında kuru bir yün battaniye ve iki kibrit! 🧣','A dry wool blanket and two matches in the captain\'s locker! 🧣', '¡Una manta de lana seca y dos cerillas en la taquilla del capitán! 🧣'); }
          if (S.ist.kamara === 3) { ekle('gozluk'); return tr2('Kaptanın sandığının dibinde bakır çerçeveli bir dalış gözlüğü! 🥽','At the bottom of the captain\'s chest, a pair of copper-rimmed diving goggles! 🥽', '¡En el fondo del baúl del capitán, unas gafas de buceo con montura de cobre! 🥽'); }
          ekle('barometre'); return tr2('Masanın altında pirinç bir barometre! Artık yarının havasını görebilirsin. 🧭','A brass barometer under the desk! Now you can see tomorrow\'s weather. 🧭', '¡Un barómetro de latón bajo el escritorio! Ahora puedes ver el tiempo de mañana. 🧭'); } });
      break;
    case 'evler':
      e.push({ ad:L('Evleri ara','Search the houses', 'Registrar las casas') + sk('evler'), dk:45, en:4, ana:true, ...stokKosul('evler', L('Köyde aranmamış ev kalmadı.','No house left unsearched.', 'No queda casa sin registrar.')), fn:()=>{ stokAl('evler'); beceri('topla');
        const l = [sec([['kumas',30],['sise',18],['odun',20],['civi',10],['kibrit',6],['tohum',8]])];
        if (!S.comlekBulundu && sans(.5)) { S.comlekBulundu = true; l.push('comlek'); }
        return L('Tozlu evlerde buldun: ','In the dusty houses you find: ', 'En las casas polvorientas encuentras:') + bulguYaz(l) + '.' + sayfaBul('koyk', .45); } });
      e.push({ ad:L('Avluda dinlen','Rest in a courtyard', 'Descansar en un patio'), dk:30, en:0, fn:()=>{ S.g.mor = kis(S.g.mor + 4); return tr2('İncir ağacının gölgesinde oturdun. Burada bir zamanlar çocuklar koşuyordu.','You sit in a fig tree\'s shade. Children once ran here.', 'Te sientas a la sombra de una higuera. Aquí corrían niños antes.'); } });
      break;
    case 'kuyu':
      e.push({ ad:L('Kovayı sarkıt, iç','Lower the bucket and drink', 'Bajar el cubo y beber'), dk:20, en:2, ana:true, fn:()=>{ S.g.su = kis(S.g.su + 22); return tr2('Biraz bulanık ama içilebilir.','A bit cloudy, but drinkable.', 'Un poco turbia, pero potable.'); } });
      e.push({ ad:L('Şişeyi doldur','Fill a bottle', 'Llenar una botella'), dk:20, en:2, kosul:var_('sise'), neden:L('Boş şişe gerekli.','You need an empty bottle.', 'Necesitas una botella vacía.'), fn:()=>{ ekle('sise',-1); ekle('tsu'); return tr2('Şişeyi kuyu suyuyla doldurdun.','You fill the bottle from the well.', 'Llenas la botella en el pozo.'); } });
      break;
    case 'oyuklar':
      e.push({ ad:L('Ahtapot avla','Hunt octopus', 'Cazar pulpo') + sk('ahtapot'), dk:45, en:6, ana:true, ...stokKosul('ahtapot'), fn:()=>{ beceri('balik'); if (sans(.45 + sev('balik') * .06)) { stokAl('ahtapot'); return L('Oyuktan çektin: ','You pull from a hole: ', 'Sacas de un agujero:') + bulguYaz(['ahtapot']) + '.' + yaralan(.15); } return L('Ahtapot mürekkep püskürtüp kaçtı.','The octopus squirts ink and escapes.', 'El pulpo suelta tinta y escapa.') + yaralan(.15); } });
      e.push({ ad:L('İstiridye aç','Open oysters', 'Abrir ostras') + sk('istiridye'), dk:30, en:3, ...stokKosul('istiridye'), fn:()=>{ stokAl('istiridye'); S.g.tok = kis(S.g.tok + 6); return (sans(.25) ? L('Bir istiridyenin içinde parıltı! ','A gleam inside an oyster! ', '¡Un brillo dentro de una ostra!') + bulguYaz(['inci']) + '.' : L('İstiridyeler çoğunlukla boş çıktı.','The oysters are mostly empty.', 'Las ostras están casi vacías.')) + L(' (Tokluk +6)',' (Food +6)', ' (Comida +6)') + yaralan(.08); } });
      break;
    case 'kadirga':
      if (S.sayfaNo >= 3 && !S.bakirKutu) e.push({ bilgi:L('Nikos bakır kutunun kumun altında olduğunu yazmıştı.','Nikos wrote the copper box was under the sand.', 'Nikos escribió que la caja de cobre estaba bajo la arena.') });
      e.push({ ad:L('Kadırgayı kurcala','Dig around the galley', 'Cavar alrededor de la galera') + sk('kadirga'), dk:60, en:7, ana:true, ...stokKosul('kadirga', L('Kadırgada kazılacak yer kalmadı.','Nothing left to dig in the galley.', 'No queda nada que cavar en la galera.')), fn:()=>{ stokAl('kadirga');
        if (S.sayfaNo >= 3 && !S.bakirKutu && sans(.45)) { S.bakirKutu = true; ekle('anahtar'); ekle('bakirtel', 2); gunlukYaz('Kadırganın kumunun altından yeşillenmiş bir bakır kutu çıkardım. İçinde paslı bir anahtar ve bakır tel. Nikos bunu arıyordu.','I dug a green copper box out of the sand under the galley. Inside: a rusty key and copper wire. This is what Nikos was looking for.', 'Saqué de la arena, bajo la galera, una caja de cobre verde. Dentro: una llave oxidada y alambre de cobre. Esto es lo que buscaba Nikos.'); return tr2('Kumun altından yeşillenmiş bir bakır kutu çıktı! İçinden: 🗝️ Paslı anahtar, ➰ 2 Bakır tel.','A green copper box comes out of the sand! Inside: 🗝️ rusty key, ➰ 2 copper wire.', '¡Sale de la arena una caja de cobre verde! Dentro: 🗝️ llave oxidada, ➰ 2 de alambre de cobre.'); }
        return L('Kumun altından çıkardın: ','Out of the sand: ', 'De la arena:') + bulguYaz([sec([['civi',30],['cakil',20],['kabuk',20],['kristal',8]])]) + '.' + sayfaBul('resif', .5) + yaralan(.12); } });
      break;
    case 'duvarlar':
      e.push({ ad:L('Kristal kopar','Break off a crystal', 'Arrancar un cristal') + sk('kristal'), dk:45, en:7, ana:true, kosul:var_('bicak') && stokVar('kristal'), neden: stokVar('kristal') ? L('Taş bıçak gerekli.','You need a stone knife.', 'Necesitas un cuchillo de piedra.') : L('Koparılabilecek kristal kalmadı.','No crystals left to take.', 'No quedan cristales que coger.'), fn:()=>{ stokAl('kristal'); return L('Duvardan kopardın: ','You break off: ', 'Arrancas:') + bulguYaz(['kristal']) + '.' + sayfaBul('magara', .5) + yaralan(.1); } });
      e.push({ ad:L('Mağarayı dinle','Listen to the cave', 'Escuchar la cueva'), dk:15, en:0, fn:()=>{ S.g.mor = kis(S.g.mor - 3); return tr2('Derinden bir uğultu geliyor. Rüzgâr mı, deniz mi… yoksa başka bir şey mi?','A deep hum. The wind, the sea… or something else?', 'Un zumbido profundo. ¿El viento, el mar… o algo más?'); } });
      break;
    case 'kapi':
      e.push({ bilgi: var_('anahtar') ? L('Kapının kilidi kutudan çıkan anahtara benziyor.','The lock looks like it fits the key from the box.', 'La cerradura parece encajar con la llave de la caja.') : L(`Kapıda bir kadırga resmi kazılı. Kilitli. ${S.sayfaNo >= 3 ? 'Nikos anahtarın kadırgadaki bakır kutuda olduğunu yazmıştı.' : 'Nikos\'un sayfaları bir ipucu verebilir (' + S.sayfaNo + '/5).'}`, `A galley is carved on the door. Locked. ${S.sayfaNo >= 3 ? 'Nikos wrote the key was in the copper box in the galley.' : 'Nikos\'s pages may hold a clue (' + S.sayfaNo + '/5).'}`, `En la puerta hay tallada una galera. Cerrada. ${S.sayfaNo >= 3 ? 'Nikos escribió que la llave estaba en la caja de cobre de la galera.' : 'Puede que las páginas de Nikos tengan una pista (' + S.sayfaNo + '/5).'}`) });
      e.push({ ad:L('Anahtarla aç','Open with the key', 'Abrir con la llave'), dk:20, en:2, ana:true, kosul:var_('anahtar'), neden:L('Anahtar gerekli.','You need a key.', 'Necesitas una llave.'),
        fn:()=>{ ekle('anahtar', -1); S.odaAcik = true; S.g.mor = kis(S.g.mor + 10);
          gunlukYaz('Mağaradaki kapıyı açtım. İçeride Nikos\'un odası var. Duvarda bir delikanlının fotoğrafı: Yannis.','I opened the door in the cave. Inside is Nikos\'s room. A young man\'s photo on the wall: Yannis.', 'Abrí la puerta de la cueva. Dentro está el cuarto de Nikos. En la pared, la foto de un joven: Yannis.');
          sirayaAl(`<h3><span>🕯️</span>${L('Nikos\'un odası','Nikos\'s room', 'El cuarto de Nikos')}</h3><div class="aciklama mektup">${L('Anahtar ağır ağır döndü. İçeride kuru, soğuk bir oda: bir masa, sönmüş bir kandil, bir sandık. Duvarda gülümseyen bir delikanlının soluk fotoğrafı. Altında: <i>Yannis, 1941</i>.<br><br>Masada, senin için bırakılmış gibi duran bir mektup var.','The key turns slowly. Inside, a dry, cold room: a table, a dead oil lamp, a chest. On the wall, a faded photo of a smiling young man. Beneath it: <i>Yannis, 1941</i>.<br><br>On the table lies a letter, as if left for you.', 'La llave gira despacio. Dentro, un cuarto seco y frío: una mesa, un candil apagado, un baúl. En la pared, la foto desvaída de un joven sonriente. Debajo: <i>Yannis, 1941</i>.<br><br>Sobre la mesa hay una carta, como si te la hubieran dejado a ti.')}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`);
          return tr2('Kapı açıldı.','The door opens.', 'La puerta se abre.'); } });
      break;
    case 'oda':
      e.push({ ad:L('Nikos\'un mektubunu oku','Read Nikos\'s letter', 'Leer la carta de Nikos'), dk:15, en:0, ana:!S.mektupOkundu, fn:()=>{ S.mektupOkundu = true;
        sirayaAl(`<h3><span>✉️</span>${L('Nikos\'un mektubu','Nikos\'s letter', 'La carta de Nikos')}</h3><div class="aciklama mektup">${L('“Kim olursan ol, bekçi.<br><br>Oğlum Yannis 1942 fırtınasında tekneyle açıldı, dönmedi. Ben de bu ışığı onun için yakmaya devam ettim.<br><br>Fener bazı geceler kendiliğinden yanıyorsa korkma. Rüzgâr kapağı açınca çakmak taşı fitili tutuşturuyor; düzeneği ben yaptım, sandığın yanında duruyor.<br><br>Balıkçılar Yannis\'in teknesinin dümeninin Kum Dilimi\'ne vurduğunu söyledi. Haritayı sandığa koydum. Ben oraya gidiyorum.<br><br>Işığı bırakma.<br>— Nikos Kalafatis, Ocak 1944”','“Whoever you are, keeper.<br><br>My son Yannis sailed out in the storm of 1942 and never came back. So I kept lighting this lamp for him.<br><br>If the lamp lights itself some nights, don\'t be afraid. When the wind opens the flap, a flint sparks the wick; I built the mechanism, it stands by the chest.<br><br>Fishermen told me the rudder of Yannis\'s boat washed up on Sand Sliver. I put the map in the chest. I am going there.<br><br>Don\'t let the light go out.<br>— Nikos Kalafatis, January 1944”', '“Quienquiera que seas, farero.<br><br>Mi hijo Yannis salió a navegar en la tormenta de 1942 y nunca volvió. Por eso seguí encendiendo esta lámpara para él.<br><br>Si algunas noches la lámpara se enciende sola, no tengas miedo. Cuando el viento abre la trampilla, un pedernal prende la mecha; yo construí el mecanismo, está junto al baúl.<br><br>Unos pescadores me dijeron que el timón de la barca de Yannis apareció en la Lengua de Arena. Dejé el mapa en el baúl. Me voy allí.<br><br>No dejes que la luz se apague.<br>— Nikos Kalafatis, enero de 1944”')}</div><button class="kapat" onclick="kapat()">${L('Kapat','Close', 'Cerrar')}</button>`);
        return tr2('Nikos Kum Dilimi\'ne gitmiş.','Nikos went to Sand Sliver.', 'Nikos fue a la Lengua de Arena.'); } });
      e.push({ ad:L('Sandığı aç','Open the chest', 'Abrir el baúl'), dk:20, en:1, kosul:!S.sandikAcik, neden:L('Sandık boş.','The chest is empty.', 'El baúl está vacío.'), fn:()=>{ S.sandikAcik = true; S.harita = true; ekle('pil'); ekle('kibrit', 3); ekle('kumas');
        return tr2('Sandıktan: 🔋 Eski akü, 🗺️ Kum Dilimi haritası, 🔥 3 kibrit, 🧶 kumaş. Harita resifin ötesine bir yol gösteriyor.','From the chest: 🔋 old battery, 🗺️ map of Sand Sliver, 🔥 3 matches, 🧶 cloth. The map shows a path beyond the reef.', 'Del baúl: 🔋 batería vieja, 🗺️ mapa de la Lengua de Arena, 🔥 3 cerillas, 🧶 tela. El mapa muestra un camino más allá del arrecife.'); } });
      e.push({ ad:L('Rüzgâr düzeneğini fenere taşı','Move the wind mechanism to the lamp', 'Llevar el mecanismo de viento a la lámpara'), dk:60, en:4, kosul:!S.lamba.otomatik, neden:L('Düzenek zaten fenerde.','Already installed.', 'Ya está instalado.'), fn:()=>{ S.lamba.otomatik = true;
        gunlukYaz('Nikos\'un rüzgâr düzeneğini fenere taşıdım. Fenerin “kendiliğinden yanma” sırrı buymuş.','I moved Nikos\'s wind mechanism to the lamp. So that was the secret of the light that lit itself.', 'Llevé el mecanismo de viento de Nikos a la lámpara. Ese era el secreto de la luz que se encendía sola.');
        return tr2('Düzenek kuruldu! Yakıt oldukça fener her akşam kendiliğinden yanacak. 🏮','Mechanism installed! With fuel, the lamp will light itself every evening. 🏮', '¡Mecanismo instalado! Con combustible, la lámpara se encenderá sola cada tarde. 🏮'); } });
      break;
    case 'tasyigini':
      e.push({ ad:L('Taş yığınını incele','Examine the cairn', 'Examinar el montículo'), dk:20, en:0, ana:true, fn:()=>{
        const ilk = !S.nikosSon; S.nikosSon = true; if (ilk) S.nikosGun = S.gun;
        if (ilk) { S.huzur = true; S.g.mor = kis(S.g.mor + 30); vicdan(1); gunlukYaz('Kum Dilimi\'nde Nikos\'u buldum. Oğlunun yanına uzanmış. Artık ışığı ikimiz için yakacağım.','I found Nikos on Sand Sliver, lying beside his son. Now I\'ll keep the light for both of us.', 'Encontré a Nikos en la Lengua de Arena, tendido junto a su hijo. Ahora cuidaré la luz por los dos.'); }
        sirayaAl(`<h3><span>🪦</span>${L('Taş yığını','The cairn', 'El montículo')}</h3><div class="aciklama mektup">${L('Taşlara oyulmuş bir isim: <b>YANNIS KALAFATIS 1922–1942</b>. Altında, daha titrek bir elle: <b>NIKOS</b>.<br><br>Yığının dibinde yağlı bir beze sarılmış son bir sayfa:<br><br>“Yannis\'in teknesinin dümeni buraya vurmuştu. Onu buldum, yanına uzandım. Bekçi, ben bu ışığı oğlum için yaktım; o hiç dönmedi. Ama her gece birilerinin oğlu eve döndü. Işığı bırakma.”','A name carved into the stones: <b>YANNIS KALAFATIS 1922–1942</b>. Beneath it, in a shakier hand: <b>NIKOS</b>.<br><br>At the foot of the cairn, a last page wrapped in oilcloth:<br><br>“The rudder of Yannis\'s boat washed up here. I found it and lay down beside it. Keeper, I lit this light for my son; he never came back. But every night someone else\'s son came home. Don\'t let the light go out.”', 'Un nombre grabado en las piedras: <b>YANNIS KALAFATIS 1922–1942</b>. Debajo, con letra más temblorosa: <b>NIKOS</b>.<br><br>Al pie del montículo, una última página envuelta en hule:<br><br>“El timón de la barca de Yannis llegó aquí. Lo encontré y me acosté a su lado. Farero, encendí esta luz para mi hijo; él nunca volvió. Pero cada noche el hijo de otro volvía a casa. No dejes que la luz se apague.”')}</div>${ilk ? `<div class="ipucu iyi">${L('Moral +30 · Huzur: moralin artık daha yavaş düşecek.','Morale +30 · Peace: your morale now falls more slowly.', 'Moral +30 · Paz: ahora tu moral baja más despacio.')}</div>` : ''}<button class="kapat" onclick="kapat()">${L('Kapat','Close', 'Cerrar')}</button>`);
        return tr2('Nikos\'un son sayfasını okudun.','You read Nikos\'s last page.', 'Lees la última página de Nikos.'); } });
      break;
    case 'kumsal2':
      e.push({ ad:L('Kumsalı tara','Comb the beach', 'Recorrer la playa') + sk('kumsal2'), dk:40, en:4, ana:true, ...stokKosul('kumsal2'), fn:()=>L('Akıntının getirdikleri: ','What the current brought: ', 'Lo que trajo la corriente:') + topla('kumsal2', [sec([['odun',30],['kabuk',20],['halat',12],['sise',15],['inci',6],['civi',10]]), sec([['odun',3],['kabuk',1]])]) + '.' });
      break;
    case 'foklar': {
      const bugun = S.bakti.foklar === S.gun;
      e.push({ ad:L('Fokları seyret','Watch the seals', 'Observar las focas'), dk:30, en:0, ana:true, kosul:!bugun, neden:L('Bugün yeterince seyrettin.','You\'ve watched enough today.', 'Ya has observado bastante hoy.'), fn:()=>{ S.bakti.foklar = S.gun; S.g.mor = kis(S.g.mor + (S.fok ? 14 : 8)); return S.fok ? tr2('Kalabalığın içinden bir fok sana doğru geldi. Mavi! Burnunu eline dayadı. 🦭','One seal comes out of the crowd towards you. Mavi! It rests its nose on your hand. 🦭', 'Una foca sale del grupo hacia ti. ¡Mavi! Apoya el hocico en tu mano. 🦭') : tr2('Foklar güneşte tembel tembel yatıyor. İçin ısındı.','The seals laze in the sun. It warms your heart.', 'Las focas holgazanean al sol. Te reconforta el corazón.'); } });
      break;
    }
    case 'cardak': {
      const hazir = S.kurutma.filter(x => x.bit <= S.dk).length;
      e.push({ bilgi: S.kurutma.length ? L(`Çardakta ${S.kurutma.length} balık asılı, ${hazir} tanesi kurudu.`, `${S.kurutma.length} fish hanging, ${hazir} dry.`, `${S.kurutma.length} pescados colgados, ${hazir} secos.`) : L('Çardak boş. Çiğ balığı as, 12 saatte kurusun.','The rack is empty. Hang raw fish; they dry in 12 hours.', 'El tendedero está vacío. Cuelga pescado crudo; se seca en 12 horas.') });
      e.push({ ad:L('Çiğ balık as','Hang raw fish', 'Colgar pescado crudo'), dk:10, en:1, ana:true, kosul: var_('balik') && S.kurutma.length < 8, neden: var_('balik') ? L('Çardak dolu (8).','The rack is full (8).', 'El tendedero está lleno (8).') : L('Çiğ balığın yok.','You have no raw fish.', 'No tienes pescado crudo.'),
        fn:()=>{ const n = Math.min(S.canta.balik, 8 - S.kurutma.length); ekle('balik', -n); for (let i = 0; i < n; i++) S.kurutma.push({ bit:S.dk + 720 }); return tr2(`${n} balığı çardağa astın.`, `You hang ${n} fish on the rack.`, `Cuelgas ${n} pescados en el tendedero.`); } });
      e.push({ ad:L('Kuruyanları topla','Collect the dried fish', 'Recoger el pescado seco'), dk:10, en:0, kosul: hazir > 0, neden:L('Henüz kuruyan yok.','None are dry yet.', 'Todavía no hay ninguno seco.'),
        fn:()=>{ S.kurutma = S.kurutma.filter(x => x.bit > S.dk); ekle('kurubalik', hazir); S.ist.kurubalik += hazir; beceri('zanaat', .5); return tr2(`Topladın: 🐠 ${hazir} kuru balık.`, `Collected: 🐠 ${hazir} dried fish.`, `Recogido: 🐠 ${hazir} pescados secos.`); } });
      break;
    }
    case 'sarnic':
      e.push({ bilgi:L(`Sarnıçta ${S.sarnicSu} / 8 ölçek su var. Yağmurlu günlerde dolar.`, `${S.sarnicSu} / 8 measures of water. Fills on rainy days.`, `${S.sarnicSu} / 8 medidas de agua. Se llena los días de lluvia.`) });
      e.push({ ad:L('Sarnıçtan iç','Drink from the cistern', 'Beber del aljibe'), dk:5, en:0, ana:true, kosul:S.sarnicSu > 0, neden:L('Sarnıç boş.','The cistern is empty.', 'El aljibe está vacío.'), fn:()=>{ S.sarnicSu--; S.g.su = kis(S.g.su + 30); sesEfekt('sivi'); return tr2('Yağmur suyu. Temiz ve serin.','Rainwater. Clean and cool.', 'Agua de lluvia. Limpia y fresca.'); } });
      e.push({ ad:L('Şişeyi doldur','Fill a bottle', 'Llenar una botella'), dk:5, en:0, kosul:S.sarnicSu > 0 && var_('sise'), neden: S.sarnicSu > 0 ? L('Boş şişe gerekli.','You need an empty bottle.', 'Necesitas una botella vacía.') : L('Sarnıç boş.','The cistern is empty.', 'El aljibe está vacío.'), fn:()=>{ S.sarnicSu--; ekle('sise',-1); ekle('tsu'); return tr2('Şişeyi doldurdun.','You fill the bottle.', 'Llenas la botella.'); } });
      break;
    case 'tuzak':
      e.push({ bilgi:L(`Tuzakta ${S.tuzakBalik} balık var (en çok 3).`, `${S.tuzakBalik} fish in the trap (max 3).`, `${S.tuzakBalik} peces en la nasa (máx. 3).`) });
      e.push({ ad:L('Tuzağı boşalt','Empty the trap', 'Vaciar la nasa'), dk:15, en:2, ana:true, kosul:S.tuzakBalik > 0, neden:L('Tuzak boş. Yarın sabah yine bak.','Empty. Check again tomorrow morning.', 'Vacía. Vuelve a mirar mañana por la mañana.'), fn:()=>{ const n = S.tuzakBalik; S.tuzakBalik = 0; beceri('balik', .5); return L('Tuzaktan çıkardın: ','From the trap: ', 'De la nasa:') + bulguYaz(Array(n).fill('balik')) + '.'; } });
      break;
    case 'kazan':
      e.push({ ad:L('Balık yağı erit','Render fish oil', 'Sacar aceite de pescado'), dk:90, en:3, ana:true, kosul: var_('balik',3) && var_('sise') && S.ates > 0, neden: S.ates <= 0 ? L('Önce ocakta ateş yak.','Light the hearth first.', 'Enciende primero el hogar.') : L(`Gerekli: 3 çiğ balık (${S.canta.balik||0}), 1 boş şişe.`, `Needs 3 raw fish (${S.canta.balik||0}), 1 empty bottle.`, `Necesita 3 pescados crudos (${S.canta.balik||0}) y 1 botella vacía.`),
        fn:()=>{ ekle('balik',-3); ekle('sise',-1); ekle('balikyagi'); S.g.mor = kis(S.g.mor - 3); beceri('zanaat'); return tr2('Koku midene vurdu ama bir şişe fener yağın oldu. 🧴','The stench turns your stomach, but you have a bottle of lamp oil. 🧴', 'El hedor te revuelve el estómago, pero tienes una botella de aceite para la lámpara. 🧴'); } });
      break;
  }
  ekYerEylemleri(id, e);
  if (id === 'lamba' && (S.lamba.fitil ?? 100) <= 0) { const i = e.findIndex(x => x.ad && x.ad.indexOf(L('Feneri yak','Light the lamp', 'Encender la lámpara')) === 0); if (i >= 0) { e[i].kosul = false; e[i].neden = L('Fitil bitmiş. Önce yedek fitil tak.','The wick is gone. Fit a spare first.', 'La mecha se ha acabado. Pon primero una de repuesto.'); } }
  return e;
}

// ---------------------------------------------------------------- ÇANTA VE DURUM
function cantaEylemleri(id) {
  const k = K[id], e = [];
  if (id === 'mektup') { e.push({ ad:L('Mektubu aç','Open the letter', 'Abrir la carta'), dk:5, en:0, ana:true, ozel:mektupOku }); return e; }
  if (id === 'sayfa') { e.push({ ad:L('Sayfayı oku','Read the page', 'Leer la página'), dk:10, en:0, ana:true, ozel:sayfaOku }); return e; }
  if (id === 'barometre') { const y = HAVALAR[S.yarin]; e.push({ bilgi:L(`İbre yarın için: <b>${y.ik} ${y.ad[0]}</b>`, `The needle for tomorrow: <b>${y.ik} ${y.ad[1]}</b>`, `La aguja para mañana: <b>${y.ik} ${N(y.ad)}</b>`) }); }
  if (k.yemek) e.push({ ad:L('Ye','Eat', 'Comer'), dk:15, en:0, ana:true, fn:()=>{
      const y = k.yemek; ekle(id,-1);
      S.g.tok = kis(S.g.tok + (y.tok||0)); S.g.su = kis(S.g.su + (y.su||0)); S.g.mor = kis(S.g.mor + (y.moral||0));
      if (k.risk && sans(k.risk)) { S.durum.zehir = { bas:S.dk, bit:S.dk + 480 }; S.g.sag = kis(S.g.sag - 6); return tr2(`${k.ad[0]} dokundu. 🤢 Zehirlendin.`, `The ${k.ad[1].toLowerCase()} disagreed with you. 🤢 Food poisoning.`, `Te sentó mal: ${N(k.ad).toLowerCase()}. 🤢 Intoxicación.`); }
      { const dy = diyet(id); return tr2(`${k.ad[0]} yedin.` + dy[0], `You eat: ${k.ad[1].toLowerCase()}.` + dy[1], `Comes: ${N(k.ad).toLowerCase()}.` + (dy[2] ?? dy[1])); } } });
  if (k.icecek) e.push({ ad:L('İç','Drink', 'Beber'), dk:5, en:0, ana:true, fn:()=>{
      ekle(id,-1); if (k.bos) ekle(k.bos);
      S.g.su = kis(S.g.su + (k.icecek.su||0)); S.g.sag = kis(S.g.sag + (k.icecek.saglik||0)); S.g.mor = kis(S.g.mor + (k.icecek.moral||0));
      sesEfekt('sivi');
      let m = k.icecek.su < 0 ? tr2('Tuzlu su boğazını yaktı. Daha da susadın.','The salt water burns your throat. You\'re even thirstier.', 'El agua salada te quema la garganta. Tienes aún más sed.') : tr2(`${k.ad[0]} içtin.`, `You drink: ${k.ad[1].toLowerCase()}.`, `Bebes: ${N(k.ad).toLowerCase()}.`);
      if (k.cure && S.durum[k.cure]) { delete S.durum[k.cure]; m = [m[0] + ` ${DURUMLAR[k.cure].ad[0]} geçti.`, m[1] + ` ${DURUMLAR[k.cure].ad[1]} cured.`, (m[2] ?? m[1]) + ` Curado: ${N(DURUMLAR[k.cure].ad).toLowerCase()}.`]; }
      return m; } });
  if (k.hatira) e.push({ ad:L('Hatırla (bir kez)','Remember (once)', 'Recordar (una vez)'), dk:30, en:0, ana:true, fn:()=>{
      ekle(id,-1); S.g.mor = kis(S.g.mor + k.hatira);
      if (id === KR().affet) { const a = AFFET_GUNLUK[S.karakter || 'halil']; gunlukYaz(a[0], a[1], a[2]); vicdan(1); }
      else gunlukYaz(`Bugün ${k.ad[0].toLowerCase()} için ağladım. Sonra rüzgâra bıraktım.`, `Today I wept over ${k.ad[1].toLowerCase()}. Then I gave it to the wind.`, `Hoy lloré por ${N(k.ad).toLowerCase()}. Luego lo entregué al viento.`);
      return tr2(`Moral +${k.hatira}. Kart sonsuza dek gitti.`, `Morale +${k.hatira}. The card is gone forever.`, `Moral +${k.hatira}. La carta se va para siempre.`); } });
  if (k.moral) {
    const bugun = S.bakti[id] === S.gun;
    e.push({ ad:L('Bak ve düşün','Look and reflect', 'Mirar y reflexionar'), dk:15, en:0, kosul:!bugun, neden:L('Bugün yeterince baktın.','You\'ve looked enough today.', 'Ya has mirado bastante hoy.'), fn:()=>{ S.bakti[id] = S.gun; S.g.mor = kis(S.g.mor + k.moral); return tr2('Elinde çevirip dalıp gittin. Küçük bir mutluluk.','You turn it in your hand, lost in thought. A small joy.', 'Le das vueltas en la mano, pensativo. Una pequeña alegría.'); } });
  }
  if (id === 'ilac') {
    const tedavi = ['iltihap','zehir','usutme'].find(d => S.durum[d]);
    e.push({ ad:L('İlaç kullan','Take medicine', 'Tomar medicina'), dk:15, en:0, ana:true, kosul:!!tedavi, neden:L('Şu an tedavi gerektiren bir hastalığın yok.','You have nothing that needs treating.', 'No tienes nada que tratar.'),
      fn:()=>{ ekle('ilac',-1); delete S.durum[tedavi]; S.g.sag = kis(S.g.sag + 10); return tr2(`İlacı aldın. ${DURUMLAR[tedavi].ad[0]} geçiyor.`, `You take the medicine. ${DURUMLAR[tedavi].ad[1]} is clearing.`, `Tomas la medicina. ${N(DURUMLAR[tedavi].ad)} está remitiendo.`); } });
  }
  if (k.bozul) e.push({ bilgi:L(`⏳ Taze yiyecek: yaklaşık ${Math.round(k.bozul * Z().bozul)} saatte bozulur.${id === 'balik' ? ' Çardakta kurutursan bozulmaz.' : ''}`, `⏳ Fresh food: spoils in about ${Math.round(k.bozul * Z().bozul)} hours.${id === 'balik' ? ' Dried on the rack, it keeps.' : ''}`, `⏳ Comida fresca: se estropea en unas ${Math.round(k.bozul * Z().bozul)} horas.${id === 'balik' ? ' Secado en el tendedero, dura.' : ''}`) });
  if (k.pisir) e.push({ bilgi:L('Pişirmek için fenerdeki Ocak kartını kullan.','Use the Hearth card at the lighthouse to cook.', 'Usa la carta Hogar del faro para cocinar.') });
  if (k.yakit) e.push({ bilgi:L(`Fenerde yaklaşık ${k.yakit} saat yakar. Fener lambası kartından koy.`, `Burns about ${k.yakit} hours. Add it from the lamp card.`, `Arde unas ${k.yakit} horas. Añádelo desde la carta de la lámpara.`) });
  ekCantaEylemleri(id, e);
  return e;
}

function durumEylemleri(id) {
  if (EK_DURUM[id]) return EK_DURUM[id]();
  const e = [];
  if (id === 'kesik') {
    const sivi = var_('tsu') ? 'tsu' : var_('tuzlu') ? 'tuzlu' : null;
    e.push({ ad:L('Yarayı temizle ve sar','Clean and dress the wound', 'Limpiar y vendar la herida'), dk:20, en:1, ana:true, kosul: var_('bez') && !!sivi, neden:L('Temiz bez ve su (tatlı ya da deniz suyu) gerekli.','You need a clean rag and water (fresh or sea).', 'Necesitas un trapo limpio y agua (dulce o de mar).'),
      fn:()=>{ ekle('bez',-1); ekle(sivi,-1); ekle('sise'); delete S.durum.kesik; beceri('sifa', 2); return tr2('Yarayı yıkayıp sardın. Acıdı ama iltihaplanmayacak.','You wash and dress the wound. It stings, but it won\'t fester.', 'Lavas y vendas la herida. Escuece, pero no se infectará.'); } });
    if (!var_('bez')) e.push({ ad:L('Sadece suyla yıka (bez yok)','Just rinse it (no rag)', 'Solo enjuagarla (sin trapo)'), dk:15, en:0, kosul:!!sivi, neden:L('Su gerekli (tatlı ya da deniz suyu).','You need water (fresh or sea).', 'Necesitas agua (dulce o de mar).'),
      fn:()=>{ ekle(sivi,-1); ekle('sise'); beceri('sifa'); if (sans(.55)) { delete S.durum.kesik; return tr2('Yarayı iyice yıkadın. Kapanmaya başladı.','You rinse the wound well. It starts to close.', 'Enjuagas bien la herida. Empieza a cerrarse.'); } if (S.durum.kesik) S.durum.kesik.bas = S.dk; return tr2('Yarayı yıkadın; hâlâ kırmızı ama biraz zaman kazandın.','You rinse the wound; still red, but you\'ve bought some time.', 'Enjuagas la herida; sigue roja, pero has ganado algo de tiempo.'); } });
    e.push({ bilgi:L(`İltihaplanmaya yaklaşık ${Math.max(0, Math.round((4320 - (S.dk - S.durum.kesik.bas)) / 60))} saat var.`, `About ${Math.max(0, Math.round((4320 - (S.dk - S.durum.kesik.bas)) / 60))} hours until it festers.`, `Faltan unas ${Math.max(0, Math.round((4320 - (S.dk - S.durum.kesik.bas)) / 60))} horas para que se infecte.`) });
  } else {
    if (var_('ilac')) e.push({ ad:L('İlaç kullan','Take medicine', 'Tomar medicina'), dk:15, en:0, ana:true, fn:()=>{ ekle('ilac',-1); delete S.durum[id]; S.g.sag = kis(S.g.sag + 10); beceri('sifa'); return tr2('İlacı aldın.','You take the medicine.', 'Tomas la medicina.'); } });
    e.push({ bilgi:{ zehir:L('Kekik çayı da geçirir. Zamanla kendiliğinden geçer.','Thyme tea also cures it. It passes with time.', 'El té de tomillo también lo cura. Pasa con el tiempo.'), usutme:L('Adaçayı çayı da geçirir. İki gün sürer.','Sage tea also cures it. It lasts two days.', 'El té de salvia también lo cura. Dura dos días.'), iltihap:L('Kendiliğinden geçmez! Batık gemide ilaç bulunabilir.','It won\'t heal by itself! The wreck may have medicine.', '¡No se curará sola! Puede haber medicina en el naufragio.') }[id] });
  }
  return e;
}

// ---------------------------------------------------------------- ÜRETİM VE YAPI
function eksikler(ist, alet) {
  const e = [];
  for (const [id,n] of Object.entries(ist)) if (!var_(id,n)) e.push(`${n} ${N(K[id].ad)} (${S.canta[id]||0})`);
  for (const a of (alet||[])) if (!var_(a)) e.push(N(K[a].ad) + L(' (alet)',' (tool)', ' (herramienta)'));
  return e;
}
function uret(tid) {
  const t = TARIFLER.find(x => x.id === tid);
  yap(zSure(t.sure), t.en, () => {
    for (const [id,n] of Object.entries(t.ist)) ekle(id, -n);
    for (const [id,n] of Object.entries(t.ver)) ekle(id, n);
    for (const [id,n] of Object.entries(t.iade||{})) ekle(id, n);
    beceri('zanaat'); if (t.id === 'olta') S.ist.olta++;
    sesEfekt('uret');
    const v = Object.keys(t.ver)[0];
    return tr2(`Ürettin: ${K[v].ik} ${K[v].ad[0]}.`, `Crafted: ${K[v].ik} ${K[v].ad[1]}.`, `Fabricado: ${K[v].ik} ${N(K[v].ad)}.`);
  }, { agir:true });
}
function insa(id) {
  const y = YAPILAR[id], yk = YERKART[id];
  yap(zSure(y.sure), y.en, () => {
    for (const [k,n] of Object.entries(y.ist)) ekle(k, -n);
    S.yapi[id] = true; beceri('zanaat', 3); sesEfekt('uret');
    gunlukYaz(`${yk.ad[0]} kurdum. Ada yavaş yavaş evim oluyor.`, `I built a ${yk.ad[1].toLowerCase()}. Slowly the island is becoming home.`, `Construí: ${N(yk.ad).toLowerCase()}. Poco a poco la isla se convierte en un hogar.`);
    return tr2(`${yk.ik} ${yk.ad[0]} kuruldu!`, `${yk.ik} ${yk.ad[1]} built!`, `¡${yk.ik} ${N(yk.ad)} construido!`);
  }, { agir:true });
}

// ---------------------------------------------------------------- BÖLÜMLER
function gorevKontrol() {
  if (!S || S.bitti) return;
  const b = BOLUMLER[S.bolum];
  if (!b || !b.son) return;
  if (b.gorev.every(g => g.ok())) {
    S.bolum++;
    S.g.mor = kis(S.g.mor + 10);
    S.gunluk.push({ gun:S.gun, m:[`— ${b.ad[0]} — ${b.son[0]}`, `— ${b.ad[1]} — ${b.son[1]}`, `— ${N(b.ad)} — ${N(b.son)}`] });
    const n = BOLUMLER[S.bolum];
    sirayaAl(`<div class="bolum-bitti"><div class="rozet">${b.ik}</div><div class="kucuk">${L('Bölüm tamamlandı','Chapter complete', 'Capítulo completado')} · ${L('Moral','Morale', 'Moral')} +10</div><h3 style="justify-content:center">${N(b.ad)}</h3></div><div class="aciklama mektup">${N(b.son)}</div>${n ? `<div class="ipucu"><b>${L('Sıradaki','Next', 'Siguiente')}: ${n.ik} ${N(n.ad)}</b><br>${N(n.giris)}</div>` : ''}<button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`);
    sesEfekt('bolum');
  }
}

// ================================================================ OLAY MOTORU
// Her olay: başlık, metin ve seçenekler. Seçenekler koşullu olabilir, zaman/enerji harcayabilir,
// vicdanı ve hikâyenin gidişatını değiştirebilir.
const OLAYLAR = {
  sise_cevap: { ik:'📜', baslik:['Şişene cevap','A reply to your bottle', 'Una respuesta a tu botella'],
    metin:()=>{ const c = CEVAPLAR[(S.ist.cevap = (S.ist.cevap || 0) + 1) % CEVAPLAR.length]; S.g.mor = kis(S.g.mor + 12); gunlukYaz('Attığım şişeye cevap geldi: ' + c[0], 'A reply came to my bottle: ' + c[1], 'Llegó respuesta a mi botella: ' + (c[2] ?? c[1])); return [c[0] + '<br><br>Moral +12', c[1] + '<br><br>Morale +12', (c[2] ?? c[1]) + '<br><br>Moral +12']; },
    secenek:()=>[{ ad:['Kalbin ısındı','It warms your heart', 'Te reconforta el corazón'] }] },

  yunus: { ik:'🐬', baslik:['Yunuslar','Dolphins', 'Delfines'],
    metin:()=>{ S.g.mor = kis(S.g.mor + 12); return ['Sabahın ilk ışığında koyda bir yunus sürüsü belirdi. Sıçrayışlarını uzun uzun seyrettin.<br><br>Moral +12','At first light a pod of dolphins appears in the cove. You watch them leap for a long time.<br><br>Morale +12', 'Con la primera luz aparece un grupo de delfines en la cala. Los miras saltar un buen rato.<br><br>Moral +12']; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },

  kuslar: { ik:'🕊️', baslik:['Göç','Migration', 'Migración'],
    metin:()=>{ S.g.mor = kis(S.g.mor + 8); return ['Gece binlerce göçmen kuş fenerin ışığına doğru gelip adaya kondu. Sabah bütün kayalar kanat sesiyle dolu. Onlar da senin ışığınla yol buldu.<br><br>Moral +8','In the night thousands of migrating birds flew to the light and settled on the island. At dawn every rock rustles with wings. They found their way by your light too.<br><br>Morale +8', 'Por la noche miles de aves migratorias volaron hacia la luz y se posaron en la isla. Al amanecer cada roca susurra de alas. También ellas encontraron el camino gracias a tu luz.<br><br>Moral +8']; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },

  balikSurusu: { ik:'🐟', baslik:['Balık sürüsü','A shoal of fish', 'Un banco de peces'],
    metin:()=>{ ekle('balik', 3); return ['Gece bir sardalya sürüsü sığlığa sıkışmış. Sahilden elle topladın: +3 çiğ balık. Çabuk pişir ya da kurut.','A shoal of sardines got trapped in the shallows overnight. You scoop them up by hand: +3 raw fish. Cook or dry them quickly.', 'Un banco de sardinas quedó atrapado en los bajíos durante la noche. Las recoges a mano: +3 pescados crudos. Cocínalas o sécalas rápido.']; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },

  fok: { ik:'🦭', baslik:['Yaralı fok','An injured seal', 'Una foca herida'],
    metin:()=>['Kumsalda yüzgeci ağa dolanmış bir Akdeniz foku var. Korkuyla sana bakıyor. Karnı aç, gözleri mavi-gri.','On the beach a monk seal is tangled in a net. It looks at you with fear. It\'s hungry; its eyes are blue-grey.', 'En la playa, una foca monje está enredada en una red. Te mira con miedo. Tiene hambre; sus ojos son gris azulado.'],
    secenek:()=>[
      { ad:['Ağı kes, ona bir balık ver','Cut the net and give it a fish', 'Cortar la red y darle un pez'], kosul:var_('balik') || var_('kurubalik'), neden:['Verecek balığın yok.','You have no fish to give.', 'No tienes ningún pez que darle.'],
        fn:()=>{ ekle(var_('kurubalik') ? 'kurubalik' : 'balik', -1); S.fok = 1; S.g.mor = kis(S.g.mor + 15); vicdan(1); gunlukYaz('Foku ağdan kurtardım. Ona Mavi adını verdim. Denize dönmeden önce bana uzun uzun baktı.','I freed the seal from the net and named it Mavi. It looked at me a long time before it slipped back into the sea.', 'Liberé a la foca de la red y la llamé Mavi. Me miró un buen rato antes de volver al mar.'); return ['Mavi denize döndü. Belki bir gün geri gelir. (Moral +15)','Mavi returns to the sea. Maybe it will come back one day. (Morale +15)', 'Mavi vuelve al mar. Quizá regrese algún día. (Moral +15)']; } },
      { ad:['Sadece ağı kes','Just cut the net', 'Solo cortar la red'], fn:()=>{ S.fok = 1; S.g.mor = kis(S.g.mor + 8); vicdan(1); return ['Fok kurtuldu, sana dönüp bir kez baktı.','The seal is free. It looks back at you once.', 'La foca está libre. Te mira una vez antes de irse.']; } },
      { ad:['Kendi derdin yeter, geç','You have enough troubles. Walk on', 'Ya tienes bastantes problemas. Sigue andando'], fn:()=>{ S.g.mor = kis(S.g.mor - 5); return ['Arkana bakmadan yürüdün.','You walk on without looking back.', 'Sigues tu camino sin mirar atrás.']; } },
    ] },

  balikci: { ik:'⛵', baslik:['Balıkçılar','Fishermen', 'Pescadores'],
    metin:()=>['Koyun ağzında bir balıkçı teknesi ağ topluyor. Seni görünce el sallıyorlar ama yanaşmaya cesaret edemiyorlar; kayalar sığ.','A fishing boat is hauling nets at the cove mouth. They wave when they see you, but don\'t dare come in; the rocks are shallow.', 'Un pesquero recoge redes a la entrada de la cala. Te saludan al verte, pero no se atreven a entrar; las rocas son poco profundas.'],
    secenek:()=>[
      { ad:['Yiyecek iste','Ask for food', 'Pedir comida'], fn:()=>{ ekle('konserve'); ekle('kibrit', 2); return ['Bir sepet attılar: konserve ve kibrit. “Allah kolaylık versin fenerci!”','They throw over a basket: a tin and matches. “God help you, keeper!”', 'Te lanzan una cesta: una conserva y cerillas. “¡Que Dios te ayude, farero!”']; } },
      { ad:['İzmir\'e haber götürsünler','Ask them to take word to İzmir', 'Pedirles que lleven noticias a Esmirna'], fn:()=>{ S.puan += 5; gunlukYaz('Balıkçılara adımı ve adresimi bağırdım. İzmir\'e haber götüreceklermiş.','I shouted my name and address to the fishermen. They\'ll take word to İzmir.', 'Grité mi nombre y dirección a los pescadores. Llevarán la noticia a Esmirna.'); return ['“Söz, {ES_HANIM_DAT} haber vereceğiz!” Adın biraz daha yayıldı.','“We promise to tell {ES_HANIM}!” Your name spreads a little further.', '“¡Prometemos decírselo a {ES_HANIM}!” Tu nombre llega un poco más lejos.']; } },
    ] },

  // --- Kerem
  kerem: { ik:'🌊', baslik:['Fırtınanın ertesi sabahı','The morning after the storm', 'La mañana después de la tormenta'],
    metin:()=>['Koya baktığında dalgaların arasında bir karaltı görüyorsun. Bir tahta parçasına sarılmış… bir insan! Hâlâ kımıldıyor mu? Buradan anlaşılmıyor.','Looking down at the cove you see a dark shape among the waves, clinging to a plank… a person! Is it still moving? You can\'t tell from here.', 'Al mirar hacia la cala ves una forma oscura entre las olas, aferrada a un tablón… ¡una persona! ¿Se mueve todavía? Desde aquí no lo distingues.'],
    secenek:()=>[
      { ad:['Hemen koşa koşa koya in','Run down to the cove at once', 'Bajar corriendo a la cala'], fn:()=>{ ilerle(30); S.g.en = kis(S.g.en - 12); S.g.isi = kis(S.g.isi - 10);
          S.kerem = { durum:'yarali', gun:S.gun, sarili:false, tok:55, sohbet:0, gercek:false }; vicdan(3);
          gunlukYaz('Fırtınadan sonra kıyıya bir genç vurdu. Soğuk sudan çıkarıp sırtımda fenere taşıdım. Nefes alıyor.','After the storm a young man washed up. I pulled him from the cold water and carried him to the lighthouse on my back. He\'s breathing.', 'Después de la tormenta llegó un joven. Lo saqué del agua helada y lo llevé al faro a cuestas. Respira.');
          return ['Buz gibi suya girip onu çıkardın. Genç bir delikanlı, nefes alıyor ama bacağı kötü yaralı. Sırtında fenere taşıdın.<br><br>Yarasını temiz bezle sarman ve onu beslemen gerekecek.','You wade into the icy water and pull him out. A young man, breathing, but his leg is badly hurt. You carry him to the lighthouse on your back.<br><br>You\'ll need to dress his wound with a clean rag and feed him.', 'Te metes en el agua helada y lo sacas. Un joven, respira, pero tiene la pierna muy herida. Lo llevas al faro a cuestas.<br><br>Tendrás que vendarle la herida con un trapo limpio y darle de comer.']; } },
      { ad:['Önce kendi işlerine bak','See to your own needs first', 'Atender primero tus necesidades'], fn:()=>{ S.kerem = { durum:'terk', gun:S.gun }; vicdan(-3); return ['Kendine “o çoktan ölmüştür” dedin. Bütün gün koya bakmadın.','You told yourself “he must be dead already”. You didn\'t look at the cove all day.', 'Te dijiste “ya debe de estar muerto”. No miraste hacia la cala en todo el día.']; } },
    ] },
  kerem_ceset: { ik:'🕯️', baslik:['Kayaların arasında','Among the rocks', 'Entre las rocas'],
    metin:()=>{ S.kerem.durum = 'oldu'; S.g.mor = kis(S.g.mor - 25); gunlukYaz('Koyda onu buldum. Geç kalmıştım. Cebinde Çeşme\'den bir mektup vardı. Adı Kerem\'miş.','I found him in the cove. I was too late. In his pocket was a letter from Çeşme. His name was Kerem.', 'Lo encontré en la cala. Llegué tarde. En el bolsillo llevaba una carta de Çeşme. Se llamaba Kerem.'); return ['Koyda, kayaların arasında onu buldun. Genç bir delikanlı. Cebinde ıslak bir mektup: “Oğlum Kerem, Çeşme\'de seni bekliyoruz.”<br><br>Geç kalmıştın. {KAYIP} yine aklına geldi.','In the cove, among the rocks, you find him. A young man. In his pocket, a wet letter: “Kerem, my son, we are waiting for you in Çeşme.”<br><br>You were too late. You thought of {KAYIP} again.', 'En la cala, entre las rocas, lo encuentras. Un joven. En el bolsillo, una carta mojada: “Kerem, hijo mío, te esperamos en Çeşme.”<br><br>Llegaste tarde. Volviste a pensar en {KAYIP}.']; },
    secenek:()=>[{ ad:['Onu göm','Bury him', 'Enterrarlo'], fn:()=>{ ilerle(90); S.g.en = kis(S.g.en - 10); return ['Onu zeytinliğin yanına gömdün. Mezarına bir taş koydun.','You bury him beside the olive grove and set a stone on the grave.', 'Lo entierras junto al olivar y pones una piedra sobre la tumba.']; } }] },

  // --- Rıza
  riza1: { ik:'🚤', baslik:['Rıza','Rıza'],
    metin:()=>['Sabaha karşı koya bir motor demirlemiş. Güverteden kalın bıyıklı bir adam sesleniyor: “Fenerci! Korkma. Ben Rıza. Haydut değilim, sadece vergiyi sevmeyen bir tüccarım.” Göz kırpıyor. “Ne lazım sana?”','Before dawn a motorboat anchored in the cove. A man with a thick moustache calls from the deck: “Keeper! Don\'t be afraid. I\'m Rıza. Not a pirate, just a trader who dislikes taxes.” He winks. “What do you need?”', 'Antes del amanecer una lancha fondeó en la cala. Un hombre de bigote espeso grita desde cubierta: “¡Farero! No tengas miedo. Soy Rıza. No soy un pirata, solo un comerciante al que no le gustan los impuestos.” Guiña un ojo. “¿Qué necesitas?”'],
    secenek:()=>[
      { ad:['İnci ya da kristal ver → gaz yağı + kibrit','Give a pearl or crystal → kerosene + matches', 'Dar una perla o un cristal → queroseno + cerillas'], kosul:var_('inci') || var_('kristal'), neden:['Verecek değerli bir şeyin yok.','You have nothing of value to give.', 'No tienes nada de valor que dar.'],
        fn:()=>{ ekle(var_('inci') ? 'inci' : 'kristal', -1); ekle('gaz'); ekle('kibrit', 4); S.riza.asama = 1; S.riza.gun = S.gun; return ['“Hah! Güzel mal.” Bir bidon gaz yağı ve dört kibrit aldın.','“Ha! Fine goods.” You get a can of kerosene and four matches.', '“¡Ja! Buena mercancía.” Recibes una lata de queroseno y cuatro cerillas.']; } },
      { ad:['{ES_DAT} bir mektup götürmesini iste','Ask him to carry a letter to {ES_DAT}', 'Pedirle que lleve una carta a {ES_DAT}'], fn:()=>{ S.riza.asama = 1; S.riza.gun = S.gun; S.riza.borc = true; S.puan += 3; gunlukYaz('Rıza adında bir kaçakçı {ES_DAT} mektubumu götürecek. “Postacı değilim, bir iyilik borçlusun” dedi.','A smuggler named Rıza will take my letter to {ES_DAT}. “I\'m no postman; you owe me a favour,” he said.', 'Un contrabandista llamado Rıza llevará mi carta a {ES_DAT}. “No soy cartero; me debes un favor”, dijo.'); return ['“Postacı değilim ama… peki. Bir iyilik borçlusun fenerci.” Mektubunu cebine koydu.','“I\'m no postman, but… fine. You owe me a favour, keeper.” He pockets your letter.', '“No soy cartero, pero… vale. Me debes un favor, farero.” Se guarda tu carta.']; } },
      { ad:['Uzak dur','Keep away', 'Mantenerse lejos'], fn:()=>{ S.riza.asama = 1; S.riza.gun = S.gun; return ['Rıza omuz silkti: “Nasıl istersen. Yine uğrarım.”','Rıza shrugs. “As you like. I\'ll come by again.”', 'Rıza se encoge de hombros. “Como quieras. Volveré a pasar.”']; } },
    ] },
  riza2: { ik:'🚤', baslik:['Rıza\'nın teklifi','Rıza\'s offer', 'La oferta de Rıza'],
    metin:()=>[`Rıza yine geldi, bu kez gülmüyor. “Bak fenerci. Bu gece adanın batısından bir teknem geçecek. Yükünü sorma. Senin ışığın onları kıyı emniyetine gösterir. Bu gece feneri yakmayacaksın.” Güverteye iki bidon gaz ve iki konserve koyuyor. “Hepsi senin. Şimdi.”${S.riza.borc ? '<br><br>“Unutma, bana bir iyilik borçlusun.”' : ''}`,
      `Rıza is back, and not smiling. “Listen, keeper. Tonight a boat of mine passes west of the island. Don't ask about the cargo. Your light would show them to the coast guard. Tonight you won't light the lamp.” He sets two cans of kerosene and two tins on the deck. “All yours. Now.”${S.riza.borc ? '<br><br>“Remember, you owe me a favour.”' : ''}`, `Rıza ha vuelto, y no sonríe. “Escucha, farero. Esta noche un barco mío pasa al oeste de la isla. No preguntes por la carga. Tu luz los delataría ante los guardacostas. Esta noche no encenderás la lámpara.” Deja dos latas de queroseno y dos conservas en cubierta. “Todo tuyo. Ahora.”${S.riza.borc ? '<br><br>“Recuerda que me debes un favor.”' : ''}`],
    secenek:()=>[
      { ad:['Kabul et (bu gece fener sönük kalacak)','Accept (the lamp stays dark tonight)', 'Aceptar (la lámpara queda apagada esta noche)'], fn:()=>{ ekle('gaz', 2); ekle('konserve', 2); S.riza.asama = 2; S.riza.geceGun = S.gun; vicdan(-1); S.lamba.acik = false; return ['Bidonları aldın. Rıza başıyla selam verdi: “Akıllı adamsın.” Bu gece feneri yakmamalısın.','You take the cans. Rıza nods: “You\'re a sensible man.” Tonight you must not light the lamp.', 'Coges las latas. Rıza asiente: “Eres un hombre sensato.” Esta noche no debes encender la lámpara.']; } },
      { ad:['Reddet','Refuse', 'Negarse'], fn:()=>{ S.riza.asama = 4; S.riza.kizgin = true; S.riza.gun = S.gun; vicdan(1); return ['“Bu ışık kimseye satılık değil.” Rıza tükürdü: “Pişman olacaksın fenerci.”','“This light isn\'t for sale.” Rıza spits: “You\'ll regret it, keeper.”', '“Esta luz no está en venta.” Rıza escupe: “Te arrepentirás, farero.”']; } },
    ] },
  riza_sonuc: { ik:'🌑', baslik:['O gece','That night', 'Esa noche'],
    metin:()=>{
      if (!S.riza.geceYandi) { S.riza.asama = 3; S.riza.yapti = true; vicdan(-4); S.g.mor = kis(S.g.mor - 30);
        gunlukYaz('Fener karanlıktı. Gece kayalıklardan bir çığlık geldi. Sabah koyda bir balıkçı sandalının parçalarını buldum. Rıza\'nın teknesi değil. Bir balıkçının.','The tower was dark. In the night a scream came from the rocks. In the morning I found pieces of a fishing boat in the cove. Not Rıza\'s. A fisherman\'s.', 'La torre estaba a oscuras. Por la noche llegó un grito desde las rocas. Por la mañana encontré restos de un pesquero en la cala. No era de Rıza. Era de un pescador.');
        return ['Fener karanlıktı. Gece yarısı batı kayalıklarından boğuk bir motor sesi, sonra bir çığlık geldi.<br><br>Sabah koyda bir balıkçı sandalının parçaları vardı. Kıçında solmuş harflerle bir ad: <b>NAZLI</b>. Rıza\'nın teknesi değil. Bir balıkçının.<br><br>Işık olsaydı kayaları görecekti.','The tower was dark. At midnight, the muffled sound of an engine from the western rocks, then a scream.<br><br>In the morning there were pieces of a fishing boat in the cove. On the stern, in faded letters: <b>NAZLI</b>. Not Rıza\'s boat. A fisherman\'s.<br><br>With the light, he would have seen the rocks.', 'La torre estaba a oscuras. A medianoche, el ruido sordo de un motor desde las rocas del oeste y luego un grito.<br><br>Por la mañana había restos de un pesquero en la cala. En la popa, con letras desvaídas: <b>NAZLI</b>. No era el barco de Rıza. Era de un pescador.<br><br>Con la luz, habría visto las rocas.']; }
      S.riza.asama = 4; S.riza.kizgin = true; vicdan(2);
      return ['Sözünü tutmadın: gece fener yandı. Sabah Rıza\'nın motoru uzaktan geçti. El sallamadı.<br><br>Pişman değilsin.','You broke your word: the lamp burned all night. In the morning Rıza\'s boat passed far off. He didn\'t wave.<br><br>You don\'t regret it.', 'Rompiste tu palabra: la lámpara ardió toda la noche. Por la mañana el barco de Rıza pasó a lo lejos. No saludó.<br><br>No te arrepientes.']; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },
  riza3: { ik:'🚤', baslik:['Rıza son kez','Rıza, one last time', 'Rıza, por última vez'],
    metin:()=> S.riza.yapti
      ? ['Rıza son kez geldi. Sesi neredeyse yumuşak: “Fenerci, bu adada işin bitti. O balıkçıyı düşünüp duruyorsun, biliyorum. Gel, seni Midilli\'ye götüreyim. Oradan istediğin yere. Kimse bir şey sormaz.”','Rıza comes one last time. His voice is almost gentle: “Keeper, you\'re done on this island. You keep thinking about that fisherman, I know. Come, I\'ll take you to Lesbos. Anywhere from there. No one will ask.”', 'Rıza viene por última vez. Su voz es casi amable: “Farero, estás acabado en esta isla. No dejas de pensar en aquel pescador, lo sé. Ven, te llevaré a Lesbos. Desde allí, a donde quieras. Nadie preguntará.”']
      : ['Gece Rıza\'nın adamları koya çıkmış. Sabah fener deposunun kapısı kırık bulundu. Uzakta motor sesi.','In the night Rıza\'s men landed in the cove. In the morning the lighthouse store door is broken. An engine fades in the distance.', 'Por la noche los hombres de Rıza desembarcaron en la cala. Por la mañana la puerta del almacén del faro está rota. Un motor se aleja a lo lejos.'],
    secenek:()=> S.riza.yapti ? [
      { ad:['Git. Feneri karanlık bırak','Go. Leave the lighthouse dark', 'Irse. Dejar el faro a oscuras'], fn:()=>{ bitir('karanlik'); } },
      { ad:['Kal. Bu ışığın borcunu ödeyeceğim','Stay. I\'ll pay this light\'s debt', 'Quedarse. Pagaré la deuda de esta luz'], fn:()=>{ S.riza.asama = 5; vicdan(2); gunlukYaz('Rıza\'ya hayır dedim. Nazlı\'nın borcunu her gece ışıkla ödeyeceğim.','I said no to Rıza. I\'ll pay Nazlı\'s debt with the light every night.', 'Le dije que no a Rıza. Pagaré la deuda del Nazlı con la luz cada noche.'); return ['Rıza başını salladı, motoru çalıştırdı. Bir daha gelmedi.','Rıza nods, starts the engine. He never came back.', 'Rıza asiente y arranca el motor. Nunca volvió.']; } },
    ] : [
      { ad:['Peşlerinden koş','Run after them', 'Correr tras ellos'], fn:()=>{ S.riza.asama = 5; ilerle(30); S.g.en = kis(S.g.en - 10);
          if (sans(.5)) { return ['Kıyıda bir çuval düşürmüşler: bir bidon gaz yağını geri aldın.','They dropped a sack on the shore: you get a can of kerosene back.', 'Dejaron caer un saco en la orilla: recuperas una lata de queroseno.']; }
          ekle(var_('gaz') ? 'gaz' : 'kibrit', -1); S.durum.kesik = S.durum.kesik || { bas:S.dk }; return ['Kayalarda kaydın, elini kestin. Motor çoktan gitmişti. Bir bidon yakıtını almışlar.','You slip on the rocks and cut your hand. The boat is long gone. They took a can of your fuel.', 'Resbalas en las rocas y te cortas la mano. El barco ya está lejos. Se llevaron una lata de tu combustible.']; } },
      { ad:['Bırak gitsinler','Let them go', 'Dejarlos ir'], fn:()=>{ S.riza.asama = 5; const y = var_('gaz') ? 'gaz' : var_('yag') ? 'yag' : 'kibrit'; ekle(y, -1); return ['Deponu saydın: bir yakıtın eksik. Ama ışık hâlâ senin.','You count your stores: some fuel is missing. But the light is still yours.', 'Cuentas tus provisiones: falta algo de combustible. Pero la luz sigue siendo tuya.']; } },
    ] },

  // --- Kurtarma: final kararı
  kurtarma: { ik:'🚢', baslik:['Ufukta bir gemi','A ship on the horizon', 'Un barco en el horizonte'],
    metin:()=>{
      const tur = S.kurtarmaTur;
      const giris = tur === 'telsiz' ? ['Sabah İzmir\'den gelen kurtarma gemisi koyun ağzına demirledi. Leyla haber vermişti.','In the morning the rescue ship from İzmir anchors at the cove mouth. Leyla had sent word.', 'Por la mañana el barco de rescate de Esmirna fondea a la entrada de la cala. Leyla había avisado.']
        : tur === 'erzak' ? ['Sabah erzak gemisi nihayet koya girdi. Kaptan seni görünce şapkasını çıkardı: “Yaşıyor musun? Allah\'ım!”','In the morning the supply ship finally sails into the cove. The captain takes off his cap: “You\'re alive? Good God!”', 'Por la mañana el barco de provisiones por fin entra en la cala. El capitán se quita la gorra: “¿Estás vivo? ¡Santo Dios!”']
        : ['Sabah bir gemi doğruca koya yöneldi. Fenerin ışığı bütün Ege\'de konuşuluyormuş: Kaptan seni almaya kendi gelmiş.','In the morning a ship heads straight for the cove. Your light is the talk of the Aegean: the captain came to fetch you himself.', 'Por la mañana un barco pone rumbo directo a la cala. Tu luz es la comidilla del Egeo: el capitán ha venido a buscarte en persona.'];
      const kerem = S.kerem && S.kerem.durum === 'iyi' ? [' Kerem iskelede seni bekliyor, gözleri dolu.',' Kerem waits on the jetty, eyes wet.', ' Kerem espera en el muelle, con los ojos húmedos.'] : ['',''];
      return [giris[0] + kerem[0] + '<br><br>Sandal kıyıya yanaştı. Bir adım daha atarsan eve dönüyorsun. Arkanda fener duruyor.', giris[1] + kerem[1] + '<br><br>The boat touches the shore. One more step and you\'re going home. Behind you stands the lighthouse.', (giris[2] ?? giris[1]) + (kerem[2] ?? kerem[1]) + '<br><br>El bote toca la orilla. Un paso más y vuelves a casa. A tu espalda se alza el faro.'];
    },
    secenek:()=>[
      { ad:['Gemiye bin, eve dön','Board the ship and go home', 'Subir al barco y volver a casa'], fn:()=>{ bitir('eve'); } },
      ...(S.yannis && S.yannis.asama >= 4 ? [{ ad:['Feneri Yannis\'e bırak','Leave the light to Yannis', 'Dejar la luz a Yannis'], fn:()=>{ bitir('yannis'); } }] : []),
      { ad:['Kal. Fener bekçisiz kalamaz','Stay. The light needs a keeper', 'Quedarse. La luz necesita un farero'], kosul:!!S.nikosSon, neden:['Bu adayla bağın henüz o kadar derin değil.','Your bond with this island isn\'t that deep yet.', 'Tu vínculo con esta isla aún no es tan profundo.'],
        fn:()=>{ bitir(S.kerem && S.kerem.gercek && S.vicdan >= 5 ? 'elif' : 'bekci'); } },
    ] },
};

// Sabah hangi olayın çıkacağına karar verir
function olaySec() {
  const ms = mevsimId(), g = S.gun;
  const sise = S.siseler.findIndex(d => d <= g);
  if (sise >= 0) { S.siseler.splice(sise, 1); return 'sise_cevap'; }
  if (S.riza.asama === 2 && S.riza.geceGun === g - 1) return 'riza_sonuc';
  if (!S.kerem && S.dunFirt && (ms === 'kis' || g >= 26)) return 'kerem';
  if (S.kerem && S.kerem.durum === 'terk' && g >= S.kerem.gun + 2) return 'kerem_ceset';
  for (const f of EK_OLAYLAR) { const r = f(); if (r) return r; }
  { const d = dunyaOlay(); if (d) return d; }
  if (S.riza.asama === 0 && g >= 7 && ms !== 'kis' && sans(.35)) return 'riza1';
  if (S.riza.asama === 1 && g >= S.riza.gun + 8 && sans(.4)) return 'riza2';
  if ((S.riza.asama === 3 || (S.riza.asama === 4 && S.riza.kizgin)) && g >= S.riza.gun + 12 && sans(.35)) return 'riza3';
  if (!sans(.22)) return null;
  const havuz = [['yunus',3],['balikSurusu',2],['kuslar', ms === 'ilkbahar' || ms === 'sonbahar' ? 2 : 0], ['balikci', ms === 'kis' ? 0 : 1.5], ['fok', S.fok ? 0 : (ms === 'kis' ? 2 : .8)]].filter(x => x[1] > 0);
  return sec(havuz);
}

let AKTIF_OLAY = null;
function olayGoster() {
  const id = S.olay; S.olay = null;
  const o = OLAYLAR[id]; if (!o) return;
  AKTIF_OLAY = { id, sec:o.secenek() };
  const m = o.metin();
  const btn = AKTIF_OLAY.sec.map((s, i) => {
    const ok = s.kosul === undefined || s.kosul;
    return `<button class="eylem${i === 0 ? ' ana' : ''}" ${ok ? '' : 'disabled'} onclick="olaySecim(${i})"><span>${N(s.ad)}</span></button>${ok ? '' : `<div class="uyari">${N(s.neden)}</div>`}`;
  }).join('');
  sirayaAl(`<h3><span>${o.ik}</span>${N(o.baslik)}</h3><div class="aciklama mektup">${N(m)}</div>${btn}`, true);
  sesEfekt('olay');
}
function olaySecim(i) {
  const s = AKTIF_OLAY && AKTIF_OLAY.sec[i]; if (!s) return;
  AKTIF_OLAY = null;
  kapat();
  if (s.fn) { const r = s.fn(); if (S.bitti) return; if (r) { S.son = r; sirayaAl(`<div class="aciklama mektup">${N(r)}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`); } }
  if (S.olay) olayGoster();
  gorevKontrol(); basarimKontrol(); ciz(); kaydet();
}

// ================================================================ KEREM
function keremSabah() {
  const k = S.kerem; if (!k) return null;
  if (k.durum === 'yarali' || k.durum === 'ates') {
    k.tok -= 30;
    if (k.tok <= 0) { k.tok = 0; if (k.durum === 'yarali') { k.durum = 'ates'; k.atesGun = S.gun; } }
  }
  if (k.durum === 'yarali') {
    if (k.sarili && S.gun - k.sariliGun >= 2 && k.tok > 0) { k.durum = 'iyi'; gunlukYaz('Kerem bugün ayağa kalktı! Topallayarak fenerin merdivenini çıktı, denize baktı ve güldü.','Kerem stood up today! He limped up the tower stairs, looked at the sea and laughed.', '¡Kerem se ha levantado hoy! Subió cojeando las escaleras de la torre, miró el mar y se rio.'); return ['Kerem ayağa kalktı!','Kerem is on his feet!', '¡Kerem está en pie!']; }
    if (!k.sarili && S.gun - k.gun >= 2) { k.durum = 'ates'; k.atesGun = S.gun; return ['Kerem\'in yarası iltihaplandı, ateşler içinde!','Kerem\'s wound is infected; he\'s burning with fever!', 'La herida de Kerem se ha infectado; ¡arde de fiebre!']; }
  } else if (k.durum === 'ates') {
    if (S.gun - k.atesGun >= 3) { k.durum = 'oldu'; vicdan(-1); S.g.mor = kis(S.g.mor - 30); gunlukYaz('Kerem bu sabah sessizce gitti. Elimden geleni yaptım mı? Bilmiyorum.','Kerem slipped away quietly this morning. Did I do everything I could? I don\'t know.', 'Kerem se fue en silencio esta mañana. ¿Hice todo lo que pude? No lo sé.'); return ['Kerem ateşe yenik düştü. 🕯️','Kerem lost his fight with the fever. 🕯️', 'Kerem perdió su lucha contra la fiebre. 🕯️']; }
  } else if (k.durum === 'iyi' && sans(.75)) {
    const hediye = sec([['odun',3],['balik',3],['midye',2],['cakil',1]].concat(M().zeytin ? [['zeytin',2]] : []));
    const n = hediye === 'odun' ? 2 : hediye === 'midye' ? 2 : hediye === 'zeytin' ? 4 : 1;
    const t = bulguYaz(Array(n).fill(hediye));
    return [`Kerem sabah erkenden ${t} getirdi.`, `Kerem brought ${t} early this morning.`, `Kerem trajo ${t} esta mañana temprano.`];
  }
  return null;
}
function keremEylemleri(e) {
  const k = S.kerem, h = saat();
  const yemekler = ['corba','pbalik','pahtapot','pmidye','pyumurta','kurubalik','konserve','zeytin'].filter(id => var_(id));
  if (k.durum === 'yarali' || k.durum === 'ates') {
    e.push({ bilgi:L(`Durumu: ${k.durum === 'ates' ? '🤒 Ateşler içinde' : '🩹 Yaralı'} · Tokluğu: ${Math.round(k.tok)}${k.sarili ? ' · Yarası sarılı' : ' · Yarası açık!'}`, `Condition: ${k.durum === 'ates' ? '🤒 Feverish' : '🩹 Injured'} · Food: ${Math.round(k.tok)}${k.sarili ? ' · Wound dressed' : ' · Wound open!'}`, `Estado: ${k.durum === 'ates' ? '🤒 Con fiebre' : '🩹 Herido'} · Comida: ${Math.round(k.tok)}${k.sarili ? ' · Herida vendada' : ' · ¡Herida abierta!'}`) });
    if (k.durum === 'yarali' && !k.sarili) {
      const sivi = var_('tsu') ? 'tsu' : var_('tuzlu') ? 'tuzlu' : null;
      e.push({ ad:L('Yarasını temizle ve sar','Clean and dress his wound', 'Limpiar y vendar su herida'), dk:30, en:2, ana:true, kosul: var_('bez') && !!sivi, neden:L('Temiz bez ve su gerekli.','You need a clean rag and water.', 'Necesitas un trapo limpio y agua.'),
        fn:()=>{ ekle('bez',-1); ekle(sivi,-1); ekle('sise'); k.sarili = true; k.sariliGun = S.gun; beceri('sifa', 2); return tr2('Yarasını sardın. Kerem dişlerini sıktı, sonra “Sağ ol Usta” dedi.','You dress his wound. Kerem grits his teeth, then says “Thank you, Master.”', 'Le vendas la herida. Kerem aprieta los dientes y luego dice: “Gracias, Maestro.”'); } });
    }
    if (k.durum === 'ates') e.push({ ad:L('İlaç ver','Give medicine', 'Darle medicina'), dk:15, en:0, ana:true, kosul:var_('ilac'), neden:L('İlaç kutusu gerekli. Batık gemide olabilir.','You need a medicine box. Try the wreck.', 'Necesitas una caja de medicinas. Prueba en el naufragio.'),
      fn:()=>{ ekle('ilac',-1); k.durum = 'yarali'; k.sarili = true; k.sariliGun = S.gun; beceri('sifa', 2); return tr2('İlacı içirdin. Ateşi düşmeye başladı.','You get the medicine down him. The fever starts to drop.', 'Le haces tragar la medicina. La fiebre empieza a bajar.'); } });
    if (k.durum === 'ates' && (var_('cayA') || var_('cayK'))) e.push({ ad:L('Çay içir','Give him tea', 'Darle té'), dk:15, en:0, fn:()=>{ ekle(var_('cayA') ? 'cayA' : 'cayK', -1); ekle('sise'); k.atesGun += 1; return tr2('Sıcak çay biraz rahatlattı. Ona zaman kazandırdın.','The hot tea eases him a little. You\'ve bought him time.', 'El té caliente lo alivia un poco. Le has ganado tiempo.'); } });
    e.push({ ad:L('Yemek ver','Give him food', 'Darle de comer') + (yemekler.length ? ` (${N(K[yemekler[0]].ad)})` : ''), dk:10, en:0, kosul:yemekler.length > 0, neden:L('Verecek yiyeceğin yok.','You have no food to give.', 'No tienes comida que darle.'),
      fn:()=>{ const y = yemekler[0]; ekle(y, -1); k.tok = Math.min(100, k.tok + (K[y].yemek.tok || 10) + 10); return tr2('Kerem iştahla yedi.','Kerem eats hungrily.', 'Kerem come con hambre.'); } });
  } else if (k.durum === 'iyi') {
    e.push({ bilgi:L('Kerem ayakta. Her sabah sana bir şeyler topluyor, akşamları feneri o da yakabiliyor.','Kerem is on his feet. Every morning he gathers something for you, and he can light the lamp in the evening.', 'Kerem está en pie. Cada mañana te recoge algo y por la tarde puede encender la lámpara.') });
    const bugun = k.sohbetGun === S.gun;
    e.push({ ad:L('Kerem ile konuş','Talk with Kerem', 'Hablar con Kerem'), dk:30, en:0, ana:true, kosul:(h >= 17 || h < 6) && !bugun, neden: bugun ? L('Bugün yeterince konuştunuz.','You\'ve talked enough today.', 'Ya habéis hablado bastante hoy.') : L('Akşam ocak başında konuşursunuz.','You talk by the hearth in the evening.', 'Habláis junto al hogar por la tarde.'),
      fn:()=>{ k.sohbetGun = S.gun; S.g.mor = kis(S.g.mor + 6);
        let m;
        const KS = KEREM_K[S.karakter || 'halil'];
        if (k.sohbet < KS.length) {
          m = KS[k.sohbet]; k.sohbet++;
          if (k.sohbet === 4) { k.gercek = true; k.gercekGun = S.gun; vicdan(2); S.g.mor = kis(S.g.mor + 25); S.huzur = true;
            const gg = GERCEK_GUNLUK[S.karakter || 'halil']; gunlukYaz(gg[0], gg[1], gg[2]); }
        } else m = KEREM_GECE[rnd(0, KEREM_GECE.length - 1)];
        sirayaAl(`<h3><span>🧑</span>Kerem</h3><div class="aciklama mektup">${N(m)}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`);
        return tr2('Kerem ile ocak başında konuştunuz.','You talk with Kerem by the hearth.', 'Hablas con Kerem junto al hogar.'); } });
  }
}

// ================================================================ TELSİZ VE LEYLA
function telsizEylemleri(e) {
  const parca = [['kristal',['Kristal','Crystal', 'Cristal']],['bakirtel',['Bakır tel','Copper wire', 'Alambre de cobre']],['pil',['Akü','Battery', 'Batería']],['anten',['Anten','Antenna', 'Antena']]];
  if (S.antenKesik) { e.push({ ad:L('Kesilen anteni yenile','Replace the cut antenna', 'Cambiar la antena cortada'), dk:45, en:3, ana:true, kosul:var_('anten'), neden:L('Anten gerekli (Üret).','You need an antenna (Craft).', 'Necesitas una antena (Fabricar).'), fn:()=>{ ekle('anten', -1); S.antenKesik = false; return tr2('Yeni anteni bağladın. Telsiz yeniden çalışıyor.','You rig the new antenna. The radio works again.', 'Montas la antena nueva. La radio vuelve a funcionar.'); } }); return; }
  const h = saat(), uygun = h >= (S.tepeAnten ? 18 : 20);
  if (!S.telsiz) {
    e.push({ bilgi: L('Onarım için: ','To repair: ', 'Para repararla:') + parca.map(([id, ad]) => `${var_(id) ? '✅' : '⬜'} ${N(ad)}`).join(' · ') });
    e.push({ ad:L('Telsizi onar','Repair the radio', 'Reparar la radio'), dk:zSure(120), en:6, ana:true, kosul: parca.every(([id]) => var_(id)), neden:L('Eksik parçalar var. Kristal mağarada, bakır tel kadırgada ya da gemide, akü Nikos\'un sandığında; anteni Üret\'ten yap.','Parts missing. Crystal in the cave, copper wire at the galley or wreck, battery in Nikos\'s chest; make the antenna under Craft.', 'Faltan piezas. Cristal en la cueva, alambre de cobre en la galera o el naufragio, batería en el baúl de Nikos; la antena se hace en Fabricar.'),
      fn:()=>{ parca.forEach(([id]) => ekle(id, -1)); S.telsiz = true; beceri('zanaat', 4); gunlukYaz('Telsizi onardım! Lambası titreyerek yandı.','I repaired the radio! Its light flickered on.', '¡Reparé la radio! Su luz parpadeó y se encendió.'); return tr2('Telsizin lambası titreyerek yandı! 📻 Akşam 20:00–24:00 arası çağrı yapabilirsin.','The radio\'s light flickers on! 📻 You can call between 20:00 and midnight.', '¡La luz de la radio parpadea y se enciende! 📻 Puedes llamar entre las 20:00 y la medianoche.'); } });
    return;
  }
  if (!S.leyla.ulasti) {
    e.push({ bilgi:L('Akü zayıf: çağrı sadece akşam 20:00–24:00 arası. Açık havada daha kolay ulaşır.','The battery is weak: calls only work 20:00–midnight. Easier in clear weather.', 'La batería está débil: las llamadas solo funcionan de 20:00 a medianoche. Es más fácil con tiempo despejado.') });
    e.push({ ad:L('İzmir\'i çağır','Call İzmir', 'Llamar a Esmirna'), dk:30, en:1, ana:true, kosul:uygun, neden:L('Gündüz parazit çok. Akşam 20:00\'den sonra dene.','Too much interference by day. Try after 20:00.', 'Demasiadas interferencias de día. Prueba después de las 20:00.'),
      fn:()=>{ const sansi = (S.geceHava === 'firtina' ? .05 : .22) + sev('zanaat') * .03 + (S.tepeAnten ? .25 : 0);
        if (sans(sansi)) { S.leyla.ulasti = true; S.leyla.no = 1; S.leyla.gun = S.gun; S.leyla.kurtarmaGunu = S.gun + (mevsimId() === 'kis' ? 6 : 3); S.g.mor = kis(S.g.mor + 30);
          gunlukYaz('Telsizden bir ses cevap verdi! İzmir Liman Telsizi, Leyla. Kurtarma gemisi yola çıkacak.','A voice answered on the radio! İzmir Harbour Radio, Leyla. A rescue ship will sail.', '¡Una voz respondió por radio! Radio Puerto de Esmirna, Leyla. Zarpará un barco de rescate.');
          sirayaAl(`<h3><span>📻</span>Leyla</h3><div class="aciklama mektup">${N(LEYLA[0])}</div><div class="ipucu iyi">${L(`Kurtarma gemisi ${S.leyla.kurtarmaGunu}. günde gelecek.`, `The rescue ship will arrive on day ${S.leyla.kurtarmaGunu}.`, `El barco de rescate llegará el día ${S.leyla.kurtarmaGunu}.`)}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`);
          return tr2('İzmir cevap verdi!','İzmir answered!', '¡Esmirna respondió!'); }
        return sans(.5) ? tr2('Sadece cızırtı… Yarın akşam yine dene.','Only static… try again tomorrow night.', 'Solo estática… vuelve a intentarlo mañana por la noche.') : tr2('Uzaktan bir balıkçı teknesinin konuşmasını yakaladın ama sesin ulaşmadı.','You catch a fishing boat\'s chatter, but your voice doesn\'t carry.', 'Captas la charla de un pesquero, pero tu voz no llega.'); } });
    return;
  }
  yakinMektupEylemi(e);
  aileVeDostEylemi(e);
  e.push({ bilgi:L(`Kurtarma gemisi ${S.leyla.kurtarmaGunu}. günde gelecek (${Math.max(0, S.leyla.kurtarmaGunu - S.gun)} gün).`, `The rescue ship arrives on day ${S.leyla.kurtarmaGunu} (${Math.max(0, S.leyla.kurtarmaGunu - S.gun)} days).`, `El barco de rescate llega el día ${S.leyla.kurtarmaGunu} (${Math.max(0, S.leyla.kurtarmaGunu - S.gun)} días).`) });
  const bugun = S.leyla.konustuGun === S.gun;
  e.push({ ad:L('Leyla ile konuş','Talk with Leyla', 'Hablar con Leyla'), dk:20, en:0, ana:true, kosul:uygun && !bugun, neden: bugun ? L('Bu gece konuştunuz.','You\'ve talked tonight.', 'Ya habéis hablado esta noche.') : L('Akşam 20:00\'den sonra.','After 20:00.', 'Después de las 20:00.'),
    fn:()=>{ S.leyla.konustuGun = S.gun; S.g.mor = kis(S.g.mor + 8);
      let m = S.leyla.no < LEYLA.length ? LEYLA[S.leyla.no++] : ['“Dayan {HITAP}. Gemi yolda.”','“Hold on, {HITAP}. The ship is on its way.”', '“Aguanta, {HITAP}. El barco está en camino.”'];
      if (S.riza.yapti && S.leyla.no >= 4 && !S.leyla.nazli && (S.leyla.nazli = true)) m = [m[0] + '<br><br>“Bir de… Geçen ay Ayvalıklı iki balıkçı kayboldu, Nazlı adlı sandalla. Kumcuk açıklarında. Bir şey gördün mü?”', m[1] + '<br><br>“One more thing… last month two fishermen from Ayvalık went missing in a boat called Nazlı. Off Kumcuk. Did you see anything?”', (m[2] ?? m[1]) + '<br><br>“Una cosa más… el mes pasado desaparecieron dos pescadores de Ayvalık en una barca llamada Nazlı. Frente a Kumcuk. ¿Viste algo?”'];
      const ifadeBtn = S.leyla.no >= 3 && S.kerem && S.kerem.gercek && !S.leyla.ifade ? `<button class="eylem ana" onclick="ifadeVer()"><span>${L('Kerem\'in anlattıklarını savcılığa aktar','Pass Kerem\'s story to the prosecutor', 'Pasar la historia de Kerem al fiscal')}</span></button>` : '';
      sirayaAl(`<h3><span>📻</span>Leyla</h3><div class="aciklama mektup">${N(m)}</div>${ifadeBtn}<button class="kapat" onclick="kapat()">${L('Kapat','Close', 'Cerrar')}</button>`);
      return tr2('Leyla ile konuştun.','You talk with Leyla.', 'Hablas con Leyla.'); } });
}
function ifadeVer() {
  S.leyla.ifade = true; vicdan(2); S.g.mor = kis(S.g.mor + 15);
  gunlukYaz('Telsizden Kerem\'in anlattıklarını savcılığa aktardım. Kerem de mikrofona eğildi ve adını söyledi. Sabri Bey artık saklanamaz.','Over the radio I passed Kerem\'s story to the prosecutor. Kerem leaned to the microphone and gave his name. Sabri Bey can\'t hide anymore.', 'Por radio pasé la historia de Kerem al fiscal. Kerem se acercó al micrófono y dio su nombre. Sabri Bey ya no puede esconderse.');
  kapat();
  sirayaAl(`<h3><span>⚖️</span>${L('İfade','Testimony', 'Testimonio')}</h3><div class="aciklama mektup">${N(IFADE_METIN[S.karakter || 'halil'])} ${L('Leyla bir süre sustu. Sonra: “Hepsini yazdım. Savcıya bu gece ulaştıracağım.”','Leyla was quiet for a moment. Then: “I wrote it all down. The prosecutor will have it tonight.”', 'Leyla guardó silencio un momento. Luego: “Lo he anotado todo. El fiscal lo tendrá esta noche.”')}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`);
  ciz(); kaydet();
}

// ================================================================ SONLAR
function bitir(son) {
  S.bitti = true; kayitSil();
  if (!AYAR.sonlar.includes(son)) { AYAR.sonlar.push(son); ayarKaydet(); }
  const kerem = S.kerem && S.kerem.durum === 'iyi', gercek = S.kerem && S.kerem.gercek;
  const ifade = S.leyla.ifade, nazli = S.riza.yapti;
  const sonMetin = SON_METINLERI(son, { kerem, gercek, ifade, nazli });
  const sonD = SONLAR[son];
  $('sonBaslik').innerHTML = `${sonD.ik}<br>${N(sonD.ad)}`;
  const vic = S.vicdan >= 6 ? L('Temiz','Clear', 'Despejado') : S.vicdan >= 2 ? L('Huzurlu','At peace', 'En paz') : S.vicdan >= -1 ? L('Karışık','Troubled', 'Inquieto') : L('Ağır','Heavy', 'Abatido');
  $('sonMetin').innerHTML = N(sonMetin) + `<div class="son-ozet">
    <div>📅 ${S.gun} ${L('gün','days', 'días')} · ${Z().ik} ${N(Z().ad)}</div>
    <div>⚓ ${L('Ün','Renown', 'Fama')}: ${UN(S.puan)} · 🚢 ${S.seyir.length} ${L('gemi gördü ışığını','ships saw your light', 'barcos vieron tu luz')}</div>
    <div>📄 ${L('Nikos\'un sayfaları','Nikos\'s pages', 'Páginas de Nikos')}: ${S.sayfaNo}/5 · 🏗️ ${Object.keys(S.yapi).length}/4</div>
    <div>🕊️ ${L('Vicdan','Conscience', 'Conciencia')}: ${vic}</div>
    <div style="margin-top:8px">${L('Bulunan sonlar','Endings found', 'Finales encontrados')}: ${AYAR.sonlar.length}/${Object.keys(SONLAR).length} — ${Object.entries(SONLAR).map(([id, s]) => AYAR.sonlar.includes(id) ? s.ik : '❔').join(' ')}</div></div>`;
  $('son-ekran').classList.remove('gizli');
  sesEfekt('son');
}

// ================================================================ 0.6 EKLERİ: rehber, bahçe, sal, başarımlar
// ---------------------------------------------------------------- yeni eşya, yapı ve kartlar
Object.assign(K, {
  tohum: { ad:['Tohum paketi','Seed packet', 'Paquete de semillas'], ik:'🌰', acik:['Kâğıda sarılı domates ve fasulye tohumu. Bahçe kurarsan ekebilirsin.','Tomato and bean seeds wrapped in paper. Plant them if you build a garden.', 'Semillas de tomate y judía envueltas en papel. Plántalas si construyes un huerto.'] },
  sebze: { ad:['Sebze','Vegetables', 'Verduras'], ik:'🍅', acik:['Kendi bahçenden domates ve fasulye. Taze ve tatlı.','Tomatoes and beans from your own garden. Fresh and sweet.', 'Tomates y judías de tu propio huerto. Frescos y dulces.'], yemek:{ tok:16, su:4, moral:4 }, bozul:96 },
});
Object.assign(YAPILAR, {
  bahce: { yer:'fener', ist:{ cakil:4, dal:3, tohum:1 }, sure:120, en:12, acik:['Kulenin dibinde, rüzgârdan korunan küçük bir bahçe. Kış dışında ekilir, her gün sulanmalı.','A small garden at the foot of the tower, sheltered from the wind. Plant outside winter; water it daily.', 'Un pequeño huerto al pie de la torre, resguardado del viento. Planta fuera del invierno; riégalo cada día.'] },
  sal:   { yer:'koy', ist:{ odun:10, dal:6, halat:3, kumas:2 }, sure:240, en:22, acik:['Odun ve halattan bir sal, kumaştan bir yelken. Belki de denizi kendin aşarsın.','A raft of wood and rope, with a cloth sail. Perhaps you\'ll cross the sea yourself.', 'Una balsa de madera y cuerda, con una vela de tela. Quizá cruces el mar tú mismo.'] },
});
Object.assign(YERKART, {
  bahce: { ad:['Sebze bahçesi','Vegetable garden', 'Huerto'], ik:'🌱', acik:['Taş duvarla çevrili küçük bir toprak parçası.','A small patch of earth inside a stone wall.', 'Un pequeño trozo de tierra dentro de un muro de piedra.'] },
  sal:   { ad:['Sal','Raft', 'Balsa'], ik:'🛶', acik:['Kumsalda bekleyen salın. Yelkeni rüzgârda dalgalanıyor.','Your raft waits on the sand, its sail flapping in the wind.', 'Tu balsa espera en la arena, con la vela ondeando al viento.'] },
});
SONLAR.sal = { ik:'🛶', ad:["Açık Deniz","The Open Sea", "Mar Abierto"] };

function bahceEylemleri(e) {
  const b = S.bahce || (S.bahce = { ekili:false });
  const kisMi = mevsimId() === 'kis';
  if (!b.ekili) {
    e.push({ bilgi: kisMi ? L('Kışın toprak donuk; ilkbaharı bekle.','The ground is frozen in winter; wait for spring.', 'En invierno la tierra está helada; espera a la primavera.') : L('Toprak hazır. Tohum ekebilirsin.','The soil is ready. You can plant seeds.', 'La tierra está lista. Puedes plantar semillas.') });
    e.push({ ad:L('Tohum ek','Plant seeds', 'Plantar semillas'), dk:45, en:5, ana:true, kosul: var_('tohum') && !kisMi, neden: kisMi ? L('Kışın ekilmez.','Not in winter.', 'En invierno no.') : L('Tohum paketi gerekli (gemide ya da köyde bulunur).','You need a seed packet (from the wreck or the village).', 'Necesitas un paquete de semillas (del naufragio o del pueblo).'),
      fn:()=>{ ekle('tohum', -1); Object.assign(b, { ekili:true, buyume:0, kuru:0, sulandi:S.gun }); beceri('topla', 2); return tr2('Tohumları sıra sıra ektin. Her gün sulamayı unutma.','You sow the seeds in rows. Don\'t forget to water them daily.', 'Siembras las semillas en hileras. No olvides regarlas cada día.'); } });
    return;
  }
  const olgun = b.buyume >= 6;
  e.push({ bilgi: olgun ? L('Bitkiler olgunlaştı! Hasat zamanı.','The plants are ripe! Time to harvest.', '¡Las plantas están maduras! Hora de cosechar.') : L(`Büyüme: ${b.buyume}/6 gün. ${b.sulandi === S.gun ? 'Bugün sulandı.' : 'Bugün sulanmadı!'}${b.kuru ? ' Yapraklar sararıyor.' : ''}`, `Growth: ${b.buyume}/6 days. ${b.sulandi === S.gun ? 'Watered today.' : 'Not watered today!'}${b.kuru ? ' The leaves are yellowing.' : ''}`, `Crecimiento: ${b.buyume}/6 días. ${b.sulandi === S.gun ? 'Regado hoy.' : '¡Hoy sin regar!'}${b.kuru ? ' Las hojas amarillean.' : ''}`) });
  if (olgun) e.push({ ad:L('Hasat et','Harvest', 'Cosechar'), dk:45, en:4, ana:true, fn:()=>{ b.ekili = false; S.ist.hasat = (S.ist.hasat || 0) + 1; const n = 4 + sev('topla'); S.g.mor = kis(S.g.mor + 10); gunlukYaz('İlk hasadımı yaptım. Kendi ektiğim domatesi yerken ağladım mı güldüm mü bilmiyorum.','I made my first harvest. Eating a tomato I grew myself, I didn\'t know whether I was laughing or crying.', 'Hice mi primera cosecha. Comiendo un tomate cultivado por mí, no sabía si reía o lloraba.'); return L('Hasat ettin: ','You harvest: ', 'Cosechas:') + bulguYaz([...Array(n).fill('sebze'), 'tohum']) + '.'; } });
  else e.push({ ad:L('Sula','Water','Regar'), dk:15, en:1, ana:true, kosul: b.sulandi !== S.gun && (var_('tsu') || S.sarnicSu > 0), neden: b.sulandi === S.gun ? L('Bugün suladın.','Already watered today.', 'Ya está regado hoy.') : L('Tatlı su ya da sarnıç suyu gerekli.','You need fresh water or cistern water.', 'Necesitas agua dulce o del aljibe.'),
    fn:()=>{ if (S.sarnicSu > 0) S.sarnicSu--; else { ekle('tsu', -1); ekle('sise'); } b.sulandi = S.gun; b.kuru = 0; return tr2('Bahçeyi suladın. Toprak kokusu yükseldi.','You water the garden. The smell of earth rises.', 'Riegas el huerto. Sube el olor a tierra.'); } });
}
function bahceSabah() {
  const b = S.bahce; if (!b || !b.ekili || b.buyume >= 6) return null;
  const yagdi = S.hava === 'yagmur' || S.dunFirt;
  if (mevsimId() === 'kis') { b.ekili = false; return ['Don bahçeyi yaktı.','Frost killed the garden.', 'La helada mató el huerto.']; }
  if (b.sulandi >= S.gun - 1 || yagdi) { b.buyume++; if (yagdi) b.sulandi = S.gun; return b.buyume >= 6 ? ['Bahçede ilk domatesler kızardı!','The first tomatoes in the garden have turned red!', '¡Los primeros tomates del huerto se han puesto rojos!'] : null; }
  b.kuru++;
  if (b.kuru >= 2) { b.ekili = false; return ['Sulanmayan bahçe kurudu.','The unwatered garden has dried up.', 'El huerto sin regar se ha secado.']; }
  return ['Bahçe susuz kaldı, yapraklar sarardı.','The garden went thirsty; the leaves are yellowing.', 'El huerto pasó sed; las hojas amarillean.'];
}

// ---------------------------------------------------------------- sal ile kaçış
function salEylemleri(e) {
  const yemekSay = Object.keys(S.canta).filter(id => K[id].yemek).reduce((a, id) => a + S.canta[id], 0);
  const mev = mevsimId(), h = saat(), havaIyi = S.hava === 'acik' || S.hava === 'bulutlu';
  const engel = mev === 'kis' || mev === 'sonbahar' ? L('Bu mevsimde denize sal ile açılmak intihar olur. İlkbaharı bekle.','Taking a raft out this season would be suicide. Wait for spring.', 'Salir en balsa en esta estación sería un suicidio. Espera a la primavera.')
    : !havaIyi ? L('Hava bozuk. Açık bir gün bekle.','The weather is bad. Wait for a clear day.', 'Hace mal tiempo. Espera un día despejado.')
    : !(h >= 6 && h < 11) ? L('Yola sabah erken çıkılmalı (06:00–11:00).','You must set out early in the morning (06:00–11:00).', 'Debes salir temprano por la mañana (06:00–11:00).')
    : yemekSay < 4 ? L(`En az 4 yiyecek gerekli (${yemekSay}).`, `You need at least 4 food items (${yemekSay}).`, `Necesitas al menos 4 alimentos (${yemekSay}).`)
    : !var_('tsu', 3) ? L(`En az 3 şişe tatlı su gerekli (${S.canta.tsu || 0}).`, `You need at least 3 bottles of fresh water (${S.canta.tsu || 0}).`, `Necesitas al menos 3 botellas de agua dulce (${S.canta.tsu || 0}).`) : null;
  e.push({ bilgi:L('Sal hazır. Açık denizde üç gün sürebilir. Kumcuk\'u ve feneri geride bırakırsın; dönüş yok.','The raft is ready. The open sea could take three days. You\'ll leave Kumcuk and the lighthouse behind; there\'s no turning back.', 'La balsa está lista. El mar abierto podría llevarte tres días. Dejarás atrás Kumcuk y el faro; no hay vuelta atrás.') + (var_('barometre') ? L(`<br>🧭 Barometre yarın için: ${N(HAVALAR[S.yarin].ad)}`, `<br>🧭 Barometer for tomorrow: ${N(HAVALAR[S.yarin].ad)}`, `<br>🧭 Barómetro para mañana: ${N(HAVALAR[S.yarin].ad)}`) : '') });
  e.push({ ad:L('Denize açıl','Set sail', 'Zarpar'), dk:30, en:5, ana:true, kosul:!engel, neden:engel, fn:()=>{ S.salYol = { risk: S.yarin === 'firtina' ? 3 : S.yarin === 'yagmur' ? 1 : 0, kurek:0 }; S.olay = 'sal1'; return tr2('Salı suya ittin. Fener arkanda küçüldükçe küçüldü.','You push the raft into the water. Behind you the lighthouse grows smaller and smaller.', 'Empujas la balsa al agua. A tu espalda el faro se hace cada vez más pequeño.'); } });
}
Object.assign(OLAYLAR, {
  sal1: { ik:'🌊', baslik:['Açık deniz, ilk gece','Open sea, the first night', 'Mar abierto, la primera noche'],
    metin:()=>['Kumcuk ufukta bir nokta oldu, sonra o da kayboldu. Gece çöktü. Yıldızlar her yanda; akıntı salı batıya itiyor.' + (S.kerem && S.kerem.durum === 'iyi' ? ' Kerem küreğe asılmış, hiç konuşmuyor.' : ''), 'Kumcuk became a dot on the horizon, then vanished. Night fell. Stars everywhere; the current pushes the raft west.' + (S.kerem && S.kerem.durum === 'iyi' ? ' Kerem pulls at the oar without a word.' : ''), 'Kumcuk se convirtió en un punto en el horizonte y luego desapareció. Cayó la noche. Estrellas por todas partes; la corriente empuja la balsa hacia el oeste.' + (S.kerem && S.kerem.durum === 'iyi' ? ' Kerem rema sin decir palabra.' : '')],
    secenek:()=>[
      { ad:['Kutup Yıldızı\'na göre doğuya kürek çek','Row east by the Pole Star', 'Remar hacia el este guiándote por la Estrella Polar'], fn:()=>{ S.salYol.kurek += 2; S.g.en = kis(S.g.en - 25); S.g.su = kis(S.g.su - 15); ekle('tsu', -1); ekle('sise'); S.olay = 'sal2'; return null; } },
      { ad:['Güç topla, akıntıya bırak','Save your strength, drift', 'Ahorrar fuerzas y dejarse llevar'], fn:()=>{ S.salYol.risk += 1; S.g.su = kis(S.g.su - 10); ekle('tsu', -1); ekle('sise'); S.olay = 'sal2'; return null; } },
    ] },
  sal2: { ik:'⛈️', baslik:['İkinci gün','The second day', 'El segundo día'],
    metin:()=> S.salYol.risk >= 2 ? ['Öğleden sonra gökyüzü karardı. Dalgalar salın üstünden aşmaya başladı. Halatlar inliyor.','In the afternoon the sky went black. Waves begin breaking over the raft. The ropes groan.', 'Por la tarde el cielo se pone negro. Las olas empiezan a romper sobre la balsa. Las cuerdas crujen.'] : ['Rüzgâr döndü, deniz kabardı. Uzakta kara bulutlar var; belki geçer, belki gelir.','The wind shifts, the sea rises. Dark clouds in the distance; maybe they\'ll pass, maybe not.', 'El viento cambia y el mar crece. Nubes oscuras a lo lejos; quizá pasen, quizá no.'],
    secenek:()=>[
      { ad:['Yelkeni indir, kendini halatla sala bağla','Drop the sail, lash yourself to the raft', 'Arriar la vela y atarse a la balsa'], fn:()=>{ S.salYol.risk = Math.max(0, S.salYol.risk - 1); S.g.isi = kis(S.g.isi - 20); S.olay = 'sal3'; return null; } },
      { ad:['Yelkene yüklen, fırtınadan kaç','Crowd the sail and outrun it', 'Desplegar toda la vela y huir de ella'], fn:()=>{ S.salYol.kurek += 2; S.salYol.risk += 1; S.olay = 'sal3'; return null; } },
    ] },
  sal3: { ik:'🚢', baslik:['Ufukta bir duman','Smoke on the horizon', 'Humo en el horizonte'],
    metin:()=>['Üçüncü sabah dudakların tuzdan çatlamış. Ufukta bir geminin dumanı! Ama yönü sana doğru değil.','On the third morning your lips are cracked with salt. Smoke on the horizon! But it isn\'t heading your way.', 'La tercera mañana tienes los labios agrietados de sal. ¡Humo en el horizonte! Pero no viene hacia ti.'],
    secenek:()=>[
      { ad:['Ayna parçasıyla güneşi gemiye yansıt','Flash the sun at the ship with a mirror shard', 'Hacer señales al barco con el sol y un trozo de espejo'], kosul:var_('ayna'), neden:['Ayna parçan yok.','You have no mirror shard.', 'No tienes ningún trozo de espejo.'], fn:()=>salSonuc(.9) },
      { ad:['Kumaşı direğe bağla, bağır','Tie cloth to the mast and shout', 'Atar una tela al mástil y gritar'], fn:()=>salSonuc(.55) },
      { ad:['Kürek çekmeye devam et','Keep rowing', 'Seguir remando'], fn:()=>salSonuc(.35 + S.salYol.kurek * .08) },
    ] },
});
function salSonuc(temel) {
  const p = Math.max(.1, Math.min(.95, temel - S.salYol.risk * .12 + (S.g.sag > 60 ? .05 : -.1)));
  if (sans(p)) { bitir('sal'); return null; }
  S.denizde = true; bitir('sondu'); return null;
}

// ---------------------------------------------------------------- rehber (ilk günlerin ipuçları)
function ipucuBul() {
  if (!S || S.bitti || AYAR.ipucu === false) return null;
  const g = S.g, h = saat(), f = S.yer === 'fener';
  const cig = ['balik','midye','ahtapot','yumurta'].some(x => var_(x));
  const liste = [
    [g.en < 18, ['😴 Çok yorgunsun. Fenere dönüp kestir, yoksa bayılırsın.','😴 You\'re exhausted. Go back and nap, or you\'ll faint.', '😴 Estás agotado. Vuelve a echar una siesta o te desmayarás.']],
    [g.su < 30, ['💧 Suyun azalıyor. Zeytinlikteki kaynağa git, şişelerini doldur.','💧 You\'re running low on water. Go to the spring in the olive grove and fill your bottles.', '💧 Te queda poca agua. Ve al manantial del olivar y llena tus botellas.']],
    [g.tok < 30 && Object.keys(S.canta).some(id => K[id].yemek && !K[id].risk), ['🍞 Açsın. Çantandaki bir yiyeceğe dokun ve ye.','🍞 You\'re hungry. Tap a food card in your bag and eat.', '🍞 Tienes hambre. Toca una carta de comida en tu bolsa y come.']],
    [!!S.durum.kesik, ['🩸 Yaralısın. “Durumun” bölümündeki kesiğe dokun ve temizle.','🩸 You\'re injured. Tap the cut under “Condition” and clean it.', '🩸 Estás herido. Toca el corte en “Estado” y límpialo.']],
    [!S.ist.yakit && f, ['👉 Fener lambası kartına dokun ve gaz yağı koy.','👉 Tap the lighthouse lamp card and add kerosene.', '👉 Toca la carta de la lámpara del faro y echa queroseno.']],
    [S.lamba.yakit > 0 && !S.lamba.acik && h >= 15 && h < 20 && !S.lamba.otomatik && S.riza.geceGun !== S.gun, [f ? '🌇 Akşam oluyor. Lambaya dokunup feneri yak.' : '🌇 Akşam yaklaşıyor. Fenere dön ve feneri yak.', f ? '🌇 Evening is coming. Tap the lamp and light it.' : '🌇 Evening is coming. Head back and light the lamp.', f ? '🌇 Cae la tarde. Toca la lámpara y enciéndela.' : '🌇 Se acerca la tarde. Vuelve y enciende la lámpara.']],
    [cig && !(S.ates > 0) && S.gun <= 6, ['🔥 Çiğ yiyecekleri fenerdeki ocakta pişir. Çiğ yemek zehirleyebilir.','🔥 Cook raw food on the lighthouse hearth. Eating it raw can poison you.', '🔥 Cocina la comida cruda en el hogar del faro. Comerla cruda puede intoxicarte.']],
    [!var_('kibrit', 2) && !var_('cakmak'), ['🪨 Kibritin bitiyor. Üret menüsünden çakmaktaşı yap (2 çakıl, çivi, lif).','🪨 You\'re almost out of matches. Craft a flint striker (2 pebbles, nail, fibre).', '🪨 Casi no te quedan cerillas. Fabrica un eslabón de pedernal (2 guijarros, clavo, fibra).']],
    [S.ist.ambar === 0 && S.gun <= 3, ['🧭 “Git” ile Batık Gemi\'ye git ve ambarı ara. Erzak ve alet bulabilirsin.','🧭 Use “Go” to reach the wreck and search the hold. You\'ll find supplies and tools.', '🧭 Usa “Ir” para llegar al naufragio y registrar la bodega. Encontrarás provisiones y herramientas.']],
    [!var_('bicak') && S.gun <= 5, ['🔨 Üret: iki çakıl taşından taş bıçak yap. Çakıl koydaki kayalarda.','🔨 Craft a stone knife from two pebbles. Pebbles are on the rocks in the cove.', '🔨 Fabrica un cuchillo de piedra con dos guijarros. Hay guijarros en las rocas de la cala.']],
    [!var_('olta') && S.gun <= 6, ['🎣 Olta için dal, 2 lif ve çivi gerekir. Lif ile dal zeytinlikteki çalılıkta, çivi gemide.','🎣 A fishing rod needs a branch, 2 fibre and a nail. Fibre and branches in the olive grove scrub, nails in the wreck.', '🎣 Una caña de pescar necesita una rama, 2 de fibra y un clavo. Fibra y ramas en el matorral del olivar; clavos en el naufragio.']],
    [(S.lamba.fitil ?? 100) < 15, [var_('fitil') ? '🕯️ Fitil bitiyor. Fener lambası kartından yedek fitili tak.' : '🕯️ Fitil bitiyor! Üret menüsünden 3 liften yedek fitil yap.', var_('fitil') ? '🕯️ The wick is nearly gone. Fit the spare from the lamp card.' : '🕯️ The wick is nearly gone! Craft a spare from 3 fibre.', var_('fitil') ? '🕯️ La mecha casi se ha acabado. Pon la de repuesto desde la carta de la lámpara.' : '🕯️ ¡La mecha casi se ha acabado! Fabrica una de repuesto con 3 de fibra.']],
    [S.lamba.cam === false, ['🪟 Fenerin camı kırık; ışık zayıf. 2 boş şişe ve reçineyle (çam korusu) yamala.','🪟 The lantern glass is broken; the light is weak. Patch it with 2 bottles and resin (pine grove).', '🪟 El cristal de la linterna está roto; la luz es débil. Remiéndalo con 2 botellas y resina (pinar).']],
    [(S.lamba.disli ?? 100) < 25, ['⚙️ Fenerin dişlileri sıkıştı; ışık dönmüyor. Lamba kartından yağla.','⚙️ The lamp gears are seizing; the beam won\'t turn. Oil them from the lamp card.', '⚙️ Los engranajes de la lámpara se atascan; el haz no gira. Engrásalos desde la carta de la lámpara.']],
    [S.gun >= 4 && S.ev && S.ev.sv === 0 && !S.ev.proje && f && h < 17, ['🏠 Alttaki “Ev” düğmesinden kulenin yanındaki kulübeyi onarmaya başla. Ev büyüdükçe hayat kolaylaşır.','🏠 Tap “Home” below to start repairing the hut beside the tower. A bigger house makes life easier.', '🏠 Toca “Casa” abajo para empezar a reparar la cabaña junto a la torre. Una casa más grande facilita la vida.']],
    [S.ev && S.ev.sv >= 2 && !var_('kazma') && !var_('demir') && S.gun <= 25, ['⛏️ Taş ve kazma için demir lazım: Batık Gemi\'deki makine dairesinden hurda sök.','⛏️ Stone and a pickaxe need iron: strip scrap in the wreck\'s engine room.', '⛏️ La piedra y el pico necesitan hierro: desmonta chatarra en la sala de máquinas del naufragio.']],
    [S.gemiGecer && S.ipucu && h >= 18 && !S.lamba.acik, ['🚢 Bu gece bir gemi geçebilir! Fener mutlaka yanmalı.','🚢 A ship may pass tonight! The lamp must be lit.', '🚢 ¡Puede que pase un barco esta noche! La lámpara debe estar encendida.']],
  ];
  const b = liste.find(x => x[0]);
  return b ? b[1] : null;
}

// ---------------------------------------------------------------- başarımlar
const BASARIMLAR = [
  { id:'ilkgece', ik:'🏮', ad:['İlk Işık','First Light', 'Primera Luz'], acik:['Feneri bir gece boyunca yak.','Keep the lamp lit all night.', 'Mantén la lámpara encendida toda la noche.'], ok:()=>S.ist.tamGece >= 1 },
  { id:'gemi10', ik:'🚢', ad:['Yol Gösteren','Guiding Light', 'Luz Guía'], acik:['10 gemi ışığını görsün.','Let 10 ships see your light.', 'Haz que 10 barcos vean tu luz.'], ok:()=>S.seyir.length >= 10 },
  { id:'firtina', ik:'⛈️', ad:['Fırtına Bekçisi','Storm Keeper', 'Guardián de la Tormenta'], acik:['Fırtınalı bir gecede bir gemiyi kayalardan kurtar.','Save a ship from the rocks on a stormy night.', 'Salva un barco de las rocas en una noche de tormenta.'], ok:()=>S.seyir.some(s => s.firt) },
  { id:'gun30', ik:'📅', ad:['Bir Ay','One Month', 'Un Mes'], acik:['Adada 30 gün geçir.','Spend 30 days on the island.', 'Pasa 30 días en la isla.'], ok:()=>S.gun >= 30 },
  { id:'kis', ik:'❄️', ad:['Kışı Gördüm','I Saw Winter Through', 'Superé el Invierno'], acik:['Kışı atlat.','Survive the winter.', 'Sobrevive al invierno.'], ok:()=>S.gun >= 61 },
  { id:'yapilar', ik:'🏗️', ad:['Ev Gibi','Like Home', 'Como en Casa'], acik:['Dört yapı kur.','Build four structures.', 'Construye cuatro estructuras.'], ok:()=>Object.keys(S.yapi).length >= 4 },
  { id:'hasat', ik:'🍅', ad:['Kendi Toprağım','My Own Soil', 'Mi Propia Tierra'], acik:['Bahçeden ilk hasadı yap.','Make your first harvest.', 'Haz tu primera cosecha.'], ok:()=>(S.ist.hasat || 0) >= 1 },
  { id:'nikos', ik:'🪦', ad:['Nikos\'un Yolu','Nikos\'s Path', 'El Camino de Nikos'], acik:['Nikos\'un hikâyesini sonuna kadar izle.','Follow Nikos\'s story to the end.', 'Sigue la historia de Nikos hasta el final.'], ok:()=>!!S.nikosSon },
  { id:'kerem', ik:'🧑', ad:['Bir Hayat','A Life', 'Una Vida'], acik:['Kerem\'i kurtar ve iyileştir.','Save Kerem and nurse him back to health.', 'Salva a Kerem y cúralo.'], ok:()=>!!(S.kerem && S.kerem.durum === 'iyi') },
  { id:'gercek', ik:'⚖️', ad:['Gerçek','The Truth', 'La Verdad'], acik:['Geçmişindeki acının gerçeğini öğren.','Learn the truth behind your past.', 'Descubre la verdad sobre tu pasado.'], ok:()=>!!(S.kerem && S.kerem.gercek) },
  { id:'mavi', ik:'🦭', ad:['Mavi','Mavi'], acik:['Yaralı foku kurtar.','Save the injured seal.', 'Salva a la foca herida.'], ok:()=>!!S.fok },
  { id:'telsiz', ik:'📻', ad:['Ses Ulaştı','Voice Across the Sea', 'Voz al Otro Lado del Mar'], acik:['Telsizle İzmir\'e ulaş.','Reach İzmir by radio.', 'Contacta con Esmirna por radio.'], ok:()=>!!S.leyla.ulasti },
  { id:'usta', ik:'🎖️', ad:['Usta','Master', 'Maestro'], acik:['Bir beceride 5. seviyeye ulaş.','Reach level 5 in any skill.', 'Alcanza el nivel 5 en cualquier habilidad.'], ok:()=>Object.keys(BECERILER).some(b => sev(b) >= 5) },
  { id:'reddet', ik:'✋', ad:['Satılık Değil','Not for Sale', 'No Está en Venta'], acik:['Rıza\'nın teklifini reddet.','Refuse Rıza\'s offer.', 'Rechaza la oferta de Rıza.'], ok:()=>!!S.riza.kizgin },
];
function basarimKontrol() {
  if (!S || !AYAR.basarim) AYAR.basarim = AYAR.basarim || [];
  if (!S) return;
  let yeni = false;
  for (const b of BASARIMLAR) if (!AYAR.basarim.includes(b.id) && b.ok()) { AYAR.basarim.push(b.id); yeni = true; toast(`🏆 ${N(b.ad)}`); sesEfekt('bolum'); }
  if (yeni) ayarKaydet();
}

// ================================================================ 0.7 HİKÂYE EKLERİ
// Sabri Bey'in adamı, Yannis'in gizli sonu, aileden mektuplar, mevsim günleri.
SONLAR.yannis = { ik:'🕯️', ad:['Babanın Işığı','His Father\'s Light', 'La Luz de su Padre'] };
const YANNIS_SON = [
  'Kurtarma gemisi koya girdiğinde iskelede iki kişi vardı. {AD} sandala bindi; Yannis kalmayı seçti.<br><br>“Babam on yıl bu ışığı benim için yaktı,” dedi. “Şimdi sıra bende.”<br><br>Gemi uzaklaşırken {AD} arkasına baktı. Fener yanıyordu. Ve yıllar sonra, her yaz, Sakız\'dan bir kartpostal geldi. Hep aynı tek satır: <i>Işık yanıyor.</i>',
  'When the rescue ship entered the cove there were two people on the jetty. {AD} stepped into the boat; Yannis chose to stay.<br><br>“My father lit this light for me for ten years,” he said. “Now it\'s my turn.”<br><br>As the ship pulled away {AD} looked back. The lamp was burning. And for years afterwards, every summer, a postcard came from Chios. Always the same single line: <i>The light is burning.</i>',
];
const YAKIN_MEKTUP = {
  halil: [
    ['“Baba, öğretmen fener çizdirdi, ben seninkini çizdim. Birinci oldum! Annem resmi duvara astı.”','“Dad, our teacher had us draw lighthouses. I drew yours. I came first! Mum hung it on the wall.”', '“Papá, la maestra nos mandó dibujar faros. Yo dibujé el tuyo. ¡Quedé primera! Mamá lo colgó en la pared.”'],
    ['“Annem her gece senin için dua ediyor, ben de. Fener yorulmasın diye de.”','“Mum prays for you every night, and so do I. And for the lighthouse, so it doesn\'t get tired.”', '“Mamá reza por ti cada noche, y yo también. Y por el faro, para que no se canse.”'],
    ['“Baba, deniz çok büyük ama sen daha büyüksün. Çabuk gel.”','“Dad, the sea is very big, but you\'re bigger. Come home soon.”', '“Papá, el mar es muy grande, pero tú eres más grande. Vuelve pronto.”'],
  ],
  zeynep: [
    ['“Abla, pusula hep kuzeyi gösteriyor ama ben seni gösteriyor sayıyorum.”','“Sis, the compass always points north, but I pretend it points at you.”', '“Hermana, la brújula siempre señala el norte, pero yo hago como que te señala a ti.”'],
    ['“Annem bana da ağ örmeyi öğretti. Sen dönünce birlikte balığa çıkalım mı?”','“Mum taught me to mend nets too. When you\'re back, can we go fishing together?”', '“Mamá también me enseñó a remendar redes. Cuando vuelvas, ¿vamos a pescar juntos?”'],
    ['“Abla, Karaburun\'un yeni bekçisi her gece feneri yakıyor. Herkes senin sayende diyor.”','“Sis, the new Karaburun keeper lights the lamp every night. Everyone says it\'s thanks to you.”', '“Hermana, el nuevo farero de Karaburun enciende la lámpara cada noche. Todos dicen que es gracias a ti.”'],
  ],
  fatma: [
    ['“Anne, babam yemek yapmayı öğrendi ama tuzu hep fazla koyuyor.”','“Mum, Dad has learned to cook, but he always puts in too much salt.”', '“Mamá, papá ha aprendido a cocinar, pero siempre le echa demasiada sal.”'],
    ['“Ayten teyze doğum yaptı. Herkes ‘Fatma olsaydı’ dedi. Köy seni özlüyor anne.”','“Aunt Ayten had her baby. Everyone said ‘if only Fatma were here’. The village misses you, Mum.”', '“La tía Ayten ha dado a luz. Todos decían ‘si estuviera Fatma’. El pueblo te echa de menos, mamá.”'],
    ['“Tahta atı sakla anne, o seni korur. Ben de büyüyünce doktor olacağım.”','“Keep the wooden horse, Mum, it protects you. When I grow up I\'m going to be a doctor.”', '“Guarda el caballito de madera, mamá, te protege. Cuando sea mayor voy a ser médico.”'],
  ],
};

Object.assign(OLAYLAR, {
  // --- Sabri Bey'in adamı
  sabri1: { ik:'🚤', baslik:['Üniformalı adam','The man in uniform', 'El hombre de uniforme'],
    metin:()=>['Sabah koya gri bir motor yanaştı. Üniformalı, kibar gülüşlü bir adam iskeleye çıktı: “Kıyı Emniyeti\'nden Yüzbaşı Ferit. Kerem Aydın adında kaçak bir tayfayı arıyoruz. Tehlikeli biridir. Buralarda gördünüz mü?”<br><br>Adamın parmağında kalın bir altın yüzük parlıyor.','In the morning a grey launch pulls into the cove. A man in uniform with a polite smile steps onto the jetty: “Captain Ferit, Coast Guard. We\'re looking for a runaway deckhand called Kerem Aydın. A dangerous man. Have you seen him?”<br><br>A heavy gold ring gleams on his finger.', 'Por la mañana una lancha gris entra en la cala. Un hombre de uniforme y sonrisa educada baja al muelle: “Capitán Ferit, Guardacostas. Buscamos a un marinero fugado llamado Kerem Aydın. Un hombre peligroso. ¿Lo ha visto?”<br><br>Un grueso anillo de oro brilla en su dedo.'],
    secenek:()=>[
      { ad:['“Burada benden başka kimse yok.” (Kerem\'i sakla)','“There\'s no one here but me.” (hide Kerem)', '“Aquí no hay nadie más que yo.” (esconder a Kerem)'], fn:()=>{ const p = S.odaAcik ? .9 : .65; S.sabri = { asama:1, gun:S.gun };
          if (sans(p)) { S.sabri.saklandi = true; gunlukYaz('Sabri Bey\'in adamı Kerem\'i aramaya geldi. Yalan söyledim. ' + (S.odaAcik ? 'Kerem Nikos\'un odasında saklandı.' : 'Kerem burundaki kayalarda saklandı.'), 'Sabri Bey\'s man came looking for Kerem. I lied. ' + (S.odaAcik ? 'Kerem hid in Nikos\'s room.' : 'Kerem hid among the rocks on the headland.'), 'Vino el hombre de Sabri Bey buscando a Kerem. Mentí. ' + (S.odaAcik ? 'Kerem se escondió en el cuarto de Nikos.' : 'Kerem se escondió entre las rocas del cabo.')); return ['Adam fenerin içine kadar baktı, sonra omuz silkti: “Görürseniz haber verin.” Motoru uzaklaşırken Kerem ' + (S.odaAcik ? 'Nikos\'un odasından' : 'kayaların arasından') + ' titreyerek çıktı.', 'The man looked all through the tower, then shrugged: “Let us know if you see him.” As the launch pulled away, Kerem crept out of ' + (S.odaAcik ? 'Nikos\'s room' : 'the rocks') + ', shaking.', 'El hombre registró toda la torre y luego se encogió de hombros: “Avísennos si lo ven.” Mientras la lancha se alejaba, Kerem salió temblando ' + (S.odaAcik ? 'del cuarto de Nikos' : 'de entre las rocas') + '.']; }
          S.kerem.durum = 'gitti'; vicdan(-1); S.g.mor = kis(S.g.mor - 20); gunlukYaz('Kerem\'i buldular. Kelepçeyi takarken bana baktı: “Susma {USTA}.”', 'They found Kerem. As they cuffed him he looked at me: “Don\'t keep quiet, {USTA}.”', 'Encontraron a Kerem. Mientras lo esposaban me miró: “No te calles, {USTA}.”'); return ['Adamın yardımcısı burundaki kayalarda Kerem\'i buldu. Kelepçeyi takarlarken Kerem sana döndü: “Susma, {USTA}.”', 'The man\'s mate found Kerem in the rocks. As they cuffed him, Kerem turned to you: “Don\'t keep quiet, {USTA}.”', 'El ayudante del hombre encontró a Kerem en las rocas. Mientras lo esposaban, Kerem se volvió hacia ti: “No te calles, {USTA}.”']; } },
      { ad:['Kerem\'i teslim et','Hand Kerem over', 'Entregar a Kerem'], fn:()=>{ S.sabri = { asama:2, gun:S.gun }; S.kerem.durum = 'gitti'; vicdan(-4); ekle('gaz', 2); ekle('konserve', 3); S.g.mor = kis(S.g.mor - 25); gunlukYaz('Kerem\'i teslim ettim. Bana iki bidon gaz bıraktılar. Bu gece fener yanacak ama ben içimde bir şeyin söndüğünü biliyorum.', 'I handed Kerem over. They left me two cans of kerosene. Tonight the light will burn, but I know something inside me went out.', 'Entregué a Kerem. Me dejaron dos latas de queroseno. Esta noche la luz arderá, pero sé que algo dentro de mí se apagó.'); return ['Kerem sana hiçbir şey demedi. Sadece baktı. Adam iskeleye iki bidon gaz yağı ve üç konserve bıraktı: “Devlet teşekkür eder.”', 'Kerem said nothing to you. He only looked. The man left two cans of kerosene and three tins on the jetty: “With the state\'s thanks.”', 'Kerem no te dijo nada. Solo te miró. El hombre dejó dos latas de queroseno y tres conservas en el muelle: “Con el agradecimiento del Estado.”']; } },
      { ad:['“Önce telsizle İzmir\'e soralım.”','“Let\'s check with İzmir by radio first.”', '“Primero consultemos con Esmirna por radio.”'], kosul: !!(S.telsiz && S.leyla.ulasti), neden:['Çalışan bir telsizin ve İzmir\'le bağlantın olmalı.','You need a working radio and a link to İzmir.', 'Necesitas una radio que funcione y conexión con Esmirna.'],
        fn:()=>{ S.sabri = { asama:3, gun:S.gun }; vicdan(1); S.puan += 5; S.g.mor = kis(S.g.mor + 12); gunlukYaz('Telsizle Leyla\'ya sordum: Kıyı Emniyeti\'nde Ferit diye bir yüzbaşı yokmuş. Adam motoruna atlayıp kaçtı. Sabri Bey artık telaşta.', 'I asked Leyla by radio: there\'s no Captain Ferit in the Coast Guard. The man jumped into his launch and fled. Sabri Bey is getting nervous.', 'Le pregunté a Leyla por radio: no hay ningún capitán Ferit en Guardacostas. El hombre saltó a su lancha y huyó. Sabri Bey se está poniendo nervioso.'); return ['Leyla\'nın sesi cızırtıdan net çıktı: “Kıyı Emniyeti\'nde Ferit diye bir yüzbaşı yok! Hemen birilerini gönderiyoruz!” Adamın gülüşü dondu; motoruna atlayıp kaçtı.', 'Leyla\'s voice came clear through the static: “There\'s no Captain Ferit in the Coast Guard! We\'re sending someone at once!” The man\'s smile froze; he jumped into his launch and fled.', 'La voz de Leyla llegó clara entre la estática: “¡No hay ningún capitán Ferit en Guardacostas! ¡Enviamos a alguien ahora mismo!” La sonrisa del hombre se heló; saltó a su lancha y huyó.']; } },
    ] },
  sabri2: { ik:'🌑', baslik:['Gece ziyareti','A visit in the night', 'Una visita nocturna'],
    metin:()=>{ const anten = S.telsiz && !S.antenKesik; if (anten) { S.antenKesik = true; } else { const y = var_('gaz') ? 'gaz' : var_('yag') ? 'yag' : null; if (y) ekle(y, -1); }
      gunlukYaz(anten ? 'Gece biri telsizin antenini kesmiş. Sabri Bey sesimizin İzmir\'e ulaşmasını istemiyor.' : 'Gece biri depoya girip yakıt çalmış. Sabri Bey bu ışığı söndürmek istiyor.', anten ? 'In the night someone cut the radio antenna. Sabri Bey doesn\'t want our voice to reach İzmir.' : 'In the night someone broke into the store and stole fuel. Sabri Bey wants this light out.', anten ? 'Por la noche alguien cortó la antena de la radio. Sabri Bey no quiere que nuestra voz llegue a Esmirna.' : 'Por la noche alguien entró en el almacén y robó combustible. Sabri Bey quiere apagar esta luz.');
      return anten ? ['Sabah telsizin anteni yerde, kesilmiş halde bulundu. Kumda bot izleri. Telsizi yeniden onarman gerekecek (yeni bir anten yeterli).', 'In the morning the radio antenna lay cut on the ground. Boat tracks in the sand. You\'ll need to repair the radio again (a new antenna will do).', 'Por la mañana la antena de la radio estaba cortada en el suelo. Huellas de barca en la arena. Tendrás que reparar la radio otra vez (bastará una antena nueva).'] : ['Sabah fener deposunun kapısı kırılmıştı. Bir yakıtın eksik. Kumda bot izleri var.', 'In the morning the store door was broken. Some of your fuel is gone. Boat tracks in the sand.', 'Por la mañana la puerta del almacén estaba rota. Falta parte de tu combustible. Huellas de barca en la arena.']; },
    secenek:()=>[{ ad:['Işığı bırakmayacağım','I won\'t let the light go out', 'No dejaré que la luz se apague'], fn:()=>{ S.sabri.asama = 4; S.g.mor = kis(S.g.mor + 5); return null; } }] },

  // --- Yannis
  yannis1: { ik:'📜', baslik:['Yunanca bir not','A note in Greek', 'Una nota en griego'],
    metin:()=>['Sahile vuran bir şişenin içinde, Yunanca ve kırık Türkçe yazılmış bir not:<br><br><i>“Kumcuk\'un ışığını gören kimse, söylesin: fener hâlâ yanıyor mu? Babam orada bekçiydi. On yıldır onu arıyorum. — Y. K., Sakız”</i>', 'In a bottle washed up on the beach, a note in Greek and broken Turkish:<br><br><i>“Whoever sees the light of Kumcuk, tell me: does the lighthouse still burn? My father was the keeper there. I have searched for him for ten years. — Y. K., Chios”</i>', 'En una botella llegada a la playa, una nota en griego y turco chapurreado:<br><br><i>“Quien vea la luz de Kumcuk, que me diga: ¿sigue ardiendo el faro? Mi padre era el farero. Lo busco desde hace diez años. — Y. K., Quíos”</i>'],
    secenek:()=>[
      { ad:['Cevap yaz: “Işık yanıyor. Gel.” (boş şişe)','Write back: “The light burns. Come.” (empty bottle)', 'Responder: “La luz arde. Ven.” (botella vacía)'], kosul:var_('sise'), neden:['Boş şişe gerekli.','You need an empty bottle.', 'Necesitas una botella vacía.'], fn:()=>{ ekle('sise', -1); S.yannis = { asama:1, gun:S.gun }; gunlukYaz('Y. K… Yannis Kalafatis! Yaşıyor! Şişeye “Işık yanıyor. Gel.” yazıp denize attım.', 'Y. K.… Yannis Kalafatis! He\'s alive! I wrote “The light burns. Come.” and threw the bottle into the sea.', 'Y. K.… ¡Yannis Kalafatis! ¡Está vivo! Escribí “La luz arde. Ven.” y lancé la botella al mar.'); return ['Ellerin titreyerek yazdın ve şişeyi dalgalara verdin. Y. K… Yannis Kalafatis olabilir mi?', 'Hands shaking, you write and give the bottle to the waves. Y. K.… could it be Yannis Kalafatis?', 'Con las manos temblando, escribes y entregas la botella a las olas. Y. K.… ¿podría ser Yannis Kalafatis?']; } },
      { ad:['Notu sakla, sonra düşün','Keep the note, think later', 'Guardar la nota, pensarlo después'], fn:()=>{ S.yannis = { asama:0, gun:S.gun, bekle:true }; return null; } },
    ] },
  yannis2: { ik:'💡', baslik:['Kuzeyden ışıklar','Lights from the north', 'Luces desde el norte'],
    metin:()=>['Kuzeyden küçük bir tekne fenerine kısa ve uzun ışıklarla sinyal veriyor. Mors alfabesi! Tekrar tekrar aynı harfler: <b>Y . K</b>.<br><br>Fenerin perdesini açıp kapayarak cevap verebilirsin.', 'A small boat to the north is signalling at your lamp with short and long flashes. Morse code! The same letters again and again: <b>Y . K</b>.<br><br>You can answer by opening and closing the lamp\'s shutter.', 'Una barca pequeña al norte hace señales a tu lámpara con destellos cortos y largos. ¡Código Morse! Las mismas letras una y otra vez: <b>Y . K</b>.<br><br>Puedes responder abriendo y cerrando la trampilla de la lámpara.'],
    secenek:()=>[
      { ad:['Mors ile cevap ver','Answer in Morse', 'Responder en Morse'], fn:()=>{ morsBaslat('K', (ok)=>{ if (ok) { S.yannis.asama = 3; S.yannis.gun = S.gun; S.olay = 'yannis3'; olayGoster(); } else { S.yannis.asama = 1; S.yannis.gun = S.gun; sirayaAl(`<div class="aciklama mektup">${L('Işıkların karıştı. Tekne bir süre bekledi, sonra karanlığa döndü. Belki bir gece yine gelir.','Your flashes got muddled. The boat waited a while, then turned back into the dark. Maybe it will come again one night.', 'Tus destellos se liaron. El barco esperó un rato y luego volvió a la oscuridad. Quizá vuelva alguna noche.')}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`); } ciz(); kaydet(); }); return null; } },
    ] },
  yannis3: { ik:'🧔', baslik:['Yannis','Yannis'],
    metin:()=>{ S.yannis.asama = 3; vicdan(2); S.g.mor = kis(S.g.mor + 30); gunlukYaz('Yannis Kalafatis geldi. 1942 fırtınasında İtalyan bir devriye onu denizden çıkarmış; savaş boyunca esirmiş. Döndüğünde babasını ölü sanmış. Ona Nikos\'un defterini verdim. Saatlerce okudu.', 'Yannis Kalafatis came. In the storm of 1942 an Italian patrol pulled him from the sea; he was a prisoner all through the war. When he came back he thought his father was dead. I gave him Nikos\'s notebook. He read for hours.', 'Llegó Yannis Kalafatis. En la tormenta de 1942 una patrulla italiana lo sacó del mar; estuvo prisionero toda la guerra. Al volver creyó que su padre había muerto. Le di el cuaderno de Nikos. Leyó durante horas.');
      return ['Sabah küçük bir Sakız teknesi koya girdi. İskeleye otuzlarında, yorgun gözlü bir adam atladı.<br><br>“Ben Yannis. Yannis Kalafatis.”<br><br>1942 fırtınasında bir İtalyan devriyesi onu denizden çıkarmış; savaş bitene kadar esir kalmış. Döndüğünde adayı boş, babasını ölmüş sanmış.<br><br>Ona Nikos\'un defterini uzattın. Yannis sayfaları çevirdikçe ağladı.', 'In the morning a small boat from Chios entered the cove. A tired-eyed man in his thirties jumped onto the jetty.<br><br>“I am Yannis. Yannis Kalafatis.”<br><br>In the storm of 1942 an Italian patrol had pulled him from the sea; he was a prisoner until the war ended. When he came back he found the island empty and thought his father dead.<br><br>You handed him Nikos\'s notebook. Yannis wept as he turned the pages.', 'Por la mañana una barca pequeña de Quíos entró en la cala. Un hombre treintañero de mirada cansada saltó al muelle.<br><br>“Soy Yannis. Yannis Kalafatis.”<br><br>En la tormenta de 1942 una patrulla italiana lo había sacado del mar; fue prisionero hasta que acabó la guerra. Al volver encontró la isla vacía y creyó muerto a su padre.<br><br>Le diste el cuaderno de Nikos. Yannis lloraba mientras pasaba las páginas.']; },
    secenek:()=>[
      { ad:['Onu Kum Dilimi\'ne, babasının yanına götür','Take him to Sand Sliver, to his father', 'Llevarlo a la Lengua de Arena, junto a su padre'], kosul:!!S.nikosSon, neden:['Önce Nikos\'un nerede olduğunu bulmalısın.','First you must find where Nikos is.', 'Primero debes encontrar dónde está Nikos.'], fn:()=>{ S.yannis.asama = 4; ilerle(120); gunlukYaz('Yannis babasının taş yığınının başında diz çöktü. “Adaya ben bakarım,” dedi. “Fener artık iki Kalafatis\'in.”', 'Yannis knelt at his father\'s cairn. “I\'ll look after the island,” he said. “The light belongs to two Kalafatises now.”', 'Yannis se arrodilló ante el montículo de su padre. “Yo cuidaré la isla”, dijo. “La luz ahora es de dos Kalafatis.”'); return ['Yannis babasının taş yığınının başında diz çöktü, bir taş daha ekledi. Sonra sana döndü: “Kurtarma gemisi geldiğinde gidebilirsin. Fenere ben bakarım.”', 'Yannis knelt at his father\'s cairn and added one more stone. Then he turned to you: “When the rescue ship comes, you can go. I\'ll keep the light.”', 'Yannis se arrodilló ante el montículo de su padre y añadió una piedra más. Luego se volvió hacia ti: “Cuando llegue el barco de rescate, puedes irte. Yo cuidaré la luz.”']; } },
      { ad:['Fenerde kalsın, birlikte bekçilik yapın','Let him stay; keep the light together', 'Que se quede; cuidad la luz juntos'], fn:()=>{ S.yannis.asama = 4; return ['Yannis eşyalarını fenere taşıdı. Artık geceleri iki kişi nöbet tutuyor.', 'Yannis carries his things into the tower. Now two people keep watch at night.', 'Yannis lleva sus cosas a la torre. Ahora dos personas hacen guardia de noche.']; } },
    ] },

  // --- mevsim günleri
  hidrellez: { ik:'🌹', baslik:['Hıdrellez','Hıdrellez'],
    metin:()=>['Bugün Hıdrellez. Köyde olsan bir gül ağacına dilek bağlardın. Zeytinliğin yanındaki yaşlı incire bir bez parçası bağlayabilirsin.', 'Today is Hıdrellez, the spring festival. At home you\'d tie a wish to a rose bush. You could tie a strip of cloth to the old fig tree by the olive grove.', 'Hoy es Hıdrellez, la fiesta de la primavera. En casa atarías un deseo a un rosal. Podrías atar una tira de tela a la vieja higuera junto al olivar.'],
    secenek:()=>[
      { ad:['Eve dönmeyi dile','Wish to go home', 'Desear volver a casa'], fn:()=>{ S.g.mor = kis(S.g.mor + 15); S.puan += 3; return ['Bezi bağladın. Rüzgâr onu kuzeye, İzmir\'e doğru dalgalandırdı.', 'You tie the cloth. The wind ripples it north, towards İzmir.', 'Atas la tela. El viento la ondea hacia el norte, hacia Esmirna.']; } },
      { ad:['Fenerin hiç sönmemesini dile','Wish that the light never goes out', 'Desear que la luz nunca se apague'], fn:()=>{ S.g.mor = kis(S.g.mor + 10); S.lamba.yakit += 4; vicdan(1); return ['Bezi bağladın. O akşam depoda unutulmuş yarım bir şişe yağ buldun. Tesadüf mü?', 'You tie the cloth. That evening you find a half bottle of oil forgotten in the store. Coincidence?', 'Atas la tela. Esa tarde encuentras media botella de aceite olvidada en el almacén. ¿Casualidad?']; } },
      { ad:['{YAKIN} için dile','Wish for {YAKIN}', 'Pedir un deseo por {YAKIN}'], fn:()=>{ S.g.mor = kis(S.g.mor + 20); return ['Bezi bağlarken {YAKIN} gözünün önüne geldi. İçin ısındı.', 'As you tie the cloth you picture {YAKIN}. Your heart warms.', 'Mientras atas la tela te imaginas a {YAKIN}. Se te calienta el corazón.']; } },
    ] },
  uzungece: { ik:'🌌', baslik:['Yılın en uzun gecesi','The longest night of the year', 'La noche más larga del año'],
    metin:()=>['Bu gece yılın en uzun gecesi. Eskiler bu gece uyunmaz derdi; karanlık en güçlü olduğu anda biri ışık tutmalı.', 'Tonight is the longest night of the year. The old folk said you mustn\'t sleep tonight; when the dark is strongest, someone must hold a light.', 'Esta noche es la más larga del año. Los antiguos decían que no hay que dormir esta noche; cuando la oscuridad es más fuerte, alguien debe sostener una luz.'],
    secenek:()=>[
      { ad:['Bütün gece fenerin başında nöbet tut','Keep watch by the lamp all night', 'Hacer guardia junto a la lámpara toda la noche'], fn:()=>{ S.nobet = S.gun; vicdan(1); S.puan += 4; S.g.mor = kis(S.g.mor + 10); return ['Lambanın yanına bir sandalye çektin. Gece yarısı ufukta bir geminin ışıkları sana göz kırptı.', 'You pull a chair beside the lamp. At midnight a ship\'s lights on the horizon blink back at you.', 'Acercas una silla a la lámpara. A medianoche las luces de un barco en el horizonte te devuelven el guiño.']; } },
      { ad:['Ocak başında hikâye anlat','Tell stories by the hearth', 'Contar historias junto al hogar'], fn:()=>{ S.g.mor = kis(S.g.mor + 18); return [S.kerem && S.kerem.durum === 'iyi' ? 'Kerem\'le sabaha kadar memleket hikâyeleri anlattınız.' : 'Kendi kendine, yüksek sesle eski hikâyeler anlattın. Rüzgâr dinledi.', S.kerem && S.kerem.durum === 'iyi' ? 'You and Kerem tell stories of home until dawn.' : 'You tell old stories out loud, to no one. The wind listens.', S.kerem && S.kerem.durum === 'iyi' ? 'Kerem y tú os contáis historias de casa hasta el amanecer.' : 'Cuentas viejas historias en voz alta, a nadie. El viento escucha.']; } },
    ] },
  goc: { ik:'🕊️', baslik:['Büyük göç','The great migration', 'La gran migración'],
    metin:()=>{ S.g.mor = kis(S.g.mor + 12); return ['Bütün gün gökyüzü leyleklerle doldu. Binlerce kanat güneye akıyor. Bazıları fenerin balkonunda dinlendi. Onlar her yıl döner; sen de döneceksin.<br><br>Moral +12', 'All day the sky fills with storks. Thousands of wings flowing south. Some rest on the gallery of the tower. They come back every year; so will you.<br><br>Morale +12', 'Todo el día el cielo se llena de cigüeñas. Miles de alas fluyendo hacia el sur. Algunas descansan en la galería de la torre. Vuelven cada año; tú también volverás.<br><br>Moral +12']; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },
});

// Sabah olay seçimine eklenecek, öncelikli olaylar
const EK_OLAYLAR = [
  () => S.kerem && S.kerem.durum === 'iyi' && S.kerem.gercek && !S.sabri && S.gun >= (S.kerem.gercekGun || 0) + 4 && sans(.45) ? 'sabri1' : null,
  () => S.sabri && S.sabri.asama === 1 && S.sabri.saklandi && S.gun >= S.sabri.gun + 3 && sans(.5) ? 'sabri2' : null,
  () => S.nikosSon && !S.yannis && S.gun >= (S.nikosGun || 0) + 3 && sans(.3) ? 'yannis1' : null,
  () => S.yannis && S.yannis.bekle && S.gun >= S.yannis.gun + 4 && var_('sise') ? (S.yannis.bekle = false, 'yannis1') : null,
  () => S.yannis && S.yannis.asama === 1 && S.gun >= S.yannis.gun + 6 && sans(.35) ? (S.yannis.asama = 2, 'yannis2') : null,
  () => mevsimId() === 'ilkbahar' && mevsimGunu() === 6 ? 'hidrellez' : null,
  () => mevsimId() === 'kis' && mevsimGunu() === 22 ? 'uzungece' : null,
  () => mevsimId() === 'sonbahar' && mevsimGunu() === 20 ? 'goc' : null,
];
// Gece olayları (Yannis'in sinyali): akşam 22:00'de kontrol edilir
function geceOlayi() {
  if (S.yannis && S.yannis.asama === 1 && S.gun >= S.yannis.gun + 3 && S.lamba.acik && sans(.4)) { S.yannis.asama = 2; return 'yannis2'; }
  if (S.lamba.acik && S.gun >= 4 && S.gun - (S.morsGun || 0) >= 7 && sans(S.geceHava === 'sis' ? .35 : .12)) { S.morsGun = S.gun; return 'sos'; }
  return null;
}

// Aileden mektuplar (telsiz üzerinden)
function yakinMektupEylemi(e) {
  if (!S.leyla.ulasti) return;
  const n = S.yakinMektup || 0, liste = YAKIN_MEKTUP[S.karakter || 'halil'];
  if (n >= liste.length) { e.push({ bilgi:L('{YAKIN} bütün mektuplarına cevap verdi. Hepsi günlüğünde.','{YAKIN} has answered all your letters. They\'re all in your journal.', '{YAKIN} ha respondido a todas tus cartas. Están todas en tu diario.') }); return; }
  const bekle = S.yakinMektupGun && S.gun < S.yakinMektupGun + 2;
  e.push({ ad:L('{YAKIN_DAT} mektup yazdır','Send a letter to {YAKIN}', 'Enviar una carta a {YAKIN}'), dk:30, en:0, kosul: saat() >= 20 && !bekle, neden: bekle ? L('Cevap bekleniyor; iki gün sonra yeniden yaz.','Waiting for a reply; write again in two days.', 'Esperando respuesta; vuelve a escribir en dos días.') : L('Akşam 20:00\'den sonra.','After 20:00.', 'Después de las 20:00.'),
    fn:()=>{ const m = liste[n]; S.yakinMektup = n + 1; S.yakinMektupGun = S.gun; S.g.mor = kis(S.g.mor + 14);
      gunlukYaz('{YAKIN} cevap yazdı: ' + m[0], '{YAKIN} wrote back: ' + m[1], '{YAKIN} respondió: ' + (m[2] ?? m[1]));
      sirayaAl(`<h3><span>✉️</span>{YAKIN}</h3><div class="aciklama mektup">${L('Leyla mektubunu okudu, ertesi akşam cevabı telsizden sana okudu:','Leyla read out your letter, and the next evening read the reply to you over the radio:', 'Leyla leyó tu carta y la tarde siguiente te leyó la respuesta por radio:')}<br><br>${N(m)}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`);
      return tr2('{YAKIN} cevap verdi. (Moral +14)','{YAKIN} replied. (Morale +14)', '{YAKIN} respondió. (Moral +14)'); } });
}

// ================================================================ 0.7 DÜNYA: yeni bölgeler, hayvanlar, bakım, hava, zararlılar, yemekler, ticaret
// --- yeni eşyalar
Object.assign(K, {
  tuz:      { ad:['Tuz','Salt', 'Sal'], ik:'🧂', acik:['Tuzla tavalarından kazınmış iri tuz. Balığı ve peyniri saklar.','Coarse salt scraped from the pans. Preserves fish and cheese.', 'Sal gruesa rascada de las salinas. Conserva el pescado y el queso.'] },
  recine:   { ad:['Çam reçinesi','Pine resin', 'Resina de pino'], ik:'🟠', acik:['Yapışkan, güzel kokulu. Meşale yapılır, tekne kalafatlanır; fenerde de biraz yanar.','Sticky and fragrant. Makes torches, caulks boats, and burns a little in the lamp.', 'Pegajosa y aromática. Sirve para antorchas, para calafatear barcas y arde un poco en la lámpara.'], yakit:1.5 },
  fistik:   { ad:['Çam fıstığı','Pine nuts', 'Piñones'], ik:'🌰', acik:['Kozalaktan ayıklandı. Kavrulunca çok güzel.','Picked from the cones. Lovely when roasted.', 'Sacados de las piñas. Tostados están buenísimos.'], yemek:{tok:6,moral:1} },
  kfistik:  { ad:['Kavrulmuş fıstık','Roasted pine nuts', 'Piñones tostados'], ik:'🥜', acik:['Ocakta kavruldu. Bir avuç mutluluk.','Roasted on the hearth. A handful of happiness.', 'Tostados en el hogar. Un puñado de felicidad.'], yemek:{tok:14,moral:5} },
  sut:      { ad:['Keçi sütü','Goat\'s milk', 'Leche de cabra'], ik:'🥛', acik:['Ilık ve köpüklü. Çabuk bozulur.','Warm and frothy. Spoils fast.', 'Tibia y espumosa. Se estropea rápido.'], icecek:{su:16,moral:4}, bozul:24 },
  peynir:   { ad:['Keçi peyniri','Goat cheese', 'Queso de cabra'], ik:'🧀', acik:['Tuzlu, sert, bozulmaz.','Salty, firm, keeps well.', 'Salado, firme, se conserva bien.'], yemek:{tok:18,su:-3,moral:4} },
  otlupeynir:{ ad:['Otlu peynir','Herb cheese', 'Queso con hierbas'], ik:'🧀', acik:['Kekikli keçi peyniri. Van\'dan gelseydi bu kadar güzel olmazdı.','Goat cheese with thyme. It couldn\'t be finer.', 'Queso de cabra con tomillo. No podría estar mejor.'], yemek:{tok:22,su:-2,moral:9} },
  tuzbalik: { ad:['Tuzlu balık','Salted fish', 'Pescado salado'], ik:'🐡', acik:['Tuza yatırılmış balık. Haftalarca dayanır.','Fish packed in salt. Keeps for weeks.', 'Pescado en sal. Dura semanas.'], yemek:{tok:24,su:-6} },
  salamura: { ad:['Salamura zeytin','Brined olives', 'Aceitunas en salmuera'], ik:'🫒', acik:['Acısı çıkmış, tuzlu suda yumuşamış zeytin.','The bitterness gone, softened in brine.', 'Sin amargor, suavizadas en salmuera.'], yemek:{tok:10,moral:3} },
  omlet:    { ad:['Zeytinyağlı omlet','Olive-oil omelette', 'Tortilla con aceite de oliva'], ik:'🍳', acik:['İki yumurta, biraz yağ. Pazar sabahı gibi.','Two eggs and a little oil. Like a Sunday morning.', 'Dos huevos y un poco de aceite. Como una mañana de domingo.'], yemek:{tok:30,moral:8}, bozul:24 },
  menemen:  { ad:['Menemen','Menemen'], ik:'🥘', acik:['Bahçenin sebzesi, bir yumurta. Ekmek olmasa da olur.','Garden vegetables and an egg. Fine even without bread.', 'Verduras del huerto y un huevo. Bueno incluso sin pan.'], yemek:{tok:30,su:4,moral:10}, bozul:24 },
  midyecorba:{ ad:['Midye çorbası','Mussel soup', 'Sopa de mejillones'], ik:'🍲', acik:['Kekikli, sıcacık.','Hot, with thyme.', 'Caliente, con tomillo.'], yemek:{tok:26,su:16,moral:8}, bozul:24 },
  ahtapotsalata:{ ad:['Ahtapot salatası','Octopus salad', 'Ensalada de pulpo'], ik:'🥗', acik:['Zeytinli, adaçaylı. Bir İzmir meyhanesinde gibisin.','With olives and sage. Like a tavern in İzmir.', 'Con aceitunas y salvia. Como en una taberna de Esmirna.'], yemek:{tok:36,moral:14}, bozul:24 },
  kurucorba:{ ad:['Kuru balık çorbası','Dried fish soup', 'Sopa de pescado seco'], ik:'🍜', acik:['Kışın en iyi dostu.','Winter\'s best friend.', 'La mejor amiga del invierno.'], yemek:{tok:30,su:20,moral:7}, bozul:24 },
  yahni:    { ad:['Sebze yahnisi','Vegetable stew', 'Guiso de verduras'], ik:'🍛', acik:['Bahçeden, zeytinlikten, kaynaktan. Adanın tadı.','From the garden, the grove and the spring. The taste of the island.', 'Del huerto, el olivar y el manantial. El sabor de la isla.'], yemek:{tok:34,su:12,moral:10}, bozul:36 },
  mesale:   { ad:['Meşale','Torch', 'Antorcha'], ik:'🔦', acik:['Reçineye batırılmış bez, dalın ucunda. Karanlık yerler için.','Resin-soaked cloth on a branch. For dark places.', 'Tela empapada en resina en la punta de una rama. Para lugares oscuros.'] },
  fitil:    { ad:['Yedek fitil','Spare wick', 'Mecha de repuesto'], ik:'🕯️', acik:['Fener lambası için örülmüş fitil.','A braided wick for the lamp.', 'Una mecha trenzada para la lámpara.'] },
  ag:       { ad:['Balık ağı','Fishing net', 'Red de pesca'], ik:'🥅', acik:['Liften örülmüş bir ağ. Sandaldan atılır.','A net woven from fibre. Cast from a boat.', 'Una red tejida con fibra. Se lanza desde una barca.'], alet:true },
  gozluk:   { ad:['Dalış gözlüğü','Diving goggles', 'Gafas de buceo'], ik:'🥽', acik:['Sünger avcılarının bakır çerçeveli gözlüğü.','A sponge diver\'s copper-rimmed goggles.', 'Las gafas con montura de cobre de un pescador de esponjas.'], alet:true },
  haritaP:  { ad:['Harita parçası','Map fragment', 'Fragmento de mapa'], ik:'🧩', acik:['Yırtık bir parşömen. Bir kadırga ve bir X işareti.','A torn parchment. A galley and an X.', 'Un pergamino roto. Una galera y una X.'] },
  hazineH:  { ad:['Hazine haritası','Treasure map', 'Mapa del tesoro'], ik:'🗺️', acik:['Üç parça birleşti: kadırganın pruvasından on kulaç doğuya, dipte.','The three pieces fit: ten fathoms east of the galley\'s bow, on the seabed.', 'Las tres piezas encajan: diez brazas al este de la proa de la galera, en el fondo del mar.'] },
  hazine:   { ad:['Venedik sandığı','Venetian chest', 'Cofre veneciano'], ik:'💰', acik:['Altın düka ve gümüş bir haç. Yüzyıllardır dipte bekliyordu.','Gold ducats and a silver cross. It waited on the seabed for centuries.', 'Ducados de oro y una cruz de plata. Esperó siglos en el fondo del mar.'], moral:5 },
  kamera:   { ad:['Eski fotoğraf makinesi','Old camera', 'Cámara antigua'], ik:'📷', acik:['Nikos\'un körüklü makinesi. İçinde film var.','Nikos\'s bellows camera. There\'s film inside.', 'La cámara de fuelle de Nikos. Tiene película dentro.'], alet:true },
});
Object.assign(DURUMLAR, {
  bel:    { ad:['Bel ağrısı','Back pain', 'Dolor de espalda'], ik:'🦴', acik:['Ağır işten belin tutuldu. Ağır işler daha çok yorar.','Heavy work has locked your back. Hard tasks tire you more.', 'El trabajo pesado te ha bloqueado la espalda. Las tareas duras te cansan más.'] },
  gunes:  { ad:['Güneş yanığı','Sunburn', 'Quemadura solar'], ik:'🥵', acik:['Omuzların kıpkırmızı. Susuzluk artıyor.','Your shoulders are bright red. Thirst rises.', 'Tienes los hombros rojos como un tomate. La sed aumenta.'] },
  dis:    { ad:['Diş ağrısı','Toothache', 'Dolor de muelas'], ik:'🦷', acik:['Zonklayan bir diş. Moral sürekli düşüyor.','A throbbing tooth. Morale keeps sinking.', 'Una muela que late. La moral no para de bajar.'] },
  yalniz: { ad:['Yalnızlık','Loneliness', 'Soledad'], ik:'🌫️', acik:['Günlerdir kimseyle konuşmadın. Her şey ağır geliyor.','You haven\'t spoken to anyone in days. Everything feels heavy.', 'Llevas días sin hablar con nadie. Todo pesa.'] },
});
Object.assign(HAVALAR, {
  sis:   { ad:['Sisli','Fog', 'Niebla'], ik:'🌫️' },
  sicak: { ad:['Sıcak dalgası','Heat wave', 'Ola de calor'], ik:'🔥' },
  dolu:  { ad:['Dolu','Hail', 'Granizo'], ik:'🧊' },
});
Object.assign(YERLER, {
  cam:   { ad:['Çam Korusu','Pine Grove', 'Pinar'], ik:'🌲', acik:['Adanın kuzeyinde rüzgârın eğdiği çamlar. Reçine kokusu.','Wind-bent pines in the north of the island. The smell of resin.', 'Pinos doblados por el viento en el norte de la isla. Olor a resina.'], kartlar:['camlar','kozalak'], varis:['Çam korusuna vardın. Ayağının altında iğne yapraklar hışırdıyor.','You reach the pine grove. Needles crunch underfoot.', 'Llegas al pinar. Las agujas crujen bajo tus pies.'] },
  tuzla: { ad:['Tuzla','Salt Pans', 'Salinas'], ik:'🧂', acik:['Sığ lagünde güneşin kuruttuğu tuz tavaları.','Salt pans dried by the sun in a shallow lagoon.', 'Salinas secadas por el sol en una laguna poco profunda.'], kartlar:['tavalar','lagun'], varis:['Tuzlaya vardın. Güneş bembeyaz kabuklarda parlıyor.','You reach the salt pans. The sun glares on white crusts.', 'Llegas a las salinas. El sol deslumbra sobre las costras blancas.'] },
  tepe:  { ad:['Rüzgârlı Tepe','Windy Hill', 'Colina Ventosa'], ik:'⛰️', acik:['Adanın en yüksek noktası. Buradan bütün Ege görünür.','The highest point of the island. The whole Aegean is visible.', 'El punto más alto de la isla. Se ve todo el Egeo.'], kartlar:['zirve','kusgozlem'], varis:['Rüzgârlı tepeye tırmandın. Nefesin kesildi; manzaradan mı, yokuştan mı?','You climb Windy Hill. Breathless: from the view or the climb?', 'Subes a la Colina Ventosa. ¿Sin aliento por la vista o por la subida?'] },
});
Object.assign(YOL, { 'zeytin-cam':30, 'fener-cam':40, 'gemi-tuzla':25, 'koy-tuzla':40, 'burun-tepe':30, 'fener-tepe':40 });
Object.assign(STOK, { recine:[4,5,()=>1], fistik:[6,6,()=> mevsimId() === 'sonbahar' || mevsimId() === 'kis' ? 2 : 0], tuz:[4,6,()=> mevsimId() === 'yaz' ? 3 : mevsimId() === 'kis' ? 0 : 1], camodun:[6,8,()=>2], lagun:[4,5,()=>2] });
Object.assign(YERKART, {
  camlar:   { ad:['Yaşlı çamlar','Old pines', 'Pinos viejos'], ik:'🌲', acik:['Gövdelerinde altın damlalar gibi reçine.','Resin like golden drops on the trunks.', 'Resina como gotas de oro en los troncos.'] },
  kozalak:  { ad:['Kozalaklar','Pine cones', 'Piñas'], ik:'🌰', acik:['Yerde iri kozalaklar.','Big cones on the ground.', 'Piñas grandes en el suelo.'] },
  tavalar:  { ad:['Tuz tavaları','Salt pans', 'Salinas'], ik:'🧂', acik:['Bembeyaz kabuk. Yazın en bereketli.','A white crust. Richest in summer.', 'Una costra blanca. Más abundante en verano.'] },
  lagun:    { ad:['Sığ lagün','Shallow lagoon', 'Laguna poco profunda'], ik:'🦩', acik:['Flamingolar ve sığlıkta karidesler.','Flamingos, and shrimp in the shallows.', 'Flamencos y gambas en los bajíos.'] },
  zirve:    { ad:['Zirve','Summit', 'Cima'], ik:'⛰️', acik:['Rüzgâr hiç durmuyor. Telsiz dalgaları burada daha uzağa gider.','The wind never stops. Radio waves carry further from here.', 'El viento nunca para. Desde aquí las ondas de radio llegan más lejos.'] },
  kusgozlem:{ ad:['Kuş gözlem kayası','Birdwatching rock', 'Roca para ver aves'], ik:'🦅', acik:['Göç yolunun tam üstü.','Right under the migration route.', 'Justo debajo de la ruta migratoria.'] },
  kumes:    { ad:['Tavuklar','Chickens', 'Gallinas'], ik:'🐔', acik:['Gemiden kurtardığın iki tavuk. Adları Hanım ve Paşa.','Two hens you saved from the wreck. Hanım and Paşa.', 'Dos gallinas que salvaste del naufragio. Hanım y Paşa.'] },
  keci:     { ad:['Yabani keçi','Wild goat', 'Cabra salvaje'], ik:'🐐', acik:['Kayalarda tek başına dolaşan bir dişi keçi. Ürkek.','A lone nanny goat on the rocks. Skittish.', 'Una cabra solitaria en las rocas. Asustadiza.'] },
  agil:     { ad:['Keçi Pamuk','Pamuk the goat', 'La cabra Pamuk'], ik:'🐐', acik:['Artık fenerin yanında yaşıyor. Her sabah süt verir.','She lives by the lighthouse now. Milk every morning.', 'Ahora vive junto al faro. Leche cada mañana.'] },
  sandal:   { ad:['Geminin sandalı','The ship\'s rowboat', 'El bote del barco'], ik:'🚣', acik:['Enkazın altında, delik ama sağlam omurgalı bir sandal.','Under the wreck: a rowboat, holed but with a sound keel.', 'Bajo el naufragio: un bote agujereado pero con la quilla sana.'] },
  sandalk:  { ad:['Sandal','Rowboat', 'Bote'], ik:'🚣', acik:['Onardığın sandal. Gelgit beklemeden açılabilirsin.','Your repaired boat. No need to wait for the tide.', 'Tu bote reparado. No hace falta esperar a la marea.'] },
  tuccar:   { ad:['Hüsnü Kaptan','Captain Hüsnü', 'Capitán Hüsnü'], ik:'⛵', acik:['Adalar arasında dolaşan yaşlı bir tüccar. Takas eder, soru sormaz.','An old trader working the islands. He barters and asks no questions.', 'Un viejo comerciante que recorre las islas. Hace trueque y no hace preguntas.'] },
  korkuluk: { ad:['Korkuluk','Scarecrow', 'Espantapájaros'], ik:'🎃', acik:['Çardağın yanında, eski paltolu bir korkuluk. Martılar uzak durur.','An old-coated scarecrow by the rack. The gulls keep away.', 'Un espantapájaros con abrigo viejo junto al tendedero. Las gaviotas no se acercan.'] },
  kapan:    { ad:['Fare kapanı','Rat trap', 'Trampa para ratas'], ik:'🪤', acik:['Erzakı korur.','Protects your stores.', 'Protege tus provisiones.'] },
});
YERKART.sandal.sinif = '';
Object.assign(YAPILAR, {
  korkuluk: { yer:'fener', ist:{ dal:3, kumas:1 }, sure:45, en:4, acik:['Martıların kuruyan balığını çalmasını önler.','Stops the gulls stealing your drying fish.', 'Impide que las gaviotas te roben el pescado que se seca.'] },
  kapan:    { yer:'fener', ist:{ dal:2, civi:2, halat:1 }, sure:45, en:3, acik:['Farelerin erzakını yemesini önler.','Stops rats eating your stores.', 'Impide que las ratas se coman tus provisiones.'] },
});
TARIFLER.push(
  { id:'mesale', ver:{mesale:1}, ist:{dal:1, recine:1, kumas:1}, sure:20, en:2 },
  { id:'fitil', ver:{fitil:1}, ist:{lif:3}, sure:30, en:2 },
  { id:'ag', ver:{ag:1}, ist:{lif:6, halat:1}, alet:['bicak'], sure:90, en:5 },
  { id:'tuzbalik', ver:{tuzbalik:2}, ist:{balik:2, tuz:1}, sure:20, en:1 },
  { id:'salamura', ver:{salamura:3}, ist:{zeytin:6, tuz:1, tsu:1}, sure:20, en:1 },
  { id:'peynir', ver:{peynir:1}, ist:{sut:2, tuz:1}, alet:['comlek'], sure:40, en:2 },
  { id:'otlupeynir', ver:{otlupeynir:1}, ist:{peynir:1, kekik:1}, sure:10, en:0 },
  { id:'kfistik', ver:{kfistik:1}, ist:{fistik:3}, ates:true, sure:20, en:0 },
  { id:'omlet', ver:{omlet:1}, ist:{yumurta:2, yag:1}, iade:{sise:1}, alet:['comlek'], ates:true, sure:20, en:1 },
  { id:'menemen', ver:{menemen:1}, ist:{yumurta:1, sebze:1}, alet:['comlek'], ates:true, sure:25, en:1 },
  { id:'midyecorba', ver:{midyecorba:1}, ist:{midye:3, tsu:1, kekik:1}, iade:{sise:1}, alet:['comlek'], ates:true, sure:40, en:1 },
  { id:'ahtapotsalata', ver:{ahtapotsalata:1}, ist:{pahtapot:1, zeytin:3, adacayi:1}, sure:15, en:0 },
  { id:'kurucorba', ver:{kurucorba:1}, ist:{kurubalik:1, tsu:1, adacayi:1}, iade:{sise:1}, alet:['comlek'], ates:true, sure:40, en:1 },
  { id:'yahni', ver:{yahni:1}, ist:{sebze:2, tsu:1, zeytin:2}, iade:{sise:1}, alet:['comlek'], ates:true, sure:60, en:2 },
);

// --- adanın her oyunda değişen özellikleri
const ADA_OZ = {
  bolMidye:   { ik:'🦪', ad:['Midye cenneti','Mussel heaven', 'Paraíso de mejillones'], acik:['Kayalardaki midyeler iki kat hızlı çoğalıyor.','Mussels on the rocks regrow twice as fast.', 'Los mejillones de las rocas crecen el doble de rápido.'] },
  kurak:      { ik:'🏜️', ad:['Kurak ada','Dry island', 'Isla seca'], acik:['Kaynak cılız; susuzluk daha çabuk gelir.','The spring is weak; thirst comes faster.', 'El manantial es débil; la sed llega antes.'] },
  firtinali:  { ik:'🌪️', ad:['Fırtına yolu','Storm track', 'Ruta de tormentas'], acik:['Ada fırtınaların yolunda. Sahile daha çok şey vurur.','The island lies in the storms\' path. More washes ashore.', 'La isla está en el camino de las tormentas. Llega más a la orilla.'] },
  zenginEnkaz:{ ik:'📦', ad:['Dolu ambar','Laden hold', 'Bodega llena'], acik:['Batık geminin ambarı tahmin ettiğinden dolu.','The wreck\'s hold is fuller than you thought.', 'La bodega del naufragio está más llena de lo que pensabas.'] },
  kecili:     { ik:'🐐', ad:['Keçi adası','Goat island', 'Isla de cabras'], acik:['Kayalıklarda yabani keçiler var; evcilleştirmek daha kolay.','Wild goats roam the rocks; easier to tame.', 'Cabras salvajes recorren las rocas; más fáciles de domesticar.'] },
  tuzluRuzgar:{ ik:'💨', ad:['Tuzlu rüzgâr','Salt wind', 'Viento salado'], acik:['Poyraz merceğe daha çok tuz taşır.','The north wind cakes the lens with more salt.', 'El viento del norte cubre la lente de más sal.'] },
  balikli:    { ik:'🐟', ad:['Bereketli sular','Rich waters', 'Aguas ricas'], acik:['Koyun suları balık dolu; tuzak daha sık dolar.','The cove teems with fish; the trap fills more often.', 'La cala rebosa de peces; la nasa se llena más a menudo.'] },
  sisli:      { ik:'🌫️', ad:['Sis adası','Fog island', 'Isla de niebla'], acik:['Sis sık iner. Gemiler fenerine daha çok muhtaç.','Fog falls often. Ships need your light more.', 'La niebla cae a menudo. Los barcos necesitan más tu luz.'] },
};
const adaVar = (k) => S.ada && S.ada.includes(k);
function adaKur() {
  const tum = Object.keys(ADA_OZ), sec2 = [];
  while (sec2.length < 2) { const k = tum[rnd(0, tum.length - 1)]; if (!sec2.includes(k)) sec2.push(k); }
  S.ada = sec2;
  S.gemiStok = rnd(11, 16) + (adaVar('zenginEnkaz') ? 6 : 0);
  S.hayvan = { tavuk:0, yumurta:0, keci:0, kesiGun:0, sut:0 };
  S.lamba.fitil = 100; S.lamba.disli = 100; S.lamba.cam = true;
  S.tuccar = { gun: 12 + rnd(0, 3), kredi:0 };
  S.diyet = []; S.album = []; S.film = 0; S.hz = { p:[] };
  S.sandalYer = null;
  ekle('fitil', 2);
  evKur();
}
function adaGoster() {
  sirayaAl(`<h3><span>🏝️</span>${L('Bu seferki Kumcuk','This time\'s Kumcuk', 'El Kumcuk de esta vez')}</h3><div class="aciklama">${L('Her oyunda ada biraz farklıdır.','The island is a little different every game.', 'La isla es un poco distinta en cada partida.')}</div>${S.ada.map(k => `<div class="bilgi"><b>${ADA_OZ[k].ik} ${N(ADA_OZ[k].ad)}</b><br>${N(ADA_OZ[k].acik)}</div>`).join('')}<button class="kapat" onclick="kapat()">${L('Başla','Begin', 'Empezar')}</button>`);
}
// eski kayıtlar için eksikleri tamamla
function dunyaHazirla() {
  if (!S) return;
  if (!S.ada) { const g = S.gemiStok; adaKur(); S.gemiStok = g; }
  if (typeof evKur === 'function') evKur();
  if (S.lamba.fitil === undefined) { S.lamba.fitil = 100; S.lamba.disli = 100; S.lamba.cam = true; }
}

// --- fenerin verimi (mercek + bakım)
function lambaVerim() {
  let v = S.lamba.mercek;
  if (S.lamba.cam === false) v = Math.min(v, 30);
  if ((S.lamba.disli ?? 100) < 25) v *= .6;
  return v;
}

// --- havaya özel dönüşümler (yarının havası belirlenince)
function havaOzel(h) {
  const ms = mevsimId(S.gun + 1);
  if (h === 'acik' && ms === 'yaz' && sans(.18)) return 'sicak';
  if (h === 'bulutlu' && ms !== 'yaz' && sans(adaVar('sisli') ? .35 : .15)) return 'sis';
  if (h === 'yagmur' && (ms === 'kis' || ms === 'ilkbahar') && sans(.15)) return 'dolu';
  if (h === 'yagmur' && adaVar('firtinali') && sans(.25)) return 'firtina';
  return h;
}

// --- her 15 dakikada
function dunyaTik(opt, disarida, geceMi, havaSimdi) {
  const g = S.g, D = S.durum, uyku = !!opt.uyku;
  if (adaVar('kurak')) g.su -= .07;
  if (havaSimdi === 'sicak' && !geceMi) g.su -= disarida ? .6 : .25;
  if (havaSimdi === 'dolu' && disarida && sans(.04)) { g.sag -= 3; sonYaz('Dolu taneleri başına omzuna yağıyor! Bir yere sığın.','Hailstones pelt you! Find shelter.', '¡El granizo te golpea! Busca refugio.'); }
  if (havaSimdi === 'sis' && disarida) g.mor -= .03;
  // fitil
  if (geceMi && S.lamba.acik) { S.lamba.fitil = Math.max(0, (S.lamba.fitil ?? 100) - .25); if (S.lamba.fitil <= 0) { S.lamba.acik = false; sonYaz('Fitil sonuna kadar yandı, lamba söndü! Yedek fitil tak.','The wick burnt down and the lamp went out! Fit a spare wick.', '¡La mecha se consumió y la lámpara se apagó! Pon una mecha de repuesto.'); } }
  // hastalıklar
  if (opt.agir && g.en < 30 && !D.bel && sans(.025)) { D.bel = { bit:S.dk + 2880 }; sonYaz('Bir şeyi kaldırırken belinde bir şey kütledi. Ah!','Something clicked in your back as you lifted. Ouch!', 'Algo te crujió en la espalda al levantar peso. ¡Ay!'); }
  if (D.bel) { g.en -= opt.agir ? .5 : .1; if (S.dk >= D.bel.bit) { delete D.bel; sonYaz('Belin açıldı.','Your back has eased.', 'Se te ha aliviado la espalda.'); } }
  const h = saat();
  if (disarida && !geceMi && h >= 11 && h <= 15 && (havaSimdi === 'sicak' || (havaSimdi === 'acik' && mevsimId() === 'yaz')) && !D.gunes && sans(.035)) { D.gunes = { bit:S.dk + 1440 }; sonYaz('Güneş tepende kavuruyor. Omuzların yandı!','The sun is scorching. Your shoulders are burnt!', 'El sol abrasa. ¡Se te han quemado los hombros!'); }
  if (D.gunes) { g.su -= .2; g.sag -= .03; if (S.dk >= D.gunes.bit) { delete D.gunes; sonYaz('Güneş yanığın geçti.','Your sunburn has healed.', 'Tu quemadura solar se ha curado.'); } }
  if (D.dis) g.mor -= .14;
  if (D.yalniz) { g.mor -= .06; if (!uyku) g.en -= .1; if (g.mor >= 55) { delete D.yalniz; sonYaz('İçindeki o ağır sis dağıldı.','The heavy fog inside you lifts.', 'La pesada niebla de tu interior se disipa.'); } }
  // hayvanlar akşam yemi bekler, yaz sıcağında keçi çok su ister
}

// --- her sabah
function dunyaSabah() {
  let tr = '', en = '', es = '';
  const ek = (a, b, c) => { tr += ' ' + a; en += ' ' + b; es += ' ' + (c ?? b); };
  const dun = S.geceHava;
  // fener bakımı
  if (S.lamba.disli !== undefined && S.gece.yanmisti) S.lamba.disli = Math.max(0, S.lamba.disli - 6);
  if ((dun === 'firtina' && sans(.12)) || (dun === 'dolu' && sans(.3))) { if (S.lamba.cam !== false) { S.lamba.cam = false; ek('Gece fener odasının camlarından biri kırıldı! Işık rüzgârda titriyor.','In the night one of the lantern panes broke! The flame gutters in the wind.', '¡Por la noche se rompió uno de los cristales de la linterna! La llama tiembla con el viento.'); gunlukYaz('Fenerin camı kırıldı. İki şişe camı ve reçineyle yamayabilirim.','The lantern glass broke. I could patch it with bottle glass and resin.', 'Se rompió el cristal de la linterna. Podría remendarlo con cristal de botella y resina.'); } }
  if (adaVar('tuzluRuzgar')) S.lamba.mercek = Math.max(0, S.lamba.mercek - 8);
  // stok bonusları
  if (adaVar('bolMidye')) S.stok.midye = Math.min(STOK.midye[1], S.stok.midye + 3);
  if (adaVar('balikli') && S.yapi.tuzak && S.tuzakBalik < 3 && sans(.35)) S.tuzakBalik++;
  if (dun === 'dolu' && S.bahce && S.bahce.ekili) { S.bahce.buyume = Math.max(0, S.bahce.buyume - 2); ek('Dolu bahçeyi dövmüş.','The hail battered the garden.', 'El granizo ha machacado el huerto.'); }
  // hayvanlar
  const hv = S.hayvan;
  if (hv.tavuk) { const yem = hv.yemGun === S.gun - 1; let n = 0; for (let i = 0; i < hv.tavuk; i++) if (sans(yem ? .6 : .25)) n++; hv.yumurta = Math.min(6, hv.yumurta + n); if (n) ek(`Tavuklar ${n} yumurta yumurtladı.`, `The hens laid ${n} egg(s).`, `Las gallinas pusieron ${n} huevo(s).`); }
  if (hv.keci === 'evcil') { const yem = hv.keciYem === S.gun - 1; const n = yem ? rnd(1, 2) : sans(.4) ? 1 : 0; hv.sut = Math.min(4, hv.sut + n); }
  // zararlılar
  if (S.gun >= 8) {
    const yiyecek = Object.keys(S.canta).filter(id => K[id].yemek && id !== 'konserve' && !K[id].hatira);
    if (yiyecek.length && sans(.16)) {
      if (S.yapi.kapan) { if (sans(.5)) ek('Kapana bir fare yakalanmış.','A rat was caught in the trap.', 'Una rata cayó en la trampa.'); }
      else { const id = yiyecek[rnd(0, yiyecek.length - 1)]; ekle(id, -1); ek(`🐀 Fareler erzakına dadanmış: bir ${N(K[id].ad).toLowerCase()} gitti. (Fare kapanı kur)`, `🐀 Rats got into your stores: one ${N(K[id].ad).toLowerCase()} is gone. (Build a rat trap)`, `🐀 Las ratas se metieron en tus provisiones: falta ${N(K[id].ad).toLowerCase()}. (Construye una trampa para ratas)`); }
    }
    if (S.kurutma.length && !S.yapi.korkuluk && sans(.28)) { const n = Math.min(S.kurutma.length, rnd(1, 2)); S.kurutma.splice(0, n); ek(`Martılar çardaktan ${n} balık kaptı! (Korkuluk kur)`, `Gulls snatched ${n} fish from the rack! (Build a scarecrow)`, `¡Las gaviotas robaron ${n} pescado(s) del tendedero! (Construye un espantapájaros)`); }
  }
  // hastalıklar
  if (S.gun >= 10 && !S.durum.dis && sans(.015 + (S.diyet || []).filter(x => x === 'kurubalik' || x === 'tuzbalik').length * .01)) { S.durum.dis = {}; ek('Bir dişin zonklamaya başladı.','A tooth has started throbbing.', 'Una muela ha empezado a latirte.'); }
  if (S.g.mor < 25 && !S.durum.yalniz && !(S.kerem && S.kerem.durum === 'iyi') && !(S.yannis && S.yannis.asama >= 3) && sans(.5)) { S.durum.yalniz = {}; ek('Sabah kalkmak istemedin. Yalnızlık çöktü.','You didn\'t want to get up this morning. Loneliness has set in.', 'Esta mañana no querías levantarte. La soledad se ha instalado.'); }
  // beslenme çeşitliliği
  const son = (S.diyet || []).slice(-8), farkli = new Set(son).size;
  if (son.length >= 5 && farkli >= 5) { S.g.mor = kis(S.g.mor + 5); ek('Çeşitli besleniyorsun; kendini iyi hissediyorsun.','You\'ve been eating a varied diet; you feel good.', 'Comes variado; te sientes bien.'); }
  // tüccar
  if (S.tuccar && S.gun === S.tuccar.gun) {
    if (S.hava === 'firtina' || mevsimId() === 'kis' && sans(.4)) { S.tuccar.gun++; }
    else { ek('⛵ Hüsnü Kaptan\'ın teknesi koya demirledi! Akşama kadar kalacak; takas edebilirsin.','⛵ Captain Hüsnü\'s boat has anchored in the cove! He stays until evening; you can trade.', '⛵ ¡El barco del capitán Hüsnü ha fondeado en la cala! Se queda hasta la tarde; puedes comerciar.'); S.tuccar.burada = S.gun; S.tuccar.gun = S.gun + rnd(9, 12); }
  }
  // sonsuz mod: her 30 günde erzak gemisi
  if (S.sonsuz && S.gun % 30 === 0) { ekle('gaz', 3); ekle('konserve', 3); ekle('kibrit', 6); ekle('ilac'); ek('🚢 Erzak gemisi iskeleye malzeme bıraktı: gaz yağı, konserve, kibrit, ilaç.','🚢 The supply ship left stores on the jetty: kerosene, tins, matches, medicine.', '🚢 El barco de provisiones dejó suministros en el muelle: queroseno, conservas, cerillas, medicina.'); }
  S.gece.yanmisti = false;
  return [tr, en, es];
}

// rastgele sabah olayları (deprem)
OLAYLAR.deprem = { ik:'🌋', baslik:['Yer sarsıldı','The ground shook', 'La tierra tembló'],
  metin:()=>{ S.depremGun = S.gun; S.g.mor = kis(S.g.mor - 8); const r = rnd(0, 2); let ek = ['',''];
    if (r === 0 && S.yapi.sarnic) { S.sarnicSu = 0; ek = ['Sarnıcın duvarı çatladı, suyu boşaldı.','The cistern wall cracked and drained.', 'La pared del aljibe se agrietó y se vació.']; }
    else if (r === 1) { S.stok.kristal = Math.min(STOK.kristal[1], (S.stok.kristal || 0) + 3); ek = ['Mağaranın içinden taş sesleri geldi; yeni kristal damarları açılmış olabilir.','Rock falls echoed in the cave; new crystal veins may be exposed.', 'Hubo desprendimientos en la cueva; quizá hayan quedado al descubierto nuevas vetas de cristal.']; }
    else { S.lamba.mercek = Math.max(0, S.lamba.mercek - 30); ek = ['Fener odasında mercek yerinden oynadı ve tozlandı.','The lens in the lantern room shifted and filled with dust.', 'La lente de la sala de la linterna se movió y se llenó de polvo.']; }
    return ['Şafakta derinden bir gürültü geldi, sonra bütün kule sallandı. Raflardan şişeler düştü. Kısa sürdü ama kalbin hâlâ çarpıyor.<br><br>' + ek[0], 'At dawn a deep rumble came, then the whole tower shook. Bottles fell off the shelves. It was brief, but your heart is still racing.<br><br>' + ek[1], 'Al amanecer llegó un rugido profundo y luego toda la torre tembló. Las botellas cayeron de los estantes. Duró poco, pero el corazón aún te late con fuerza.<br><br>' + (ek[2] ?? ek[1])]; },
  secenek:()=>[{ ad:['Toparlan','Pull yourself together', 'Recomponerse'] }] };
function dunyaOlay() {
  if (S.gun >= 15 && S.gun - (S.depremGun || 0) > 30 && sans(.025)) return 'deprem';
  return null;
}

// ---------------------------------------------------------------- beslenme
function diyet(id) {
  S.diyet = S.diyet || [];
  const once = S.diyet.slice(-3);
  S.diyet.push(id); if (S.diyet.length > 12) S.diyet.shift();
  if (once.length === 3 && once.every(x => x === id)) { S.g.mor = kis(S.g.mor - 5); return [' Yine aynı şey… bıktın. (Moral −5)',' The same thing again… you\'re sick of it. (Morale −5)', ' Otra vez lo mismo… estás harto. (Moral −5)']; }
  if (!S.diyet.slice(-7, -1).includes(id)) { S.g.mor = kis(S.g.mor + 3); return [' Damağında yeni bir tat. (Moral +3)',' A new taste on your tongue. (Morale +3)', ' Un sabor nuevo en la boca. (Moral +3)']; }
  return ['','',''];
}

// ---------------------------------------------------------------- yer kartları (yeni)
function dunyaKartlari(y) {
  const l = [];
  if (y === 'fener' && S.hayvan && S.hayvan.tavuk) l.push('kumes');
  if (y === 'fener' && S.hayvan && S.hayvan.keci === 'evcil') l.push('agil');
  if (y === 'burun' && S.hayvan && S.hayvan.keci !== 'evcil' && (S.gun >= 5 || adaVar('kecili'))) l.push('keci');
  if (y === 'gemi' && !S.sandalYer) l.push('sandal');
  if (S.sandalYer === y) l.push('sandalk');
  if (y === 'koy' && S.tuccar && S.tuccar.burada === S.gun && saat() < 19) l.push('tuccar');
  return l;
}
const TAKAS_DEGER = { kurubalik:3, tuzbalik:3, balikyagi:4, yag:4, peynir:4, otlupeynir:5, inci:8, kristal:3, kabuk:1, hazine:30, sut:2, yumurta:1, recine:2, tuz:1, kfistik:2, salamura:2, sebze:1, fistik:1 };
const TAKAS_MAL = { gaz:8, kibrit:2, ilac:10, konserve:4, kahve:4, kumas:3, tohum:2, halat:3, sise:2 };

function ekYerEylemleri(id, e) {
  const g = gece();
  switch (id) {
    case 'lamba': {
      const fitil = Math.round(S.lamba.fitil ?? 100), disli = Math.round(S.lamba.disli ?? 100);
      e.push({ bilgi:L(`🕯️ Fitil %${fitil} · ⚙️ Dişliler %${disli}${S.lamba.cam === false ? ' · ❗ Cam kırık' : ''}`, `🕯️ Wick ${fitil}% · ⚙️ Gears ${disli}%${S.lamba.cam === false ? ' · ❗ Glass broken' : ''}`, `🕯️ Mecha ${fitil}% · ⚙️ Engranajes ${disli}%${S.lamba.cam === false ? ' · ❗ Cristal roto' : ''}`) });
      if (var_('recine')) e.push({ ad:L('Reçine koy (+1.5 saat)','Add resin (+1.5 h)', 'Echar resina (+1,5 h)'), dk:10, en:0, fn:()=>{ ekle('recine', -1); S.lamba.yakit += 1.5; return tr2('Reçineyi hazneye attın. Çam kokulu bir alev.','You drop resin into the reservoir. A pine-scented flame.', 'Echas resina en el depósito. Una llama con olor a pino.'); } });
      e.push({ ad:L('Fitili değiştir','Replace the wick', 'Cambiar la mecha'), dk:20, en:1, kosul: var_('fitil') && fitil < 90, neden: !var_('fitil') ? L('Yedek fitil gerekli (Üret: 3 lif).','You need a spare wick (Craft: 3 fibre).', 'Necesitas una mecha de repuesto (Fabricar: 3 de fibra).') : L('Fitil daha iyi durumda.','The wick is still good.', 'La mecha aún está bien.'),
        fn:()=>{ ekle('fitil', -1); S.lamba.fitil = 100; return tr2('Yeni fitili taktın. Alev dimdik.','You fit the new wick. The flame stands tall.', 'Pones la mecha nueva. La llama se alza recta.'); } });
      const yagId = var_('balikyagi') ? 'balikyagi' : var_('yag') ? 'yag' : null;
      e.push({ ad:L('Dönen dişlileri yağla','Oil the rotating gears', 'Engrasar los engranajes giratorios'), dk:30, en:3, kosul: !!yagId && disli < 80, neden: !yagId ? L('Zeytinyağı ya da balık yağı gerekli.','You need olive oil or fish oil.', 'Necesitas aceite de oliva o de pescado.') : L('Dişliler iyi dönüyor.','The gears turn smoothly.', 'Los engranajes giran con suavidad.'),
        fn:()=>{ ekle(yagId, -1); ekle('sise'); S.lamba.disli = 100; beceri('zanaat', .5); return tr2('Dişlileri yağladın. Mercek yağ gibi dönüyor.','You oil the gears. The lens turns like silk.', 'Engrasas los engranajes. La lente gira como la seda.'); } });
      if (S.lamba.cam === false) e.push({ ad:L('Kırık camı yamala (2 şişe + reçine)','Patch the broken pane (2 bottles + resin)', 'Remendar el cristal roto (2 botellas + resina)'), dk:60, en:4, ana:true, kosul: var_('sise', 2) && var_('recine'), neden:L('2 boş şişe ve 1 reçine gerekli (reçine çam korusunda).','Needs 2 empty bottles and 1 resin (resin in the pine grove).', 'Necesita 2 botellas vacías y 1 de resina (la resina está en el pinar).'),
        fn:()=>{ ekle('sise', -2); ekle('recine', -1); S.lamba.cam = true; beceri('zanaat', 2); return tr2('Şişeleri kesip reçineyle çerçeveye yapıştırdın. Rüzgâr artık alevi bulamıyor.','You cut the bottles and glued the glass into the frame with resin. The wind can\'t reach the flame now.', 'Cortaste las botellas y pegaste el cristal al marco con resina. El viento ya no alcanza la llama.'); } });
      break;
    }
    case 'deniz': {
      if (var_('olta') && AYAR.mini !== false) { const i = e.findIndex(x => x.ad && x.ad.indexOf(L('Oltayla','Fish with', 'Pescar con')) === 0); if (i >= 0) e[i] = Object.assign({}, e[i], { ad:e[i].ad + ' 🎯', ozel:()=>baliklama() }); }
      break;
    }
    case 'kadirga':
      if (var_('hazineH')) e.push({ ad:L('Haritadaki noktaya dal 🎯','Dive at the map\'s mark 🎯', 'Bucear en la marca del mapa 🎯'), dk:45, en:10, ana:true, kosul: var_('gozluk') && !S.hz.bulundu, neden: S.hz.bulundu ? L('Sandığı zaten çıkardın.','You already raised the chest.', 'Ya sacaste el cofre.') : L('Dalış gözlüğü gerekli (kaptan kamarasında olabilir).','You need diving goggles (maybe in the captain\'s cabin).', 'Necesitas gafas de buceo (quizá en el camarote del capitán).'), ozel:()=>dalis() });
      if (S.gun >= 6 && !S.hz.p.includes(1)) e.push({ bilgi:L('Kumda yarı gömülü bir şey parlıyor gibi…','Something half-buried seems to glint in the sand…', 'Algo medio enterrado parece brillar en la arena…') });
      break;
    case 'duvarlar':
      e.push({ ad:L('Meşaleyle derinlere in','Go deeper with a torch', 'Bajar más hondo con una antorcha'), dk:60, en:6, kosul: var_('mesale') && !S.derinMagara, neden: S.derinMagara ? L('Derinleri zaten keşfettin.','You\'ve already explored the depths.', 'Ya has explorado las profundidades.') : L('Meşale gerekli (Üret: dal + reçine + kumaş).','You need a torch (Craft: branch + resin + cloth).', 'Necesitas una antorcha (Fabricar: rama + resina + tela).'),
        fn:()=>{ ekle('mesale', -1); S.derinMagara = true; ekle('kamera'); S.film = 12; ekle('kristal', 2); S.g.mor = kis(S.g.mor + 10);
          gunlukYaz('Mağaranın en dibinde Nikos\'un fotoğraf makinesini buldum. Bir rulo film de var. Bu adayı {YAKIN_DAT} göstereceğim.','At the bottom of the cave I found Nikos\'s camera, with a roll of film. I\'ll show this island to {YAKIN}.', 'En el fondo de la cueva encontré la cámara de Nikos, con un rollo de película. Le enseñaré esta isla a {YAKIN}.');
          return tr2('Meşalenin ışığında dar bir geçit… En dipte, yağlı bir beze sarılmış körüklü bir fotoğraf makinesi ve 12 pozluk film! 📷 Ayrıca 2 kristal.','By torchlight, a narrow passage… At the very bottom, a bellows camera wrapped in oilcloth, and 12 exposures of film! 📷 Also 2 crystals.', 'A la luz de la antorcha, un pasadizo estrecho… ¡Al fondo, una cámara de fuelle envuelta en hule y 12 exposiciones de película! 📷 También 2 cristales.'); } });
      break;
    case 'camlar':
      e.push({ ad:L('Reçine topla','Collect resin', 'Recoger resina') + sk('recine'), dk:40, en:4, ana:true, kosul: var_('bicak') && stokVar('recine'), neden: !var_('bicak') ? L('Taş bıçak gerekli.','You need a stone knife.', 'Necesitas un cuchillo de piedra.') : L('Ağaçlar yeniden reçine salgılıyor. Yarın gel.','The trees are still weeping fresh resin. Come back tomorrow.', 'Los árboles aún están soltando resina fresca. Vuelve mañana.'),
        fn:()=>L('Kabuğu çizip damlaları topladın: ','You score the bark and collect the drops: ', 'Haces un corte en la corteza y recoges las gotas:') + topla('recine', Array(rnd(1, 2)).fill('recine')) + '.' });
      e.push({ ad:L('Kuru çam dalı topla','Gather dry pine branches', 'Recoger ramas secas de pino') + sk('camodun'), dk:30, en:4, ...stokKosul('camodun'), fn:()=>L('Topladın: ','You gather: ', 'Recoges:') + topla('camodun', ['odun', 'odun', ...(sans(.4) ? ['dal'] : [])]) + '.' + yaralan(.05) });
      e.push({ ad:L('Çamların altında dinlen','Rest under the pines', 'Descansar bajo los pinos'), dk:30, en:0, kosul: S.bakti.cam !== S.gun, neden:L('Bugün yeterince dinlendin.','You\'ve rested enough today.', 'Ya has descansado bastante hoy.'), fn:()=>{ S.bakti.cam = S.gun; S.g.mor = kis(S.g.mor + 6); S.g.en = kis(S.g.en + 6); return tr2('Reçine kokusu, rüzgârın uğultusu. Gözlerini kapadın.','The smell of resin, the hum of the wind. You close your eyes.', 'Olor a resina, el zumbido del viento. Cierras los ojos.'); } });
      break;
    case 'kozalak':
      e.push({ ad:L('Kozalak topla, fıstık ayıkla','Gather cones, pick out nuts', 'Recoger piñas y sacar piñones') + sk('fistik'), dk:40, en:3, ana:true, ...stokKosul('fistik', L('Kozalaklar sonbahar ve kışın dolar.','The cones are full in autumn and winter.', 'Las piñas están llenas en otoño e invierno.')), fn:()=>L('Ayıkladın: ','You pick out: ', 'Sacas:') + topla('fistik', Array(rnd(2, 3)).fill('fistik')) + '.' });
      if (S.gun >= 6 && !S.hz.p.includes(2) && sans(.5)) e.push({ bilgi:L('Bir çamın kovuğuna sıkıştırılmış eski bir deri torba görüyorsun.','You see an old leather pouch jammed into a hollow pine.', 'Ves una vieja bolsa de cuero metida en el hueco de un pino.') });
      if (S.gun >= 6 && !S.hz.p.includes(2)) e.push({ ad:L('Kovuğa uzan','Reach into the hollow', 'Meter la mano en el hueco'), dk:15, en:1, fn:()=>{ if (sans(.5)) { S.hz.p.push(2); ekle('haritaP'); return hazineParca(); } return tr2('Kovuk boş… Belki başka bir ağaçtır.','The hollow is empty… maybe another tree.', 'El hueco está vacío… quizá sea otro árbol.'); } });
      break;
    case 'tavalar':
      e.push({ ad:L('Tuz kazı','Scrape salt', 'Rascar sal') + sk('tuz'), dk:45, en:5, ana:true, ...stokKosul('tuz', L('Tavalar ıslak. Güneşli günlerde yeniden kabuk bağlar.','The pans are wet. A crust forms again in sunny weather.', 'Las salinas están mojadas. La costra vuelve a formarse con días de sol.')), fn:()=>{ const t = L('Kazıdın: ','You scrape: ', 'Rascas:') + topla('tuz', Array(rnd(1, 2)).fill('tuz')) + '.'; return t + (S.hava === 'sicak' || S.hava === 'acik' ? '' : ''); } });
      break;
    case 'lagun':
      e.push({ ad:L('Sığlıkta karides ve midye topla','Gather shrimp and mussels in the shallows', 'Recoger gambas y mejillones en los bajíos') + sk('lagun'), dk:40, en:4, ana:true, ...stokKosul('lagun'), fn:()=>L('Topladın: ','You gather: ', 'Recoges:') + topla('lagun', [sec([['midye',3],['balik',1]]), sec([['midye',2],['kabuk',1]])]) + '.' });
      e.push({ ad:L('Flamingoları seyret','Watch the flamingos', 'Observar los flamencos'), dk:20, en:0, kosul: S.bakti.lagun !== S.gun, neden:L('Bugün seyrettin.','You watched today.', 'Ya los has observado hoy.'), fn:()=>{ S.bakti.lagun = S.gun; S.g.mor = kis(S.g.mor + 7); return tr2('Pembe kanatlar sığ suda bir dans gibi açılıp kapanıyor.','Pink wings open and close in the shallows like a dance.', 'Alas rosadas se abren y cierran en los bajíos como en un baile.'); } });
      break;
    case 'zirve':
      e.push({ ad:L('Ufku tara','Scan the horizon', 'Escudriñar el horizonte'), dk:20, en:1, ana:true, fn:()=>{ S.g.mor = kis(S.g.mor + 3); return S.gemiGecer ? tr2('Güneyde bir geminin dumanı! Bu gece fener mutlaka yanmalı.','A ship\'s smoke to the south! The light must burn tonight.', '¡El humo de un barco al sur! La luz debe arder esta noche.') : tr2('Ege bomboş. Uzakta Midilli\'nin dağları.','The Aegean is empty. Far off, the mountains of Lesbos.', 'El Egeo está vacío. A lo lejos, las montañas de Lesbos.'); } });
      if (S.telsiz && !S.tepeAnten) e.push({ ad:L('Telsiz antenini tepeye kur','Rig the radio antenna on the hill', 'Instalar la antena de radio en la colina'), dk:120, en:9, kosul: var_('halat') && var_('bakirtel') && var_('dal', 2), neden:L('1 halat, 1 bakır tel, 2 uzun dal gerekli.','Needs 1 rope, 1 copper wire, 2 long branches.', 'Necesita 1 cuerda, 1 alambre de cobre y 2 ramas largas.'),
        fn:()=>{ ekle('halat', -1); ekle('bakirtel', -1); ekle('dal', -2); S.tepeAnten = true; beceri('zanaat', 3); gunlukYaz('Tepeye uzun bir anten kurdum. Sesim artık İzmir\'e daha kolay ulaşır.','I rigged a tall antenna on the hill. My voice will reach İzmir more easily now.', 'Instalé una antena alta en la colina. Ahora mi voz llegará más fácilmente a Esmirna.'); return tr2('Anten kuruldu! Telsiz çağrıları artık daha kolay ulaşır ve 18:00\'den itibaren yapılabilir.','Antenna rigged! Radio calls reach more easily now, and you can call from 18:00.', '¡Antena instalada! Las llamadas de radio llegan mejor y puedes llamar desde las 18:00.'); } });
      break;
    case 'kusgozlem': {
      const KUSLAR = [['Ak pelikan','White pelican', 'Pelícano común'],['Leylek','White stork', 'Cigüeña blanca'],['Ebabil','Swift', 'Vencejo'],['Ada martısı','Audouin\'s gull', 'Gaviota de Audouin'],['Arıkuşu','Bee-eater', 'Abejaruco'],['Kerkenez','Kestrel', 'Cernícalo'],['Boz ötleğen','Sardinian warbler', 'Curruca cabecinegra'],['Karabatak','Shag', 'Cormorán moñudo'],['Puhu','Eagle owl', 'Búho real'],['Kızıl şahin','Long-legged buzzard', 'Busardo moro']];
      S.kuslar = S.kuslar || [];
      e.push({ bilgi:L(`Kuş defteri: ${S.kuslar.length} / ${KUSLAR.length} tür`, `Bird log: ${S.kuslar.length} / ${KUSLAR.length} species`, `Cuaderno de aves: ${S.kuslar.length} / ${KUSLAR.length} especies`) });
      e.push({ ad:L('Kuşları gözle','Watch the birds', 'Observar las aves'), dk:45, en:1, ana:true, kosul: S.bakti.kus !== S.gun, neden:L('Bugün yeterince gözledin.','You\'ve watched enough today.', 'Ya has observado bastante hoy.'),
        fn:()=>{ S.bakti.kus = S.gun; S.g.mor = kis(S.g.mor + 6); const yeni = KUSLAR.map((_, i) => i).filter(i => !S.kuslar.includes(i));
          if (yeni.length && sans(mevsimId() === 'ilkbahar' || mevsimId() === 'sonbahar' ? .8 : .45)) { const i = yeni[rnd(0, yeni.length - 1)]; S.kuslar.push(i); S.g.mor = kis(S.g.mor + 4); return tr2(`Deftere yeni bir tür: ${KUSLAR[i][0]}! (${S.kuslar.length}/${KUSLAR.length})`, `A new species for the log: ${KUSLAR[i][1]}! (${S.kuslar.length}/${KUSLAR.length})`, `¡Una especie nueva para el cuaderno: ${KUSLAR[i][2] || KUSLAR[i][1]}! (${S.kuslar.length}/${KUSLAR.length})`); }
          return tr2('Bildik kanatlar. Yine de içini açtı.','Familiar wings. Still, it lifts your heart.', 'Alas conocidas. Aun así, te alegran el corazón.'); } });
      break;
    }
    case 'kumes': {
      const hv = S.hayvan;
      e.push({ bilgi:L(`🥚 Folluktaki yumurta: ${hv.yumurta}. ${hv.yemGun === S.gun ? 'Bugün yem verdin.' : 'Bugün henüz yem vermedin; yem verilen tavuk daha çok yumurtlar.'}`, `🥚 Eggs in the nest: ${hv.yumurta}. ${hv.yemGun === S.gun ? 'Fed today.' : 'Not fed today yet; fed hens lay more.'}`, `🥚 Huevos en el nido: ${hv.yumurta}. ${hv.yemGun === S.gun ? 'Ya comieron hoy.' : 'Hoy aún no han comido; las gallinas alimentadas ponen más.'}`) });
      e.push({ ad:L('Yumurtaları topla','Collect the eggs', 'Recoger los huevos'), dk:5, en:0, ana:true, kosul: hv.yumurta > 0, neden:L('Folluk boş.','The nest is empty.', 'El nido está vacío.'), fn:()=>{ const n = hv.yumurta; hv.yumurta = 0; ekle('yumurta', n); return tr2(`🥚 ${n} tavuk yumurtası topladın.`, `🥚 You collect ${n} hen\'s egg(s).`, `🥚 Recoges ${n} huevo(s) de gallina.`); } });
      const yem = var_('zeytin', 2) ? 'zeytin' : var_('midye') ? 'midye' : var_('lif', 2) ? 'lif' : var_('fistik') ? 'fistik' : null;
      e.push({ ad:L('Tavuklara yem ver','Feed the hens', 'Dar de comer a las gallinas'), dk:10, en:0, kosul: !!yem && hv.yemGun !== S.gun, neden: hv.yemGun === S.gun ? L('Bugün yediler.','They\'ve eaten today.', 'Ya han comido hoy.') : L('2 zeytin, 1 midye, 2 lif ya da 1 fıstık gerekli.','Needs 2 olives, 1 mussel, 2 fibre or 1 pine nut.', 'Necesita 2 aceitunas, 1 mejillón, 2 de fibra o 1 piñón.'),
        fn:()=>{ ekle(yem, -(yem === 'zeytin' || yem === 'lif' ? 2 : 1)); hv.yemGun = S.gun; S.g.mor = kis(S.g.mor + 2); return tr2('Hanım ve Paşa yemin başına üşüştü.','Hanım and Paşa crowd round the feed.', 'Hanım y Paşa se arremolinan alrededor del pienso.'); } });
      break;
    }
    case 'keci': {
      const hv = S.hayvan, gerek = adaVar('kecili') ? 2 : 3, ot = var_('adacayi') ? 'adacayi' : var_('kekik') ? 'kekik' : var_('sebze') ? 'sebze' : null;
      e.push({ bilgi:L(`Güven: ${'🤍'.repeat(hv.keci || 0)}${'·'.repeat(gerek - (hv.keci || 0))} — her gün ot uzatırsan alışır.`, `Trust: ${'🤍'.repeat(hv.keci || 0)}${'·'.repeat(gerek - (hv.keci || 0))} — offer herbs every day and she'll get used to you.`, `Confianza: ${'🤍'.repeat(hv.keci || 0)}${'·'.repeat(gerek - (hv.keci || 0))} — ofrécele hierbas cada día y se acostumbrará a ti.`) });
      e.push({ ad:L('Avucunda ot uzat','Offer herbs from your palm', 'Ofrecer hierbas en la palma'), dk:40, en:2, ana:true, kosul: !!ot && hv.kesiGun !== S.gun, neden: hv.kesiGun === S.gun ? L('Bugün yeterince yaklaştın. Yarın yine gel.','You\'ve got close enough today. Come back tomorrow.', 'Hoy ya te has acercado bastante. Vuelve mañana.') : L('Adaçayı, kekik ya da sebze gerekli.','You need sage, thyme or vegetables.', 'Necesitas salvia, tomillo o verduras.'),
        fn:()=>{ ekle(ot, -1); hv.kesiGun = S.gun; if (sans(.8)) hv.keci = (hv.keci || 0) + 1;
          if (hv.keci >= gerek) { hv.keci = 'evcil'; hv.keciYem = S.gun; S.g.mor = kis(S.g.mor + 15); gunlukYaz('Keçi peşimden fenere kadar geldi! Adını Pamuk koydum.','The goat followed me all the way to the lighthouse! I named her Pamuk.', '¡La cabra me siguió hasta el faro! La llamé Pamuk.'); return tr2('Keçi avucundaki otu yedi ve başını eline sürttü. Sonra peşinden fenere kadar geldi! 🐐 Adı Pamuk.','The goat ate from your palm and rubbed her head on your hand. Then she followed you all the way to the lighthouse! 🐐 Her name is Pamuk.', 'La cabra comió de tu palma y frotó la cabeza contra tu mano. ¡Luego te siguió hasta el faro! 🐐 Se llama Pamuk.'); }
          return tr2('Keçi ürkek ürkek yaklaştı, otu kaptı.','The goat edged closer and snatched the herbs.', 'La cabra se acercó con recelo y te arrebató las hierbas.'); } });
      break;
    }
    case 'agil': {
      const hv = S.hayvan, yem = var_('adacayi') ? 'adacayi' : var_('kekik') ? 'kekik' : var_('lif', 2) ? 'lif' : var_('zeytin', 2) ? 'zeytin' : null;
      e.push({ bilgi:L(`🥛 Sağılacak süt: ${hv.sut}`, `🥛 Milk ready: ${hv.sut}`, `🥛 Leche lista: ${hv.sut}`) });
      e.push({ ad:L('Pamuk\'u sağ','Milk Pamuk', 'Ordeñar a Pamuk'), dk:15, en:1, ana:true, kosul: hv.sut > 0, neden:L('Henüz süt yok. Yemlenen keçi her sabah süt verir.','No milk yet. A fed goat gives milk every morning.', 'Aún no hay leche. Una cabra alimentada da leche cada mañana.'), fn:()=>{ const n = hv.sut; hv.sut = 0; ekle('sut', n); return tr2(`🥛 ${n} kap süt sağdın.`, `🥛 You milk ${n} cup(s).`, `🥛 Ordeñas ${n} taza(s).`); } });
      e.push({ ad:L('Pamuk\'a yem ver','Feed Pamuk', 'Dar de comer a Pamuk'), dk:10, en:0, kosul: !!yem && hv.keciYem !== S.gun, neden: hv.keciYem === S.gun ? L('Bugün doydu.','She\'s eaten today.', 'Ya ha comido hoy.') : L('Ot, 2 lif ya da 2 zeytin gerekli.','Needs herbs, 2 fibre or 2 olives.', 'Necesita hierbas, 2 de fibra o 2 aceitunas.'),
        fn:()=>{ ekle(yem, -(yem === 'lif' || yem === 'zeytin' ? 2 : 1)); hv.keciYem = S.gun; S.g.mor = kis(S.g.mor + 3); return tr2('Pamuk mutlu mutlu geviş getiriyor.','Pamuk chews contentedly.', 'Pamuk rumia satisfecha.'); } });
      break;
    }
    case 'sandal':
      e.push({ bilgi:L('Onarmak için: 4 uzun dal, 3 çivi, 2 halat, 2 reçine (kalafat) ve taş bıçak.','To repair: 4 long branches, 3 nails, 2 ropes, 2 resin (caulking) and a stone knife.', 'Para repararlo: 4 ramas largas, 3 clavos, 2 cuerdas, 2 de resina (para calafatear) y un cuchillo de piedra.') });
      e.push({ ad:L('Sandalı onar','Repair the rowboat', 'Reparar el bote'), dk:zSure(180), en:14, ana:true, opt:{agir:true}, kosul: var_('dal', 4) && var_('civi', 3) && var_('halat', 2) && var_('recine', 2) && var_('bicak'), neden:L('Malzeme eksik. Reçine çam korusunda.','Materials missing. Resin is in the pine grove.', 'Faltan materiales. La resina está en el pinar.'),
        fn:()=>{ ekle('dal', -4); ekle('civi', -3); ekle('halat', -2); ekle('recine', -2); S.sandalYer = 'koy'; beceri('zanaat', 4); gunlukYaz('Geminin sandalını onardım. Artık gelgit beklemeden Kum Dilimi\'ne gidebilirim.','I repaired the ship\'s rowboat. Now I can reach Sand Sliver without waiting for the tide.', 'Reparé el bote del barco. Ahora puedo llegar a la Lengua de Arena sin esperar a la marea.');
          return tr2('Sandal suya oturdu ve su almadı! Koya çektin. 🚣','The boat sits in the water and doesn\'t leak! You haul it to the cove. 🚣', '¡El bote flota y no hace agua! Lo arrastras hasta la cala. 🚣'); } });
      break;
    case 'sandalk': {
      const hedef = S.yer === 'adacik' ? 'koy' : 'adacik';
      const firt = (g ? S.geceHava : S.hava) === 'firtina';
      if (hedef === 'adacik' && S.harita) e.push({ ad:L('Kum Dilimi\'ne kürek çek','Row to Sand Sliver', 'Remar hasta la Lengua de Arena'), dk:40, en:6, ana:true, kosul:!firt, neden:L('Fırtınada denize açılamazsın.','You can\'t put out in a storm.', 'No puedes salir al mar con tormenta.'), fn:()=>{ S.yer = 'adacik'; S.sandalYer = 'adacik'; S.ist.adacik++; beceri('dayan', .5); return tr2('Kürek çekerek Kum Dilimi\'ne vardın. Sandal kumda seni bekliyor; dönüş için gelgit beklemen gerekmez.','You row to Sand Sliver. The boat waits on the sand; no need to wait for the tide to return.', 'Remas hasta la Lengua de Arena. El bote te espera en la arena; no hace falta esperar a la marea para volver.'); } });
      if (hedef === 'koy') e.push({ ad:L('Koya kürek çek','Row back to the cove', 'Volver remando a la cala'), dk:40, en:6, ana:true, kosul:!firt, neden:L('Fırtınada denize açılamazsın.','You can\'t put out in a storm.', 'No puedes salir al mar con tormenta.'), fn:()=>{ S.yer = 'koy'; S.sandalYer = 'koy'; return tr2('Koya döndün.','You row back to the cove.', 'Vuelves remando a la cala.'); } });
      e.push({ ad:L('Ağ at','Cast the net', 'Lanzar la red'), dk:90, en:7, kosul: var_('ag') && !firt, neden: firt ? L('Fırtınada olmaz.','Not in a storm.', 'Con tormenta no.') : L('Balık ağı gerekli (Üret: 6 lif + halat).','You need a net (Craft: 6 fibre + rope).', 'Necesitas una red (Fabricar: 6 de fibra + cuerda).'),
        fn:()=>{ beceri('balik', 1.5); const n = rnd(1, 3) + (sev('balik') >= 2 ? 1 : 0); return L('Ağ ağır geldi: ','The net comes up heavy: ', 'La red sube pesada:') + bulguYaz(Array(n).fill('balik').concat(sans(.3) ? ['ahtapot'] : [])) + '.'; } });
      break;
    }
    case 'tuccar': {
      const t = S.tuccar;
      e.push({ bilgi:L(`Kaptan bıyığını burdu: “Neyin var, neyim var, bakalım.” · 💰 Alacağın: <b>${t.kredi}</b>`, `The captain twirls his moustache: “Let's see what you've got and what I've got.” · 💰 Credit: <b>${t.kredi}</b>`, `El capitán se retuerce el bigote: “A ver qué tienes tú y qué tengo yo.” · 💰 Crédito: <b>${t.kredi}</b>`) });
      for (const [id, v] of Object.entries(TAKAS_DEGER)) if (var_(id)) e.push({ ad:L(`Sat: ${K[id].ik} ${K[id].ad[0]} (+${v})`, `Sell: ${K[id].ik} ${K[id].ad[1]} (+${v})`, `Vender: ${K[id].ik} ${N(K[id].ad)} (+${v})`), dk:5, en:0,
        fn:()=>{ ekle(id, -1); t.kredi += v; if (id === 'hazine') { vicdan(-2); S.hz.satildi = true; gunlukYaz('Venedik sandığını Hüsnü Kaptan\'a sattım. Kimse sormadı, ben de söylemedim.','I sold the Venetian chest to Captain Hüsnü. Nobody asked, and I didn\'t tell.', 'Le vendí el cofre veneciano al capitán Hüsnü. Nadie preguntó y yo no dije nada.'); } return tr2(`${K[id].ad[0]} verdin. Alacağın: ${t.kredi}`, `You hand over the ${K[id].ad[1].toLowerCase()}. Credit: ${t.kredi}`, `Entregas: ${N(K[id].ad).toLowerCase()}. Crédito: ${t.kredi}`); } });
      for (const [id, v] of Object.entries(TAKAS_MAL)) e.push({ ad:L(`Al: ${K[id].ik} ${K[id].ad[0]} (−${v})`, `Buy: ${K[id].ik} ${K[id].ad[1]} (−${v})`, `Comprar: ${K[id].ik} ${N(K[id].ad)} (−${v})`), dk:5, en:0, kosul: t.kredi >= v, neden:'',
        fn:()=>{ t.kredi -= v; ekle(id, id === 'kibrit' ? 3 : 1); return tr2(`${K[id].ad[0]} aldın.`, `You get: ${K[id].ad[1].toLowerCase()}.`, `Recibes: ${N(K[id].ad).toLowerCase()}.`); } });
      e.push({ ad:L('Film var mı? (−3)','Any film? (−3)', '¿Tiene película? (−3)'), dk:5, en:0, kosul: t.kredi >= 3 && var_('kamera'), neden: var_('kamera') ? L('Alacağın yetmiyor.','Not enough credit.', 'No tienes crédito suficiente.') : L('Fotoğraf makinen yok.','You have no camera.', 'No tienes cámara.'), fn:()=>{ t.kredi -= 3; S.film += 6; return tr2('Kaptan sandığından 6 pozluk bir film çıkardı.','The captain digs out a 6-exposure roll of film.', 'El capitán saca un rollo de película de 6 exposiciones.'); } });
      break;
    }
    case 'evler':
      if (S.gun >= 6 && !S.hz.p.includes(3)) e.push({ ad:L('Muhtarın evindeki sandığı kurcala','Rummage in the headman\'s chest', 'Rebuscar en el baúl del alcalde'), dk:20, en:1, fn:()=>{ if (sans(.45)) { S.hz.p.push(3); ekle('haritaP'); return hazineParca(); } return tr2('Eski tapu kâğıtları ve fareler. Yine de bir şey var gibi…','Old deeds and mice. Still, there seems to be something…', 'Escrituras viejas y ratones. Aun así, parece que hay algo…'); } });
      break;
    case 'kumsal2':
      if (S.gun >= 6 && !S.hz.p.includes(1)) e.push({ ad:L('Kumdaki şişeyi çıkar','Dig out the bottle in the sand', 'Desenterrar la botella de la arena'), dk:15, en:1, fn:()=>{ if (sans(.5)) { S.hz.p.push(1); ekle('haritaP'); return hazineParca(); } return tr2('Sadece kırık bir şişe.','Just a broken bottle.', 'Solo una botella rota.'); } });
      break;
    case 'korkuluk': e.push({ bilgi:L('Martılar çardağa yaklaşamıyor.','The gulls can\'t get near the rack.', 'Las gaviotas no pueden acercarse al tendedero.') }); break;
    case 'kapan': e.push({ bilgi:L('Erzakın farelerden korunuyor.','Your stores are safe from rats.', 'Tus provisiones están a salvo de las ratas.') }); break;
  }
}
function hazineParca() {
  const n = S.canta.haritaP || 0;
  if (n >= 3) { ekle('haritaP', -3); ekle('hazineH'); gunlukYaz('Üç parça birleşti: bir hazine haritası! Kadırganın pruvasından on kulaç doğuda, dipte bir şey var.','The three pieces fit together: a treasure map! Ten fathoms east of the galley\'s bow, something lies on the seabed.', 'Las tres piezas encajan: ¡un mapa del tesoro! Diez brazas al este de la proa de la galera hay algo en el fondo del mar.'); return tr2('Son parça! Üçünü yan yana koyunca bir harita oldu: kadırganın yanında, dipte bir X. 🗺️ (Dalış gözlüğü gerekecek)','The last piece! Laid side by side they make a map: an X on the seabed by the galley. 🗺️ (You\'ll need diving goggles)', '¡La última pieza! Juntas forman un mapa: una X en el fondo del mar junto a la galera. 🗺️ (Necesitarás gafas de buceo)'); }
  return tr2(`Yırtık bir harita parçası! 🧩 (${n}/3)`, `A torn map fragment! 🧩 (${n}/3)`, `¡Un fragmento de mapa roto! 🧩 (${n}/3)`);
}

// ---------------------------------------------------------------- çanta / durum ekleri
function ekCantaEylemleri(id, e) {
  if (id === 'kamera') {
    e.push({ bilgi:L(`🎞️ Kalan film: ${S.film} · Albümde ${S.album.length} fotoğraf`, `🎞️ Film left: ${S.film} · ${S.album.length} photos in the album`, `🎞️ Película restante: ${S.film} · ${S.album.length} fotos en el álbum`) });
    e.push({ ad:L('Fotoğraf çek','Take a photo', 'Hacer una foto'), dk:15, en:0, ana:true, kosul: S.film > 0, neden:L('Film bitti. Hüsnü Kaptan\'da bulunabilir.','Out of film. Captain Hüsnü may have some.', 'Sin película. Puede que el capitán Hüsnü tenga.'), fn:()=>fotoCek() });
    e.push({ ad:L('Albüme bak','Look at the album', 'Mirar el álbum'), dk:5, en:0, kosul: S.album.length > 0, neden:L('Henüz fotoğraf yok.','No photos yet.', 'Todavía no hay fotos.'), ozel:()=>albumAc() });
  }
  if (id === 'hazine') {
    e.push({ ad:L('Telsizle devlete bildir','Report it to the state by radio', 'Comunicarlo al Estado por radio'), dk:30, en:0, ana:true, kosul: !!S.leyla.ulasti && S.yer === 'fener', neden:L('Fenerde, İzmir\'e bağlı bir telsiz gerekli.','You need a radio linked to İzmir, at the lighthouse.', 'Necesitas una radio conectada con Esmirna, en el faro.'),
      fn:()=>{ ekle('hazine', -1); S.hz.bildirildi = true; vicdan(2); S.puan += 10; S.g.mor = kis(S.g.mor + 15); gunlukYaz('Venedik sandığını devlete bildirdim. Leyla güldü: “Müzeye gidecek, adın da yanına yazılacak.”','I reported the Venetian chest to the state. Leyla laughed: “It\'ll go to a museum, with your name beside it.”', 'Comuniqué el cofre veneciano al Estado. Leyla se rio: “Irá a un museo, con tu nombre al lado.”');
        return tr2('Leyla şaşkınlıkla dinledi: “Müze müdürü bayılacak! Adın vitrinin yanına yazılacak.” İçin rahatladı.','Leyla listens in amazement: “The museum director will faint! Your name will go beside the display.” You feel at peace.', 'Leyla escucha asombrada: “¡Al director del museo le va a dar algo! Tu nombre irá junto a la vitrina.” Te sientes en paz.'); } });
    e.push({ bilgi:L('Ya da Hüsnü Kaptan\'a satabilirsin; kimse bilmez.','Or you could sell it to Captain Hüsnü; no one would know.', 'O podrías vendérselo al capitán Hüsnü; nadie lo sabría.') });
  }
  if (id === 'mesale') e.push({ bilgi:L('Mağaranın kristal duvarlarında derinlere inmek için.','For going deeper at the cave\'s crystal walls.', 'Para bajar más hondo en las paredes de cristal de la cueva.') });
  if (id === 'tuz') e.push({ bilgi:L('Üret menüsünde tuzlu balık, salamura ve peynir yapımında kullanılır.','Used in Craft for salted fish, brined olives and cheese.', 'Se usa en Fabricar para pescado salado, aceitunas en salmuera y queso.') });
}
const EK_DURUM = {
  bel:()=>{ const e = []; e.push({ ad:L('Ocak başında sıcak taşla dinlen','Rest with a hot stone by the hearth', 'Descansar con una piedra caliente junto al hogar'), dk:90, en:0, ana:true, kosul: S.yer === 'fener' && S.ates > 0, neden:L('Fenerde yanan bir ocak gerekli.','You need a lit hearth at the lighthouse.', 'Necesitas un hogar encendido en el faro.'), opt:{uyku:true},
    fn:()=>{ if (sans(.65)) { delete S.durum.bel; return tr2('Sıcak taş belini gevşetti. Ağrı geçti.','The hot stone loosened your back. The pain is gone.', 'La piedra caliente te soltó la espalda. El dolor se ha ido.'); } S.durum.bel.bit -= 720; return tr2('Biraz rahatladın; ağrı azaldı.','You feel a little better; the pain eases.', 'Te sientes algo mejor; el dolor remite.'); } }); e.push({ bilgi:L('İki günde kendiliğinden geçer. Ağır işlerden kaçın.','It passes in two days. Avoid heavy work.', 'Se pasa en dos días. Evita el trabajo pesado.') }); return e; },
  gunes:()=>{ const e = []; e.push({ ad:L('Zeytinyağı sür','Rub on olive oil', 'Untarte aceite de oliva'), dk:10, en:0, ana:true, kosul: var_('yag'), neden:L('Zeytinyağı gerekli.','You need olive oil.', 'Necesitas aceite de oliva.'), fn:()=>{ ekle('yag', -1); ekle('sise'); delete S.durum.gunes; return tr2('Yağ yanığı serinletti.','The oil soothes the burn.', 'El aceite alivia la quemadura.'); } });
    if (var_('sut')) e.push({ ad:L('Keçi sütüyle serinlet','Cool it with goat\'s milk', 'Refrescarla con leche de cabra'), dk:10, en:0, fn:()=>{ ekle('sut', -1); delete S.durum.gunes; return tr2('Soğuk süt yanığı aldı.','The cool milk takes the sting out.', 'La leche fresca calma el escozor.'); } });
    e.push({ bilgi:L('Bir günde geçer. Öğle güneşinde gölgede kal.','Heals in a day. Stay in the shade at midday.', 'Se cura en un día. Quédate a la sombra a mediodía.') }); return e; },
  dis:()=>{ const e = []; e.push({ ad:L('Tuzlu su ve kekikle çalkala','Rinse with salt water and thyme', 'Enjuagarte con agua salada y tomillo'), dk:15, en:0, ana:true, kosul: (var_('tuzlu') || var_('tuz')) && var_('kekik'), neden:L('Deniz suyu ya da tuz, bir de kekik gerekli.','You need seawater or salt, and thyme.', 'Necesitas agua de mar o sal, y tomillo.'),
    fn:()=>{ ekle(var_('tuzlu') ? 'tuzlu' : 'tuz', -1); if (!var_('tuz') && !var_('tuzlu')) {} ekle('kekik', -1); beceri('sifa'); if (sans(.55)) { delete S.durum.dis; return tr2('Zonklama dindi.','The throbbing stops.', 'El latido se detiene.'); } return tr2('Biraz hafifledi ama geçmedi.','It eases a little, but doesn\'t go.', 'Mejora un poco, pero no se va.'); } });
    e.push({ ad:L('Dişi çek (bıçakla)','Pull the tooth (with the knife)', 'Sacarte la muela (con el cuchillo)'), dk:20, en:3, kosul: var_('bicak'), neden:L('Taş bıçak gerekli.','You need the stone knife.', 'Necesitas el cuchillo de piedra.'), fn:()=>{ delete S.durum.dis; S.g.sag = kis(S.g.sag - 12); S.g.mor = kis(S.g.mor - 6); beceri('dayan', 2); return tr2('Gözlerin karardı… ama diş çıktı. Bitti.','Your vision went black… but the tooth is out. It\'s over.', 'Se te nubló la vista… pero la muela salió. Se acabó.'); } });
    if (var_('ilac')) e.push({ ad:L('İlaç kullan','Take medicine', 'Tomar medicina'), dk:10, en:0, fn:()=>{ ekle('ilac', -1); delete S.durum.dis; return tr2('İlaç ağrıyı kesti.','The medicine kills the pain.', 'La medicina calma el dolor.'); } });
    return e; },
  yalniz:()=>{ const e = []; e.push({ ad:L('Yüksek sesle türkü söyle','Sing a folk song out loud', 'Cantar una canción popular en voz alta'), dk:20, en:0, ana:true, kosul: S.bakti.turku !== S.gun, neden:L('Bugün söyledin.','You sang today.', 'Ya cantaste hoy.'), fn:()=>{ S.bakti.turku = S.gun; S.g.mor = kis(S.g.mor + 8); return tr2('Sesin rüzgâra karıştı. Biraz hafifledin.','Your voice blends with the wind. You feel a little lighter.', 'Tu voz se mezcla con el viento. Te sientes un poco más ligero.'); } });
    e.push({ ad:L('{YAKIN_DAT} gönderilmeyecek bir mektup yaz','Write {YAKIN} a letter you won\'t send', 'Escribirle a {YAKIN} una carta que no enviarás'), dk:40, en:0, kosul: S.bakti.mektupY !== S.gun, neden:L('Bugün yazdın.','You wrote today.', 'Ya escribiste hoy.'), fn:()=>{ S.bakti.mektupY = S.gun; S.g.mor = kis(S.g.mor + 12); gunlukYaz('{YAKIN_DAT} uzun bir mektup yazdım. Göndermeyeceğim ama yazmak iyi geldi.','I wrote {YAKIN} a long letter. I won\'t send it, but writing helped.', 'Le escribí a {YAKIN} una carta larga. No la enviaré, pero escribir me hizo bien.'); return tr2('Yazdıkça içindeki düğüm çözüldü.','As you write, the knot inside loosens.', 'Mientras escribes, se te deshace el nudo de dentro.'); } });
    e.push({ bilgi:L('Moralin 55\'e çıkınca geçer. Biriyle konuşmak, güzel yemek ve hayvanlar iyi gelir.','Passes when morale reaches 55. Company, good food and animals help.', 'Se pasa cuando la moral llega a 55. Ayudan la compañía, la buena comida y los animales.') }); return e; },
};

// ---------------------------------------------------------------- fotoğraf
function fotoKonu() {
  if (S.yer === 'fener' && S.kerem && S.kerem.durum === 'iyi') return ['Kerem fenerin önünde gülümsüyor','Kerem smiling in front of the lighthouse', 'Kerem sonriendo frente al faro'];
  if (S.yannis && S.yannis.asama >= 3 && S.yer === 'fener') return ['Yannis babasının fenerinde','Yannis in his father\'s lighthouse', 'Yannis en el faro de su padre'];
  if (S.yer === 'adacik' && S.nikosSon) return ['Nikos ile Yannis\'in taşları','The stones of Nikos and Yannis', 'Las piedras de Nikos y Yannis'];
  if (S.yer === 'koy' && S.fok) return ['Mavi kayada güneşleniyor','Mavi basking on the rock', 'Mavi tomando el sol en la roca'];
  if (S.yer === 'fener' && S.lamba.acik && gece()) return ['Gece yanan fener','The lighthouse burning at night', 'El faro ardiendo de noche'];
  if (S.yer === 'fener' && S.hayvan.keci === 'evcil') return ['Pamuk ve tavuklar','Pamuk and the hens', 'Pamuk y las gallinas'];
  if (S.yer === 'tepe') return ['Rüzgârlı tepeden bütün Ege','The whole Aegean from Windy Hill', 'Todo el Egeo desde la Colina Ventosa'];
  return [YERLER[S.yer].ad[0], YERLER[S.yer].ad[1]];
}
function fotoCek() {
  S.film--; const k = fotoKonu();
  const zaten = S.album.some(a => a.k[0] === k[0]);
  S.album.push({ gun:S.gun, k, mevsim:mevsimId(), gece:gece() });
  S.g.mor = kis(S.g.mor + (zaten ? 1 : 5));
  return tr2(`📷 Çık! “${k[0]}” (Gün ${S.gun}). Bir gün {YAKIN_DAT} göstereceksin.`, `📷 Click! “${k[1]}” (Day ${S.gun}). One day you'll show {YAKIN}.`, `📷 ¡Clic! “${k[2] || k[1]}” (Día ${S.gun}). Algún día se la enseñarás a {YAKIN}.`);
}
function albumAc() {
  const kart = S.album.map(a => `<div class="foto${a.gece ? ' gece' : ''}"><div class="kare">${MEVSIMLER[a.mevsim].ik}</div><div>${N(a.k)}<br><small>${L('Gün','Day', 'Día')} ${a.gun}</small></div></div>`).join('');
  sayfaAc(`<h3><span>📔</span>${L('Albüm','Album', 'Álbum')}</h3><div class="album">${kart}</div>${kapatBtn()}`);
}

// ---------------------------------------------------------------- yeni başarımlar
BASARIMLAR.push(
  { id:'pamuk', ik:'🐐', ad:['Pamuk','Pamuk'], acik:['Yabani keçiyi evcilleştir.','Tame the wild goat.', 'Domestica a la cabra salvaje.'], ok:()=>S.hayvan && S.hayvan.keci === 'evcil' },
  { id:'kuslar', ik:'🦅', ad:['Kuş Defteri','Bird Log', 'Cuaderno de Aves'], acik:['10 kuş türünü deftere geçir.','Log 10 bird species.', 'Anota 10 especies de aves.'], ok:()=>(S.kuslar || []).length >= 10 },
  { id:'sos', ik:'🆘', ad:['Anlaşıldı','Received', 'Recibido'], acik:['Bir S.O.S.\'e Mors ile cevap ver.','Answer an S.O.S. in Morse.', 'Responde a un S.O.S. en Morse.'], ok:()=>(S.ist.sos || 0) >= 1 },
  { id:'hazine', ik:'💰', ad:['Venedik Altını','Venetian Gold', 'Oro Veneciano'], acik:['Kadırganın hazinesini çıkar.','Raise the galley\'s treasure.', 'Saca el tesoro de la galera.'], ok:()=>!!(S.hz && S.hz.bulundu) },
  { id:'album', ik:'📔', ad:['Hatıra Albümü','Memory Album', 'Álbum de Recuerdos'], acik:['10 fotoğraf çek.','Take 10 photos.', 'Haz 10 fotos.'], ok:()=>(S.album || []).length >= 10 },
  { id:'yannis', ik:'🕯️', ad:['Babanın Işığı','His Father\'s Light', 'La Luz de su Padre'], acik:['Yannis\'i bul.','Find Yannis.', 'Encuentra a Yannis.'], ok:()=>!!(S.yannis && S.yannis.asama >= 3) },
  { id:'sefi', ik:'👨‍🍳', ad:['Ada Aşçısı','Island Cook', 'Cocinero de la Isla'], acik:['8 farklı yemek ye.','Eat 8 different dishes.', 'Come 8 platos distintos.'], ok:()=>new Set(S.diyet || []).size >= 8 },
);

// ================================================================ 0.7 MİNİ OYUNLAR: Mors, olta, dalış
const MORS = { K:'-.-', R:'.-.', SOS:'...---...', OK:'---.-.' };

// --- Mors: lambanın perdesini basılı tutarak kısa/uzun ışık ver
let MORS_DURUM = null;
function morsBaslat(hedef, cb) {
  MORS_DURUM = { hedef, kod:MORS[hedef], giris:'', cb, bas:0 };
  const goster = MORS[hedef].split('').map(c => c === '.' ? '•' : '—').join(' ');
  sayfaAc(`<h3><span>💡</span>${L('Mors ile cevap ver','Answer in Morse', 'Responder en Morse')}</h3>
    <div class="aciklama">${L(`Göndermen gereken: <b>${hedef}</b> = <span class="mors-kod">${goster}</span><br>Kısa dokun = nokta (•), basılı tut = çizgi (—).`, `You need to send: <b>${hedef}</b> = <span class="mors-kod">${goster}</span><br>Tap = dot (•), hold = dash (—).`, `Debes enviar: <b>${hedef}</b> = <span class="mors-kod">${goster}</span><br>Toca = punto (•), mantén = raya (—).`)}</div>
    <div class="mors-lamba" id="morsLamba"></div>
    <div class="mors-giris" id="morsGiris">&nbsp;</div>
    <button class="eylem" onclick="morsSil()"><span>${L('Baştan başla','Start over', 'Empezar de nuevo')}</span></button>
    <button class="kapat" onclick="morsBitir(false)">${L('Vazgeç','Give up', 'Rendirse')}</button>`);
  const el = $('morsLamba');
  const bas = (ev) => { ev.preventDefault(); if (!MORS_DURUM) return; MORS_DURUM.bas = performance.now(); el.classList.add('yanik'); if (SES.ctx && AYAR.efekt) { MORS_DURUM.ton = SES.ctx.createOscillator(); const g = SES.ctx.createGain(); g.gain.value = .05; MORS_DURUM.ton.frequency.value = 700; MORS_DURUM.ton.connect(g); g.connect(SES.ana); MORS_DURUM.ton.start(); } };
  const birak = (ev) => { ev.preventDefault(); if (!MORS_DURUM || !MORS_DURUM.bas) return; const sure = performance.now() - MORS_DURUM.bas; MORS_DURUM.bas = 0; el.classList.remove('yanik'); try { MORS_DURUM.ton && MORS_DURUM.ton.stop(); } catch (e) {} morsEkle(sure < 280 ? '.' : '-'); };
  el.addEventListener('pointerdown', bas); el.addEventListener('pointerup', birak); el.addEventListener('pointerleave', birak);
}
function morsEkle(c) {
  const m = MORS_DURUM; if (!m) return;
  m.giris += c;
  $('morsGiris').textContent = m.giris.split('').map(x => x === '.' ? '•' : '—').join(' ');
  if (!m.kod.startsWith(m.giris)) { $('morsGiris').classList.add('hata'); setTimeout(() => { if (MORS_DURUM) { MORS_DURUM.hatalar = (MORS_DURUM.hatalar || 0) + 1; if (MORS_DURUM.hatalar >= 3) morsBitir(false); else morsSil(); } }, 600); return; }
  if (m.giris === m.kod) { $('morsGiris').classList.add('dogru'); setTimeout(() => morsBitir(true), 700); }
}
function morsSil() { if (!MORS_DURUM) return; MORS_DURUM.giris = ''; const g = $('morsGiris'); if (g) { g.innerHTML = '&nbsp;'; g.classList.remove('hata', 'dogru'); } }
function morsBitir(ok) { const m = MORS_DURUM; MORS_DURUM = null; kapat(); if (m && m.cb) setTimeout(() => m.cb(ok), 300); }

// SOS olayı: sisin içinde yolunu kaybetmiş bir tekne
OLAYLAR.sos = { ik:'🆘', baslik:['Karanlıkta S.O.S.','S.O.S. in the dark', 'S.O.S. en la oscuridad'],
  metin:()=>['Denizden kısa-kısa-kısa, uzun-uzun-uzun, kısa-kısa-kısa… Bir tekne yardım istiyor! Kayalara doğru sürükleniyor olmalı.<br><br>Fenerin perdesiyle “<b>R</b>” (anlaşıldı) gönderirsen yönünü sana göre bulabilir.', 'From the sea: short-short-short, long-long-long, short-short-short… A boat is calling for help! It must be drifting towards the rocks.<br><br>If you flash “<b>R</b>” (received) with the lamp shutter, they can steer by you.', 'Desde el mar: corto-corto-corto, largo-largo-largo, corto-corto-corto… ¡Un barco pide ayuda! Debe de ir a la deriva hacia las rocas.<br><br>Si emites “<b>R</b>” (recibido) con la trampilla de la lámpara, podrán guiarse por ti.'],
  secenek:()=>[
    { ad:['Mors ile “R” gönder','Flash “R” in Morse', 'Emitir “R” en Morse'], kosul: S.lamba.acik, neden:['Lamba yanmıyor!','The lamp isn\'t lit!', '¡La lámpara no está encendida!'], fn:()=>{ morsBaslat('R', (ok) => {
        if (ok) { S.puan += 6; vicdan(1); S.g.mor = kis(S.g.mor + 15); S.ist.sos = (S.ist.sos || 0) + 1; gunlukYaz('Gece bir tekne S.O.S. verdi. Mors ile cevap verdim; ışığıma göre dönüp kayalardan kurtuldu.','A boat sent S.O.S. in the night. I answered in Morse; it turned by my light and cleared the rocks.', 'Un barco envió un S.O.S. por la noche. Respondí en Morse; se guio por mi luz y esquivó las rocas.');
          sirayaAl(`<div class="aciklama mektup">${L('Teknenin ışığı yavaşça döndü ve kayalardan uzaklaştı. Bir süre sonra uzun bir düdük sesi: teşekkür!','The boat\'s light slowly turned away from the rocks. A while later, a long blast on the horn: thank you!', 'La luz del barco giró despacio y se alejó de las rocas. Al rato, un largo toque de sirena: ¡gracias!')}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`); if (typeof sesDuduk === 'function') sesDuduk(); }
        else { S.g.mor = kis(S.g.mor - 8); sirayaAl(`<div class="aciklama mektup">${L('Işıkların karıştı. Tekne bir süre kararsız kaldı… Sabah kayalarda kırık bir kürek buldun. Umarım kurtulmuşlardır.','Your flashes were garbled. The boat hesitated… In the morning you found a broken oar on the rocks. You hope they made it.', 'Tus destellos salieron confusos. El barco dudó… Por la mañana encontraste un remo roto en las rocas. Esperas que lo lograran.')}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`); }
        ciz(); kaydet(); }); return null; } },
    { ad:['Sadece ışığı açık tut','Just keep the light burning', 'Solo mantener la luz encendida'], fn:()=>{ return sans(.5) ? ['Tekne sonunda ışığı gördü ve uzaklaştı.','The boat finally saw the light and pulled away.', 'El barco por fin vio la luz y se alejó.'] : ['Sabah koyda bir tahta parçası buldun. Ne olduğunu hiç bilmeyeceksin.','In the morning you found a plank in the cove. You\'ll never know what happened.', 'Por la mañana encontraste un tablón en la cala. Nunca sabrás qué pasó.']; } },
  ] };

// --- Olta: şamandıra batınca dokun
let BL = null;
function baliklama() {
  const firt = (gece() ? S.geceHava : S.hava) === 'firtina';
  BL = { t:null, durum:'bekle', pencere: 520 + sev('balik') * 90 - (firt ? 150 : 0) };
  sayfaAc(`<h3><span>🎣</span>${L('Olta','Fishing', 'Pesca')}</h3><div class="aciklama">${L('Şamandıra suya batınca hemen dokun! Erken dokunursan balık kaçar.','Tap the moment the float dips! Tap too early and the fish flees.', '¡Toca en cuanto se hunda el flotador! Si tocas antes de tiempo, el pez huye.')}</div>
    <div class="olta-su" id="oltaSu" onpointerdown="oltaDokun(event)"><div class="samandira" id="samandira"></div><div class="olta-not" id="oltaNot">${L('Bekle…','Wait…', 'Espera…')}</div></div>
    <button class="kapat" onclick="oltaBitir(null)">${L('Oltayı topla','Reel in', 'Recoger el sedal')}</button>`);
  oltaBekle();
}
function oltaBekle() {
  if (!BL) return;
  BL.durum = 'bekle';
  const bekle = 1400 + Math.random() * 3200 / Math.max(.5, M().balik);
  // sahte kıpırdanma
  if (Math.random() < .5) setTimeout(() => { const s = $('samandira'); if (BL && BL.durum === 'bekle' && s) { s.classList.add('kipir'); setTimeout(() => s && s.classList.remove('kipir'), 300); } }, bekle * .5);
  BL.t = setTimeout(() => { if (!BL) return; BL.durum = 'vur'; const s = $('samandira'); if (s) s.classList.add('batti'); if (SES.ctx && AYAR.efekt) ton(240, .15, 'sine', .08);
    BL.t = setTimeout(() => { if (!BL || BL.durum !== 'vur') return; BL.durum = 'kacti'; if ($('samandira')) $('samandira').classList.remove('batti'); oltaSonuc(false, L('Geç kaldın, yemi kaptı gitti.','Too slow, it stole the bait.', 'Demasiado lento; se llevó el cebo.')); }, BL.pencere); }, bekle);
}
function oltaDokun(ev) {
  if (ev) ev.preventDefault();
  if (!BL) return;
  if (BL.durum === 'vur') { clearTimeout(BL.t); BL.durum = 'tuttu'; oltaSonuc(true); }
  else if (BL.durum === 'bekle') { clearTimeout(BL.t); BL.durum = 'erken'; oltaSonuc(false, L('Erken çektin, balık ürktü.','You struck too early and scared it off.', 'Tiraste demasiado pronto y lo asustaste.')); }
}
function oltaSonuc(ok, not) {
  const n = $('oltaNot'); if (n) { n.textContent = ok ? L('Tuttun! 🐟','Got it! 🐟', '¡Lo tienes! 🐟') : not; n.className = 'olta-not ' + (ok ? 'dogru' : 'hata'); }
  setTimeout(() => oltaBitir(ok), 900);
}
function oltaBitir(ok) {
  if (!BL) return; clearTimeout(BL.t); BL = null; kapat();
  if (ok === null) return;
  setTimeout(() => yap(60, 4, () => { beceri('balik', ok ? 1.5 : .5);
    if (ok) { const n = 1 + (sev('balik') >= 3 ? 1 : 0) + (sans(.3) ? 1 : 0); return L('Oltaya vurdu: ','A bite: ', 'Pican:') + bulguYaz(Array(n).fill('balik')) + '.'; }
    return tr2('Bir saat bekledin ama balık hep kaçtı.','You waited an hour, but the fish got away.', 'Esperaste una hora, pero el pez se escapó.'); }), 300);
}

// --- Dalış: nefes bitmeden dibe in ve çık
let DL = null;
function dalis() {
  DL = { derin:0, nefes:100, t:null, hedef:4 };
  sayfaAc(`<h3><span>🥽</span>${L('Dalış','Dive', 'Bucear')}</h3><div class="aciklama">${L('Sandık 4 kulaç derinde. Her “Dal” bir kulaç; nefesin bitmeden “Yüzeye çık”!','The chest lies 4 fathoms down. Each “Dive” is one fathom; surface before your breath runs out!', 'El cofre está a 4 brazas. Cada “Bucear” es una braza; ¡sube antes de quedarte sin aire!')}</div>
    <div class="dalis"><div class="dalis-su"><div class="dalgic" id="dalgic"></div><div class="sandik-dip">💰</div></div><div class="nefes"><i id="nefes"></i></div><div id="dalisNot" class="olta-not">${L('Derinlik: 0','Depth: 0', 'Profundidad: 0')}</div></div>
    <button class="eylem ana" onclick="dalisDal()"><span>⬇️ ${L('Dal','Dive', 'Bucear')}</span></button>
    <button class="eylem" onclick="dalisCik()"><span>⬆️ ${L('Yüzeye çık','Surface', 'Subir')}</span></button>`, true);
  DL.t = setInterval(() => { if (!DL) return; DL.nefes -= 2.2 + DL.derin * .9 - sev('dayan') * .2; const n = $('nefes'); if (n) n.style.width = Math.max(0, DL.nefes) + '%'; if (DL.nefes <= 0) dalisBitir('bogul'); }, 200);
}
function dalisDal() { if (!DL) return; DL.derin = Math.min(DL.hedef, DL.derin + 1); DL.nefes -= 4; const d = $('dalgic'); if (d) d.style.top = (8 + DL.derin * 20) + '%'; $('dalisNot').textContent = DL.derin >= DL.hedef ? L('Sandığa ulaştın! Şimdi çık!','You reached the chest! Now surface!', '¡Llegaste al cofre! ¡Ahora sube!') : L(`Derinlik: ${DL.derin}`, `Depth: ${DL.derin}`, `Profundidad: ${DL.derin}`); }
function dalisCik() { if (!DL) return; dalisBitir(DL.derin >= DL.hedef ? 'buldu' : 'erken'); }
function dalisBitir(sonuc) {
  if (!DL) return; clearInterval(DL.t); DL = null; kapat();
  setTimeout(() => yap(45, 10, () => {
    if (sonuc === 'buldu') { S.hz.bulundu = true; ekle('hazineH', -1); ekle('hazine'); S.g.mor = kis(S.g.mor + 20); beceri('dayan', 3);
      gunlukYaz('Kadırganın yanında dibe daldım ve bir Venedik sandığı çıkardım! İçinde altın dukalar. Ne yapacağım bununla?','I dived by the galley and raised a Venetian chest! Gold ducats inside. What will I do with it?', '¡Buceé junto a la galera y saqué un cofre veneciano! Dentro, ducados de oro. ¿Qué haré con él?');
      return tr2('Ciğerlerin patlayacakken yüzeye çıktın, kucağında yosunlu bir sandık! 💰 İçinde altın Venedik dukaları ve gümüş bir haç.','You burst to the surface, lungs on fire, with a weed-covered chest in your arms! 💰 Gold Venetian ducats and a silver cross inside.', '¡Sales a la superficie con los pulmones ardiendo y un cofre cubierto de algas en los brazos! 💰 Dentro, ducados venecianos de oro y una cruz de plata.'); }
    if (sonuc === 'bogul') { S.g.sag = kis(S.g.sag - 15); S.g.isi = kis(S.g.isi - 15); return tr2('Nefesin bitti! Su yutarak, öksürerek yüzeye çıktın. (Sağlık −15)','Your breath ran out! You surfaced choking and coughing. (Health −15)', '¡Te quedaste sin aire! Saliste tosiendo y atragantándote. (Salud −15)'); }
    S.g.isi = kis(S.g.isi - 10); return tr2('Dibe varamadan çıktın. Bir dahaki sefere daha derine…','You came up before reaching the bottom. Next time, deeper…', 'Subiste antes de llegar al fondo. La próxima vez, más hondo…');
  }), 300);
}

// ================================================================ 0.8 EV, ELEKTRİK, ADA HALKI, GÜVENLİK, PROJELER
// ---------------------------------------------------------------- malzemeler ve aletler
Object.assign(K, {
  tas:     { ad:['Kesme taş','Cut stone', 'Piedra tallada'], ik:'🧱', acik:['Burnun taş ocağından kesildi. Ağır ama sonsuza dek durur.','Cut from the headland quarry. Heavy, but it lasts forever.', 'Cortada en la cantera del cabo. Pesada, pero dura para siempre.'] },
  kil:     { ad:['Kil','Clay', 'Arcilla'], ik:'🟤', acik:['Tuzlanın kenarındaki yapışkan kil. Fırında pişince tuğla ve kiremit olur.','Sticky clay from the salt pans. Fired, it becomes brick and tile.', 'Arcilla pegajosa de las salinas. Cocida, se convierte en ladrillo y teja.'] },
  kiremit: { ad:['Kiremit','Roof tile', 'Teja'], ik:'🟥', acik:['Fırında pişmiş kırmızı kiremit.','Red tile fired in the kiln.', 'Teja roja cocida en el horno.'] },
  tugla:   { ad:['Tuğla','Brick', 'Ladrillo'], ik:'🧱', acik:['Fırında pişmiş tuğla.','Kiln-fired brick.', 'Ladrillo cocido en el horno.'] },
  kirec:   { ad:['Sönmüş kireç','Slaked lime', 'Cal apagada'], ik:'⚪', acik:['Deniz kabukları fırında yakılınca kireç olur. Sıva ve harç için.','Seashells burnt in the kiln become lime. For plaster and mortar.', 'Las conchas quemadas en el horno se convierten en cal. Para enlucido y mortero.'] },
  harc:    { ad:['Harç','Mortar', 'Mortero'], ik:'🪣', acik:['Kireç, su ve çakıl. Taşları birbirine bağlar.','Lime, water and grit. It binds stone to stone.', 'Cal, agua y grava. Une piedra con piedra.'] },
  kereste: { ad:['Kereste','Timber', 'Madera'], ik:'🪵', acik:['Biçilmiş çam tahtası. Her inşaatın belkemiği.','Sawn pine planks. The backbone of every build.', 'Tablones de pino aserrados. La columna vertebral de toda obra.'] },
  demir:   { ad:['Demir parçası','Scrap iron', 'Chatarra de hierro'], ik:'🔩', acik:['Batık geminin makine dairesinden söküldü.','Stripped from the wreck\'s engine room.', 'Arrancada de la sala de máquinas del naufragio.'] },
  pcam:    { ad:['Pencere camı','Window glass', 'Cristal de ventana'], ik:'🪟', acik:['Şişeler fırında eritilip düzlendi. Biraz dalgalı ama ışık geçirir.','Bottles melted and flattened in the kiln. A little wavy, but it lets the light in.', 'Botellas fundidas y aplanadas en el horno. Algo ondulado, pero deja pasar la luz.'] },
  kazma:   { ad:['Kazma','Pickaxe', 'Pico'], ik:'⛏️', acik:['Taş kesmek ve enkaz sökmek için.','For cutting stone and breaking up wreckage.', 'Para cortar piedra y desmontar restos.'], alet:true },
  testere: { ad:['Testere','Saw', 'Sierra'], ik:'🪚', acik:['Gemi sacından dişler açılmış bir testere. Ağaç biçer.','A saw with teeth filed from ship\'s plate. Cuts timber.', 'Una sierra con dientes limados de chapa de barco. Corta madera.'], alet:true },
  cekic:   { ad:['Çekiç','Hammer', 'Martillo'], ik:'🔨', acik:['Taş başlı, sağlam saplı.','Stone head, sturdy handle.', 'Cabeza de piedra, mango robusto.'], alet:true },
  dinamo:  { ad:['Bozuk jeneratör','Broken generator', 'Generador averiado'], ik:'⚙️', acik:['Geminin küçük dinamosu. Bobinleri yanmış ama gövdesi sağlam.','The ship\'s small dynamo. The coils are burnt, but the body is sound.', 'La pequeña dinamo del barco. Las bobinas están quemadas, pero el cuerpo está sano.'] },
  ampul:   { ad:['Ampul','Light bulb', 'Bombilla'], ik:'💡', acik:['Bir sandık içinde, talaşa sarılı kalmış.','Packed in sawdust inside a crate.', 'Envuelta en serrín dentro de una caja.'] },
  kitap:   { ad:['Eski kitap','Old book', 'Libro viejo'], ik:'📕', acik:['Sararmış sayfalar. Uzun kış geceleri için.','Yellowed pages. For long winter nights.', 'Páginas amarillentas. Para las largas noches de invierno.'], moral:2 },
  gramofon:{ ad:['Gramofon','Gramophone', 'Gramófono'], ik:'📯', acik:['Borulu bir gramofon ve birkaç taş plak.','A horn gramophone and a few shellac records.', 'Un gramófono de bocina y unos cuantos discos de pizarra.'] },
  tencere: { ad:['Ev yemeği','Home cooking', 'Comida casera'], ik:'🍲', acik:['Bir başkasının pişirdiği sıcak yemek. Tadı bambaşka.','A hot meal someone else cooked. It tastes completely different.', 'Una comida caliente que ha cocinado otra persona. Sabe completamente distinta.'], yemek:{tok:34,su:10,moral:12}, bozul:24 },
});
Object.assign(YERKART, {
  tasocagi: { ad:['Taş ocağı','Quarry', 'Cantera'], ik:'⛏️', acik:['Burnun yamacında, eski bir taş ocağı. Kazmayla kesilir.','An old quarry on the headland slope. Cut with a pickaxe.', 'Una vieja cantera en la ladera del cabo. Se corta con pico.'] },
  kilyatagi:{ ad:['Kil yatağı','Clay bed', 'Lecho de arcilla'], ik:'🟤', acik:['Lagünün kenarında kaygan, kurşuni kil.','Slick grey clay at the edge of the lagoon.', 'Arcilla gris y resbaladiza al borde de la laguna.'] },
  makine:   { ad:['Makine dairesi','Engine room', 'Sala de máquinas'], ik:'⚙️', acik:['Geminin yarı su dolu makine dairesi. Demir, bakır ve… bir dinamo.','The ship\'s half-flooded engine room. Iron, copper and… a dynamo.', 'La sala de máquinas medio inundada del barco. Hierro, cobre y… una dinamo.'] },
  ev:       { ad:['Bekçi evi','Keeper\'s house', 'Casa del farero'], ik:'🏠', acik:['Fenerin dibindeki ev. Onu sen kuruyorsun.','The house at the foot of the lighthouse. You are building it.', 'La casa al pie del faro. La estás construyendo tú.'] },
  santiye:  { ad:['Şantiye','Building site', 'Obra'], ik:'🏗️', acik:['Büyük bir işin başı.','The start of something big.', 'El comienzo de algo grande.'] },
  halk:     { ad:['Ada halkı','Islanders', 'Isleños'], ik:'👥', acik:['Adada yaşayan insanlar.','The people living on the island.', 'La gente que vive en la isla.'] },
  karabas:  { ad:['Karabaş','Karabaş'], ik:'🐕', acik:['Adanın yabani köpeği artık senin. Gece kimse yaklaşamaz.','The island\'s stray dog is yours now. No one can sneak up at night.', 'El perro callejero de la isla ahora es tuyo. Nadie puede acercarse a escondidas de noche.'] },
  firin:    { ad:['Tuğla fırını','Brick kiln', 'Horno de ladrillos'], ik:'🧱', acik:['Kil ve taştan bir fırın. Tuğla, kiremit, kireç ve cam pişirir.','A kiln of clay and stone. Fires brick, tile, lime and glass.', 'Un horno de arcilla y piedra. Cuece ladrillo, teja, cal y cristal.'] },
  cit:      { ad:['Çit','Fence', 'Valla'], ik:'🪵', acik:['Fenerin çevresinde sağlam bir çit. Gece gelenleri durdurur.','A sturdy fence around the lighthouse. Stops night visitors.', 'Una valla robusta alrededor del faro. Detiene a los visitantes nocturnos.'] },
});
YERLER.burun.kartlar.push('tasocagi');
YERLER.tuzla.kartlar.push('kilyatagi');
YERLER.gemi.kartlar.push('makine');
Object.assign(STOK, { tasocak:[8,10,()=>3], kil:[6,8,()=> mevsimId() === 'yaz' ? 1 : 3], camagac:[5,6,()=>1], hurda:[16,16,()=>0] });
Object.assign(YAPILAR, {
  firin: { yer:'fener', ist:{ cakil:10, kil:6, odun:3 }, sure:180, en:14, acik:['Tuğla, kiremit, kireç ve pencere camı pişirir. Ev yapmanın anahtarı.','Fires brick, tile, lime and window glass. The key to building a house.', 'Cuece ladrillo, teja, cal y cristal de ventana. La clave para construir una casa.'] },
  cit:   { yer:'fener', ist:{ dal:14, halat:4, civi:6 }, alet:['cekic'], sure:180, en:16, acik:['Gece baskınlarına karşı korur.','Protects against night raids.', 'Protege de los asaltos nocturnos.'] },
});
TARIFLER.push(
  { id:'cekic', ver:{cekic:1}, ist:{tas:1, dal:1, lif:2}, sure:40, en:3 },
  { id:'kazma', ver:{kazma:1}, ist:{dal:1, demir:1, halat:1}, alet:['bicak'], sure:60, en:5 },
  { id:'testere', ver:{testere:1}, ist:{demir:2, dal:1}, alet:['bicak'], sure:90, en:6 },
  { id:'harc', ver:{harc:3}, ist:{kirec:1, tsu:1, cakil:2}, sure:30, en:3 },
  { id:'kiremit', ver:{kiremit:4}, ist:{kil:3, odun:2}, yapi:'firin', sure:120, en:4 },
  { id:'tugla', ver:{tugla:3}, ist:{kil:2, odun:1}, yapi:'firin', sure:90, en:4 },
  { id:'kirec', ver:{kirec:2}, ist:{kabuk:3, odun:2}, yapi:'firin', sure:90, en:3 },
  { id:'pcam', ver:{pcam:1}, ist:{sise:3, odun:2}, yapi:'firin', sure:120, en:3 },
);
const URET_KAT = { malzeme:['harc','kiremit','tugla','kirec','pcam','fitil','mesale','ag','anten','bez','yag'], alet:['bicak','cakmak','mizrak','olta','havan','cekic','kazma','testere'] };

// ---------------------------------------------------------------- EV SEVİYELERİ
const EV_SV = [
  { ad:['Fener odası','The tower room', 'El cuarto de la torre'], ik:'🗼', acik:['Kulenin dibindeki dar, rutubetli oda.','The cramped, damp room at the foot of the tower.', 'El cuarto estrecho y húmedo al pie de la torre.'], slot:0, konfor:0, isi:0, dayan:0, odun:0 },
  { ad:['Bekçi kulübesi','Keeper\'s hut', 'Cabaña del farero'], ik:'🛖', acik:['Kulenin yanındaki çökmüş kulübeyi dal ve lifle yamarsın.','You patch the collapsed hut beside the tower with branches and fibre.', 'Remiendas la cabaña derrumbada junto a la torre con ramas y fibra.'], ist:{dal:6, lif:6, civi:4, kumas:1}, is:4, slot:1, konfor:4, isi:.25, dayan:40, odun:0 },
  { ad:['Tahta kulübe','Timber hut', 'Cabaña de madera'], ik:'🛖', acik:['Duvarlar biçilmiş keresteyle kaplanır. Rüzgâr artık içeri girmez.','The walls are clad in sawn timber. The wind no longer gets in.', 'Las paredes se forran con madera aserrada. El viento ya no entra.'], ist:{kereste:6, civi:8, halat:2}, alet:['cekic'], is:6, slot:1, konfor:7, isi:.35, dayan:55, odun:0 },
  { ad:['Taş temelli ev','House on a stone footing', 'Casa sobre cimiento de piedra'], ik:'🏚️', acik:['Kazmayla temel kazılır, harçla taş döşenir. Ev artık toprağa kök salar.','A footing is dug and laid in stone and mortar. The house puts down roots.', 'Se cava un cimiento y se levanta en piedra y mortero. La casa echa raíces.'], ist:{tas:12, harc:4, kereste:2}, alet:['kazma'], is:8, slot:2, konfor:10, isi:.5, dayan:70, odun:1 },
  { ad:['Taş ev','Stone house', 'Casa de piedra'], ik:'🏠', acik:['Kalın taş duvarlar. Fırtınada bile içerisi sessiz.','Thick stone walls. Even in a storm it is quiet inside.', 'Gruesos muros de piedra. Incluso con tormenta, dentro hay silencio.'], ist:{tas:20, harc:8, kereste:4}, alet:['cekic','kazma'], is:12, slot:3, konfor:14, isi:.7, dayan:85, odun:1 },
  { ad:['Kiremit çatılı ev','Tiled house', 'Casa con tejado de tejas'], ik:'🏠', acik:['Kırmızı kiremitler. Yağmurun sesi artık bir ninni.','Red tiles. The sound of rain is a lullaby now.', 'Tejas rojas. Ahora el sonido de la lluvia es una nana.'], ist:{kiremit:24, kereste:8, civi:12}, alet:['cekic','testere'], is:14, slot:4, konfor:18, isi:.85, dayan:100, odun:1 },
  { ad:['Sıvalı, camlı ev','Plastered house with windows', 'Casa encalada con ventanas'], ik:'🏡', acik:['Bembeyaz kireç sıva ve gerçek camlı pencereler. Sabah güneşi içeri dolar.','White lime plaster and real glass windows. The morning sun floods in.', 'Enlucido de cal blanca y ventanas de cristal de verdad. El sol de la mañana inunda la casa.'], ist:{kirec:6, harc:8, pcam:4, kereste:4}, alet:['cekic'], is:16, slot:5, konfor:23, isi:1, dayan:110, odun:2 },
  { ad:['Verandalı ev','House with a veranda', 'Casa con porche'], ik:'🏡', acik:['Denize bakan geniş bir veranda. Akşam kahvesi burada içilir.','A broad veranda facing the sea. The evening coffee is drunk here.', 'Un amplio porche frente al mar. Aquí se toma el café de la tarde.'], ist:{kereste:16, civi:14, tas:8}, alet:['cekic','testere'], is:18, slot:6, konfor:28, isi:1, dayan:120, odun:2 },
  { ad:['İki katlı ev','Two-storey house', 'Casa de dos plantas'], ik:'🏘️', acik:['Tuğladan ikinci bir kat. Merdiven gıcırdar, yukarıdan bütün Ege görünür.','A second storey of brick. The stairs creak; from upstairs you see the whole Aegean.', 'Una segunda planta de ladrillo. La escalera cruje; desde arriba se ve todo el Egeo.'], ist:{tugla:24, kereste:20, harc:10, demir:4, civi:16}, alet:['cekic','testere','kazma'], is:24, slot:7, konfor:34, isi:1.1, dayan:140, odun:2 },
  { ad:['Bahçeli konak','Mansion with a garden', 'Mansión con jardín'], ik:'🏰', acik:['Taş duvarlı bahçe, çardak, çeşme. Kumcuk\'ta böyle bir ev hiç olmadı.','A walled garden, an arbour, a fountain. Kumcuk has never seen a house like it.', 'Un jardín amurallado, una pérgola, una fuente. Kumcuk nunca ha visto una casa así.'], ist:{tugla:20, tas:20, kiremit:16, pcam:6, demir:4}, alet:['cekic','testere','kazma'], is:28, slot:8, konfor:42, isi:1.2, dayan:160, odun:3 },
  { ad:['Fener Köşkü','The Lighthouse Mansion', 'La Mansión del Faro'], ik:'🏯', acik:['Ege\'nin en güzel bekçi evi. Yıllar sonra bile insanlar onu konuşacak.','The finest keeper\'s house in the Aegean. People will talk about it for years.', 'La casa de farero más bonita del Egeo. Se hablará de ella durante años.'], ist:{tugla:30, pcam:10, demir:8, kereste:16, kirec:10}, alet:['cekic','testere','kazma'], is:34, slot:8, konfor:52, isi:1.3, dayan:200, odun:3 },
];
const KONFOR_AD = [[0,['Soğuk ve çıplak','Cold and bare', 'Fría y desnuda']],[10,['İdare eder','It\'ll do', 'Se puede vivir']],[25,['Rahat','Comfortable', 'Cómoda']],[45,['Sıcak bir yuva','A warm home', 'Un hogar cálido']],[70,['Konak gibi','Like a mansion', 'Como una mansión']],[100,['Masal evi','A fairy-tale home', 'Una casa de cuento']]];

// ---------------------------------------------------------------- ODALAR (her biri 3 kademe)
const ODALAR = {
  mutfak:  { ik:'🍳', ad:['Mutfak','Kitchen', 'Cocina'], acik:['Yediğin her yemek daha doyurucu ve daha keyifli olur.','Every meal is more filling and more enjoyable.', 'Cada comida sacia más y se disfruta más.'],
    k:[ { ist:{tas:6, kereste:2, civi:4}, sure:180 }, { ist:{tugla:8, demir:2, pcam:1}, sure:240 }, { ist:{tugla:10, demir:3, kiremit:4}, sure:300 } ], konfor:[2,4,7],
    etki:k=>L(`Yemekler +${k * 3} tokluk, +${k} moral`, `Meals +${k * 3} food, +${k} morale`, `Comidas +${k * 3} de comida, +${k} de moral`) },
  atolye:  { ik:'🛠️', ad:['Atölye','Workshop', 'Taller'], acik:['Üretim ve inşaat daha hızlı biter.','Crafting and building go faster.', 'Fabricar y construir va más rápido.'],
    k:[ { ist:{kereste:6, civi:6}, sure:180 }, { ist:{kereste:8, demir:3, tas:4}, sure:240 }, { ist:{demir:5, kereste:8, tugla:6}, sure:300 } ], konfor:[1,2,3],
    etki:k=>L(`Üretim süresi −%${[0,20,35,50][k]}, inşaatta her saat ${[1,1.2,1.4,1.6][k]} sayılır`, `Craft time −${[0,20,35,50][k]}%, each building hour counts ${[1,1.2,1.4,1.6][k]}`, `Tiempo de fabricación −${[0,20,35,50][k]}%; cada hora de obra cuenta ${[1,1.2,1.4,1.6][k]}`) },
  kiler:   { ik:'🫙', ad:['Kiler','Larder', 'Despensa'], acik:['Serin, karanlık bir oda. Yiyecekler daha geç bozulur.','A cool, dark room. Food keeps longer.', 'Un cuarto fresco y oscuro. La comida dura más.'],
    k:[ { ist:{tas:8, kereste:2}, sure:150 }, { ist:{tas:6, harc:4, kereste:4}, sure:210 }, { ist:{tugla:8, harc:4, kirec:2}, sure:270 } ], konfor:[1,2,3],
    etki:k=>L(`Yiyecekler her gün ${[0,6,12,20][k]} saat daha taze kalır${k >= 2 ? ', fareler giremez' : ''}`, `Food keeps ${[0,6,12,20][k]} h longer every day${k >= 2 ? ', rats can\'t get in' : ''}`, `La comida dura ${[0,6,12,20][k]} h más cada día${k >= 2 ? '; las ratas no pueden entrar' : ''}`) },
  misafir: { ik:'🛏️', ad:['Misafir odası','Guest room', 'Cuarto de invitados'], acik:['Kurtardığın insanlar burada kalabilir.','The people you rescue can stay here.', 'Aquí pueden quedarse las personas que rescates.'],
    k:[ { ist:{kereste:8, civi:6, kumas:2}, sure:180 }, { ist:{kereste:10, kumas:4, pcam:1}, sure:240 }, { ist:{tugla:12, kereste:10, kumas:4}, sure:300 } ], konfor:[2,3,5],
    etki:k=>L(`${[0,1,2,4][k]} kişilik yatak`, `Beds for ${[0,1,2,4][k]}`, `Camas para ${[0,1,2,4][k]}`) },
  calisma: { ik:'📚', ad:['Çalışma odası','Study', 'Estudio'], acik:['Kitaplar, haritalar, sessizlik. Her şeyi daha çabuk öğrenirsin.','Books, charts, silence. You learn everything faster.', 'Libros, cartas náuticas, silencio. Lo aprendes todo más rápido.'],
    k:[ { ist:{kereste:6, kumas:1}, sure:150 }, { ist:{kereste:6, kitap:2, pcam:1}, sure:210 }, { ist:{kereste:8, kitap:4, demir:1}, sure:270 } ], konfor:[2,4,6],
    etki:k=>L(`Beceri kazanımı +%${[0,10,20,35][k]}, her gün +${k} moral`, `Skill gain +${[0,10,20,35][k]}%, +${k} morale a day`, `Habilidades +${[0,10,20,35][k]}%, +${k} de moral al día`) },
  hamam:   { ik:'🛁', ad:['Hamam','Bath', 'Baño'], acik:['Sıcak su, buhar ve temiz çarşaf. Yorgunluğu ve dertleri alır.','Hot water, steam and clean linen. It washes away weariness and worries.', 'Agua caliente, vapor y sábanas limpias. Se lleva el cansancio y las penas.'],
    k:[ { ist:{tas:8, kereste:2}, sure:180 }, { ist:{tugla:8, demir:2, harc:4}, sure:240 }, { ist:{tas:10, kirec:4, demir:2, pcam:1}, sure:300 } ], konfor:[2,4,7],
    etki:k=>L(`Yıkanınca moral +${10 + k * 5}${k >= 2 ? ', sağlık +' + (k * 3) : ''}${k >= 3 ? ', bel ağrısı geçer' : ''}`, `Bathing: morale +${10 + k * 5}${k >= 2 ? ', health +' + (k * 3) : ''}${k >= 3 ? ', cures back pain' : ''}`, `Al bañarte: moral +${10 + k * 5}${k >= 2 ? ', salud +' + (k * 3) : ''}${k >= 3 ? ', cura el dolor de espalda' : ''}`) },
  odunluk: { ik:'🪵', ad:['Odunluk ve ısı','Woodshed and heating', 'Leñera y calefacción'], acik:['Kuru odun ve iyi yalıtım: büyük ev kışın daha az odun yakar.','Dry wood and good insulation: a big house burns less wood in winter.', 'Leña seca y buen aislamiento: una casa grande gasta menos leña en invierno.'],
    k:[ { ist:{kereste:4, civi:4}, sure:120 }, { ist:{kereste:6, kiremit:4}, sure:180 }, { ist:{tugla:6, kirec:2, kumas:3}, sure:240 } ], konfor:[1,2,3],
    etki:k=>L(`Kış odun ihtiyacı −%${[0,30,50,70][k]}`, `Winter wood use −${[0,30,50,70][k]}%`, `Leña en invierno −${[0,30,50,70][k]}%`) },
  makine:  { ik:'⚡', ad:['Makine dairesi','Engine room', 'Sala de máquinas'], acik:['Jeneratör, aküler ve kablolar. Adaya elektrik gelir.','Generator, batteries and wiring. Electricity comes to the island.', 'Generador, baterías y cableado. La electricidad llega a la isla.'],
    k:[ { ist:{tas:6, demir:3, kereste:2}, sure:240 }, { ist:{demir:4, bakirtel:2, pil:2}, sure:300 }, { ist:{demir:6, bakirtel:2, tugla:6}, sure:360 } ], konfor:[0,1,2],
    etki:k=>L(['','Jeneratör kurulabilir','Akü bankası: 100 birim','Akü 200 birim + su pompası'][k], ['','Generator can be installed','Battery bank: 100 units','Battery 200 units + water pump'][k], ['','Se puede instalar el generador','Banco de baterías: 100 unidades','Batería de 200 unidades + bomba de agua'][k]) },
};
const oda = (id) => (S.ev && S.ev.oda[id]) || 0;

// ---------------------------------------------------------------- EŞYALAR
const ESYALAR = {
  sedir:    { ik:'🛋️', ad:['Sedir','Divan', 'Diván'], ist:{kereste:4, kumas:3}, sure:120, konfor:4, sv:1 },
  masa:     { ik:'🪑', ad:['Masa ve sandalyeler','Table and chairs', 'Mesa y sillas'], ist:{kereste:5, civi:4}, sure:150, konfor:3, sv:1 },
  sandik:   { ik:'🧳', ad:['Çeyiz sandığı','Wooden chest', 'Arcón de madera'], ist:{kereste:4, demir:1}, sure:120, konfor:2, sv:1 },
  yatak2:   { ik:'🛏️', ad:['Yün şilteli karyola','Wool-mattress bed', 'Cama con colchón de lana'], ist:{kereste:6, kumas:4, lif:6}, sure:180, konfor:5, sv:2, etki:['Uyurken daha çok enerji toplarsın.','You regain more energy in sleep.', 'Recuperas más energía al dormir.'] },
  hali:     { ik:'🟫', ad:['El dokuması halı','Hand-woven rug', 'Alfombra tejida a mano'], ist:{lif:10, kumas:3}, sure:240, konfor:4, sv:2 },
  perde:    { ik:'🪟', ad:['Perdeler','Curtains', 'Cortinas'], ist:{kumas:3}, sure:60, konfor:2, sv:6 },
  dolap:    { ik:'🗄️', ad:['Gömme dolap','Built-in cupboard', 'Armario empotrado'], ist:{kereste:8, civi:6, pcam:1}, sure:180, konfor:3, sv:3 },
  raf:      { ik:'📦', ad:['Duvar rafları','Wall shelves', 'Estantes'], ist:{kereste:3, civi:3}, sure:60, konfor:1, sv:1 },
  soba:     { ik:'🔥', ad:['Döküm soba','Iron stove', 'Estufa de hierro'], ist:{demir:5, tugla:4}, sure:240, konfor:5, sv:3, etki:['Evde çok daha sıcak tutar; kışın günde 1 odun yakar.','Keeps the house much warmer; burns 1 wood a day in winter.', 'Mantiene la casa mucho más caliente; en invierno quema 1 de leña al día.'] },
  gazlamba: { ik:'🏮', ad:['Gaz lambaları','Oil lamps', 'Candiles'], ist:{sise:2, demir:1}, sure:60, konfor:2, sv:1 },
  saat:     { ik:'🕰️', ad:['Duvar saati','Wall clock', 'Reloj de pared'], ist:{demir:2, pcam:1, kereste:1}, sure:150, konfor:2, sv:4 },
  aynaE:    { ik:'🪞', ad:['Boy aynası','Standing mirror', 'Espejo de pie'], ist:{ayna:1, kereste:2}, sure:60, konfor:2, sv:3 },
  kitaplik: { ik:'📚', ad:['Kitaplık','Bookcase', 'Librería'], ist:{kereste:6, kitap:3}, sure:120, konfor:4, sv:3, oda:'calisma' },
  gramofonE:{ ik:'📯', ad:['Gramofon köşesi','Gramophone corner', 'Rincón del gramófono'], ist:{gramofon:1, kereste:2}, sure:60, konfor:5, sv:4, etki:['Her akşam bir plak: moral her gün +3.','A record every evening: +3 morale a day.', 'Un disco cada tarde: +3 de moral al día.'] },
  saksi:    { ik:'🪴', ad:['Çiçek saksıları','Flower pots', 'Macetas'], ist:{kil:3, tohum:1}, sure:60, konfor:2, sv:2 },
  cerceve:  { ik:'🖼️', ad:['Çerçeveli fotoğraflar','Framed photographs', 'Fotos enmarcadas'], ist:{kereste:2, pcam:1}, sure:60, konfor:4, sv:4, kosul:()=>S.album && S.album.length >= 3, neden:['Albümde en az 3 fotoğraf olmalı.','You need at least 3 photos in the album.', 'Necesitas al menos 3 fotos en el álbum.'] },
  vitrin:   { ik:'🐚', ad:['Kabuk vitrini','Shell cabinet', 'Vitrina de conchas'], ist:{kereste:3, pcam:2}, sure:90, konfor:4, sv:5, kosul:()=>(S.kol && S.kol.kabuk.length >= KABUKLAR.length), neden:['Kabuk koleksiyonunu tamamla.','Complete the shell collection.', 'Completa la colección de conchas.'] },
  kepenk:   { ik:'🚪', ad:['Fırtına kepenkleri','Storm shutters', 'Contraventanas para tormentas'], ist:{kereste:6, civi:6, demir:1}, sure:150, konfor:1, sv:2, etki:['Fırtına hasarı −%35.','Storm damage −35%.', 'Daños por tormenta −35%.'] },
  cati:     { ik:'⚓', ad:['Çatı bağlantıları','Roof tie-downs', 'Amarres del tejado'], ist:{halat:4, demir:2}, sure:120, konfor:0, sv:3, etki:['Fırtına hasarı −%25.','Storm damage −25%.', 'Daños por tormenta −25%.'] },
  kilit:    { ik:'🔒', ad:['Demir kilit ve sürgü','Iron lock and bolt', 'Cerradura y cerrojo de hierro'], ist:{demir:2}, sure:60, konfor:1, sv:1, etki:['Baskınlara karşı +15 savunma.','+15 defence against raids.', '+15 de defensa contra asaltos.'] },
  paratoner:{ ik:'⚡', ad:['Paratoner','Lightning rod', 'Pararrayos'], ist:{demir:3, bakirtel:1}, sure:120, konfor:0, sv:4, etki:['Yıldırım düşmez; fırtınada fenerin camı kırılmaz.','Lightning won\'t strike; the lantern glass won\'t break in storms.', 'No caerán rayos; el cristal de la linterna no se romperá con las tormentas.'] },
  ampulE:   { ik:'💡', ad:['Elektrik tesisatı','Electric wiring', 'Instalación eléctrica'], ist:{ampul:2, bakirtel:2}, sure:180, konfor:6, sv:5, oda:'makine', etki:['Elektrik varken ev aydınlık: akşamları moral +2.','With power the house is bright: +2 morale in the evenings.', 'Con electricidad la casa está iluminada: +2 de moral por las tardes.'] },
  radyo:    { ik:'📻', ad:['Radyo','Radio set', 'Aparato de radio'], ist:{kristal:2, bakirtel:2, pil:1, kereste:1}, sure:180, konfor:4, sv:4, etki:['Haftalık haberler ve müzik; her gün +2 moral.','Weekly news and music; +2 morale a day.', 'Noticias semanales y música; +2 de moral al día.'] },
};

// ---------------------------------------------------------------- PROJELER (malzeme yığ + iş saati)
const PROJELER = {
  iskele:      { yer:'koy', ik:'⚓', ad:['İskele','Jetty', 'Muelle'], acik:['Taş ayaklı ahşap iskele. Tüccar daha sık uğrar, kazazedeler güvenle çıkar.','A timber jetty on stone piers. The trader calls more often; castaways land safely.', 'Un muelle de madera sobre pilares de piedra. El comerciante viene más a menudo; los náufragos desembarcan seguros.'], ist:{kereste:20, tas:10, civi:12}, alet:['cekic','testere'], is:16, kosul:()=>S.ev.sv >= 2 },
  dalgakiran:  { yer:'koy', ik:'🌊', ad:['Dalgakıran','Breakwater', 'Rompeolas'], acik:['Koyun ağzına taş set. Fırtına hasarı azalır, tuzak ve sandal korunur.','A stone barrier across the cove mouth. Less storm damage; the trap and the boat are protected.', 'Una barrera de piedra en la boca de la cala. Menos daños por tormenta; la nasa y la barca quedan protegidas.'], ist:{tas:30, harc:10}, alet:['kazma'], is:24, kosul:()=>S.ev.sv >= 4 },
  sukanal:     { yer:'zeytin', ik:'🚰', ad:['Su kanalı','Water channel', 'Canal de agua'], acik:['Kaynaktan fenere tuğla bir kanal. Fenerde her zaman tatlı su.','A brick channel from the spring to the lighthouse. Fresh water at the lighthouse, always.', 'Un canal de ladrillo del manantial al faro. Agua dulce en el faro, siempre.'], ist:{tugla:24, harc:10, kil:6}, alet:['kazma'], is:20, kosul:()=>S.ev.sv >= 3 },
  yeldegirmeni:{ yer:'tepe', ik:'🌬️', ad:['Yel değirmeni','Windmill', 'Molino de viento'], acik:['Rüzgârlı tepede, dinamolu bir yel değirmeni. Rüzgâr esdikçe akü dolar.','A dynamo windmill on Windy Hill. The battery charges whenever the wind blows.', 'Un molino con dinamo en la Colina Ventosa. La batería se carga siempre que sopla el viento.'], ist:{kereste:14, demir:5, bakirtel:2, kumas:4}, alet:['cekic','testere'], is:20, kosul:()=>oda('makine') >= 2 },
  yelkenli:    { yer:'koy', ik:'⛵', ad:['Yelkenli “Kumcuk Yıldızı”','Sailboat “Star of Kumcuk”', 'Velero “Estrella de Kumcuk”'], acik:['Kendi teknen. Midilli pazarına gidip ticaret yapabilirsin.','Your own boat. You can sail to the Lesbos market and trade.', 'Tu propio barco. Puedes navegar hasta el mercado de Lesbos y comerciar.'], ist:{kereste:30, kumas:8, halat:8, demir:6, recine:6}, alet:['cekic','testere'], is:36, kosul:()=>!!(S.proj.iskele && S.proj.iskele.bitti) },
  koyev1:      { yer:'koyk', ik:'🏚️', ad:['Köy evi: Muhtarın evi','Village house: the headman\'s', 'Casa del pueblo: la del alcalde'], acik:['Terk edilmiş köyün ilk evi. Onarılınca iki kişi daha yaşayabilir.','The first house of the abandoned village. Once repaired, two more people can live here.', 'La primera casa del pueblo abandonado. Una vez reparada, pueden vivir aquí dos personas más.'], ist:{tas:10, kereste:8, kiremit:8, civi:8}, alet:['cekic'], is:14, kosul:()=>S.ev.sv >= 3 },
  koyev2:      { yer:'koyk', ik:'🏚️', ad:['Köy evi: Değirmenci evi','Village house: the miller\'s', 'Casa del pueblo: la del molinero'], acik:['İki kişilik daha yer.','Room for two more.', 'Sitio para dos más.'], ist:{tas:10, kereste:8, kiremit:8, civi:8}, alet:['cekic'], is:14, kosul:()=>!!(S.proj.koyev1 && S.proj.koyev1.bitti) },
  kahvehane:   { yer:'koyk', ik:'☕', ad:['Kahvehane','Coffeehouse', 'Café'], acik:['Tavla, çay, sohbet. Herkesin morali her gün yükselir.','Backgammon, tea and talk. Everyone\'s morale rises every day.', 'Backgammon, té y charla. La moral de todos sube cada día.'], ist:{tas:8, kereste:12, kiremit:10, pcam:2}, alet:['cekic','testere'], is:16, kosul:()=>!!(S.proj.koyev2 && S.proj.koyev2.bitti) },
  koyev3:      { yer:'koyk', ik:'🏚️', ad:['Köy evi: Balıkçı evi','Village house: the fisherman\'s', 'Casa del pueblo: la del pescador'], acik:['İki kişilik daha yer.','Room for two more.', 'Sitio para dos más.'], ist:{tas:12, kereste:10, kiremit:10, civi:10}, alet:['cekic'], is:16, kosul:()=>!!(S.proj.kahvehane && S.proj.kahvehane.bitti) },
  okul:        { yer:'koyk', ik:'🏫', ad:['Köy okulu','Village school', 'Escuela del pueblo'], acik:['Tek odalı bir okul. Adanın çocukları burada okuyacak.','A one-room school. The island\'s children will learn here.', 'Una escuela de un aula. Aquí aprenderán los niños de la isla.'], ist:{tugla:16, kereste:12, pcam:4, kiremit:10}, alet:['cekic','testere'], is:22, kosul:()=>!!(S.proj.koyev3 && S.proj.koyev3.bitti) },
};
const projeBitti = (id) => !!(S.proj[id] && S.proj[id].bitti);
const koyEvSayisi = () => ['koyev1','koyev2','koyev3'].filter(projeBitti).length;

// ---------------------------------------------------------------- ADA HALKI
const SAKINLER = {
  hasan:  { ik:'🎣', ad:['Balıkçı Hasan','Hasan the fisherman', 'Hasan el pescador'], is:['Her sabah ağ atar, balık getirir.','Casts his net every morning and brings fish.', 'Echa la red cada mañana y trae pescado.'], hikaye:['Teknesi Bozcaada açıklarında battı. Kırk yıldır balıkçı; denizi senden iyi tanıyor.','His boat sank off Bozcaada. Forty years a fisherman; he knows the sea better than you.', 'Su barca se hundió frente a Bozcaada. Cuarenta años de pescador; conoce el mar mejor que tú.'],
    istek:{ ist:{ag:1}, metin:['“Kendi ağım olsa iki katı balık getiririm.”','“With my own net I\'d bring twice the fish.”', '“Con mi propia red traería el doble de pescado.”'], odul:['Hasan artık her gün fazladan balık getiriyor.','Hasan now brings extra fish every day.', 'Ahora Hasan trae pescado de más cada día.'] } },
  rifat:  { ik:'🪚', ad:['Marangoz Rıfat','Rıfat the carpenter', 'Rıfat el carpintero'], is:['Her gün inşaata 3 saat çalışır.','Works three hours a day on your build.', 'Trabaja tres horas al día en tu obra.'], hikaye:['Ayvalık\'ta kayık yapardı. Kazaya uğrayan gemide yolcuydu.','He built caiques in Ayvalık. He was a passenger on a wrecked ship.', 'Construía caiques en Ayvalık. Iba de pasajero en un barco naufragado.'],
    istek:{ ist:{kereste:6, demir:2}, metin:['“Bana bir tezgâh lazım. Kereste ve demir bulursan kurarım.”','“I need a workbench. Find me timber and iron and I\'ll build one.”', '“Necesito un banco de trabajo. Consígueme madera y hierro y lo construiré.”'], odul:['Rıfat\'ın tezgâhı kuruldu: artık günde 5 saat çalışıyor.','Rıfat\'s bench is built: he now works five hours a day.', 'El banco de Rıfat está listo: ahora trabaja cinco horas al día.'] } },
  nermin: { ik:'🍲', ad:['Aşçı Nermin','Nermin the cook', 'Nermin la cocinera'], is:['Çiğ malzemelerden herkese yemek pişirir.','Cooks for everyone from raw ingredients.', 'Cocina para todos con ingredientes crudos.'], hikaye:['İzmir\'de bir lokantanın aşçısıydı. Kardeşini görmeye giderken teknesi devrildi.','She cooked in an İzmir restaurant. Her boat capsized on the way to see her brother.', 'Era cocinera en un restaurante de Esmirna. Su barca volcó cuando iba a ver a su hermano.'],
    istek:{ ist:{tuz:3, kekik:3}, metin:['“Tuzsuz, baharatsız yemek olmaz evladım.”','“You can\'t cook without salt and herbs, dear.”', '“No se puede cocinar sin sal ni hierbas, hijo.”'], odul:['Nermin artık günde iki tencere yemek yapıyor.','Nermin now cooks two pots a day.', 'Ahora Nermin cocina dos ollas al día.'] } },
  selim:  { ik:'📖', ad:['Öğretmen Selim','Selim the teacher', 'Selim el maestro'], is:['Akşamları ders verir: bütün becerilerin gelişir.','Gives lessons in the evenings: all your skills improve.', 'Da clases por las tardes: todas tus habilidades mejoran.'], hikaye:['Sakız\'daki Rum okuluna Türkçe öğretmenliğe giderken kazazede oldu.','He was shipwrecked on his way to teach Turkish at a school on Chios.', 'Naufragó cuando iba a enseñar turco en una escuela de Quíos.'],
    istek:{ ist:{kitap:2}, metin:['“Kitapsız öğretmen, ağsız balıkçıya benzer.”','“A teacher without books is a fisherman without a net.”', '“Un maestro sin libros es como un pescador sin red.”'], odul:['Selim\'in dersleri artık iki kat verimli.','Selim\'s lessons are now twice as effective.', 'Ahora las clases de Selim son el doble de eficaces.'] } },
  lutfi:  { ik:'🩺', ad:['Doktor Lütfi','Doctor Lütfi', 'El doctor Lütfi'], is:['Hastalıkları tedavi eder, her gün sağlığı artırır.','Treats illness and improves everyone\'s health daily.', 'Trata enfermedades y mejora la salud de todos cada día.'], hikaye:['Emekli bir gemi doktoru. Son seferinde gemi Kumcuk\'un kayalarına oturdu.','A retired ship\'s doctor. On his last voyage the ship ran onto Kumcuk\'s rocks.', 'Un médico de barco jubilado. En su último viaje el barco encalló en las rocas de Kumcuk.'],
    istek:{ ist:{adacayi:4, kekik:4, sise:2}, metin:['“Ot getir, sana ilaç yapayım.”','“Bring me herbs and I\'ll make you medicine.”', '“Tráeme hierbas y te haré medicina.”'], odul:['Lütfi iki kutu ilaç hazırladı.','Lütfi prepared two boxes of medicine.', 'Lütfi preparó dos cajas de medicinas.'] } },
  kostas: { ik:'🤿', ad:['Dalgıç Kostas','Kostas the diver', 'Kostas el buzo'], is:['Her gün dalar: inci, kabuk ve bazen eski paralar çıkarır.','Dives every day: pearls, shells and sometimes old coins.', 'Bucea cada día: perlas, conchas y a veces monedas antiguas.'], hikaye:['Kalimnos\'lu sünger avcısı. Fırtına teknesini Kumcuk\'a savurdu.','A sponge diver from Kalymnos. A storm flung his boat onto Kumcuk.', 'Un pescador de esponjas de Kálimnos. Una tormenta lanzó su barca contra Kumcuk.'],
    istek:{ ist:{halat:2, sise:2, gozluk:1}, metin:['“Gözlüğün ve halatın olsa daha derine inerim.”','“With your goggles and a rope I could go deeper.”', '“Con tus gafas y una cuerda podría bajar más hondo.”'], odul:['Kostas artık daha derine dalıyor; inci bulma şansı arttı.','Kostas dives deeper now; better odds of pearls.', 'Ahora Kostas bucea más hondo; más posibilidades de perlas.'] } },
  ayla:   { ik:'📡', ad:['Telsizci Ayla','Ayla the radio operator', 'Ayla la radiotelegrafista'], is:['Telsizi her zaman çalışır tutar, jeneratörün gazını idareli kullanır.','Keeps the radio working at all times and runs the generator economically.', 'Mantiene la radio funcionando siempre y usa el generador con cuidado.'], hikaye:['Leyla\'nın okul arkadaşı. Bir kargo gemisinde telsizciydi.','Leyla\'s school friend. She was the radio operator on a cargo ship.', 'Compañera de colegio de Leyla. Era la radiotelegrafista de un carguero.'],
    istek:{ ist:{bakirtel:2, pil:1}, metin:['“Biraz bakır tel ve pil bulursan sana İstanbul\'u bile dinletirim.”','“Find me copper wire and a battery and I\'ll get you Istanbul.”', '“Consígueme alambre de cobre y una batería y te pondré Estambul.”'], odul:['Ayla telsizi güçlendirdi: her gün haber ve müzik geliyor.','Ayla boosted the radio: news and music every day.', 'Ayla potenció la radio: noticias y música cada día.'] } },
  mestan: { ik:'🐑', ad:['Çoban Mestan Dede','Old Mestan the shepherd', 'El viejo pastor Mestan'], is:['Hayvanlara bakar, bahçeyi sular. Süt ve yumurta artar.','Tends the animals and waters the garden. More milk and eggs.', 'Cuida de los animales y riega el huerto. Más leche y huevos.'], hikaye:['Karşı kıyıdan, yetmişlik bir çoban. Ölmeden denizi görmek istemiş, deniz onu buraya getirmiş.','A shepherd in his seventies from the mainland. He wanted to see the sea before he died; the sea brought him here.', 'Un pastor setentón del continente. Quería ver el mar antes de morir; el mar lo trajo aquí.'],
    istek:{ ist:{tohum:3}, metin:['“Bir avuç tohum ver, bu adayı yeşerteyim.”','“Give me a handful of seeds and I\'ll make this island green.”', '“Dame un puñado de semillas y haré verde esta isla.”'], odul:['Mestan Dede bahçeyi büyüttü: hasat iki katı.','Old Mestan enlarged the garden: double harvests.', 'El viejo Mestan agrandó el huerto: cosechas dobles.'] } },
};
const sakinSay = () => Object.keys(S.sakin || {}).length;
const kapasite = () => [0,1,2,4][oda('misafir')] + koyEvSayisi() * 2 + (S.ev.sv >= 8 ? 2 : 0);
const sakinVar = (id) => !!(S.sakin && S.sakin[id]);

// ---------------------------------------------------------------- koleksiyonlar
const KABUKLAR = [['Deniz kulağı','Abalone', 'Oreja de mar'],['Kral tacı','Crown conch', 'Caracola corona'],['Mor istiridye','Purple oyster', 'Ostra púrpura'],['Deniz yıldızı','Starfish', 'Estrella de mar'],['Tritonun borusu','Triton\'s trumpet', 'Caracola de tritón'],['Kaplan porselen','Tiger cowrie', 'Cauri tigre']];
const PARALAR = [['Venedik gümüş grossosu','Venetian silver grosso', 'Grosso de plata veneciano'],['Bizans altın solidusu','Byzantine gold solidus', 'Sólido de oro bizantino'],['Osmanlı akçesi','Ottoman akçe', 'Akçe otomano'],['Ceneviz denarı','Genoese denaro', 'Denario genovés'],['Roma bronz sikkesi','Roman bronze coin', 'Moneda romana de bronce'],['Rodos şövalye parası','Knights of Rhodes coin', 'Moneda de los Caballeros de Rodas']];
function kolBul(tur) {
  const L_ = tur === 'kabuk' ? KABUKLAR : PARALAR, l = S.kol[tur];
  const kalan = L_.map((_, i) => i).filter(i => !l.includes(i));
  if (!kalan.length) return null;
  const i = kalan[rnd(0, kalan.length - 1)]; l.push(i); S.g.mor = kis(S.g.mor + 4);
  if (l.length === L_.length) { S.puan += 10; gunlukYaz(tur === 'kabuk' ? 'Kabuk koleksiyonum tamamlandı! Bir vitrin yapmalıyım.' : 'Eski para koleksiyonum tamamlandı! Bir müze bunun için her şeyi verir.', tur === 'kabuk' ? 'My shell collection is complete! I should build a cabinet.' : 'My coin collection is complete! A museum would give anything for it.', tur === 'kabuk' ? '¡Mi colección de conchas está completa! Debería hacer una vitrina.' : '¡Mi colección de monedas antiguas está completa! Un museo daría cualquier cosa por ella.'); }
  return [` ✨ Koleksiyona yeni ${tur === 'kabuk' ? 'kabuk' : 'para'}: ${L_[i][0]} (${l.length}/${L_.length})`, ` ✨ New ${tur === 'kabuk' ? 'shell' : 'coin'} for the collection: ${L_[i][1]} (${l.length}/${L_.length})`, ` ✨ ${tur === 'kabuk' ? 'Concha' : 'Moneda'} nueva para la colección: ${L_[i][2] || L_[i][1]} (${l.length}/${L_.length})`];
}

// ---------------------------------------------------------------- unvanlar
const UNVANLAR = [[0,['Çırak bekçi','Apprentice keeper', 'Farero aprendiz']],[25,['Bekçi','Keeper', 'Farero']],[60,['Kıdemli bekçi','Senior keeper', 'Farero veterano']],[110,['Usta bekçi','Master keeper', 'Maestro farero']],[170,['Kumcuk\'un bekçisi','Keeper of Kumcuk', 'El farero de Kumcuk']],[250,['Adanın gönlü','Heart of the island', 'El corazón de la isla']],[350,['Ege\'nin efsanesi','Legend of the Aegean', 'Leyenda del Egeo']]];
const itibar = () => Math.round(S.puan + S.ev.sv * 6 + sakinSay() * 8 + Object.keys(S.proj).filter(projeBitti).length * 10 + (S.aile && S.aile.geldi ? 20 : 0) + S.seyir.length);
const unvanNo = () => { const i = itibar(); let n = 0; UNVANLAR.forEach(([e], j) => { if (i >= e) n = j; }); return n; };
const unvan = () => N(UNVANLAR[unvanNo()][1]);

// ---------------------------------------------------------------- kurulum
function evKur() {
  if (S.ev) return;
  S.ev = { sv:0, saglam:0, oda:{}, esya:{} };
  S.proj = S.proj || {};
  S.elek = { jen:false, acik:false, gazSaat:0, sarj:0, yel:false, lambaE:false, var:false };
  S.sakin = {}; S.kol = { kabuk:[], para:[] }; S.unvanNo = 0;
}
function konfor() {
  const ev = S.ev; if (!ev) return 0;
  let k = EV_SV[ev.sv].konfor;
  for (const id in ev.oda) k += ODALAR[id].konfor[ev.oda[id] - 1] || 0;
  for (const id in ev.esya) { if (id === 'ampulE' && !S.elek.var) continue; k += ESYALAR[id].konfor; }
  if (S.kopek) k += 2;
  if (ev.sv > 0 && ev.saglam < 30) k = Math.round(k * .5);
  return k;
}
const konforAd = () => { const k = konfor(); let a = KONFOR_AD[0][1]; for (const [e, n] of KONFOR_AD) if (k >= e) a = n; return N(a); };
const atolyeK = () => [1, .8, .65, .5][oda('atolye')] * (sakinVar('rifat') ? .9 : 1);
const akuMax = () => [0, 0, 100, 200][oda('makine')];
const evde = () => S.yer === 'fener';

// ---------------------------------------------------------------- her 15 dakika
function evTik(opt, disarida, geceMi) {
  if (!S.ev) evKur();
  const g = S.g, ev = S.ev;
  // ev sıcaklığı
  if (!disarida && ev.sv > 0) {
    const ms = M();
    g.isi += EV_SV[ev.sv].isi * (geceMi ? .9 : .4) * (ev.saglam < 30 ? .5 : 1);
    if (ev.esya.soba && (mevsimId() === 'kis' || geceMi) && var_('odun')) g.isi += .8;
    if (ms.soguk > .5 && ev.sv >= 3 && S.evSoguk) g.isi -= .6;
  }
  // elektrik
  const el = S.elek; let uretim = 0, tuketim = 0;
  if (el.jen && el.acik) {
    el.gazSaat += .25 * (sakinVar('ayla') ? .7 : 1);
    if (el.gazSaat >= 5) { if (var_('gaz')) { ekle('gaz', -1); el.gazSaat -= 5; } else { el.acik = false; sonYaz('Jeneratörün gazı bitti, durdu.','The generator ran out of kerosene and stopped.', 'El generador se quedó sin queroseno y se paró.'); } }
    if (el.acik) uretim += 3;
  }
  if (el.yel) { const h = geceMi ? S.geceHava : S.hava; uretim += { firtina:2.5, yagmur:1.5, dolu:1.5, bulutlu:1, sis:.8, acik:.6, sicak:.3 }[h] || .6; }
  if (el.lambaE && S.lamba.acik) tuketim += 2;
  if (ev.esya.ampulE && geceMi && evde() && !opt.uyku) tuketim += .5;
  if (akuMax() > 0) { el.sarj = Math.max(0, Math.min(akuMax(), el.sarj + uretim - tuketim)); el.var = el.sarj > 0 || uretim >= tuketim && uretim > 0; }
  else el.var = uretim > 0 && uretim >= tuketim;
  if (el.lambaE && S.lamba.acik && el.var) { S.lamba.yakit += .25; if (S.lamba.yakit < .5) S.lamba.yakit = .5; S.lamba.elekGece = true; }
  if (ev.esya.ampulE && el.var && geceMi && evde() && !opt.uyku) g.mor += .08;
}
// fitil elektrikle yanmaz
const _dunyaTik = dunyaTik;
dunyaTik = function (opt, disarida, geceMi, havaSimdi) {
  const fitil = S.lamba.fitil, elek = !!(S.elek && S.elek.lambaE && S.elek.var);
  _dunyaTik(opt, disarida, geceMi, havaSimdi);
  if (elek) S.lamba.fitil = fitil;
  evTik(opt, disarida, geceMi);
};

// ---------------------------------------------------------------- her sabah
function evSabah() {
  if (!S.ev) evKur();
  let tr = '', en = '', es = '';
  const ek = (a, b, c) => { tr += ' ' + a; en += ' ' + b; es += ' ' + (c ?? b); };
  const ev = S.ev, dun = S.geceHava;
  S.lamba.elekGece = false;
  // konfor: evde uyuduysan
  if (S.uyudu && ev.sv > 0) {
    const k = konfor();
    S.g.mor = kis(S.g.mor + Math.round(k / 10)); S.g.en = kis(S.g.en + Math.round(k / 6) + (ev.esya.yatak2 ? 8 : 0));
  }
  if (oda('calisma')) S.g.mor = kis(S.g.mor + oda('calisma'));
  if (ev.esya.gramofonE) S.g.mor = kis(S.g.mor + 3);
  if (ev.esya.radyo) S.g.mor = kis(S.g.mor + 2);
  if (projeBitti('kahvehane')) { S.g.mor = kis(S.g.mor + 4); for (const id in S.sakin) S.sakin[id].mutlu = Math.min(100, S.sakin[id].mutlu + 3); }
  // kiler
  if (oda('kiler')) { const ek_ = [0, 6, 12, 20][oda('kiler')] * 60; for (const id in S.taze) S.taze[id] = S.taze[id].map(t => t + ek_); }
  // fırtına hasarı ve doğal yıpranma
  if (ev.sv > 0) {
    let hasar = .6;
    if (dun === 'firtina') hasar += rnd(8, 18);
    else if (dun === 'dolu') hasar += rnd(4, 9);
    else if (dun === 'yagmur') hasar += 1;
    const koru = (ev.esya.kepenk ? .35 : 0) + (ev.esya.cati ? .25 : 0) + (projeBitti('dalgakiran') ? .2 : 0);
    hasar *= Math.max(.15, 1 - koru);
    ev.saglam = Math.max(0, ev.saglam - hasar);
    if (hasar >= 5) ek(`Fırtına evi hırpaladı (sağlamlık −${Math.round(hasar)}).`, `The storm battered the house (soundness −${Math.round(hasar)}).`, `La tormenta castigó la casa (solidez −${Math.round(hasar)}).`);
    if (ev.saglam <= 0) {
      ev.sv = Math.max(1, ev.sv - 1); ev.saglam = EV_SV[ev.sv].dayan * .4; S.g.mor = kis(S.g.mor - 20);
      ek(`💥 Bakımsız ev çöktü! Ev bir seviye geriledi: ${N(EV_SV[ev.sv].ad)}.`, `💥 The neglected house collapsed! It dropped a level: ${N(EV_SV[ev.sv].ad)}.`, `💥 ¡La casa descuidada se derrumbó! Ha bajado un nivel: ${N(EV_SV[ev.sv].ad)}.`);
      gunlukYaz('Evin bir bölümü çöktü. Aylarca emek… Bir daha bakımı aksatmayacağım.','Part of the house collapsed. Months of work… I won\'t neglect the upkeep again.', 'Parte de la casa se derrumbó. Meses de trabajo… No volveré a descuidar el mantenimiento.');
    } else if (ev.saglam < 30) ek('🏚️ Ev yıpranıyor; onarmazsan çökebilir.','🏚️ The house is falling apart; repair it or it may collapse.', '🏚️ La casa se cae a pedazos; repárala o podría derrumbarse.');
  }
  // kış ısınması: büyük ev odun ister
  S.evSoguk = false;
  if (mevsimId() === 'kis' && ev.sv >= 3) {
    const ihtiyac = Math.ceil(EV_SV[ev.sv].odun * [1, .7, .5, .3][oda('odunluk')]) + (ev.esya.soba ? 1 : 0);
    if (var_('odun', ihtiyac)) { ekle('odun', -ihtiyac); ek(`Evi ısıtmak için ${ihtiyac} odun yandı.`, `${ihtiyac} wood burnt to heat the house.`, `Se quemaron ${ihtiyac} de leña para calentar la casa.`); }
    else { S.evSoguk = true; S.g.mor = kis(S.g.mor - 6); ek('🥶 Evi ısıtacak odun yok; odalar buz gibi.','🥶 No wood to heat the house; the rooms are freezing.', '🥶 No hay leña para calentar la casa; los cuartos están helados.'); }
  }
  // elektrikli su pompası
  if (oda('makine') >= 3 && S.elek.sarj >= 15 && S.yapi.sarnic) { S.elek.sarj -= 15; S.sarnicSu = Math.min(12, (S.sarnicSu || 0) + 5); }
  if (projeBitti('sukanal')) S.sarnicSu = Math.max(S.sarnicSu || 0, 8);
  // ada halkı
  const hm = halkSabah(); tr += hm[0]; en += hm[1]; es += hm[2] ?? hm[1];
  // ziyaretçi
  if (S.ziyaret) { if (S.gun >= S.ziyaret.bit) { ek(`${N(S.ziyaret.ad)} vedalaştı ve geçen bir tekneyle gitti.`, `${N(S.ziyaret.ad)} said goodbye and left on a passing boat.`, `${N(S.ziyaret.ad)} se despidió y se fue en un barco que pasaba.`); S.ziyaret = null; } else { S.g.mor = kis(S.g.mor + 8); projeIsEkle(3); ek(`${N(S.ziyaret.ad)} sabah erkenden işe koyuldu.`, `${N(S.ziyaret.ad)} got to work early.`, `${N(S.ziyaret.ad)} se puso a trabajar temprano.`); } }
  // aile
  if (S.aile && !S.aile.geldi && S.gun >= S.aile.gelis) S.aileOlay = true;
  if (S.aile && S.aile.geldi) { S.g.mor = kis(S.g.mor + 8); delete S.durum.yalniz; const y = halkYemek(2); if (!y) { S.g.mor = kis(S.g.mor - 8); ek('Aile sofrası boş kaldı. {YAKIN} aç yattı.','The family table was empty. {YAKIN} went to bed hungry.', 'La mesa familiar estaba vacía. {YAKIN} se fue a la cama con hambre.'); } if (S.hayvan && S.hayvan.yumurta) { ekle('yumurta', S.hayvan.yumurta); S.hayvan.yumurta = 0; } if (projeBitti('okul')) S.g.mor = kis(S.g.mor + 4); }
  // unvan
  const un = unvanNo();
  if (un > (S.unvanNo || 0)) { S.unvanNo = un; S.g.mor = kis(S.g.mor + 10); ek(`🎖️ Yeni unvan: ${unvan()}!`, `🎖️ New title: ${unvan()}!`, `🎖️ ¡Nuevo título: ${unvan()}!`); gunlukYaz(`İnsanlar artık bana “${UNVANLAR[un][1][0]}” diyor.`, `People now call me “${UNVANLAR[un][1][1]}”.`, `Ahora la gente me llama “${UNVANLAR[un][1][2] || UNVANLAR[un][1][1]}”.`); }
  S.g.mor = kis(S.g.mor + (S.unvanNo || 0) * .5);
  return [tr, en, es];
}

// halk: her sabah iş yapar, yemek ister
function halkYemek(n) {
  const sira = ['tencere','kurubalik','tuzbalik','konserve','peynir','salamura','yahni','corba','kfistik','pbalik','pmidye','balik','midye','sebze','zeytin','fistik'];
  let yendi = 0;
  for (let i = 0; i < n; i++) { const id = sira.find(x => var_(x, x === 'zeytin' ? 4 : 1)); if (!id) break; ekle(id, id === 'zeytin' ? -4 : -1); yendi++; }
  return yendi === n;
}
function halkSabah() {
  let tr = '', en = '', es = '';
  const ek = (a, b, c) => { tr += ' ' + a; en += ' ' + b; es += ' ' + (c ?? b); };
  const ids = Object.keys(S.sakin);
  if (!ids.length) return ['', ''];
  const isler = [];
  for (const id of ids) {
    const s = S.sakin[id];
    // önce işini yapar
    if (id === 'hasan') { const n = rnd(1, 3) + (s.istek ? 2 : 0); ekle('balik', n); isler.push([`Hasan ${n} balık`, `Hasan ${n} fish`, `Hasan ${n} pescados`]); }
    if (id === 'rifat') { projeIsEkle(s.istek ? 5 : 3); isler.push(['Rıfat inşaatta', 'Rıfat on the build', 'Rıfat en la obra']); }
    if (id === 'nermin') { let n = 0; for (let i = 0; i < (s.istek ? 2 : 1); i++) { const ham = ['balik','midye','sebze','ahtapot','kurubalik'].find(x => var_(x)); if (ham) { ekle(ham, -1); ekle('tencere'); n++; } } if (n) isler.push([`Nermin ${n} tencere yemek`, `Nermin ${n} pot(s) of food`, `Nermin ${n} olla(s) de comida`]); }
    if (id === 'selim') { for (const b in BECERILER) beceri(b, s.istek ? .6 : .3); S.g.mor = kis(S.g.mor + 2); }
    if (id === 'lutfi') { S.g.sag = kis(S.g.sag + 5); const d = Object.keys(S.durum).find(x => x !== 'yalniz'); if (d && sans(d === 'iltihap' ? .5 : .8)) { delete S.durum[d]; isler.push([`Lütfi ${DURUMLAR[d].ad[0].toLowerCase()} tedavi etti`, `Lütfi treated your ${DURUMLAR[d].ad[1].toLowerCase()}`, `Lütfi te trató: ${N(DURUMLAR[d].ad).toLowerCase()}`]); } }
    if (id === 'kostas') { const r = Math.random(); if (r < (s.istek ? .3 : .15)) { ekle('inci'); isler.push(['Kostas bir inci', 'Kostas a pearl', 'Kostas una perla']); } else if (r < .5) { ekle('kabuk'); const k = sans(.3) && kolBul('kabuk'); isler.push(['Kostas bir kabuk' + (k ? k[0] : ''), 'Kostas a shell' + (k ? k[1] : ''), 'Kostas una concha' + (k ? k[2] ?? k[1] : '')]); } else if (r < .6) { const k = kolBul('para'); if (k) isler.push(['Kostas' + k[0], 'Kostas' + k[1], 'Kostas' + (k[2] ?? k[1])]); } }
    if (id === 'mestan' && S.hayvan) { S.hayvan.yemGun = S.gun; S.hayvan.keciYem = S.gun; if (S.hayvan.keci === 'evcil') S.hayvan.sut = Math.min(4, S.hayvan.sut + 1); if (S.bahce && S.bahce.ekili) S.bahce.buyume += s.istek ? 2 : 1; }
    // mutluluk
    s.mutlu = Math.min(100, s.mutlu + Math.round(konfor() / 25) - (sakinSay() > kapasite() ? 12 : 0));
  }
  // yemek: herkes bir öğün
  const yemekOk = halkYemek(Math.ceil(ids.length * (sakinVar('nermin') ? .7 : 1)));
  if (!yemekOk) { for (const id of ids) S.sakin[id].mutlu -= 12; S.g.mor = kis(S.g.mor - 6); ek('🍽️ Ada halkına yetecek yiyecek yoktu. Aç kalanlar söyleniyor.','🍽️ There wasn\'t enough food for the islanders. The hungry ones are grumbling.', '🍽️ No hubo comida suficiente para los isleños. Los que pasan hambre refunfuñan.'); }
  if (sakinSay() > kapasite()) ek('🛏️ Herkese yatak yok; bazıları yerde yatıyor.','🛏️ Not enough beds; some sleep on the floor.', '🛏️ No hay camas suficientes; algunos duermen en el suelo.');
  if (isler.length) ek('👥 ' + isler.map(x => x[0]).join(', ') + '.', '👥 ' + isler.map(x => x[1]).join(', ') + '.', '👥 ' + isler.map(x => x[2] || x[1]).join(', ') + '.');
  // giden
  for (const id of ids) if (S.sakin[id].mutlu <= 0) { const sk_ = SAKINLER[id]; delete S.sakin[id]; S.g.mor = kis(S.g.mor - 10); vicdan(-1); ek(`💔 ${N(sk_.ad)} bu açlığa ve yorgunluğa dayanamadı; geçen bir tekneyle adadan ayrıldı.`, `💔 ${N(sk_.ad)} couldn\'t bear the hunger and hardship and left on a passing boat.`, `💔 ${N(sk_.ad)} no soportó el hambre y las penurias y se fue en un barco que pasaba.`); gunlukYaz(`${sk_.ad[0]} gitti. Ona iyi bakamadım.`, `${sk_.ad[1]} left. I couldn\'t take care of them.`, `${N(sk_.ad)} se fue. No supe cuidar de esa persona.`); }
  S.g.mor = kis(S.g.mor + Math.min(10, ids.length * 2));
  return [tr, en, es];
}
function projeIsEkle(saat) {
  // önce ev, sonra diğer başlanmış projeler
  if (S.ev.proje) { S.ev.proje.is += saat; evProjeKontrol(); return; }
  const id = Object.keys(S.proj).find(k => !S.proj[k].bitti);
  if (id) { S.proj[id].is += saat; projeKontrol(id); }
}

// ---------------------------------------------------------------- ev inşaatı
function evProjeBaslat() {
  const ev = S.ev; if (ev.proje || ev.sv >= EV_SV.length - 1) return;
  ev.proje = { kondu:{}, is:0 };
  return tr2(`🏗️ Yeni aşama başladı: ${EV_SV[ev.sv + 1].ad[0]}. Malzemeleri yığ ve çalış.`, `🏗️ New stage started: ${EV_SV[ev.sv + 1].ad[1]}. Pile up materials and work.`, `🏗️ Nueva etapa iniciada: ${N(EV_SV[ev.sv + 1].ad)}. Amontona materiales y trabaja.`);
}
function yiginEksik(ist, kondu) { const e = {}; for (const [id, n] of Object.entries(ist)) { const k = n - (kondu[id] || 0); if (k > 0) e[id] = k; } return e; }
function yig(ist, kondu) {
  const eksik = yiginEksik(ist, kondu), konan = [];
  for (const [id, n] of Object.entries(eksik)) { const v = Math.min(n, S.canta[id] || 0); if (v > 0) { ekle(id, -v); kondu[id] = (kondu[id] || 0) + v; konan.push(`${K[id].ik} ${v}`); } }
  return konan;
}
function evProjeKontrol() {
  const ev = S.ev, p = ev.proje; if (!p) return null;
  const hedef = EV_SV[ev.sv + 1];
  if (Object.keys(yiginEksik(hedef.ist, p.kondu)).length || p.is < hedef.is) return null;
  ev.sv++; ev.proje = null; ev.saglam = hedef.dayan; S.puan += 4 + ev.sv; S.g.mor = kis(S.g.mor + 15); beceri('zanaat', 4);
  gunlukYaz(`Evin yeni hâli bitti: ${hedef.ad[0]}. Kapının önünde oturup uzun uzun baktım.`, `The house\'s new stage is done: ${hedef.ad[1]}. I sat by the door and looked at it for a long time.`, `La nueva etapa de la casa está terminada: ${N(hedef.ad)}. Me senté en la puerta y la miré un buen rato.`);
  toast(`${hedef.ik} ${N(hedef.ad)}!`); sesEfekt('uret');
  return tr2(`🎉 ${hedef.ik} ${hedef.ad[0]} tamamlandı! Konfor arttı.`, `🎉 ${hedef.ik} ${hedef.ad[1]} completed! Comfort is up.`, `🎉 ¡${hedef.ik} ${N(hedef.ad)} terminada! El confort ha subido.`);
}
function projeKontrol(id) {
  const P = PROJELER[id], s = S.proj[id];
  if (!s || s.bitti || Object.keys(yiginEksik(P.ist, s.kondu)).length || s.is < P.is) return null;
  s.bitti = true; S.puan += 10; S.g.mor = kis(S.g.mor + 20); beceri('zanaat', 5);
  if (id === 'yeldegirmeni') S.elek.yel = true;
  gunlukYaz(`${P.ad[0]} bitti! Günlerce süren emek.`, `The ${P.ad[1].toLowerCase()} is finished! Days of work.`, `¡Terminado: ${N(P.ad).toLowerCase()}! Días de trabajo.`);
  toast(`${P.ik} ${N(P.ad)}!`); sesEfekt('uret');
  if (id.startsWith('koyev')) { const aday = Object.keys(SAKINLER).find(x => !sakinVar(x) && !(S.gidenler || []).includes(x)); if (aday) S.yerlesimci = { id:aday, gun:S.gun + rnd(3, 6) }; }
  return tr2(`🎉 ${P.ik} ${P.ad[0]} tamamlandı!`, `🎉 ${P.ik} ${P.ad[1]} completed!`, `🎉 ¡${P.ik} ${N(P.ad)} terminado!`);
}

// ---------------------------------------------------------------- olaylar
Object.assign(OLAYLAR, {
  kazazede: { ik:'🆘', baslik:['Denizde biri var!','Someone in the water!', '¡Hay alguien en el agua!'],
    metin:()=>{ const id = S.kazazede, s = SAKINLER[id]; return [`Fırtınanın ardından koyun ağzında, bir tahta parçasına sarılmış biri el sallıyor! Akıntı onu kayalara doğru sürüklüyor.<br><br><i>${s.hikaye[0]}</i>`, `After the storm, at the mouth of the cove, someone clinging to a plank is waving! The current is dragging them towards the rocks.<br><br><i>${s.hikaye[1]}</i>`, `¡Después de la tormenta, en la boca de la cala, alguien aferrado a un tablón hace señas! La corriente lo arrastra hacia las rocas.<br><br><i>${s.hikaye[2] || s.hikaye[1]}</i>`]; },
    secenek:()=>[
      { ad:['Sandalla çık','Row out in the boat', 'Salir a remo en la barca'], kosul: S.sandalYer === 'koy' || projeBitti('iskele'), neden:['Koyda bir sandalın ya da iskelen olmalı.','You need a boat in the cove or a jetty.', 'Necesitas una barca en la cala o un muelle.'], fn:()=>kazazedeKurtar(1) },
      { ad:['Halat at (2 halat)','Throw a rope (2 ropes)', 'Lanzar una cuerda (2 cuerdas)'], kosul: var_('halat', 2), neden:['2 halat gerekli.','You need 2 ropes.', 'Necesitas 2 cuerdas.'], fn:()=>kazazedeKurtar(.75) },
      { ad:['Denize atla!','Jump in!', '¡Lanzarse al agua!'], fn:()=>{ S.g.isi = kis(S.g.isi - 25); S.g.en = kis(S.g.en - 20); S.g.sag = kis(S.g.sag - 10); return kazazedeKurtar(.7); } },
      { ad:['Bakmaya cesaret edemezsin','You can\'t bring yourself to look', 'No te atreves a mirar'], fn:()=>{ vicdan(-3); S.g.mor = kis(S.g.mor - 15); S.gidenler = (S.gidenler || []).concat(S.kazazede); gunlukYaz('Denizde biri vardı. Bir şey yapmadım. Bu gece uyuyamayacağım.','There was someone in the sea. I did nothing. I won\'t sleep tonight.', 'Había alguien en el mar. No hice nada. Esta noche no dormiré.'); return ['Gözlerini kapadın. Açtığında deniz boştu.','You closed your eyes. When you opened them the sea was empty.', 'Cerraste los ojos. Cuando los abriste, el mar estaba vacío.']; } },
    ] },
  yerlesimci: { ik:'⛵', baslik:['Yeni komşu','A new neighbour', 'Un nuevo vecino'],
    metin:()=>{ const s = SAKINLER[S.yerlesimci.id]; return [`Hüsnü Kaptan\'ın teknesinden biri indi: ${s.ad[0]}. “Kumcuk\'ta köy evlerini onaran bir bekçi varmış, duydum,” dedi. “Bana da yer var mı?”<br><br><i>${s.hikaye[0]}</i>`, `Someone stepped off Captain Hüsnü\'s boat: ${s.ad[1]}. “I heard there\'s a keeper on Kumcuk rebuilding the village houses,” they said. “Is there room for me?”<br><br><i>${s.hikaye[1]}</i>`, `Alguien bajó del barco del capitán Hüsnü: ${N(s.ad)}. “He oído que en Kumcuk hay un farero que está reconstruyendo las casas del pueblo”, dijo. “¿Hay sitio para mí?”<br><br><i>${s.hikaye[2] || s.hikaye[1]}</i>`]; },
    secenek:()=>[
      { ad:['Hoş geldin!','Welcome!', '¡Bienvenido!'], fn:()=>{ const id = S.yerlesimci.id; S.yerlesimci = null; sakinEkle(id); return [`${SAKINLER[id].ad[0]} köy evine yerleşti.`, `${SAKINLER[id].ad[1]} moved into a village house.`, `${N(SAKINLER[id].ad)} se instaló en una casa del pueblo.`]; } },
      { ad:['Şimdilik yerimiz yok','We have no room for now', 'De momento no tenemos sitio'], fn:()=>{ S.gidenler = (S.gidenler || []).concat(S.yerlesimci.id); S.yerlesimci = null; return null; } },
    ] },
  kopek: { ik:'🐕', baslik:['Kumsalda bir köpek','A dog on the beach', 'Un perro en la playa'],
    metin:()=>['Sırtı kemik kemik, kapkara bir köpek koyun kenarından seni izliyor. Yaklaşınca kaçmıyor ama hırlıyor da.','A skinny, jet-black dog watches you from the edge of the cove. It doesn\'t run when you come closer, but it growls.', 'Un perro negro como el carbón y en los huesos te observa desde el borde de la cala. No huye cuando te acercas, pero gruñe.'],
    secenek:()=>{ const y = ['kurubalik','tuzbalik','balik','pbalik','konserve'].find(x => var_(x)); return [
      { ad:['Ona yiyecek ver','Give it food', 'Darle comida'], kosul:!!y, neden:['Balık ya da konserve gerekli.','You need fish or a tin.', 'Necesitas pescado o una conserva.'], fn:()=>{ ekle(y, -1); S.kopek = true; S.g.mor = kis(S.g.mor + 15); gunlukYaz('Kara bir köpek peşime takıldı. Adını Karabaş koydum. Gece kapının önünde yatıyor.','A black dog has followed me home. I named him Karabaş. He sleeps by the door at night.', 'Un perro negro me siguió a casa. Lo llamé Karabaş. Por la noche duerme junto a la puerta.'); return ['Köpek yiyeceği kaptı, sonra kuyruğunu salladı ve peşinden fenere kadar geldi. Adı Karabaş olsun. 🐕','The dog snatched the food, wagged its tail and followed you to the lighthouse. Let\'s call him Karabaş. 🐕', 'El perro cogió la comida, meneó la cola y te siguió hasta el faro. Lo llamaremos Karabaş. 🐕']; } },
      { ad:['Kendi haline bırak','Leave it be', 'Dejarlo estar'], fn:()=>{ S.kopekGun = S.gun + 6; return null; } },
    ]; } },
  baskin: { ik:'🌑', baslik:['Gece baskını','A night raid', 'Un asalto nocturno'],
    metin:()=>{ const sav = savunma(); S.baskinGun = S.gun;
      if (sans(sav / 100)) { S.g.mor = kis(S.g.mor + 6); S.puan += 2; gunlukYaz('Gece kaçakçılar geldi ama evi koruyabildik.','Smugglers came in the night, but we defended the house.', 'Unos contrabandistas vinieron por la noche, pero defendimos la casa.'); return [`Gece yarısı ${S.kopek ? 'Karabaş deli gibi havladı' : 'bir gürültüyle uyandın'}. Fenerin çevresinde fenerli gölgeler… ${S.yapi.cit ? 'Çite takıldılar, ' : ''}${sakinSay() ? 'ada halkı sopalarla dışarı çıktı, ' : ''}gölgeler küfrederek botlarına kaçtı. Hiçbir şey alamadılar!`, `At midnight ${S.kopek ? 'Karabaş barked like mad' : 'a noise woke you'}. Shadows with lanterns around the lighthouse… ${S.yapi.cit ? 'They got caught on the fence, ' : ''}${sakinSay() ? 'the islanders came out with clubs, ' : ''}and the shadows fled cursing to their boat. They took nothing!`, `A medianoche ${S.kopek ? 'Karabaş ladró como un loco' : 'un ruido te despertó'}. Sombras con faroles alrededor del faro… ${S.yapi.cit ? 'Se quedaron enganchados en la valla, ' : ''}${sakinSay() ? 'los isleños salieron con palos, ' : ''}y las sombras huyeron maldiciendo hacia su barca. ¡No se llevaron nada!`]; }
      const gid = []; for (const id of ['hazine','gaz','konserve','kristal','inci','demir','kurubalik']) if (var_(id) && sans(.6)) { const n = Math.min(S.canta[id], id === 'hazine' ? 1 : rnd(1, 2)); ekle(id, -n); gid.push(`${K[id].ik} ${n}`); }
      S.g.mor = kis(S.g.mor - 12); if (S.ev.sv) S.ev.saglam = Math.max(0, S.ev.saglam - 10);
      gunlukYaz('Gece kaçakçılar erzakımı yağmaladı. Bir çit, bir köpek, birkaç insan… Yalnız başıma koruyamıyorum.','Smugglers looted my stores in the night. A fence, a dog, some people… I can\'t defend it alone.', 'Unos contrabandistas saquearon mis provisiones por la noche. Una valla, un perro, algo de gente… No puedo defenderlo solo.');
      return [`Sabah kapı kırık, raflar boştu. Çalınanlar: ${gid.join(', ') || 'hiçbir şey, şükür'}. Kumda bot izleri. (Savunma: ${sav}/100: çit, köpek, kilit ve ada halkı savunmayı artırır.)`, `In the morning the door was broken and the shelves empty. Stolen: ${gid.join(', ') || 'nothing, thank God'}. Boat tracks in the sand. (Defence: ${sav}/100: a fence, a dog, a lock and islanders raise it.)`, `Por la mañana la puerta estaba rota y los estantes vacíos. Robado: ${gid.join(', ') || 'nada, gracias a Dios'}. Huellas de barca en la arena. (Defensa: ${sav}/100: una valla, un perro, una cerradura y los isleños la aumentan.)`]; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },
  aileGeldi: { ik:'👨‍👩‍👧', baslik:['Aile','Family', 'Familia'],
    metin:()=>{ S.aile.geldi = true; S.aileOlay = false; S.g.mor = kis(S.g.mor + 40); vicdan(1); delete S.durum.yalniz;
      gunlukYaz('Bugün {ES} ve {YAKIN} geldi. {YAKIN} iskeleden fenere kadar koştu. Ev artık gerçekten ev.','Today {ES} and {YAKIN} arrived. {YAKIN} ran all the way from the jetty to the lighthouse. The house is truly a home now.', 'Hoy llegaron {ES} y {YAKIN}. {YAKIN} corrió desde el muelle hasta el faro. Ahora la casa es de verdad un hogar.');
      return ['Sabah tüccar teknesi koya girdiğinde iskelede iki kişi vardı. {YAKIN} daha tekne yanaşmadan suya atladı, koşup boynuna sarıldı. {ES} ağır ağır yürüdü; evi, verandayı, perdeleri gördü. Gözleri doldu: “Bunları sen mi yaptın?”<br><br>Bu gece sofrada dört tabak var. Moral +40.', 'When the trader\'s boat entered the cove in the morning there were two people at the jetty. {YAKIN} jumped into the water before the boat touched and ran to hug you. {ES} walked slowly, taking in the house, the veranda, the curtains. Eyes wet: “You built all this?”<br><br>Tonight there are four plates on the table. Morale +40.', 'Cuando el barco del comerciante entró en la cala por la mañana, había dos personas en el muelle. {YAKIN} saltó al agua antes de que el barco atracara y corrió a abrazarte. {ES} caminaba despacio, mirando la casa, el porche, las cortinas. Con los ojos húmedos: “¿Todo esto lo has hecho tú?”<br><br>Esta noche hay cuatro platos en la mesa. Moral +40.']; },
    secenek:()=>[{ ad:['Hoş geldiniz','Welcome home', 'Bienvenidos a casa'] }] },
  gazete: { ik:'📰', baslik:['Haftanın haberleri','News of the week', 'Noticias de la semana'],
    metin:()=>{ const h = GAZETE[rnd(0, GAZETE.length - 1)]; S.gazeteGun = S.gun; const r = h.fn ? h.fn() : null; return [h.m[0] + (r ? '<br><br><b>' + r[0] + '</b>' : ''), h.m[1] + (r ? '<br><br><b>' + r[1] + '</b>' : ''), (h.m[2] ?? h.m[1]) + (r ? '<br><br><b>' + (r[2] ?? r[1]) + '</b>' : '')]; },
    secenek:()=>[{ ad:['Devam','Continue', 'Continuar'] }] },
});
const GAZETE = [
  { m:['📻 “İzmir Fuarı kapılarını açtı. Kültürpark\'ta ışıklar sabaha kadar yanıyor.”','📻 “The İzmir Fair has opened. The lights at Kültürpark burn until dawn.”', '📻 “Se ha inaugurado la Feria de Esmirna. Las luces del Kültürpark arden hasta el amanecer.”'], fn:()=>{ S.g.mor = kis(S.g.mor + 6); return ['Moral +6','Morale +6', 'Moral +6']; } },
  { m:['📻 “Ege\'de balık fiyatları ikiye katlandı.”','📻 “Fish prices in the Aegean have doubled.”', '📻 “Los precios del pescado en el Egeo se han duplicado.”'], fn:()=>{ S.balikPahali = S.gun + 7; return ['Bu hafta tüccara balık satarsan iki katı alacak yazar.','This week the trader pays double for fish.', 'Esta semana el comerciante paga el doble por el pescado.']; } },
  { m:['📻 “Meteoroloji uyarıyor: Kuzey Ege\'ye şiddetli fırtına geliyor.”','📻 “Met office warning: a severe storm is heading for the North Aegean.”', '📻 “Aviso meteorológico: una fuerte tormenta se dirige al norte del Egeo.”'], fn:()=>{ S.yarin = 'firtina'; return ['Yarın fırtına! Kepenkleri kontrol et.','Storm tomorrow! Check the shutters.', '¡Tormenta mañana! Revisa las contraventanas.']; } },
  { m:['📻 “Kıyı Emniyeti, Midilli açıklarında kaçakçı motoru yakaladı.”','📻 “The Coast Guard has caught a smuggler boat off Lesbos.”', '📻 “Guardacostas ha capturado una lancha contrabandista frente a Lesbos.”'], fn:()=>{ S.baskinGun = S.gun + 10; return ['Bir süre baskın olmaz.','No raids for a while.', 'No habrá asaltos durante un tiempo.']; } },
  { m:['📻 “Denizcilik Bankası fener bekçilerine maaş zammı yaptı.”','📻 “The Maritime Bank has raised lighthouse keepers\' pay.”', '📻 “El Banco Marítimo ha subido el sueldo de los fareros.”'], fn:()=>{ if (S.tuccar) S.tuccar.kredi += 6; return ['Hüsnü Kaptan\'daki alacağın +6.','Your credit with Captain Hüsnü +6.', 'Tu crédito con el capitán Hüsnü +6.']; } },
  { m:['📻 “Kore\'den dönen askerler İzmir\'de çiçeklerle karşılandı.”','📻 “Soldiers returning from Korea were welcomed with flowers in İzmir.”', '📻 “Los soldados que vuelven de Corea fueron recibidos con flores en Esmirna.”'], fn:()=>{ S.g.mor = kis(S.g.mor + 4); return ['Moral +4','Morale +4', 'Moral +4']; } },
  { m:['📻 “Radyoda Münir Nurettin Selçuk\'un yeni şarkısı çalındı.”','📻 “A new song by Münir Nurettin Selçuk played on the radio.”', '📻 “Ha sonado en la radio una canción nueva de Münir Nurettin Selçuk.”'], fn:()=>{ S.g.mor = kis(S.g.mor + 8); return ['Bütün akşam mırıldandın. Moral +8','You hummed it all evening. Morale +8', 'La tarareaste toda la tarde. Moral +8']; } },
  { m:['📻 “Ege adalarında sünger avı sezonu açıldı.”','📻 “The sponge-diving season has opened in the Aegean islands.”', '📻 “Se ha abierto la temporada de pesca de esponjas en las islas del Egeo.”'], fn:()=>{ if (S.tuccar) S.tuccar.gun = Math.min(S.tuccar.gun, S.gun + 2); return ['Hüsnü Kaptan erken uğrayacak.','Captain Hüsnü will call early.', 'El capitán Hüsnü pasará antes.']; } },
  { m:['📻 “Hükümet, adalara yeni bir posta seferi koydu.”','📻 “The government has added a new mail run to the islands.”', '📻 “El gobierno ha añadido una nueva ruta de correo a las islas.”'], fn:()=>{ ekle('kahve'); return ['Posta teknesi sana bir paket kahve bıraktı.','The mail boat left you a packet of coffee.', 'El barco correo te dejó un paquete de café.']; } },
  { m:['📻 “Kumcuk Feneri\'nin bekçisi bölgede dilden dile dolaşıyor!”','📻 “The keeper of Kumcuk Light is the talk of the region!”', '📻 “¡Toda la región habla del farero de Kumcuk!”'], fn:()=>{ S.puan += 3; S.g.mor = kis(S.g.mor + 10); return ['Senden bahsediyorlar! Moral +10','They\'re talking about you! Morale +10', '¡Hablan de ti! Moral +10']; } },
];
function kazazedeKurtar(p) {
  let id = S.kazazede;
  if (!SAKINLER[id]) { const aday = Object.keys(SAKINLER).filter(x => !sakinVar(x) && !(S.gidenler || []).includes(x)); id = S.kazazede = aday[0]; if (!id) { S.g.mor = kis(S.g.mor + 5); return tr2('Kazazedeyi kıyıya çektin; kendine gelince köye doğru yürüdü.', 'You pulled the castaway ashore; once recovered, they walked off toward the village.', 'Sacaste al náufrago a la orilla; al recuperarse, se fue caminando hacia el pueblo.'); } }
  if (!sans(p)) { S.g.mor = kis(S.g.mor - 12); S.gidenler = (S.gidenler || []).concat(id); gunlukYaz('Birini kurtarmaya çalıştım ama akıntı daha güçlüydü.','I tried to save someone, but the current was stronger.', 'Intenté salvar a alguien, pero la corriente era más fuerte.'); return ['Uzandın, parmakların değdi… ama bir dalga onu senden aldı. Uzun süre kıyıda oturdun.','You reached out, your fingers touched… but a wave tore them away. You sat on the shore for a long time.', 'Estiraste el brazo, vuestros dedos se tocaron… pero una ola te lo arrebató. Te quedaste mucho rato sentado en la orilla.']; }
  sakinEkle(id); vicdan(2); S.puan += 6; S.g.mor = kis(S.g.mor + 15);
  const yer = sakinSay() <= kapasite();
  return [`${SAKINLER[id].ad[0]} kurtuldu! Titreyerek elini sıktı: “Hayatımı sana borçluyum.” ${yer ? 'Misafir odasına yerleşti.' : 'Yatak yok; şimdilik yerde yatacak. Misafir odası ya da köy evi yapmalısın, yoksa mutsuz olur.'}<br><br><b>${SAKINLER[id].ik} ${N(SAKINLER[id].is)}</b> Ama her gün bir öğün yemek ister.`,
          `${SAKINLER[id].ad[1]} is saved! Shivering, they shake your hand: “I owe you my life.” ${yer ? 'They settle into the guest room.' : 'There\'s no bed; they\'ll sleep on the floor for now. Build a guest room or a village house or they\'ll be unhappy.'}<br><br><b>${SAKINLER[id].ik} ${N(SAKINLER[id].is)}</b> But they need a meal every day.`, `¡${N(SAKINLER[id].ad)} se ha salvado! Temblando, te estrecha la mano: “Te debo la vida.” ${yer ? 'Se instala en el cuarto de invitados.' : 'No hay cama; de momento dormirá en el suelo. Construye un cuarto de invitados o una casa del pueblo, o no será feliz.'}<br><br><b>${SAKINLER[id].ik} ${N(SAKINLER[id].is)}</b> Pero necesita una comida al día.`];
}
function sakinEkle(id) { S.sakin[id] = { mutlu:70, gun:S.gun, sohbet:0, istek:false }; gunlukYaz(`${SAKINLER[id].ad[0]} artık adada yaşıyor.`, `${SAKINLER[id].ad[1]} now lives on the island.`, `${N(SAKINLER[id].ad)} vive ahora en la isla.`); }
function savunma() { return Math.min(95, 5 + (S.yapi.cit ? 30 : 0) + (S.kopek ? 30 : 0) + (S.ev.esya.kilit ? 15 : 0) + Math.min(30, sakinSay() * 10) + (S.aile && S.aile.geldi ? 5 : 0)); }
// sabah olay seçicisine ekle
EK_OLAYLAR.unshift(
  () => S.aileOlay ? 'aileGeldi' : null,
  () => S.yerlesimci && S.gun >= S.yerlesimci.gun ? 'yerlesimci' : null,
  () => { if (S.geceHava !== 'firtina' || S.gun < 6 || !sans(.4)) return null; const aday = Object.keys(SAKINLER).filter(x => !sakinVar(x) && !(S.gidenler || []).includes(x)); if (!aday.length) return null; S.kazazede = aday[rnd(0, aday.length - 1)]; return 'kazazede'; },
  () => !S.kopek && S.gun >= 8 && S.gun >= (S.kopekGun || 0) && sans(.12) ? 'kopek' : null,
  () => S.gun >= 18 && S.gun - (S.baskinGun || 0) >= 10 && sans(.04 + (S.sabri && S.sabri.asama >= 3 ? .04 : 0) + (var_('hazine') ? .05 : 0)) ? 'baskin' : null,
  () => S.gun % 7 === 0 && S.gazeteGun !== S.gun && ((S.telsiz && S.leyla.ulasti) || S.ev.esya.radyo || sakinVar('ayla')) ? 'gazete' : null,
);

// ================================================================ 0.9 DENİZ: balık türleri, efsane balık, kalamar, yelkenli seferleri, ıssız adalar
Object.assign(K, {
  kalamar:  { ad:['Kalamar','Squid', 'Calamar'], ik:'🦑', acik:['Gece lambanın ışığına gelen kalamar.','Squid drawn to the lamplight at night.', 'Calamares atraídos por la luz de la lámpara de noche.'], yemek:{tok:8,risk:.15}, bozul:18 },
  kalamartava:{ ad:['Kalamar tava','Fried squid', 'Calamares fritos'], ik:'🍤', acik:['Zeytinyağında çıtır çıtır.','Crispy in olive oil.', 'Crujientes, en aceite de oliva.'], yemek:{tok:30,moral:12}, bozul:24 },
  buyukbalik:{ ad:['İri balık','Big fish', 'Pez grande'], ik:'🐟', acik:['Orfoz, lahos ya da sinarit: tek başına bir ziyafet.','Grouper, dentex or the like: a feast on its own.', 'Mero, dentón o similar: un festín por sí solo.'], yemek:{tok:12,risk:.18}, bozul:24 },
  hayalet:  { ad:['Kumcuk\'un Hayaleti','The Ghost of Kumcuk', 'El Fantasma de Kumcuk'], ik:'🐋', acik:['Efsanevi dev orfoz. Balıkçılar ondan fısıldayarak bahseder.','The legendary giant grouper. Fishermen speak of it in whispers.', 'El legendario mero gigante. Los pescadores hablan de él en susurros.'], moral:10 },
  sizma:    { ad:['Sızma zeytinyağı','Extra-virgin olive oil', 'Aceite de oliva virgen extra'], ik:'🫒', acik:['Yağhanede soğuk sıkım. Midilli pazarında altın değerinde.','Cold-pressed at the mill. Worth gold at the Lesbos market.', 'Prensado en frío en la almazara. Vale oro en el mercado de Lesbos.'] },
  ikon:     { ad:['Eski ikon','Old icon', 'Icono antiguo'], ik:'🖼️', acik:['Terk edilmiş manastırdan bir Meryem ikonu.','A Virgin Mary icon from the abandoned monastery.', 'Un icono de la Virgen del monasterio abandonado.'], moral:3 },
});
TARIFLER.push({ id:'kalamartava', ver:{kalamartava:1}, ist:{kalamar:2, yag:1}, iade:{sise:1}, alet:['comlek'], ates:true, sure:25, en:1 });
TARIFLER.push({ id:'pbuyuk', ver:{pbalik:4}, ist:{buyukbalik:1}, ates:true, sure:40, en:1 });

// ---------------------------------------------------------------- balık türleri ve defter
const BALIKLAR = [
  { id:'istavrit', ad:['İstavrit','Horse mackerel', 'Jurel'], ik:'🐟', w:30, ms:null },
  { id:'cupra', ad:['Çipura','Gilt-head bream', 'Dorada'], ik:'🐠', w:18, ms:null },
  { id:'mercan', ad:['Mercan','Common pandora', 'Breca'], ik:'🐠', w:12, ms:['ilkbahar','yaz'] },
  { id:'kefal', ad:['Kefal','Grey mullet', 'Lisa'], ik:'🐟', w:14, ms:['sonbahar','kis'] },
  { id:'barbun', ad:['Barbunya','Red mullet', 'Salmonete'], ik:'🐡', w:10, ms:['yaz','sonbahar'] },
  { id:'lufer', ad:['Lüfer','Bluefish', 'Anjova'], ik:'🐟', w:8, ms:['sonbahar'], buyuk:true },
  { id:'palamut', ad:['Palamut','Bonito'], ik:'🐟', w:8, ms:['sonbahar','kis'], buyuk:true },
  { id:'sinarit', ad:['Sinarit','Dentex', 'Dentón'], ik:'🐠', w:4, ms:null, buyuk:true },
  { id:'lahos', ad:['Lahos','Dusky grouper', 'Mero'], ik:'🐟', w:3, ms:['yaz'], buyuk:true },
  { id:'kilic', ad:['Kılıç balığı','Swordfish', 'Pez espada'], ik:'🗡️', w:1.5, ms:['yaz'], buyuk:true, sefer:true },
];
function balikTuru(sefer = false) {
  const ms = mevsimId();
  const havuz = BALIKLAR.filter(b => (!b.ms || b.ms.includes(ms)) && (!b.sefer || sefer)).map(b => [b.id, b.w]);
  const id = sec(havuz), b = BALIKLAR.find(x => x.id === id);
  S.balikDefter = S.balikDefter || [];
  let tr = ` (${b.ik} ${b.ad[0]})`, en = ` (${b.ik} ${b.ad[1]})`;
  if (!S.balikDefter.includes(id)) { S.balikDefter.push(id); S.g.mor = kis(S.g.mor + 4); tr += ` 📖 Deftere yeni tür! (${S.balikDefter.length}/${BALIKLAR.length})`; en += ` 📖 New species for the log! (${S.balikDefter.length}/${BALIKLAR.length})`; }
  if (b.buyuk) { ekle('buyukbalik'); tr += ' İri bir tane!'; en += ' A big one!'; }
  return [tr, en];
}

// ---------------------------------------------------------------- yer eylemlerine ekler
const _ekYer09 = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYer09(id, e);
  if (id === 'deniz') {
    // oltaya tür ekle
    for (const x of e) if (x.fn && x.ad && x.ad.indexOf(L('Oltayla','Fish with', 'Pescar con')) === 0) { const f = x.fn; x.fn = () => { const r = f(); const s = typeof r === 'string' ? r : (Array.isArray(r) ? N(r) : ''); return /🐟|balık|fish/i.test(s) && !/vurmadı|didn|kaçtı|got away/i.test(s) ? s + N(balikTuru()) : r; }; }
    // efsane balık
    if (S.balikDefter && S.balikDefter.length >= 6 && !S.hayaletTutuldu && mevsimId() === 'sonbahar' && gece()) e.push({ ad:L('🌕 Derin suya iri yem at: Hayalet\'i bekle','🌕 Cast a big bait into deep water: wait for the Ghost', '🌕 Lanzar un cebo grande a aguas profundas: esperar al Fantasma'), dk:120, en:10, ana:true, kosul: var_('olta') && var_('buyukbalik'), neden:L('Olta ve yem olarak bir iri balık gerekli.','You need a rod and a big fish as bait.', 'Necesitas una caña y un pez grande como cebo.'), ozel:()=>hayaletAvi() });
    else if (S.balikDefter && S.balikDefter.length >= 6 && !S.hayaletTutuldu) e.push({ bilgi:L('Balıkçılar Kumcuk\'un Hayaleti\'nin sonbahar gecelerinde derin suya yaklaştığını söyler…','Fishermen say the Ghost of Kumcuk comes close to deep water on autumn nights…', 'Los pescadores dicen que el Fantasma de Kumcuk se acerca a las aguas profundas las noches de otoño…') });
  }
  if ((id === 'deniz' || id === 'sandalk') && gece()) e.push({ ad:L('Lambayla kalamar avla','Jig for squid by lamplight', 'Pescar calamar a la luz de la lámpara'), dk:90, en:5, kosul: var_('olta') && var_('gaz') && (S.sandalYer || projeBitti('iskele')), neden:L('Olta, bir gaz yağı ve sandal ya da iskele gerekli.','Needs a rod, kerosene, and a boat or a jetty.', 'Necesita una caña, queroseno y una barca o un muelle.'),
    fn:()=>{ if (sans(.5)) ekle('gaz', -1); beceri('balik', 1); const n = rnd(1, 4); return L('Lambanın ışığında sular kıpırdadı: ','The water stirs in the lamplight: ', 'El agua se agita a la luz de la lámpara:') + bulguYaz(Array(n).fill('kalamar')) + '.'; } });
  if (id === 'sandalk') for (const x of e) if (x.fn && x.ad && x.ad.indexOf(L('Ağ at','Cast the net', 'Lanzar la red')) === 0) { const f = x.fn; x.fn = () => { const r = f(); return (typeof r === 'string' ? r : N(r)) + N(balikTuru()); }; }
  if (id === 'yelkenli') {
    const t = S.tekne;
    e.push({ bilgi:L(`⛵ Tekne: %${100 - t.hasar} sağlam · 💰 ${S.tuccar.kredi} lira · 🗺️ ${S.adalar.length} ada keşfedildi`, `⛵ Boat: ${100 - t.hasar}% sound · 💰 ${S.tuccar.kredi} lira · 🗺️ ${S.adalar.length} islands found`, `⛵ Barco: ${100 - t.hasar}% en buen estado · 💰 ${S.tuccar.kredi} liras · 🗺️ ${S.adalar.length} islas descubiertas`) });
    e.push({ ad:L('🗺️ Deniz haritasını aç, sefere çık','🗺️ Open the sea chart and set sail', '🗺️ Abrir la carta náutica y zarpar'), dk:0, en:0, ana:true, ozel:()=>seferAc() });
    if (t.hasar > 0) e.push({ ad:L('Tekneyi onar (3 kereste, 2 çivi, 1 reçine)','Repair the boat (3 timber, 2 nails, 1 resin)', 'Reparar el barco (3 de madera, 2 clavos, 1 de resina)'), dk:120, en:10, opt:{agir:true}, kosul: var_('kereste', 3) && var_('civi', 2) && var_('recine'), neden:L('Malzeme eksik.','Missing materials.', 'Faltan materiales.'), fn:()=>{ ekle('kereste', -3); ekle('civi', -2); ekle('recine', -1); t.hasar = Math.max(0, t.hasar - 50); return tr2('Kaplamayı yeniledin, kalafatı tazeledin.','You replaced planks and fresh-caulked the seams.', 'Cambiaste tablas y calafateaste de nuevo las juntas.'); } });
  }
};
const _dk09 = dunyaKartlari;
dunyaKartlari = function (y) { const l = _dk09(y); if (y === 'koy' && projeBitti('yelkenli')) l.push('yelkenli'); return l; };
YERKART.yelkenli = { ad:['Kumcuk Yıldızı','Star of Kumcuk', 'Estrella de Kumcuk'], ik:'⛵', acik:['Kendi yelkenlin. Ege seni bekliyor.','Your own sailboat. The Aegean awaits.', 'Tu propio velero. El Egeo te espera.'] };

// ---------------------------------------------------------------- efsane balık: üç sert çekiş
function hayaletAvi() {
  let kalan = 3, kacti = false;
  const tur = () => { BL = { durum:'bekle', pencere: 380 + sev('balik') * 40 }; sayfaAc(`<h3><span>🐋</span>${L('Kumcuk\'un Hayaleti','The Ghost of Kumcuk', 'El Fantasma de Kumcuk')}</h3><div class="aciklama">${L(`Misina gerildi! Şamandıra her batışında sertçe çek. Kalan çekiş: <b>${kalan}</b>`, `The line goes taut! Strike hard every time the float dips. Pulls left: <b>${kalan}</b>`, `¡El sedal se tensa! Tira fuerte cada vez que se hunda el flotador. Tirones restantes: <b>${kalan}</b>`)}</div><div class="olta-su" id="oltaSu" onpointerdown="oltaDokun(event)"><div class="samandira" id="samandira"></div><div class="olta-not" id="oltaNot">${L('Bekle…','Wait…', 'Espera…')}</div></div>`); oltaBekle(); };
  const _sonuc = oltaSonuc;
  oltaSonuc = (ok, not) => {
    const n = $('oltaNot'); if (n) { n.textContent = ok ? L('Çektin! 💪','Pulled! 💪', '¡Tirón! 💪') : not; n.className = 'olta-not ' + (ok ? 'dogru' : 'hata'); }
    setTimeout(() => { clearTimeout(BL && BL.t); BL = null; kapat();
      if (!ok) { oltaSonuc = _sonuc; ekle('buyukbalik', -1); setTimeout(() => yap(120, 10, () => { beceri('balik', 2); return tr2('Misina koptu! Dev bir gölge derinlere süzüldü. Belki başka bir gece…','The line snapped! A giant shadow slid into the deep. Another night, perhaps…', '¡El sedal se rompió! Una sombra gigante se deslizó hacia el fondo. Quizá otra noche…'); }), 300); return; }
      kalan--; if (kalan > 0) { setTimeout(tur, 400); return; }
      oltaSonuc = _sonuc; ekle('buyukbalik', -1);
      setTimeout(() => yap(120, 15, () => { S.hayaletTutuldu = true; ekle('hayalet'); ekle('buyukbalik', 3); S.puan += 15; S.g.mor = kis(S.g.mor + 30); beceri('balik', 6);
        gunlukYaz('Kumcuk\'un Hayaleti\'ni tuttum! İki metrelik bir orfoz. Bütün ada şaşkın.','I caught the Ghost of Kumcuk! A two-metre grouper. The whole island is amazed.', '¡Pesqué el Fantasma de Kumcuk! Un mero de dos metros. Toda la isla está asombrada.');
        return tr2('Saatlerce süren bir boğuşmadan sonra dev orfoz kıyıya çıktı! 🐋 Kumcuk\'un Hayaleti artık bir efsane değil.','After hours of struggle, the giant grouper is on the shore! 🐋 The Ghost of Kumcuk is a legend no more.', '¡Tras horas de lucha, el mero gigante está en la orilla! 🐋 El Fantasma de Kumcuk ya no es una leyenda.'); }), 300);
    }, 800);
  };
  tur();
}

// ---------------------------------------------------------------- SEFERLER
const ISSIZ_ADALAR = [
  { id:'manastir', ad:['Manastır Adası','Monastery Isle', 'Isla del Monasterio'], ik:'⛪', acik:['Kayalık bir tepede terk edilmiş bir Rum manastırı.','An abandoned Greek monastery on a rocky hill.', 'Un monasterio griego abandonado en una colina rocosa.'], ganimet:[['kitap',3],['ikon',1],['kumas',2],['sise',2]], ozel:['Kilisenin çanını çaldın. Ses denize yayıldı.','You rang the chapel bell. The sound rolled across the sea.', 'Tocaste la campana de la capilla. El sonido rodó sobre el mar.'] },
  { id:'keci', ad:['Keçi Adası','Goat Isle', 'Isla de las Cabras'], ik:'🐐', acik:['Yabani keçilerin cirit attığı otlu bir ada.','A grassy isle overrun with wild goats.', 'Una isla herbosa invadida por cabras salvajes.'], ganimet:[['sut',3],['adacayi',3],['kekik',3],['tohum',1]], ozel:['Bir oğlak peşine takıldı; onu da Pamuk\'un yanına götürdün.','A kid followed you; you took it home to Pamuk.', 'Un cabrito te siguió; te lo llevaste a casa con Pamuk.'] },
  { id:'batik', ad:['Batık Adası','Wreck Isle', 'Isla del Naufragio'], ik:'⚓', acik:['Sığlığında eski bir ticaret gemisinin iskeleti yatıyor.','The bones of an old merchant ship lie in its shallows.', 'Los restos de un viejo mercante yacen en sus bajíos.'], ganimet:[['demir',3],['civi',4],['halat',2],['bakirtel',1]], ozel:['Batığın kamarasında küf tutmuş bir sandık: eski sikkeler!','In the wreck\'s cabin, a mouldy chest: old coins!', 'En el camarote del naufragio, un cofre mohoso: ¡monedas antiguas!'] },
  { id:'magarali', ad:['Mağaralı Ada','Cave Isle', 'Isla de la Cueva'], ik:'🕳️', acik:['Denizden girilen mavi bir mağara.','A blue sea cave you enter by water.', 'Una cueva marina azul a la que se entra por el agua.'], ganimet:[['kristal',2],['kabuk',3],['inci',1]], ozel:['Mağaranın dibinde ışıl ışıl bir inci yatağı.','A glittering bed of pearls at the back of the cave.', 'Un lecho de perlas resplandeciente al fondo de la cueva.'] },
  { id:'martikaya', ad:['Martı Kayalığı','Gull Rock', 'Roca de las Gaviotas'], ik:'🦅', acik:['Binlerce kuşun yuvası.','Home to thousands of birds.', 'Hogar de miles de aves.'], ganimet:[['yumurta',4],['lif',3]], ozel:['Kuş defterine yeni bir tür ekledin.','You added a new species to the bird log.', 'Añadiste una especie nueva al cuaderno de aves.'] },
  { id:'bagadasi', ad:['Yabani Bağ Adası','Wild Vine Isle', 'Isla de la Viña Salvaje'], ik:'🍇', acik:['Eski bir bağın yabanileşmiş asmaları.','The run-wild vines of an old vineyard.', 'Las cepas asilvestradas de un viejo viñedo.'], ganimet:[['asma',3],['tohum',2],['uzum',4]], ozel:['Asmaların altında eski bir şarap küpü buldun; içi boş ama sağlam.','Beneath the vines, an old wine jar, empty but whole.', 'Bajo las cepas, una vieja tinaja de vino, vacía pero entera.'] },
];
const SEFER_HEDEF = {
  midilli:  { ad:['Midilli Pazarı','Lesbos Market', 'Mercado de Lesbos'], ik:'🏙️', sure:1, acik:['Kalabalık bir liman pazarı. Her şey satılır, her şey alınır; fiyatlar adadakinden iyidir.','A crowded harbour market. Everything is bought and sold; better prices than on the island.', 'Un mercado portuario abarrotado. Todo se compra y se vende; mejores precios que en la isla.'], xy:[330,60] },
  bozcaada: { ad:['Bozcaada','Bozcaada'], ik:'🏰', sure:1, acik:['Kalesi, bağları ve arıcılarıyla ünlü. Fidan, kovan ve tohum bulunur.','Famous for its castle, vineyards and beekeepers. Saplings, hives and seeds.', 'Famosa por su castillo, sus viñedos y sus apicultores. Plantones, colmenas y semillas.'], xy:[210,20] },
  kesif:    { ad:['Bilinmeyen sular','Uncharted waters', 'Aguas desconocidas'], ik:'❔', sure:.5, acik:['Ufkun ötesine yelken aç; belki yeni bir ada bulursun.','Sail beyond the horizon; you might find a new island.', 'Navega más allá del horizonte; quizá encuentres una isla nueva.'], xy:[90,150] },
};
const ISSIZ_XY = [[60,70],[120,200],[300,190],[360,140],[40,130],[250,110]];
const MIDILLI_AL = { ilac:8, tohum:2, kitap:2, gramofon:12, demir:2, pcam:3, kumas:2, kahve:3, konserve:3, gaz:6, ampul:3, bakirtel:3, pil:3, kovan:10, asma:5 };
const BOZCAADA_AL = { asma:3, kovan:7, tohum:1, bal:4, kahve:4, kumas:2 };
const PAZAR_SAT = { sizma:12, yag:6, bal:6, pekmez:5, peynir:5, otlupeynir:6, tuzbalik:4, kurubalik:4, inci:12, kristal:4, ikon:20, hazine:45, buyukbalik:5, kalamar:2, salamura:3, sut:2, uzum:2, kabuk:1 };

function seferHazir() {
  const firt = S.hava === 'firtina' || S.yarin === 'firtina';
  const gun = 2, yemek = Object.keys(S.canta).filter(id => K[id].yemek).reduce((a, id) => a + S.canta[id], 0);
  return { firt, yemekOk: yemek >= gun * 2, suOk: (S.canta.tsu || 0) >= gun * 2, hasarOk: S.tekne.hasar < 80 };
}
function vekilVar() { return !!(sakinSay() || (S.aile && S.aile.geldi) || (S.kerem && S.kerem.durum === 'iyi') || (S.yannis && S.yannis.asama >= 4)); }
function seferAc() {
  const hz = seferHazir();
  const nokta = (x, y, ik, ad, renk = '#ffd36b') => `<g><circle cx="${x}" cy="${y}" r="9" fill="${renk}" stroke="#2b241b" stroke-width="1.5"/><text x="${x}" y="${y + 4}" font-size="10" text-anchor="middle">${ik}</text><text x="${x}" y="${y + 21}" font-size="9" text-anchor="middle" fill="#2b241b" font-family="sans-serif">${ad}</text></g>`;
  const harita = `<svg viewBox="0 0 400 230" class="deniz-harita"><rect width="400" height="230" fill="#9cc7dd"/><path d="M0 0 h400 v230 h-400z" fill="url(#dalgaDesen)"/>
    <defs><pattern id="dalgaDesen" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 8 q6 -4 12 0 t12 0" stroke="#bfe0f2" fill="none"/></pattern></defs>
    <path d="M300 30 q40 -10 70 10 q20 30 -10 50 q-40 10 -60 -20z" fill="#d9c79a" stroke="#8a7a5a"/><path d="M190 8 q20 -6 34 6 q-4 16 -26 14z" fill="#d9c79a" stroke="#8a7a5a"/>
    <path d="M180 120 q20 -14 40 -4 q10 16 -10 24 q-24 4 -30 -20z" fill="#e3cf9c" stroke="#8a6a44" stroke-width="1.5"/>${nokta(200, 128, '🗼', 'Kumcuk', '#fff1c4')}
    ${Object.entries(SEFER_HEDEF).map(([id, h]) => `<line x1="200" y1="128" x2="${h.xy[0]}" y2="${h.xy[1]}" stroke="#2b241b" stroke-dasharray="3 4" opacity=".5"/>${nokta(h.xy[0], h.xy[1], h.ik, N(h.ad).split(' ')[0])}`).join('')}
    ${S.adalar.map((a, i) => { const d = ISSIZ_ADALAR.find(x => x.id === a), [x, y] = ISSIZ_XY[i % ISSIZ_XY.length]; return `<line x1="200" y1="128" x2="${x}" y2="${y}" stroke="#2b241b" stroke-dasharray="2 5" opacity=".35"/>` + nokta(x, y, d.ik, N(d.ad).split(' ')[0], '#c7e3b0'); }).join('')}
    <text x="10" y="222" font-size="10" fill="#2b241b" font-family="serif">${L('Ege Denizi · 1953','Aegean Sea · 1953', 'Mar Egeo · 1953')}</text></svg>`;
  const L_ = [];
  const neden = hz.firt ? L('Fırtına var ya da yarın bekleniyor. Denize açılamazsın.','There\'s a storm, or one is coming tomorrow. You can\'t sail.', 'Hay tormenta, o mañana viene una. No puedes zarpar.') : !hz.hasarOk ? L('Tekne çok hasarlı; önce onar.','The boat is badly damaged; repair it first.', 'El barco está muy dañado; repáralo primero.') : !hz.yemekOk ? L('Yolculuk için en az 4 öğünlük yiyecek gerekli.','You need at least 4 meals\' worth of food for the voyage.', 'Necesitas comida para al menos 4 comidas para el viaje.') : L('Yolculuk için en az 4 şişe tatlı su gerekli.','You need at least 4 bottles of fresh water for the voyage.', 'Necesitas al menos 4 botellas de agua dulce para el viaje.');
  const hazir = !hz.firt && hz.hasarOk && hz.yemekOk && hz.suOk;
  for (const [id, h] of Object.entries(SEFER_HEDEF)) L_.push({ ad:`${h.ik} ${N(h.ad)} · ${h.sure * 2} ${L('gün','days', 'días')}`, dk:0, en:0, ana:id === 'midilli', kosul:hazir, neden, ozel:()=>seferBasla(id) });
  S.adalar.forEach((a) => { const d = ISSIZ_ADALAR.find(x => x.id === a); L_.push({ ad:`${d.ik} ${N(d.ad)} · 1 ${L('gün','day', 'día')}`, dk:0, en:0, kosul:hazir, neden, ozel:()=>seferBasla('ada:' + a) }); });
  sayfaAc(`<h3><span>🗺️</span>${L('Deniz haritası','Sea chart', 'Carta náutica')}</h3>${harita}<div class="aciklama">${L('Yolculukta her gün 2 öğün yer, 2 şişe su içersin. Fırtına, korsan ve sürprizler olabilir.','At sea you eat 2 meals and drink 2 bottles of water a day. Storms, pirates and surprises may happen.', 'En el mar comes 2 veces y bebes 2 botellas de agua al día. Puede haber tormentas, piratas y sorpresas.')} ${vekilVar() ? L('🏮 Sen yokken feneri ada halkı yakacak.','🏮 The islanders will light the lamp while you\'re away.', '🏮 Los isleños encenderán la lámpara mientras no estés.') : L('⚠️ Sen yokken fener yanmayacak!','⚠️ The lighthouse will be dark while you\'re away!', '⚠️ ¡El faro estará apagado mientras no estés!')}</div>${eylemHtml(L_)}${kapatBtn()}`);
}
function seferYemek(gun) {
  for (let i = 0; i < gun * 2; i++) { const id = Object.keys(S.canta).filter(x => K[x].yemek && !K[x].hatira).sort((a, b) => (K[b].yemek.tok || 0) - (K[a].yemek.tok || 0))[0]; if (!id) break; S.g.tok = kis(S.g.tok + (K[id].yemek.tok || 0) * .6); ekle(id, -1); }
  for (let i = 0; i < gun * 2; i++) if (var_('tsu')) { ekle('tsu', -1); ekle('sise'); S.g.su = kis(S.g.su + 30); }
}
function seferOlay(kayit) {
  const r = Math.random(), kis_ = mevsimId() === 'kis';
  if (r < (S.hava === 'yagmur' ? .25 : kis_ ? .15 : .08)) { S.tekne.hasar = Math.min(95, S.tekne.hasar + rnd(15, 35)); S.g.sag = kis(S.g.sag - 10); const gid = Object.keys(S.canta).filter(x => !K[x].alet && !K[x].hatira); let k = ''; if (gid.length && sans(.5)) { const id = gid[rnd(0, gid.length - 1)]; const n = Math.min(S.canta[id], rnd(1, 2)); ekle(id, -n); k = ` ${K[id].ik} ${n} denize düştü.`; } kayit.push([`🌊 Ani bir fırtına! Dalgalar güverteyi yaladı, tekne hasar gördü.${k}`, `🌊 A sudden squall! Waves swept the deck and the boat was damaged.${k.replace('denize düştü', 'went overboard')}`, `🌊 ¡Un chubasco repentino! Las olas barrieron la cubierta y el barco sufrió daños.${k.replace('denize düştü', 'cayó por la borda')}`]); return; }
  if (r < .14 + (S.sabri && S.sabri.asama >= 3 ? .06 : 0)) { const sav = sev('dayan') * 10 + (sakinVar('kostas') ? 20 : 0); if (sans(.3 + sav / 100)) { S.puan += 3; kayit.push(['🏴‍☠️ Bir kaçakçı motoru peşine düştü ama rüzgârı iyi kullanıp onları atlattın!', '🏴‍☠️ A smugglers\' launch gave chase, but you used the wind well and lost them!', '🏴‍☠️ Una lancha de contrabandistas te persiguió, ¡pero aprovechaste bien el viento y la despistaste!']); } else { const v = Math.min(S.tuccar.kredi, rnd(4, 10)); S.tuccar.kredi -= v; S.g.mor = kis(S.g.mor - 10); kayit.push([`🏴‍☠️ Kaçakçılar seni sıkıştırdı ve ${v} lirayı aldılar.`, `🏴‍☠️ Smugglers cornered you and took ${v} lira.`, `🏴‍☠️ Los contrabandistas te acorralaron y se llevaron ${v} liras.`]); } return; }
  if (r < .3) { S.g.mor = kis(S.g.mor + 10); kayit.push(['🐬 Bir yunus sürüsü saatlerce pruvanın önünde oynadı.', '🐬 A pod of dolphins played at the bow for hours.', '🐬 Un grupo de delfines jugó en la proa durante horas.']); return; }
  if (r < .42) { const n = var_('ag') ? rnd(3, 5) : rnd(1, 2); ekle('balik', n); const b = balikTuru(true); kayit.push([`🎣 Yolda ${n} balık tuttun.${b[0]}`, `🎣 You caught ${n} fish on the way.${b[1]}`, `🎣 Pescaste ${n} peces por el camino.${b[2] || b[1]}`]); return; }
  if (r < .5) { const t = ['sise', 'halat', 'kereste', 'kumas'][rnd(0, 3)]; ekle(t, 2); kayit.push([`📦 Denizde yüzen bir sandık: ${K[t].ik} 2 ${K[t].ad[0].toLowerCase()}.`, `📦 A floating crate: ${K[t].ik} 2 ${K[t].ad[1].toLowerCase()}.`, `📦 Una caja a la deriva: ${K[t].ik} 2 de ${N(K[t].ad).toLowerCase()}.`]); return; }
  kayit.push(['⛵ Rüzgâr tatlı, deniz sakin. Yol güzel geçti.', '⛵ A sweet wind and a calm sea. A fine passage.', '⛵ Viento suave y mar en calma. Una buena travesía.']);
}
function yolGec(gun, kayit) {
  const vekil = vekilVar();
  S.seferde = true; S.vekil = vekil;
  seferYemek(gun);
  ilerle(Math.round(gun * 1440), { uyku:true, sefer:true });
  S.seferde = false; S.vekil = false;
  seferOlay(kayit);
  beceri('dayan', 1); beceri('balik', .5);
}
function seferBasla(hedef) {
  kapat();
  const kayit = [];
  const gidis = hedef.startsWith('ada:') ? .5 : SEFER_HEDEF[hedef].sure;
  yolGec(gidis, kayit);
  S.ist.sefer = (S.ist.sefer || 0) + 1;
  if (hedef === 'kesif') {
    const kalan = ISSIZ_ADALAR.filter(a => !S.adalar.includes(a.id));
    if (kalan.length && sans(.75)) { const a = kalan[rnd(0, kalan.length - 1)]; S.adalar.push(a.id); S.puan += 6; kayit.push([`🏝️ Ufukta yeni bir ada! Haritana ekledin: ${a.ad[0]}.`, `🏝️ A new island on the horizon! You add it to your chart: ${a.ad[1]}.`, `🏝️ ¡Una isla nueva en el horizonte! La añades a tu carta: ${N(a.ad)}.`]); gunlukYaz(`Yeni bir ada keşfettim: ${a.ad[0]}.`, `I discovered a new island: ${a.ad[1]}.`, `Descubrí una isla nueva: ${N(a.ad)}.`); return varisAc('ada:' + a.id, kayit); }
    kayit.push(['Bütün gün ufku taradın ama yeni bir kara görmedin.', 'You scanned the horizon all day but saw no new land.', 'Escudriñaste el horizonte todo el día, pero no viste tierra nueva.']);
    return donusAc(kayit, .5);
  }
  varisAc(hedef, kayit);
}
function varisAc(hedef, kayit) {
  S.varis = hedef;
  const L_ = [];
  let baslik, aciklama;
  if (hedef.startsWith('ada:')) {
    const a = ISSIZ_ADALAR.find(x => x.id === hedef.slice(4)); baslik = `${a.ik} ${N(a.ad)}`; aciklama = N(a.acik);
    const ziyaret = (S.adaZiyaret || {})[a.id] || 0;
    L_.push({ ad:L('Adayı keşfet (3 saat)','Explore the island (3 h)', 'Explorar la isla (3 h)'), dk:0, en:0, ana:true, kosul: !S.varisKesif, neden:L('Bu sefer keşfettin.','Explored this trip.', 'Ya explorada en este viaje.'), ozel:()=>{ S.varisKesif = true; ilerle(180); S.g.en = kis(S.g.en - 12); S.adaZiyaret = S.adaZiyaret || {}; S.adaZiyaret[a.id] = ziyaret + 1; const bul = []; for (const [id, n] of a.ganimet) if (sans(ziyaret ? .5 : .85)) { const m = rnd(1, n); ekle(id, m); bul.push(`${K[id].ik} ${m}`); }
      if (!ziyaret) { if (a.id === 'batik') { const k = kolBul('para'); if (k) bul.push(k[0]); } if (a.id === 'martikaya') { S.kuslar = S.kuslar || []; const kk = [0,1,2,3,4,5,6,7,8,9].find(i => !S.kuslar.includes(i)); if (kk !== undefined) S.kuslar.push(kk); } if (a.id === 'keci' && S.hayvan && S.hayvan.keci === 'evcil') S.hayvan.sut += 2; bul.push(N(a.ozel)); S.puan += 4; }
      kayit.push([`🔎 ${a.ad[0]}: ${bul.join(', ') || 'bu sefer bir şey bulamadın'}.`, `🔎 ${a.ad[1]}: ${bul.join(', ') || 'nothing this time'}.`, `🔎 ${N(a.ad)}: ${bul.join(', ') || 'esta vez nada'}.`]); varisAc(hedef, kayit); } });
  } else {
    const h = SEFER_HEDEF[hedef]; baslik = `${h.ik} ${N(h.ad)}`; aciklama = N(h.acik);
    const al = hedef === 'midilli' ? MIDILLI_AL : BOZCAADA_AL;
    L_.push({ bilgi:L(`💰 Kesende: <b>${S.tuccar.kredi}</b> lira`, `💰 In your purse: <b>${S.tuccar.kredi}</b> lira`, `💰 En tu bolsa: <b>${S.tuccar.kredi}</b> liras`) });
    for (const [id, v] of Object.entries(PAZAR_SAT)) if (var_(id) && K[id]) L_.push({ ad:L(`Sat: ${K[id].ik} ${K[id].ad[0]} (+${v})`, `Sell: ${K[id].ik} ${K[id].ad[1]} (+${v})`, `Vender: ${K[id].ik} ${N(K[id].ad)} (+${v})`), dk:0, en:0, ozel:()=>{ ekle(id, -1); S.tuccar.kredi += v; if (id === 'hazine') { vicdan(-2); S.hz.satildi = true; } varisAc(hedef, kayit); } });
    for (const [id, v] of Object.entries(al)) if (K[id]) L_.push({ ad:L(`Al: ${K[id].ik} ${K[id].ad[0]} (−${v})`, `Buy: ${K[id].ik} ${K[id].ad[1]} (−${v})`, `Comprar: ${K[id].ik} ${N(K[id].ad)} (−${v})`), dk:0, en:0, kosul:S.tuccar.kredi >= v, neden:'', ozel:()=>{ S.tuccar.kredi -= v; ekle(id); varisAc(hedef, kayit); } });
    if (hedef === 'midilli' && !S.midilliHamam) L_.push({ ad:L('Türk hamamında yıkan, lokantada ye (5 lira)','Bathe at the hammam and eat at a tavern (5 lira)', 'Bañarse en el hammam y comer en una taberna (5 liras)'), dk:0, en:0, kosul:S.tuccar.kredi >= 5, neden:'', ozel:()=>{ S.tuccar.kredi -= 5; S.midilliHamam = true; S.g.mor = kis(S.g.mor + 25); S.g.tok = 100; S.g.sag = kis(S.g.sag + 10); kayit.push(['🛁 Hamam, sıcak yemek, kalabalık… İnsanlar arasında olmak tuhaf ve güzel.', '🛁 A bath, a hot meal, a crowd… Being among people is strange and wonderful.', '🛁 Un baño, una comida caliente, gente… Estar entre personas es extraño y maravilloso.']); varisAc(hedef, kayit); } });
    if (hedef === 'bozcaada' && !S.kaleGezdi) L_.push({ ad:L('Bozcaada Kalesi\'ni gez','Visit Bozcaada Castle', 'Visitar el castillo de Bozcaada'), dk:0, en:0, ozel:()=>{ S.kaleGezdi = true; S.g.mor = kis(S.g.mor + 15); S.puan += 2; kayit.push(['🏰 Kalenin surlarından Kumcuk\'u gördüğünü sandın.', '🏰 From the castle walls you thought you could see Kumcuk.', '🏰 Desde las murallas del castillo te pareció ver Kumcuk.']); varisAc(hedef, kayit); } });
  }
  L_.push({ ad:L('⛵ Eve dön','⛵ Sail home', '⛵ Volver a casa'), dk:0, en:0, ana:true, ozel:()=>{ S.varis = null; S.varisKesif = false; S.midilliHamam = false; donusAc(kayit, hedef.startsWith('ada:') ? .5 : SEFER_HEDEF[hedef].sure); } });
  sayfaAc(`<h3><span>⛵</span>${baslik}</h3><div class="aciklama">${aciklama}</div><div class="sefer-kayit">${kayit.map(k => `<div>${N(k)}</div>`).join('')}</div>${eylemHtml(L_)}`);
}
function donusAc(kayit, sure) {
  kapat();
  yolGec(sure, kayit);
  S.yer = 'koy';
  gunlukYaz('Seferden döndüm.', 'I\'m back from the voyage.', 'He vuelto del viaje.');
  setTimeout(() => sirayaAl(`<h3><span>⚓</span>${L('Eve dönüş','Home again', 'De vuelta en casa')}</h3><div class="sefer-kayit">${kayit.map(k => `<div>${N(k)}</div>`).join('')}</div><div class="aciklama">${S.vekil === false && !vekilVar() ? L('Sen yokken fener yanmadı.','The light was dark while you were away.', 'La luz estuvo apagada mientras no estabas.') : ''}</div><button class="kapat" onclick="kapat()">${L('Devam','Continue', 'Continuar')}</button>`), 50);
  ciz(); kaydet();
}
// sefer sırasında vekil feneri yakar; tek başınaysa fener söner
const _evTik09 = evTik;
evTik = function (opt, disarida, geceMi) {
  _evTik09(opt, disarida, geceMi);
  if (opt && opt.sefer) {
    const h = saat();
    if (S.vekil) { if (h >= 19 && h < 20 && !S.lamba.acik) { if (S.lamba.yakit < 2 && var_('gaz')) { ekle('gaz', -1); S.lamba.yakit += 10; } if (S.lamba.yakit > 0) S.lamba.acik = true; } }
    else if (S.lamba.acik && h >= 6 && h < 19) S.lamba.acik = false;
  }
};
// eski kayıtlar
const _evKur09 = evKur;
evKur = function () { _evKur09(); S.tekne = S.tekne || { hasar:0 }; S.adalar = S.adalar || []; S.balikDefter = S.balikDefter || []; };

// ================================================================ 0.9 HİKÂYE: Sabri Bey'in intikamı, ada halkının hikâyeleri, yıllar, bayramlar, düğün
SONLAR.kalkan = { ik:'🛡️', ad:['Adanın Kalkanı','Shield of the Island', 'El Escudo de la Isla'] };
SONLAR.satilik = { ik:'💸', ad:['Satılan Ada','The Island Sold', 'La Isla Vendida'] };
SONLAR.devir = { ik:'🗝️', ad:['Işık Devredildi','The Light Passed On', 'La Luz Heredada'] };

const yil = (g = S.gun) => 1953 + Math.floor((g + 79) / 120);

// ---------------------------------------------------------------- SABRİ BEY'İN İNTİKAMI
function yanginSec(kaynak) {
  return [
    { ad:['Herkesi topla, birlikte söndürün','Gather everyone and fight it together', 'Reunir a todos y apagarlo juntos'], kosul: sakinSay() >= 2 || (S.aile && S.aile.geldi), neden:['En az iki kişi gerekli.','You need at least two people.', 'Necesitas al menos dos personas.'], fn:()=>{ S.g.en = kis(S.g.en - 30); S.puan += 6; for (const id in S.sakin) S.sakin[id].mutlu = Math.min(100, S.sakin[id].mutlu + 10); gunlukYaz('Çam korusunda yangın çıktı. Ada halkıyla sabaha kadar kova taşıdık ve söndürdük.','Fire broke out in the pine grove. We carried buckets with the islanders until dawn and put it out.', 'Se declaró un incendio en el pinar. Acarreamos cubos con los isleños hasta el amanecer y lo apagamos.'); return ['Kova zinciri kurdunuz: kaynaktan koruya, elden ele. Şafakla birlikte son alev de söndü. Kimse yalnız değildi.','You formed a bucket chain: from the spring to the grove, hand to hand. With the dawn the last flame died. No one was alone.', 'Formasteis una cadena de cubos: del manantial al pinar, de mano en mano. Con el alba murió la última llama. Nadie estuvo solo.']; } },
    { ad:['Şişelerle tek başına söndürmeye çalış (4 su)','Try alone with bottles (4 water)', 'Intentarlo solo con botellas (4 de agua)'], kosul: var_('tsu', 4), neden:['4 şişe tatlı su gerekli.','You need 4 bottles of fresh water.', 'Necesitas 4 botellas de agua dulce.'], fn:()=>{ ekle('tsu', -4); ekle('sise', 4); S.g.sag = kis(S.g.sag - 18); S.g.en = kis(S.g.en - 35); if (sans(.5)) return ['Ellerin yandı ama yangını koruya yayılmadan durdurdun.','Your hands were burnt, but you stopped the fire before it spread.', 'Te quemaste las manos, pero detuviste el fuego antes de que se extendiera.']; S.camYandi = S.gun + 25; return ['Yetmedi. Koru yarısına kadar yandı.','It wasn\'t enough. Half the grove burnt.', 'No bastó. Se quemó medio pinar.']; } },
    { ad:['Bırak yansın, feneri koru','Let it burn; protect the lighthouse', 'Dejar que arda; proteger el faro'], fn:()=>{ S.camYandi = S.gun + 30; S.g.mor = kis(S.g.mor - 15); gunlukYaz('Çam korusu yandı. Kara kütükler duman tütüyor.','The pine grove burnt. Black stumps are smoking.', 'El pinar se quemó. Humean tocones negros.'); return ['Bütün gece alevleri izledin. Sabah çam korusu kapkara kütüklerden ibaretti.','You watched the flames all night. By morning the pine grove was nothing but black stumps.', 'Viste las llamas toda la noche. Por la mañana el pinar no era más que tocones negros.']; } },
  ];
}
Object.assign(OLAYLAR, {
  sabri_teklif: { ik:'✉️', baslik:['Mühürlü bir zarf','A sealed envelope', 'Un sobre lacrado'],
    metin:()=>['Hüsnü Kaptan çekinerek kalın bir zarf uzattı: “Bunu İzmir\'de bir avukat verdi.”<br><br><i>“Sayın Bekçi, müvekkilim Sabri Bey, Kumcuk Adası\'nı bir balık fabrikası için kiralamak istemektedir. Feneri bırakır ve Ankara\'ya bir dilekçe imzalarsanız size 300 lira ödenecektir. Aksi hâlde…”</i><br><br>Zarfın içinden bir deste para kayıyor: peşinat.', 'Captain Hüsnü hesitantly hands you a thick envelope: “A lawyer in İzmir gave me this.”<br><br><i>“Dear Keeper, my client Sabri Bey wishes to lease Kumcuk Island for a fish factory. If you leave the lighthouse and sign a petition to Ankara, you will be paid 300 lira. Otherwise…”</i><br><br>A wad of notes slides out of the envelope: a down payment.', 'El capitán Hüsnü, dudando, te tiende un sobre grueso: “Me lo dio un abogado en Esmirna.”<br><br><i>“Estimado farero: mi cliente Sabri Bey desea arrendar la isla de Kumcuk para una fábrica de pescado. Si deja usted el faro y firma una petición a Ankara, se le pagarán 300 liras. De lo contrario…”</i><br><br>Del sobre asoma un fajo de billetes: un anticipo.'],
    secenek:()=>[
      { ad:['Parayı al, dilekçeyi imzala','Take the money and sign', 'Coger el dinero y firmar'], fn:()=>{ S.sabri2 = { asama:9, gun:S.gun }; S.tuccar.kredi += 60; vicdan(-5); S.g.mor = kis(S.g.mor - 10); gunlukYaz('Sabri Bey\'in parasını aldım. Ellerim titriyordu.','I took Sabri Bey\'s money. My hands were shaking.', 'Cogí el dinero de Sabri Bey. Me temblaban las manos.'); return ['Dilekçeyi imzaladın. Para kesende ağırlaştı. Gece fener yanarken ilk kez ona bakamadın.','You signed. The money weighs in your purse. That night, for the first time, you couldn\'t look at the burning lamp.', 'Firmaste. El dinero te pesa en la bolsa. Esa noche, por primera vez, no pudiste mirar la lámpara encendida.']; } },
      { ad:['Parayı geri gönder: “Kumcuk satılık değil.”','Send it back: “Kumcuk is not for sale.”', 'Devolverlo: “Kumcuk no está en venta.”'], fn:()=>{ S.sabri2 = { asama:1, gun:S.gun }; vicdan(2); S.g.mor = kis(S.g.mor + 5); gunlukYaz('Sabri Bey\'in parasını geri gönderdim. Bunun bir bedeli olacak.','I sent Sabri Bey\'s money back. There will be a price.', 'Devolví el dinero de Sabri Bey. Tendrá un precio.'); return ['Parayı zarfa koyup kaptana geri verdin. Hüsnü Kaptan bıyık altından gülümsedi: “Ben de öyle tahmin etmiştim.”','You put the money back and returned it to the captain. Hüsnü smiled under his moustache: “I thought as much.”', 'Volviste a meter el dinero y se lo devolviste al capitán. Hüsnü sonrió bajo el bigote: “Me lo imaginaba.”']; } },
    ] },
  sabri_santaj: { ik:'⚖️', baslik:['Bir dava','A lawsuit', 'Una demanda'],
    metin:()=>['Telsizden Leyla\'nın endişeli sesi: “Sabri Bey\'in avukatları senin bekçilik belgen sahte diye dava açmış! Denizcilik Bankası soruşturma başlatacak.”', 'Leyla\'s worried voice on the radio: “Sabri Bey\'s lawyers have filed a suit claiming your keeper\'s papers are forged! The Maritime Bank will investigate.”', 'La voz preocupada de Leyla por radio: “¡Los abogados de Sabri Bey han presentado una demanda diciendo que tus papeles de farero son falsos! El Banco Marítimo va a investigar.”'],
    secenek:()=>[
      { ad:['Seyir defterini ve tanıkları gönder','Send the ship log and witnesses', 'Enviar el cuaderno de bitácora y testigos'], kosul: S.seyir.length >= 5, neden:['En az 5 gemi kaydı gerekli.','You need at least 5 ships in the log.', 'Necesitas al menos 5 barcos en el cuaderno.'], fn:()=>{ S.sabri2.asama = 2; S.sabri2.gun = S.gun; S.puan += 6; return [`${S.seyir.length} geminin kaydı Ankara\'ya gitti. Dava daha başlamadan çöktü. Sabri Bey artık başka yollar deneyecek.`, `The record of ${S.seyir.length} ships went to Ankara. The suit collapsed before it started. Sabri Bey will try other ways now.`, `El registro de ${S.seyir.length} barcos llegó a Ankara. La demanda se vino abajo antes de empezar. Ahora Sabri Bey probará otras vías.`]; } },
      { ad:['Ada halkından imza topla','Collect signatures from the islanders', 'Reunir firmas de los isleños'], kosul: sakinSay() >= 2, neden:['Adada en az iki kişi yaşamalı.','At least two people must live on the island.', 'Al menos dos personas deben vivir en la isla.'], fn:()=>{ S.sabri2.asama = 2; S.sabri2.gun = S.gun; S.puan += 4; for (const id in S.sakin) S.sakin[id].mutlu = Math.min(100, S.sakin[id].mutlu + 8); return ['Herkes imzaladı. Mestan Dede parmak bastı. Dilekçe davayı durdurdu.','Everyone signed. Old Mestan pressed his thumbprint. The petition stopped the suit.', 'Todos firmaron. El viejo Mestan estampó su huella. La petición detuvo la demanda.']; } },
      { ad:['Hiçbir şey yapma','Do nothing', 'No hacer nada'], fn:()=>{ S.sabri2.asama = 2; S.sabri2.gun = S.gun; S.g.mor = kis(S.g.mor - 12); S.puan = Math.max(0, S.puan - 5); return ['Dava aylarca sürecek. Her mektupta içini bir kurt kemiriyor.','The case will drag on for months. Every letter gnaws at you.', 'El caso se alargará meses. Cada carta te reconcome.']; } },
    ] },
  sabri_yangin: { ik:'🔥', baslik:['Gecenin ortasında alevler','Flames in the night', 'Llamas en la noche'],
    metin:()=>{ S.sabri2.asama = 3; S.sabri2.gun = S.gun; return ['Gece yarısı turuncu bir ışıkla uyandın. Çam korusu yanıyor! Kıyıda karanlığa kaçan bir motorun sesi… Bu bir kaza değil.', 'At midnight an orange glow woke you. The pine grove is on fire! On the shore, the sound of a launch fleeing into the dark… This is no accident.', 'A medianoche te despertó un resplandor naranja. ¡El pinar está ardiendo! En la orilla, el ruido de una lancha huyendo en la oscuridad… Esto no es un accidente.']; },
    secenek:()=>yanginSec('sabri') },
  sabri_baskin: { ik:'⚔️', baslik:['Sabri Bey geliyor','Sabri Bey is coming', 'Viene Sabri Bey'],
    metin:()=>['Şafakta üç motor koya giriyor. Pruvada beyaz takım elbisesiyle Sabri Bey duruyor; yanında sopalı, tüfekli on adam. Bu sefer kendisi gelmiş.', 'At dawn three launches enter the cove. Sabri Bey stands in the bow in a white suit, with ten men carrying clubs and rifles. This time he has come himself.', 'Al amanecer entran tres lanchas en la cala. Sabri Bey está en la proa con un traje blanco, con diez hombres armados con palos y fusiles. Esta vez ha venido él mismo.'],
    secenek:()=>[
      { ad:['Telsizle Kıyı Emniyeti\'ni çağır, oyala','Radio the Coast Guard and stall', 'Avisar por radio a Guardacostas y ganar tiempo'], kosul: !!(S.telsiz && S.leyla.ulasti && !S.antenKesik), neden:['Çalışan, İzmir\'e bağlı bir telsiz gerekli.','You need a working radio linked to İzmir.', 'Necesitas una radio que funcione conectada con Esmirna.'], fn:()=>sabriSonuc(30) },
      { ad:['Ada halkıyla fenerde direnin','Hold the lighthouse with the islanders', 'Defender el faro con los isleños'], fn:()=>sabriSonuc(0) },
      { ad:['Kaç ve saklan','Run and hide', 'Huir y esconderse'], fn:()=>{ S.sabri2.gun = S.gun + 10; for (const id of ['gaz', 'konserve', 'hazine', 'demir', 'inci']) if (var_(id)) ekle(id, -Math.min(S.canta[id], 2)); if (S.ev.sv) S.ev.saglam = Math.max(0, S.ev.saglam - 30); S.g.mor = kis(S.g.mor - 20); vicdan(-1); return ['Mağarada saklandın. Döndüğünde ev talan edilmiş, depo boşaltılmıştı. Duvara kırmızı boyayla yazılmış: “Son uyarı.”', 'You hid in the cave. When you came back the house was ransacked and the store emptied. Painted on the wall in red: “Last warning.”', 'Te escondiste en la cueva. Cuando volviste, la casa estaba saqueada y el almacén vacío. Pintado en rojo en la pared: “Último aviso.”']; } },
    ] },
});
function sabriSonuc(bonus) {
  const guc = savunma() + sakinSay() * 4 + bonus + (S.yapi.cit ? 5 : 0) + (S.kerem && S.kerem.durum === 'iyi' ? 10 : 0);
  if (sans(Math.min(.92, guc / 100))) {
    S.sabri2.asama = 5; S.sabri2.yenildi = true; S.puan += 20; S.g.mor = kis(S.g.mor + 30); vicdan(2);
    gunlukYaz('Sabri Bey\'i yendik. Kelepçeli götürüldü. Kumcuk artık özgür.','We beat Sabri Bey. He was taken away in handcuffs. Kumcuk is free.', 'Vencimos a Sabri Bey. Se lo llevaron esposado. Kumcuk es libre.');
    return [`${bonus ? 'Kıyı Emniyeti\'nin gri motoru tam zamanında koya girdi. ' : ''}${S.kopek ? 'Karabaş ilk adamın paçasına yapıştı, ' : ''}${sakinSay() ? 'ada halkı fenerin önünde omuz omuza durdu, ' : ''}adamlar birer birer geri çekildi. Sabri Bey motoruna dönerken jandarma iskelede bekliyordu. Kelepçeler takılırken sana baktı ve ilk kez bir şey söyleyemedi.`,
            `${bonus ? 'The Coast Guard\'s grey launch entered the cove just in time. ' : ''}${S.kopek ? 'Karabaş went for the first man\'s ankle, ' : ''}${sakinSay() ? 'the islanders stood shoulder to shoulder before the lighthouse, ' : ''}and the men fell back one by one. As Sabri Bey turned to his launch, the gendarmes were waiting on the jetty. As the cuffs went on he looked at you, and for once had nothing to say.`, `${bonus ? 'La lancha gris de Guardacostas entró en la cala justo a tiempo. ' : ''}${S.kopek ? 'Karabaş se lanzó al tobillo del primer hombre, ' : ''}${sakinSay() ? 'los isleños se pusieron hombro con hombro frente al faro, ' : ''}y los hombres retrocedieron uno a uno. Cuando Sabri Bey se volvió hacia su lancha, los gendarmes lo esperaban en el muelle. Mientras le ponían las esposas te miró y, por una vez, no tuvo nada que decir.`];
  }
  S.sabri2.gun = S.gun + 15; if (S.ev.sv) S.ev.saglam = Math.max(0, S.ev.saglam - 40); for (const id of ['gaz', 'konserve', 'hazine', 'demir', 'kereste']) if (var_(id)) ekle(id, -Math.min(S.canta[id], 3)); S.g.sag = kis(S.g.sag - 20); S.g.mor = kis(S.g.mor - 15);
  for (const id in S.sakin) S.sakin[id].mutlu -= 15;
  return ['Çok kalabalıktılar. Dayak yedin, ev hırpalandı, depo yağmalandı. Sabri Bey giderken güldü: “Yine geleceğim, bekçi.” (Daha güçlü bir savunma kur: çit, köpek, ada halkı, telsiz.)', 'There were too many. You were beaten, the house battered, the store looted. Sabri Bey laughed as he left: “I\'ll be back, keeper.” (Build a stronger defence: fence, dog, islanders, radio.)', 'Eran demasiados. Te dieron una paliza, maltrataron la casa y saquearon el almacén. Sabri Bey se rio al irse: “Volveré, farero.” (Construye una defensa más fuerte: valla, perro, isleños, radio.)'];
}

// ---------------------------------------------------------------- ADA HALKININ HİKÂYELERİ
const SAKIN_HIKAYE = {
  hasan: [
    { m:['Hasan bir gece fenerin balkonunda ağlıyor. “Oğlum Mahmut… teknemizle birlikte battı sanıyordum. Bugün bir balıkçı Ayvalık\'ta onu gördüğünü söyledi.”','Hasan is weeping on the lighthouse gallery one night. “My son Mahmut… I thought he went down with our boat. Today a fisherman said he saw him in Ayvalık.”', 'Hasan llora una noche en la galería del faro. “Mi hijo Mahmut… Creí que se había hundido con nuestra barca. Hoy un pescador me dijo que lo vio en Ayvalık.”'], s:[[['Telsizle haber sor','Ask by radio', 'Preguntar por radio'], 'telsiz', 15], [['Onu teselli et','Comfort him', 'Consolarlo'], null, 8]] },
    { m:['Haber geldi: Mahmut yaşıyor ama babasının öldüğünü sanıp İstanbul\'a gitmiş. Hasan bir mektup yazmak istiyor ama okuma yazma bilmiyor.','News came: Mahmut is alive, but thinking his father dead he went to Istanbul. Hasan wants to write a letter but cannot read or write.', 'Llegó la noticia: Mahmut está vivo, pero creyendo muerto a su padre se fue a Estambul. Hasan quiere escribirle una carta, pero no sabe leer ni escribir.'], s:[[['Mektubu sen yaz','Write it for him', 'Escribirla por él'], null, 20], [['Selim öğretmen yazsın','Let Selim the teacher write it', 'Que la escriba el maestro Selim'], 'selim', 25]] },
    { m:['Bir sabah tüccar teknesinden genç bir adam iskeleye atladı: Mahmut! Baba oğul kumsalda uzun uzun sarıldılar.','One morning a young man leapt onto the jetty from the trader\'s boat: Mahmut! Father and son held each other on the beach for a long time.', 'Una mañana un joven saltó al muelle desde el barco del comerciante: ¡Mahmut! Padre e hijo se abrazaron en la playa largo rato.'], s:[[['Mahmut\'u da adaya davet et','Invite Mahmut to stay', 'Invitar a Mahmut a quedarse'], 'odul_balik', 30]] },
  ],
  rifat: [
    { m:['Rıfat bir kayık iskeleti çiziyor. “Ayvalık\'ta kendi tersanem vardı. Sabri Bey borç diye elimden aldı.”','Rıfat is sketching a caique\'s frame. “I had my own boatyard in Ayvalık. Sabri Bey took it from me over a debt.”', 'Rıfat dibuja el armazón de un caique. “En Ayvalık tenía mi propio astillero. Sabri Bey me lo quitó por una deuda.”'], s:[[['“Burada yeniden başlarsın.”','“You can start again here.”', '“Aquí puedes empezar de nuevo.”'], null, 12]] },
    { m:['Rıfat bir şey yapmak istiyor: adanın çocukları için küçük bir kayık. Kereste lazım.','Rıfat wants to build something: a little boat for the island\'s children. He needs timber.', 'Rıfat quiere construir algo: una barquita para los niños de la isla. Necesita madera.'], s:[[['4 kereste ver','Give 4 timber', 'Darle 4 de madera'], 'kereste4', 25], [['Şimdi olmaz','Not now', 'Ahora no'], null, -5]] },
    { m:['Kayık bitti! Rıfat onu suya indirirken herkes alkışladı. Adını “Umut” koydu.','The boat is finished! Everyone cheered as Rıfat launched her. He named her “Umut” (Hope).', '¡La barca está terminada! Todos aplaudieron cuando Rıfat la botó. La llamó “Umut” (Esperanza).'], s:[[['Kutla','Celebrate', 'Celebrarlo'], 'odul_zanaat', 30]] },
  ],
  nermin: [
    { m:['Nermin mutfakta bir şarkı mırıldanıyor. “Kardeşim Saadet’in en sevdiği şarkı. Onu görmeye giderken teknemiz devrildi…”','Nermin hums in the kitchen. “My sister Saadet\'s favourite song. Our boat capsized on the way to see her…”', 'Nermin canturrea en la cocina. “La canción favorita de mi hermana Saadet. Nuestra barca volcó cuando iba a verla…”'], s:[[['Saadet\'e telsizle haber gönder','Send word to Saadet by radio', 'Avisar a Saadet por radio'], 'telsiz', 18], [['Dinle','Listen', 'Escuchar'], null, 8]] },
    { m:['Saadet\'ten mektup geldi: hasta, yatıyor. Nermin gitmek istiyor ama adayı da bırakmak istemiyor.','A letter from Saadet: she\'s ill and bedridden. Nermin wants to go, but doesn\'t want to leave the island either.', 'Una carta de Saadet: está enferma y en cama. Nermin quiere ir, pero tampoco quiere dejar la isla.'], s:[[['“Git, sonra dön.” (bir hafta yok)','“Go, then come back.” (gone a week)', '“Ve y luego vuelve.” (una semana fuera)'], 'git7', 25], [['Ona ilaç gönder (1 ilaç)','Send her medicine (1 medicine)', 'Enviarle medicina (1 medicina)'], 'ilac', 22]] },
    { m:['Saadet iyileşti ve Nermin\'e bir sandık dolusu baharat, kuru üzüm ve tarif defteri gönderdi.','Saadet recovered and sent Nermin a chest of spices, raisins and her recipe book.', 'Saadet se recuperó y le envió a Nermin un baúl de especias, pasas y su recetario.'], s:[[['Birlikte bir ziyafet hazırlayın','Cook a feast together', 'Cocinar juntos un festín'], 'odul_yemek', 30]] },
  ],
  selim: [
    { m:['Selim kahvehanenin köşesinde ders planı yazıyor: “Bu adada okuma yazma bilmeyen kalmasın.”','Selim is writing lesson plans in a corner: “No one on this island should be unable to read.”', 'Selim escribe planes de clase en un rincón: “Nadie en esta isla debería quedarse sin saber leer.”'], s:[[['Ona yardım et','Help him', 'Ayudarle'], null, 12]] },
    { m:['Akşam derslerine Hasan, Mestan Dede ve Kostas geliyor. Selim tebeşir istiyor.','Hasan, old Mestan and Kostas come to evening lessons. Selim needs chalk.', 'Hasan, el viejo Mestan y Kostas van a las clases de la tarde. Selim necesita tiza.'], s:[[['Kireçten tebeşir yap (1 kireç)','Make chalk from lime (1 lime)', 'Hacer tiza con cal (1 de cal)'], 'kirec', 22], [['Kömürle duvara yazsınlar','Let them write with charcoal', 'Que escriban con carbón'], null, 10]] },
    { m:['Mestan Dede yetmiş yaşında ilk kez adını yazdı. Gözleri doldu, kâğıdı göğsüne bastırdı.','At seventy, old Mestan wrote his own name for the first time. His eyes filled; he pressed the paper to his chest.', 'A los setenta años, el viejo Mestan escribió su nombre por primera vez. Se le llenaron los ojos de lágrimas; apretó el papel contra el pecho.'], s:[[['Bunu kutla','Celebrate it', 'Celebrarlo'], 'odul_beceri', 30]] },
  ],
  lutfi: [
    { m:['Doktor Lütfi geceleri uyuyamıyor. “Son seferimde gemideki çocuğu kurtaramadım.”','Doctor Lütfi can\'t sleep at night. “On my last voyage I couldn\'t save the child on board.”', 'El doctor Lütfi no duerme por las noches. “En mi último viaje no pude salvar al niño que iba a bordo.”'], s:[[['“Sen elinden geleni yaptın.”','“You did all you could.”', '“Hiciste todo lo que pudiste.”'], null, 12]] },
    { m:['Lütfi adada küçük bir revir kurmak istiyor: yatak, temiz bez, şişeler.','Lütfi wants to set up a small infirmary: a bed, clean cloth, bottles.', 'Lütfi quiere montar una pequeña enfermería: una cama, telas limpias, botellas.'], s:[[['Malzeme ver (2 kumaş, 3 şişe)','Give supplies (2 cloth, 3 bottles)', 'Darle material (2 de tela, 3 botellas)'], 'revir', 25], [['Sonra','Later', 'Más tarde'], null, -4]] },
    { m:['Revir kuruldu. İlk hastası, düşüp kolunu kıran Mestan Dede oldu. Lütfi gülümsüyordu.','The infirmary is ready. Its first patient was old Mestan, who broke his arm. Lütfi was smiling.', 'La enfermería está lista. Su primer paciente fue el viejo Mestan, que se rompió el brazo. Lütfi sonreía.'], s:[[['Teşekkür et','Thank him', 'Darle las gracias'], 'odul_saglik', 30]] },
  ],
  kostas: [
    { m:['Kostas sessizce denize bakıyor. “Kalimnos\'ta bir borcum var. Tekneyi kaybedince ödeyemedim.”','Kostas stares at the sea in silence. “I owe money in Kalymnos. When I lost the boat I couldn\'t pay.”', 'Kostas mira el mar en silencio. “Debo dinero en Kálimnos. Cuando perdí la barca no pude pagar.”'], s:[[['Dinle','Listen', 'Escuchar'], null, 10]] },
    { m:['Borcu 10 lira. Kostas utanarak senden istemiyor ama başka çaresi yok.','The debt is 10 lira. Kostas is ashamed to ask, but has no other way.', 'La deuda es de 10 liras. A Kostas le da vergüenza pedirlo, pero no tiene otra salida.'], s:[[['10 lira ver','Give 10 lira', 'Darle 10 liras'], 'para10', 30], [['“İnci çıkar, öde.”','“Dive for pearls and pay it.”', '“Bucea en busca de perlas y págala.”'], null, 5]] },
    { m:['Kostas Kalimnos\'a borcunu ödedi. Karşılığında eski dalış ustası ona sünger avcılarının gizli yerlerini anlattı.','Kostas paid his debt in Kalymnos. In return his old master told him the sponge divers\' secret spots.', 'Kostas pagó su deuda en Kálimnos. A cambio, su antiguo patrón le contó los lugares secretos de los pescadores de esponjas.'], s:[[['Harika!','Wonderful!', '¡Estupendo!'], 'odul_inci', 30]] },
  ],
  ayla: [
    { m:['Ayla telsizde kendi kendine konuşuyor: “Burası Kumcuk, burası Kumcuk…” Kimse cevap vermiyor. Biri onu bekliyor mu?','Ayla talks into the radio: “This is Kumcuk, this is Kumcuk…” No one answers. Is someone waiting for her?', 'Ayla habla por la radio: “Aquí Kumcuk, aquí Kumcuk…” Nadie responde. ¿La espera alguien?'], s:[[['Sor','Ask', 'Preguntar'], null, 10]] },
    { m:['Ayla\'nın nişanlısı Kore\'de askermiş; iki yıldır haber yok. Ayla her gece kısa dalgada onu arıyor.','Ayla\'s fiancé was a soldier in Korea; no word for two years. Every night she searches the short-wave for him.', 'El prometido de Ayla era soldado en Corea; dos años sin noticias. Cada noche lo busca en la onda corta.'], s:[[['Tepedeki anteni ona ver','Give her the hill antenna', 'Darle la antena de la colina'], 'anten', 25], [['Umut ver','Give her hope', 'Darle esperanza'], null, 10]] },
    { m:['Bir gece hoparlörden cızırtılı bir ses: “Ayla? Ayla, ben Orhan…” Sabaha kadar konuştular.','One night a crackling voice from the speaker: “Ayla? Ayla, it\'s Orhan…” They talked until dawn.', 'Una noche, una voz entre chasquidos en el altavoz: “¿Ayla? Ayla, soy Orhan…” Hablaron hasta el amanecer.'], s:[[['Sevin','Rejoice', 'Alegrarse'], 'odul_moral', 30]] },
  ],
  mestan: [
    { m:['Mestan Dede bir ağacın altında kaval çalıyor. “Kırk yıl dağda koyun güttüm. Ölmeden denizi görmek istedim.”','Old Mestan plays a shepherd\'s flute under a tree. “Forty years I herded sheep in the hills. I wanted to see the sea before I died.”', 'El viejo Mestan toca una flauta de pastor bajo un árbol. “Cuarenta años cuidé ovejas en los montes. Quería ver el mar antes de morir.”'], s:[[['Onu dinle','Listen to him', 'Escucharle'], null, 12]] },
    { m:['Mestan Dede hiç denize girmemiş. Yüzmeyi öğrenmek istiyor ama korkuyor.','Old Mestan has never been in the sea. He wants to learn to swim but is afraid.', 'El viejo Mestan nunca se ha metido en el mar. Quiere aprender a nadar, pero tiene miedo.'], s:[[['Ona yüzmeyi öğret','Teach him to swim', 'Enseñarle a nadar'], 'yuz', 25], [['“Sığlıkta ayaklarını sok yeter.”','“Just paddle in the shallows.”', '“Chapotea en la orilla y ya.”'], null, 12]] },
    { m:['Mestan Dede, yetmiş üç yaşında, koyun ortasına kadar yüzdü. Kıyıya dönünce çocuk gibi güldü.','At seventy-three, old Mestan swam out to the middle of the cove. Back on the shore he laughed like a child.', 'A los setenta y tres años, el viejo Mestan nadó hasta el centro de la cala. De vuelta en la orilla se reía como un niño.'], s:[[['Alkışla','Applaud', 'Aplaudir'], 'odul_hayvan', 30]] },
  ],
};
function hikayeEtki(kod) {
  switch (kod) {
    case 'telsiz': return S.telsiz && S.leyla.ulasti;
    case 'selim': return sakinVar('selim');
    case 'kereste4': if (!var_('kereste', 4)) return false; ekle('kereste', -4); return true;
    case 'kirec': if (!var_('kirec')) return false; ekle('kirec', -1); return true;
    case 'ilac': if (!var_('ilac')) return false; ekle('ilac', -1); return true;
    case 'revir': if (!var_('kumas', 2) || !var_('sise', 3)) return false; ekle('kumas', -2); ekle('sise', -3); return true;
    case 'para10': if (S.tuccar.kredi < 10) return false; S.tuccar.kredi -= 10; return true;
    case 'anten': return !!S.tepeAnten;
    case 'git7': return true;
    case 'yuz': S.g.en = kis(S.g.en - 15); return true;
    case 'odul_balik': ekle('balik', 4); ekle('ag'); return true;
    case 'odul_zanaat': beceri('zanaat', 5); ekle('kereste', 3); return true;
    case 'odul_yemek': ekle('tencere', 4); ekle('tuz', 3); return true;
    case 'odul_beceri': for (const b in BECERILER) beceri(b, 2); return true;
    case 'odul_saglik': ekle('ilac', 2); S.g.sag = kis(S.g.sag + 20); return true;
    case 'odul_inci': ekle('inci', 2); return true;
    case 'odul_moral': S.g.mor = kis(S.g.mor + 15); return true;
    case 'odul_hayvan': if (S.hayvan) S.hayvan.tavuk = (S.hayvan.tavuk || 0) + 2; return true;
  }
  return true;
}
OLAYLAR.sakinHikaye = { ik:'📜', baslik:['Ada halkından','From the islanders', 'De los isleños'],
  metin:()=>{ const id = S.hikSakin, s = S.sakin[id], b = SAKIN_HIKAYE[id][s.hik || 0]; return [`<b>${SAKINLER[id].ik} ${SAKINLER[id].ad[0]}</b> · ${(s.hik || 0) + 1}/3<br><br>${b.m[0]}`, `<b>${SAKINLER[id].ik} ${SAKINLER[id].ad[1]}</b> · ${(s.hik || 0) + 1}/3<br><br>${b.m[1]}`, `<b>${SAKINLER[id].ik} ${N(SAKINLER[id].ad)}</b> · ${(s.hik || 0) + 1}/3<br><br>${b.m[2] || b.m[1]}`]; },
  secenek:()=>{ const id = S.hikSakin, s = S.sakin[id], b = SAKIN_HIKAYE[id][s.hik || 0];
    return b.s.map(([ad, kod, mutlu]) => ({ ad, kosul: kod && !kod.startsWith('odul') && !['git7','yuz'].includes(kod) ? hikayeEtkiKontrol(kod) : undefined, neden:['Bunun için gerekenler yok.','You don\'t have what this needs.', 'No tienes lo que hace falta.'],
      fn:()=>{ hikayeEtki(kod); s.hik = (s.hik || 0) + 1; s.hikGun = S.gun; s.mutlu = Math.max(0, Math.min(100, s.mutlu + mutlu)); S.g.mor = kis(S.g.mor + Math.max(0, mutlu / 3)); if (kod === 'git7') { s.yokBit = S.gun + 7; } if (s.hik >= 3) { s.evli = s.evli || false; S.puan += 8; gunlukYaz(`${SAKINLER[id].ad[0]}\'ın hikâyesi güzel bitti.`, `${SAKINLER[id].ad[1]}\'s story ended well.`, `La historia de ${N(SAKINLER[id].ad)} acabó bien.`); } return null; } })); } };
function hikayeEtkiKontrol(kod) {
  return { telsiz: !!(S.telsiz && S.leyla.ulasti), selim: sakinVar('selim'), kereste4: var_('kereste', 4), kirec: var_('kirec'), ilac: var_('ilac'), revir: var_('kumas', 2) && var_('sise', 3), para10: S.tuccar.kredi >= 10, anten: !!S.tepeAnten }[kod] ?? true;
}
OLAYLAR.kavga = { ik:'😠', baslik:['Bir tartışma','A quarrel', 'Una pelea'],
  metin:()=>{ const [a, b] = S.kavga; return [`Kahvaltıda ${SAKINLER[a].ad[0]} ile ${SAKINLER[b].ad[0]} arasında son balığın kime düştüğü yüzünden sesler yükseldi. İkisi de sana bakıyor.`, `At breakfast ${SAKINLER[a].ad[1]} and ${SAKINLER[b].ad[1]} raised their voices over who got the last fish. Both are looking at you.`, `En el desayuno ${N(SAKINLER[a].ad)} y ${N(SAKINLER[b].ad)} alzaron la voz por el último pescado. Los dos te miran.`]; },
  secenek:()=>{ const [a, b] = S.kavga; return [
    { ad:[`${SAKINLER[a].ad[0]} haklı`, `${SAKINLER[a].ad[1]} is right`, `${N(SAKINLER[a].ad)} tiene razón`], fn:()=>{ S.sakin[a].mutlu += 12; S.sakin[b].mutlu -= 15; return null; } },
    { ad:[`${SAKINLER[b].ad[0]} haklı`, `${SAKINLER[b].ad[1]} is right`, `${N(SAKINLER[b].ad)} tiene razón`], fn:()=>{ S.sakin[b].mutlu += 12; S.sakin[a].mutlu -= 15; return null; } },
    { ad:['İkisini de dinle, barıştır','Hear them both out and make peace', 'Escuchar a ambos y poner paz'], fn:()=>{ ilerle(60); S.sakin[a].mutlu += 6; S.sakin[b].mutlu += 6; S.g.mor = kis(S.g.mor + 4); return ['Bir saat konuştunuz. Sonunda ikisi birlikte balığa çıktı.','You talked for an hour. In the end the two went fishing together.', 'Hablasteis una hora. Al final los dos se fueron a pescar juntos.']; } },
  ]; } };

// ---------------------------------------------------------------- BAYRAMLAR VE DÜĞÜN
function sofraKur(n) { let k = 0; for (let i = 0; i < n; i++) { const id = Object.keys(S.canta).filter(x => K[x].yemek && !K[x].risk && x !== 'hayalet').sort((p, q) => (K[q].yemek.moral || 0) - (K[p].yemek.moral || 0))[0]; if (!id) break; ekle(id, -1); k++; } return k >= n; }
Object.assign(OLAYLAR, {
  bayram: { ik:'🌙', baslik:()=>S.bayramTur === 'kurban' ? ['Kurban Bayramı','Eid al-Adha', 'Fiesta del Sacrificio'] : ['Ramazan Bayramı','Eid al-Fitr', 'Fiesta del Fin del Ayuno'],
    metin:()=>[S.bayramTur === 'kurban' ? 'Bugün Kurban Bayramı. Uzakta, Midilli\'den bayram topları duyuluyor gibi. Paylaşmanın günü.' : 'Bugün Ramazan Bayramı. Çocukken el öpmeye giderdin; şeker ve mendil toplardın. Bu ada da bir bayramı hak ediyor.', S.bayramTur === 'kurban' ? 'Today is Eid al-Adha. Far off you seem to hear the holiday guns from Lesbos. A day for sharing.' : 'Today is Eid al-Fitr. As a child you went round kissing hands, collecting sweets and handkerchiefs. This island deserves a holiday too.', S.bayramTur === 'kurban' ? 'Hoy es la Fiesta del Sacrificio. A lo lejos parece oírse el cañonazo de fiesta desde Lesbos. Un día para compartir.' : 'Hoy es la Fiesta del Fin del Ayuno. De niño ibas besando manos y recogiendo dulces y pañuelos. Esta isla también merece una fiesta.'],
    secenek:()=>[
      { ad:['Büyük bir sofra kur (4 yemek)','Lay a big table (4 dishes)', 'Poner una gran mesa (4 platos)'], kosul: Object.keys(S.canta).filter(x => K[x].yemek && !K[x].risk).reduce((a, x) => a + S.canta[x], 0) >= 4, neden:['En az 4 yiyecek gerekli.','You need at least 4 food items.', 'Necesitas al menos 4 alimentos.'], fn:()=>{ sofraKur(4); S.g.mor = kis(S.g.mor + 25); S.puan += 4; vicdan(1); for (const id in S.sakin) S.sakin[id].mutlu = Math.min(100, S.sakin[id].mutlu + 20); gunlukYaz('Bayram sofrası kurduk. Herkes oradaydı.','We laid a holiday table. Everyone was there.', 'Pusimos una mesa de fiesta. Estaban todos.'); return [sakinSay() || (S.aile && S.aile.geldi) ? 'Verandaya uzun bir sofra kuruldu. Mestan Dede dua etti, çocuklar el öptü, akşam gramofondan şarkılar çaldı. Böyle bir bayram yıllardır olmamıştı.' : 'Kendine bir sofra kurdun ve Nikos\'un fotoğrafını karşına koydun. Yalnız ama bayram.', sakinSay() || (S.aile && S.aile.geldi) ? 'A long table was laid on the veranda. Old Mestan said a prayer, the children kissed hands, and songs played from the gramophone in the evening. There hadn\'t been a holiday like this in years.' : 'You laid a table for yourself and set Nikos\'s photograph opposite. Alone, but a holiday.', sakinSay() || (S.aile && S.aile.geldi) ? 'Se puso una mesa larga en el porche. El viejo Mestan rezó, los niños besaron manos y por la tarde sonaron canciones en el gramófono. No había habido una fiesta así en años.' : 'Te pusiste la mesa y colocaste enfrente la foto de Nikos. Solo, pero es fiesta.']; } },
      { ad:['Sade bir gün geçir','Spend a quiet day', 'Pasar un día tranquilo'], fn:()=>{ S.g.mor = kis(S.g.mor + 8); return ['Denize karşı sessizce kahveni içtin.','You drank your coffee quietly, facing the sea.', 'Te tomaste el café en silencio, frente al mar.']; } },
    ] },
  dugun: { ik:'💍', baslik:['Bir düğün!','A wedding!', '¡Una boda!'],
    metin:()=>{ const [a, b] = S.dugunCift; return [`${SAKINLER[a].ad[0]} ile ${SAKINLER[b].ad[0]} bir akşam elele sana geldiler. “Evlenmek istiyoruz. Burada, Kumcuk\'ta. Sen de şahidimiz olur musun?”`, `One evening ${SAKINLER[a].ad[1]} and ${SAKINLER[b].ad[1]} came to you hand in hand. “We want to marry. Here, on Kumcuk. Will you be our witness?”`, `Una tarde ${N(SAKINLER[a].ad)} y ${N(SAKINLER[b].ad)} vinieron a verte de la mano. “Queremos casarnos. Aquí, en Kumcuk. ¿Serás nuestro testigo?”`]; },
    secenek:()=>{ const [a, b] = S.dugunCift; return [
      { ad:['Köy düğünü hazırla (6 yemek)','Throw a village wedding (6 dishes)', 'Celebrar una boda de pueblo (6 platos)'], kosul: Object.keys(S.canta).filter(x => K[x].yemek && !K[x].risk).reduce((t, x) => t + S.canta[x], 0) >= 6, neden:['En az 6 yiyecek gerekli.','You need at least 6 food items.', 'Necesitas al menos 6 alimentos.'], fn:()=>{ sofraKur(6); S.dugunOldu = true; S.sakin[a].evli = S.sakin[b].evli = true; S.sakin[a].mutlu = S.sakin[b].mutlu = 100; S.g.mor = kis(S.g.mor + 35); S.puan += 12; for (const id in S.sakin) S.sakin[id].mutlu = Math.min(100, S.sakin[id].mutlu + 15); gunlukYaz(`${SAKINLER[a].ad[0]} ile ${SAKINLER[b].ad[0]} evlendi. Kumcuk\'un ilk düğünü!`, `${SAKINLER[a].ad[1]} and ${SAKINLER[b].ad[1]} married. Kumcuk\'s first wedding!`, `${N(SAKINLER[a].ad)} y ${N(SAKINLER[b].ad)} se casaron. ¡La primera boda de Kumcuk!`); return [`Kahvehanenin önüne fenerler asıldı, ${S.ev.esya.gramofonE ? 'gramofondan oyun havaları çaldı, ' : 'Mestan Dede kavalını çaldı, '}herkes halay çekti. Gelin ve damat fenerin ışığında dans etti. Sen de şahit olarak imzanı attın.`, `Lanterns were hung outside the coffeehouse, ${S.ev.esya.gramofonE ? 'dance tunes played from the gramophone, ' : 'old Mestan played his flute, '}and everyone danced the halay. The couple danced in the light of the lighthouse. You signed as their witness.`, `Colgaron farolillos frente al café, ${S.ev.esya.gramofonE ? 'sonaron bailes en el gramófono, ' : 'el viejo Mestan tocó la flauta, '}y todos bailaron el halay. Los novios bailaron a la luz del faro. Firmaste como testigo.`]; } },
      { ad:['Sade bir nikâh','A simple ceremony', 'Una ceremonia sencilla'], fn:()=>{ S.dugunOldu = true; S.sakin[a].evli = S.sakin[b].evli = true; S.g.mor = kis(S.g.mor + 12); S.puan += 5; return ['Kumsalda, birkaç kişinin önünde, sade ama içten bir nikâh.','On the beach, before a few people: simple but heartfelt.', 'En la playa, ante unas pocas personas: sencilla pero sentida.']; } },
    ]; } },
  yilOzeti: { ik:'🎆', baslik:()=>[`${yil()} yılına girildi`, `Welcome to ${yil()}`, `Bienvenido a ${yil()}`],
    metin:()=>{ const o = S.yilBas || {}; const sat = (tr, en, v, es) => `<div class="seyir-satir"><span>${L(tr, en, es)}</span><b>${v}</b></div>`;
      const h = sat('Hayatta kalınan gün','Days survived', S.gun, 'Días sobrevividos') + sat('Işığını gören gemi','Ships that saw your light', S.seyir.length - (o.gemi || 0), 'Barcos que vieron tu luz') + sat('Ev','House', N(EV_SV[S.ev.sv].ad), 'Casa') + sat('Ada halkı','Islanders', sakinSay(), 'Isleños') + sat('Keşfedilen ada','Islands discovered', (S.adalar || []).length, 'Islas descubiertas') + sat('Balık türü','Fish species', (S.balikDefter || []).length, 'Especies de peces') + sat('Unvan','Title', unvan(), 'Título');
      S.yilBas = { gemi:S.seyir.length };
      return [`Yeni yıl! ${yil() - 1} yılı geride kaldı. Gece yarısı fenerin ışığı bir kez daha döndü ve sen geçen yılı düşündün.<br><br>${h}`, `A new year! ${yil() - 1} is behind you. At midnight the light swept round once more and you thought back on the year.<br><br>${h}`, `¡Un año nuevo! ${yil() - 1} ha quedado atrás. A medianoche la luz dio una vuelta más y recordaste el año.<br><br>${h}`]; },
    secenek:()=>[{ ad:['Yeni yıla!','To the new year!', '¡Por el año nuevo!'], fn:()=>{ S.g.mor = kis(S.g.mor + 10); if (S.aile && S.aile.geldi) { S.aile.yil = (S.aile.yil || 0) + 1; } return null; } }] },
  devir: { ik:'🗝️', baslik:['{YAKIN} büyüdü','{YAKIN} has grown up', '{YAKIN} se ha hecho mayor'],
    metin:()=>['Bir akşam {YAKIN} lambayı senden önce yaktı. Merceği silmiş, yakıtı koymuş, saatleri deftere yazmış. Sonra yanına oturdu: “Ben de bekçi olmak istiyorum. Bu fener benim de.”', 'One evening {YAKIN} lit the lamp before you. Wiped the lens, filled the fuel, logged the hours. Then sat beside you: “I want to be a keeper too. This light is mine too.”', 'Una tarde {YAKIN} encendió la lámpara antes que tú. Limpió la lente, llenó el combustible, anotó las horas. Luego se sentó a tu lado: “Yo también quiero ser farero. Esta luz también es mía.”'],
    secenek:()=>[
      { ad:['Anahtarları ona ver','Hand over the keys', 'Entregar las llaves'], fn:()=>{ bitir('devir'); return null; } },
      { ad:['“Henüz değil. Önce birlikte bir yıl daha.”','“Not yet. One more year together first.”', '“Todavía no. Primero un año más juntos.”'], fn:()=>{ S.devirGun = S.gun + 60; S.g.mor = kis(S.g.mor + 10); return null; } },
    ] },
});
// başlıklar fonksiyon olabilir
const _olayGoster09 = olayGoster;
olayGoster = function () { const o = OLAYLAR[S.olay]; if (o && typeof o.baslik === 'function') { const f = o.baslik; o.baslik = f(); _olayGoster09(); o.baslik = f; return; } _olayGoster09(); };

// ---------------------------------------------------------------- sabah olay seçicisi
const DUGUN_CIFT = [['kostas','ayla'],['hasan','nermin'],['selim','ayla'],['rifat','nermin']];
EK_OLAYLAR.unshift(
  () => { if (S.sonYil === undefined) S.sonYil = yil(); if (yil() !== S.sonYil) { S.sonYil = yil(); return 'yilOzeti'; } return null; },
  () => { if (mevsimId() !== 'yaz') return null; const g = mevsimGunu(); if (g === 5 || g === 23) { if (S.bayramGun === S.gun) return null; S.bayramGun = S.gun; S.bayramTur = g === 23 ? 'kurban' : 'ramazan'; return 'bayram'; } return null; },
  () => { if (S.sabri2 || S.gun < 25 || !(S.leyla.ifade || (S.sabri && S.sabri.asama >= 3) || (S.kerem && S.kerem.gercek)) || !sans(.3)) return null; return 'sabri_teklif'; },
  () => S.sabri2 && S.sabri2.asama === 1 && S.gun >= S.sabri2.gun + 6 && sans(.4) ? 'sabri_santaj' : null,
  () => S.sabri2 && S.sabri2.asama === 2 && S.gun >= S.sabri2.gun + 6 && sans(.35) ? 'sabri_yangin' : null,
  () => S.sabri2 && S.sabri2.asama === 3 && S.gun >= S.sabri2.gun + 8 && sans(.35) ? 'sabri_baskin' : null,
  () => { const ids = Object.keys(S.sakin || {}).filter(id => { const s = S.sakin[id]; return (s.hik || 0) < 3 && s.mutlu >= 35 && S.gun >= (s.hikGun || s.gun) + [4, 6, 8][s.hik || 0]; }); if (!ids.length || !sans(.35)) return null; S.hikSakin = ids[rnd(0, ids.length - 1)]; return 'sakinHikaye'; },
  () => { if (S.dugunOldu || !(projeBitti('kahvehane') || S.ev.sv >= 5)) return null; const c = DUGUN_CIFT.find(([a, b]) => sakinVar(a) && sakinVar(b) && S.sakin[a].mutlu >= 60 && S.sakin[b].mutlu >= 60 && S.gun >= Math.max(S.sakin[a].gun, S.sakin[b].gun) + 10); if (!c || !sans(.25)) return null; S.dugunCift = c; return 'dugun'; },
  () => { const ids = Object.keys(S.sakin || {}); if (ids.length < 2 || !sans(.05)) return null; const a = ids[rnd(0, ids.length - 1)]; let b = a; while (b === a) b = ids[rnd(0, ids.length - 1)]; S.kavga = [a, b]; return 'kavga'; },
  () => S.aile && S.aile.geldi && (S.aile.yil || 0) >= 2 && S.gun >= (S.devirGun || 0) && sans(.2) ? 'devir' : null,
);
// evli olan gitmez; yoldaki sakin iş yapmaz
const _halkSabah09 = halkSabah;
halkSabah = function () {
  const yok = {}; for (const id in (S.sakin || {})) { const s = S.sakin[id]; if (s.yokBit && S.gun < s.yokBit) { yok[id] = s; delete S.sakin[id]; } if (s.evli) s.mutlu = Math.max(s.mutlu, 30); }
  const r = _halkSabah09();
  Object.assign(S.sakin, yok);
  if (Object.keys(S.sakin).length >= 2 && sans(.12)) { const ids = Object.keys(S.sakin), a = ids[rnd(0, ids.length - 1)], b = ids.find(x => x !== a); S.g.mor = kis(S.g.mor + 3); r[0] += ` ☕ ${SAKINLER[a].ad[0]} ile ${SAKINLER[b].ad[0]} sabah kahvesini birlikte içti.`; r[1] += ` ☕ ${SAKINLER[a].ad[1]} and ${SAKINLER[b].ad[1]} had their morning coffee together.`; }
  return r;
};
// vekil: büyüyen çocuk feneri yakabilir
const _vekilVar09 = vekilVar;
vekilVar = function () { return _vekilVar09() || !!(S.aile && S.aile.geldi && (S.aile.yil || 0) >= 1); };

// ---------------------------------------------------------------- kurtarmada yeni sonlar
const _kurtarmaSec09 = OLAYLAR.kurtarma.secenek;
OLAYLAR.kurtarma.secenek = () => [
  ..._kurtarmaSec09(),
  ...(S.sabri2 && S.sabri2.yenildi ? [{ ad:['Kumcuk\'u korumaya devam et','Stay and keep guarding Kumcuk', 'Quedarse y seguir guardando Kumcuk'], fn:()=>{ bitir('kalkan'); } }] : []),
  ...(S.sabri2 && S.sabri2.asama === 9 ? [{ ad:['Adayı Sabri Bey\'e bırak, git','Leave the island to Sabri Bey', 'Dejarle la isla a Sabri Bey'], fn:()=>{ bitir('satilik'); } }] : []),
];
const _SON09 = SON_METINLERI;
SON_METINLERI = function (son, o) {
  if (son === 'kalkan') return ['Kurtarma gemisi geldiğinde iskelede bütün ada halkı vardı. Kaptan, {AD_GEN} elini sıktı: “Bütün Ege seni konuşuyor bekçi. Sabri Bey\'in çetesini bir fener bekçisi dağıttı.”<br><br>{AD} kalmayı seçti. Sabri Bey yedi yıl hapis yattı. Kumcuk\'ta o yıldan sonra bir daha kaçakçı motoru görülmedi; geceleri yalnızca fenerin ışığı döndü.', 'When the rescue ship came the whole island was on the jetty. The captain shook {AD}\'s hand: “The whole Aegean is talking about you, keeper. A lighthouse keeper broke Sabri Bey\'s gang.”<br><br>{AD} chose to stay. Sabri Bey served seven years. After that no smuggler\'s launch was ever seen at Kumcuk again; at night only the light swept round.', 'Cuando llegó el barco de rescate, toda la isla estaba en el muelle. El capitán estrechó la mano de {AD}: “Todo el Egeo habla de usted, farero. Un farero ha desarticulado la banda de Sabri Bey.”<br><br>{AD} decidió quedarse. Sabri Bey cumplió siete años. Desde entonces no se volvió a ver ninguna lancha de contrabandistas en Kumcuk; de noche solo giraba la luz.'];
  if (son === 'satilik') return ['{AD} gemiye bindi. Arkasında, iskelede Sabri Bey\'in adamları beton torbalarını indiriyordu.<br><br>Bir yıl sonra Kumcuk\'ta balık fabrikası açıldı. Fener söndürüldü; artık gerek yoktu, dediler. O kış Karaburun açıklarında iki tekne battı.<br><br>{AD} parayı hiç harcayamadı.', '{AD} boarded the ship. Behind, on the jetty, Sabri Bey\'s men were unloading sacks of cement.<br><br>A year later a fish factory opened on Kumcuk. The light was put out; no longer needed, they said. That winter two boats went down off Karaburun.<br><br>{AD} could never bring {him}self to spend the money.', '{AD} subió al barco. Detrás, en el muelle, los hombres de Sabri Bey descargaban sacos de cemento.<br><br>Un año después abrió una fábrica de pescado en Kumcuk. Apagaron la luz; dijeron que ya no hacía falta. Ese invierno se hundieron dos barcas frente a Karaburun.<br><br>{AD} nunca se atrevió a gastar ese dinero.'];
  if (son === 'devir') return ['O gece {YAKIN} ilk kez tek başına nöbet tuttu. {AD} verandada oturup ışığın dönüşünü saydı: bir, iki, üç… Hiç aksamadı.<br><br>Sabah {YAKIN} defteri uzattı. Nikos\'un, {AD_GEN} ve şimdi de {YAKIN_GEN} el yazısı aynı sayfadaydı.<br><br>Kumcuk Feneri üç kuşak boyunca hiç sönmedi.', 'That night {YAKIN} kept watch alone for the first time. {AD} sat on the veranda counting the sweeps of the light: one, two, three… It never faltered.<br><br>In the morning {YAKIN} handed over the logbook. Nikos\'s hand, {AD}\'s, and now {YAKIN}\'s, on the same page.<br><br>Kumcuk Light never went dark for three generations.', 'Esa noche {YAKIN} hizo guardia solo por primera vez. {AD} se sentó en el porche contando las vueltas de la luz: una, dos, tres… Nunca falló.<br><br>Por la mañana {YAKIN} entregó el cuaderno de guardia. La letra de Nikos, la de {AD} y ahora la de {YAKIN}, en la misma página.<br><br>El faro de Kumcuk no se apagó en tres generaciones.'];
  return _SON09(son, o);
};

// ================================================================ 0.9 GEÇİM VE AFETLER: zeytin hasadı, yağhane, arıcılık, bağ, büyük afetler
Object.assign(K, {
  asma:   { ad:['Asma fidanı','Vine sapling', 'Plantón de vid'], ik:'🌱', acik:['Bozcaada\'nın meşhur asmalarından bir çelik.','A cutting from Bozcaada\'s famous vines.', 'Un esqueje de las famosas viñas de Bozcaada.'] },
  uzum:   { ad:['Üzüm','Grapes', 'Uvas'], ik:'🍇', acik:['Tatlı, sulu. Pekmezi de olur.','Sweet and juicy. Makes molasses too.', 'Dulces y jugosas. También sirven para hacer arrope.'], yemek:{tok:8,su:6,moral:4}, bozul:72 },
  pekmez: { ad:['Üzüm pekmezi','Grape molasses', 'Arrope de uva'], ik:'🍯', acik:['Kışın şifası. Bozulmaz, Midilli\'de iyi satar.','Winter\'s cure. Keeps forever; sells well in Lesbos.', 'El remedio del invierno. Dura para siempre; se vende bien en Lesbos.'], yemek:{tok:12,moral:10} },
  kovan:  { ad:['Arı kovanı','Beehive', 'Colmena'], ik:'🐝', acik:['İçinde bir oğul arı. Zeytinliğe kurulur.','A swarm inside. Set it up in the olive grove.', 'Con un enjambre dentro. Ponla en el olivar.'] },
  bal:    { ad:['Bal','Honey', 'Miel'], ik:'🍯', acik:['Kekik balı. Hem yemek hem ilaç.','Thyme honey. Both food and medicine.', 'Miel de tomillo. Alimento y medicina a la vez.'], yemek:{tok:10,moral:8} },
});
TARIFLER.push(
  { id:'pekmez', ver:{pekmez:2}, ist:{uzum:6, odun:1}, alet:['comlek'], ates:true, sure:120, en:3 },
  { id:'balilac', ver:{ilac:1}, ist:{bal:2, adacayi:2, kekik:1}, alet:['havan'], sure:45, en:1 },
);
Object.assign(YERKART, {
  yaghane:  { ad:['Yağhane','Olive press', 'Almazara'], ik:'🫒', acik:['Taş değirmen ve baskı. Zeytin burada altına döner.','Millstone and press. Here olives turn to gold.', 'Muela y prensa. Aquí las aceitunas se vuelven oro.'] },
  aricilik: { ad:['Arılık','Apiary', 'Colmenar'], ik:'🐝', acik:['Zeytinliğin kenarında vızıldayan kovanlar.','Humming hives at the edge of the grove.', 'Colmenas zumbando al borde del olivar.'] },
  bag:      { ad:['Bağ','Vineyard', 'Viñedo'], ik:'🍇', acik:['Taş sekilere dikilmiş asmalar.','Vines planted on stone terraces.', 'Cepas plantadas en terrazas de piedra.'] },
});
Object.assign(YAPILAR, {
  yaghane:  { yer:'zeytin', ist:{ tas:10, kereste:6, demir:2 }, alet:['cekic'], sure:300, en:20, acik:['Zeytinyağını çok daha verimli çıkarır, sızma yağ yapar.','Presses oil far more efficiently and makes extra-virgin oil.', 'Prensa aceite con mucha más eficacia y hace aceite virgen extra.'] },
  aricilik: { yer:'zeytin', ist:{ kovan:1, kereste:2 }, sure:90, en:6, acik:['İlkbahar ve yazın bal verir. Daha çok kovan ekleyebilirsin.','Yields honey in spring and summer. You can add more hives.', 'Da miel en primavera y verano. Puedes añadir más colmenas.'] },
  bag:      { yer:'zeytin', ist:{ asma:3, dal:6, tas:4 }, alet:['kazma'], sure:240, en:18, acik:['40 gün sonra ilk üzümleri verir. Yaz ve sonbaharda hasat.','First grapes after 40 days. Harvest in summer and autumn.', 'Primeras uvas a los 40 días. Vendimia en verano y otoño.'] },
});
Object.assign(STOK, { uzumStok:[0,8,()=> (mevsimId() === 'yaz' || mevsimId() === 'sonbahar') && S.bag09 && S.gun >= S.bag09.olgun ? 3 : 0] });

const _ekYerGecim = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYerGecim(id, e);
  if (id === 'agaclar') {
    const ms = mevsimId(), mevsim = ms === 'sonbahar' || (ms === 'kis' && mevsimGunu() <= 10);
    e.push({ ad:L('🫒 Büyük hasat: ağaçları silkele','🫒 Big harvest: shake the trees', '🫒 Gran cosecha: varear los árboles'), dk:240, en:20, opt:{agir:true}, kosul: mevsim && var_('kumas') && S.hasatGun !== S.gun && S.gun >= (S.hasatGun || 0) + 4, neden: !mevsim ? L('Büyük hasat sonbaharda.','The big harvest is in autumn.', 'La gran cosecha es en otoño.') : !var_('kumas') ? L('Yere sermek için bir kumaş gerekli.','You need a cloth to spread under the trees.', 'Necesitas una tela para extender bajo los árboles.') : L('Ağaçlar dinlensin; birkaç gün sonra.','Let the trees rest; a few days.', 'Deja descansar los árboles unos días.'),
      fn:()=>{ S.hasatGun = S.gun; const n = rnd(10, 16) + sakinSay() * 2; ekle('zeytin', n); beceri('dayan', 1); return tr2(`Sırıklarla dalları silktin, kumaşa yağmur gibi zeytin döküldü: 🫒 ${n} zeytin.${sakinSay() ? ' Ada halkı da yardım etti.' : ''}`, `You beat the branches with poles and olives rained onto the cloth: 🫒 ${n} olives.${sakinSay() ? ' The islanders helped.' : ''}`, `Vareaste las ramas y las aceitunas llovieron sobre la tela: 🫒 ${n} aceitunas.${sakinSay() ? ' Los isleños ayudaron.' : ''}`); } });
  }
  if (id === 'yaghane') {
    e.push({ ad:L('Zeytin sık (8 zeytin + 2 şişe)','Press olives (8 olives + 2 bottles)', 'Prensar aceitunas (8 aceitunas + 2 botellas)'), dk:90, en:8, ana:true, opt:{agir:true}, kosul: var_('zeytin', 8) && var_('sise', 2), neden:L('8 zeytin ve 2 boş şişe gerekli.','Needs 8 olives and 2 empty bottles.', 'Necesita 8 aceitunas y 2 botellas vacías.'),
      fn:()=>{ ekle('zeytin', -8); ekle('sise', -2); const sizma = sans(.5 + sev('zanaat') * .08); ekle('yag'); if (sizma) ekle('sizma'); else ekle('yag'); beceri('zanaat', 1); return tr2(sizma ? 'Taş döndü, baskı indi: bir şişe zeytinyağı ve bir şişe yeşil, kokulu sızma! 🫒' : 'İki şişe altın sarısı zeytinyağı. 🫒', sizma ? 'The stone turned, the press came down: a bottle of olive oil and a bottle of green, fragrant extra-virgin! 🫒' : 'Two bottles of golden olive oil. 🫒', sizma ? 'La piedra giró y bajó la prensa: ¡una botella de aceite de oliva y otra de virgen extra, verde y aromático! 🫒' : 'Dos botellas de aceite de oliva dorado. 🫒'); } });
    e.push({ bilgi:L('Sızma yağ Midilli pazarında 12 liraya gider.','Extra-virgin oil fetches 12 lira at the Lesbos market.', 'El aceite virgen extra se paga a 12 liras en el mercado de Lesbos.') });
  }
  if (id === 'aricilik') {
    const a = S.ari09 = S.ari09 || { kovan:1, bal:0 };
    e.push({ bilgi:L(`🐝 ${a.kovan} kovan · 🍯 hazır bal: ${Math.floor(a.bal)}`, `🐝 ${a.kovan} hive(s) · 🍯 honey ready: ${Math.floor(a.bal)}`, `🐝 ${a.kovan} colmena(s) · 🍯 miel lista: ${Math.floor(a.bal)}`) });
    e.push({ ad:L('Bal sağ (dumanla)','Harvest honey (with smoke)', 'Recoger miel (con humo)'), dk:45, en:3, ana:true, kosul: a.bal >= 1 && var_('odun'), neden: a.bal < 1 ? L('Henüz bal yok. Çiçekli aylarda dolar.','No honey yet. It fills in the flowering months.', 'Aún no hay miel. Se llena en los meses de flor.') : L('Duman için 1 odun gerekli.','Needs 1 wood for smoke.', 'Necesita 1 de leña para el humo.'),
      fn:()=>{ ekle('odun', -1); const n = Math.floor(a.bal); a.bal -= n; ekle('bal', n); if (!var_('kumas') && sans(.4)) { S.g.sag = kis(S.g.sag - 4); return tr2(`🍯 ${n} bal aldın ama birkaç arı sokmayı ihmal etmedi! (Kumaş taşırsan korunursun.)`, `🍯 You took ${n} honey, but a few bees stung you! (Carry cloth to protect yourself.)`, `🍯 Sacaste ${n} de miel, ¡pero te picaron unas cuantas abejas! (Lleva tela para protegerte.)`); } return tr2(`🍯 ${n} kavanoz kekik balı!`, `🍯 ${n} jars of thyme honey!`, `🍯 ¡${n} tarros de miel de tomillo!`); } });
    e.push({ ad:L('Yeni kovan yerleştir','Set up another hive', 'Poner otra colmena'), dk:30, en:2, kosul: var_('kovan') && a.kovan < 6, neden: a.kovan >= 6 ? L('Arılık dolu.','The apiary is full.', 'El colmenar está lleno.') : L('Kovan gerekli (Midilli ya da Bozcaada).','Needs a hive (Lesbos or Bozcaada).', 'Necesita una colmena (Lesbos o Bozcaada).'), fn:()=>{ ekle('kovan', -1); a.kovan++; return tr2('Yeni kovan vızıldamaya başladı.','The new hive begins to hum.', 'La nueva colmena empieza a zumbar.'); } });
  }
  if (id === 'bag') {
    const b = S.bag09 = S.bag09 || { olgun:S.gun + 40 };
    if (S.gun < b.olgun) e.push({ bilgi:L(`🌱 Asmalar kök salıyor. İlk üzüm: ${b.olgun - S.gun} gün sonra.`, `🌱 The vines are taking root. First grapes in ${b.olgun - S.gun} days.`, `🌱 Las vides están echando raíces. Primeras uvas en ${b.olgun - S.gun} días.`) });
    e.push({ ad:L('Üzüm topla','Pick grapes', 'Vendimiar') + sk('uzumStok'), dk:60, en:5, ana:true, ...stokKosul('uzumStok', S.gun < b.olgun ? L('Asmalar daha genç.','The vines are still young.', 'Las vides aún son jóvenes.') : L('Üzüm yaz ve sonbaharda olgunlaşır.','Grapes ripen in summer and autumn.', 'Las uvas maduran en verano y otoño.')), fn:()=>L('Topladın: ','You pick: ', 'Coges:') + topla('uzumStok', Array(rnd(2, 4)).fill('uzum')) + '.' });
    e.push({ ad:L('Asmaları buda','Prune the vines', 'Podar las vides'), dk:60, en:6, kosul: S.bakti.bag !== S.gun && var_('bicak'), neden:L('Bugün budadın ya da bıçak yok.','Pruned today, or no knife.', 'Ya podadas hoy, o no tienes cuchillo.'), fn:()=>{ S.bakti.bag = S.gun; b.olgun = Math.max(S.gun, b.olgun - 3); ekle('dal', 2); return tr2('Fazla sürgünleri kestin. Asmalar sana teşekkür ediyor gibi.','You cut back the extra shoots. The vines seem grateful.', 'Cortas los brotes sobrantes. Las vides parecen agradecidas.'); } });
  }
};

// ---------------------------------------------------------------- AFETLER
Object.assign(OLAYLAR, {
  buyukDeprem: { ik:'🌋', baslik:['Büyük deprem!','A great earthquake!', '¡Un gran terremoto!'],
    metin:()=>{ S.afet = S.afet || {}; S.afet.deprem = S.gun; if (S.ev.sv) S.ev.saglam = Math.max(0, S.ev.saglam - 40); S.sarnicSu = 0; S.lamba.mercek = Math.max(0, S.lamba.mercek - 50); S.lamba.cam = false; S.stok.tasocak = 10;
      return ['Gece yarısı yer kükredi. Kule sarhoş gibi sallandı, mercek yerinden fırladı, evin duvarlarında çatlaklar açıldı. Sonra korkunç bir sessizlik. Karanlıkta birinin seslendiğini duyuyorsun…', 'At midnight the earth roared. The tower swayed like a drunk, the lens jumped its mount, cracks split the house walls. Then a terrible silence. In the dark you hear someone calling…', 'A medianoche la tierra rugió. La torre se tambaleó como un borracho, la lente saltó de su soporte, las paredes de la casa se agrietaron. Luego, un silencio terrible. En la oscuridad oyes que alguien llama…']; },
    secenek:()=>[
      { ad:['Önce insanlara koş','Run to the people first', 'Correr primero hacia la gente'], fn:()=>{ vicdan(2); S.g.mor = kis(S.g.mor - 5); for (const id in S.sakin) S.sakin[id].mutlu = Math.min(100, S.sakin[id].mutlu + 20); return [sakinSay() ? 'Enkazın altından Mestan Dede\'yi çıkardın. Kimse ölmedi. Fener bir gece karanlık kaldı ama herkes yaşıyor.' : 'Etrafta kimse yoktu; sadece Karabaş titriyordu. Fener bir gece karanlık kaldı.', sakinSay() ? 'You pulled old Mestan from the rubble. No one died. The light was dark for a night, but everyone is alive.' : 'There was no one around; only Karabaş, shaking. The light was dark for a night.', sakinSay() ? 'Sacaste al viejo Mestan de entre los escombros. No murió nadie. El faro estuvo apagado una noche, pero todos están vivos.' : 'No había nadie alrededor; solo Karabaş, temblando. El faro estuvo apagado una noche.']; } },
      { ad:['Önce fenere koş','Run to the lighthouse first', 'Correr primero al faro'], fn:()=>{ S.lamba.mercek = Math.min(100, S.lamba.mercek + 30); S.puan += 2; for (const id in S.sakin) S.sakin[id].mutlu -= 15; return ['Merceği yeniden yerine oturttun; ışık döndü. Ama sabah ada halkı sana küs gibiydi.', 'You reseated the lens; the light turned again. But in the morning the islanders seemed cold to you.', 'Volviste a colocar la lente; la luz giró de nuevo. Pero por la mañana los isleños te parecieron fríos.']; } },
    ] },
  yangin: { ik:'🔥', baslik:['Orman yangını!','Wildfire!', '¡Incendio forestal!'],
    metin:()=>{ S.afet = S.afet || {}; S.afet.yangin = S.gun; return ['Sıcak rüzgâr bir kıvılcımı çam korusuna taşıdı. Kuru iğne yapraklar bir anda tutuştu; duman bütün adayı kaplıyor!', 'The hot wind carried a spark into the pine grove. The dry needles caught at once; smoke is spreading over the whole island!', 'El viento caliente llevó una chispa al pinar. Las agujas secas prendieron al instante; ¡el humo se extiende por toda la isla!']; },
    secenek:()=>yanginSec('dogal') },
  salgin: { ik:'🤒', baslik:['Ateşli hastalık','A fever spreads', 'Se extiende una fiebre'],
    metin:()=>{ S.afet = S.afet || {}; S.afet.salgin = S.gun; return ['Önce Hasan titremeye başladı, sonra Nermin. Ateşli bir hastalık adada yayılıyor. Senin de boğazın yanıyor.', 'First Hasan began shivering, then Nermin. A fever is spreading on the island. Your throat is burning too.', 'Primero Hasan empezó a tiritar, luego Nermin. Una fiebre se extiende por la isla. A ti también te arde la garganta.']; },
    secenek:()=>[
      { ad:['Hastaları ayır, ilaç ver (2 ilaç)','Isolate the sick and give medicine (2 medicine)', 'Aislar a los enfermos y dar medicina (2 medicinas)'], kosul: var_('ilac', 2) || sakinVar('lutfi'), neden:['2 ilaç ya da Doktor Lütfi gerekli.','Needs 2 medicine or Doctor Lütfi.', 'Necesita 2 medicinas o al doctor Lütfi.'], fn:()=>{ if (!sakinVar('lutfi')) ekle('ilac', -2); S.puan += 5; return ['Revirde nöbetleşe beklediniz. Bir hafta sonra herkes ayağa kalktı.', 'You took turns watching in the infirmary. A week later everyone was back on their feet.', 'Os turnasteis en la enfermería. Una semana después todos estaban de pie.']; } },
      { ad:['Adaçayı ve kekik çayıyla idare et (4 ot)','Get by with sage and thyme tea (4 herbs)', 'Apañarse con infusión de salvia y tomillo (4 hierbas)'], kosul: (S.canta.adacayi || 0) + (S.canta.kekik || 0) >= 4, neden:['4 ot gerekli.','You need 4 herbs.', 'Necesitas 4 hierbas.'], fn:()=>{ let k = 4; for (const id of ['adacayi','kekik']) { const v = Math.min(k, S.canta[id] || 0); ekle(id, -v); k -= v; } S.durum.usutme = { bit:S.dk + 1440 }; for (const id in S.sakin) S.sakin[id].mutlu -= 10; return ['Zor günlerdi ama çaylar ateşi düşürdü. Sen de birkaç gün yattın.', 'Hard days, but the teas brought the fever down. You were in bed for a few days too.', 'Días duros, pero las infusiones bajaron la fiebre. Tú también estuviste unos días en cama.']; } },
      { ad:['Elden bir şey gelmez','There\'s nothing to be done', 'No hay nada que hacer'], fn:()=>{ S.durum.usutme = { bit:S.dk + 2880 }; S.g.mor = kis(S.g.mor - 20); const ids = Object.keys(S.sakin); for (const id of ids) S.sakin[id].mutlu -= 30; if (ids.length && sans(.5)) { const id = ids[rnd(0, ids.length - 1)]; delete S.sakin[id]; gunlukYaz(`${SAKINLER[id].ad[0]} hastalıktan sonra adayı terk etti.`, `${SAKINLER[id].ad[1]} left the island after the illness.`, `${N(SAKINLER[id].ad)} dejó la isla después de la enfermedad.`); } return ['Ateş bir hafta adada dolaştı. Herkes yorgun ve kırgın düştü.', 'The fever wandered the island for a week. Everyone was left weary and bitter.', 'La fiebre recorrió la isla durante una semana. Todos quedaron cansados y amargados.']; } },
    ] },
});
EK_OLAYLAR.push(
  () => S.gun >= 40 && S.gun - ((S.afet && S.afet.deprem) || -999) > 120 && sans(.015) ? 'buyukDeprem' : null,
  () => (S.hava === 'sicak' || (mevsimId() === 'yaz' && S.hava === 'acik')) && S.gun - ((S.afet && S.afet.yangin) || -999) > 120 && !(S.camYandi > S.gun) && sans(.04) ? 'yangin' : null,
  () => mevsimId() === 'kis' && sakinSay() >= 3 && S.gun - ((S.afet && S.afet.salgin) || -999) > 120 && sans(.03) ? 'salgin' : null,
);
// yanmış koru, bal ve bağ her sabah
const _evSabahGecim = evSabah;
evSabah = function () {
  const r = _evSabahGecim();
  if (S.camYandi > S.gun) { S.stok.recine = 0; S.stok.camodun = 0; S.stok.camagac = 0; S.stok.fistik = 0; }
  if (S.yapi.aricilik) { const a = S.ari09 = S.ari09 || { kovan:1, bal:0 }; const ms = mevsimId(); a.bal = Math.min(a.kovan * 4, a.bal + a.kovan * ({ ilkbahar:.45, yaz:.35, sonbahar:.12, kis:0 }[ms])); }
  if (S.yapi.bag && !S.bag09) S.bag09 = { olgun:S.gun + 40 };
  return r;
};
const _ekYerKor = ekYerEylemleri;
ekYerEylemleri = function (id, e) { _ekYerKor(id, e); if ((id === 'camlar' || id === 'kozalak') && S.camYandi > S.gun) e.unshift({ bilgi:L(`🔥 Koru yandı. Yeniden yeşermesi için ${S.camYandi - S.gun} gün gerek.`, `🔥 The grove has burnt. It needs ${S.camYandi - S.gun} days to grow back.`, `🔥 El pinar se ha quemado. Necesita ${S.camYandi - S.gun} días para volver a crecer.`) }); };

// ================================================================ SAHNE: canlı çizilen SVG manzara
// Saat, hava, mevsim, gelgit, fener ve ocak durumuna göre her bölgenin manzarasını çizer.
const W = 400, H = 180;
const tohum = (n) => { let x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
const karis = (a, b, t) => { const p = (h) => [1,3,5].map(i => parseInt(h.substr(i,2),16)); const A = p(a), B = p(b); return '#' + A.map((v,i) => Math.round(v + (B[i]-v)*t).toString(16).padStart(2,'0')).join(''); };

function gokRenk(dk, havaKapali) {
  const h = ((dk % 1440) + 1440) % 1440 / 60;
  // [saat, üst, alt]
  const D = [[0,'#060b18','#0f1d36'],[4.5,'#0a1326','#1b2a4a'],[6,'#3a4e7a','#e8a27a'],[7.5,'#5f8fc4','#f3d1a0'],[10,'#4f8fcf','#bfe0f2'],[15,'#4a86c6','#cfe6f0'],[17.5,'#5a5f9a','#f0a868'],[19,'#3b3557','#d2694a'],[20.5,'#141a33','#2e2f55'],[24,'#060b18','#0f1d36']];
  let i = 0; while (i < D.length - 2 && h > D[i+1][0]) i++;
  const t = (h - D[i][0]) / (D[i+1][0] - D[i][0]);
  let ust = karis(D[i][1], D[i+1][1], t), alt = karis(D[i][2], D[i+1][2], t);
  if (havaKapali) { ust = karis(ust, '#4b5560', .55); alt = karis(alt, '#7d8892', .55); }
  return { ust, alt, h };
}

let SAHNE_ANAHTAR = '';
function sahneCiz(zorla) {
  if (!S) return;
  const gg = gelgitBilgi(), geceMi = gece(), havaS = geceMi ? S.geceHava : S.hava;
  const kapali = havaS === 'yagmur' || havaS === 'firtina' || havaS === 'dolu' || havaS === 'sis';
  const kis_ = mevsimId() === 'kis';
  const dakikaDilim = Math.floor(S.dk / 30);
  const anahtar = [S.yer, dakikaDilim, havaS, Math.round(gg.seviye * 4), S.lamba.acik && geceMi, S.ates > 0, mevsimId(), AYAR.anim, S.kerem && S.kerem.durum, S.fok, Object.keys(S.yapi).join(), S.bahce && S.bahce.ekili && S.bahce.buyume, S.gemiGecer, S.tepeAnten, S.ev && S.ev.sv, S.ev && S.ev.saglam < 30, S.kopek, S.elek && S.elek.var, S.elek && S.elek.yel, S.elek && S.elek.acik].join('|');
  if (!zorla && anahtar === SAHNE_ANAHTAR) return;
  SAHNE_ANAHTAR = anahtar;
  const g = gokRenk(S.dk, kapali);
  const h = g.h, anim = AYAR.anim;
  const p = [];
  p.push(`<defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.ust}"/><stop offset="1" stop-color="${g.alt}"/></linearGradient>
    <linearGradient id="dz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${karis(g.alt, '#1d4f73', .6)}"/><stop offset="1" stop-color="${karis(g.ust, '#0c2a44', .5)}"/></linearGradient>
    <radialGradient id="isik" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4c2" stop-opacity=".95"/><stop offset="1" stop-color="#ffd978" stop-opacity="0"/></radialGradient>
    <linearGradient id="huzme" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></linearGradient></defs>`);
  p.push(grafikDefs(g, geceMi, kapali));
  if (S.yer === 'magara') return magaraCiz(p, gg);
  p.push(`<rect y="${GUST}" width="${W}" height="${H - GUST}" fill="url(#gk)"/>`);
  // yıldızlar
  if ((h >= 20 || h < 5.5) && !kapali) for (let i = 0; i < 46; i++) { const x = tohum(i) * W, y = GUST + tohum(i + 99) * 140, r = tohum(i + 7) * 1.1 + .3; p.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" class="${anim ? 'yildiz' : ''}" style="animation-delay:${(tohum(i+3)*4).toFixed(2)}s" opacity=".85"/>`); }
  // güneş / ay
  if (h >= 5.5 && h <= 19.5) { const t = (h - 5.5) / 14, x = 30 + t * 340, y = 118 - Math.sin(t * Math.PI) * 66; if (!kapali) p.push(`<circle cx="${x}" cy="${y}" r="26" fill="#fff3c4" opacity=".25"/><circle cx="${x}" cy="${y}" r="12" fill="#fff1b8"/>`); }
  else { const hh = h < 6 ? h + 24 : h, t = (hh - 19.5) / 10.5, x = 40 + t * 320, y = 108 - Math.sin(t * Math.PI) * 58; if (!kapali) p.push(`<circle cx="${x}" cy="${y}" r="10" fill="#e9ecf5"/><circle cx="${x + 4}" cy="${y - 3}" r="9" fill="${g.ust}"/>`); }
  // bulutlar
  const bulutSay = { acik:1, bulutlu:4, yagmur:6, firtina:7, sis:5, dolu:6, sicak:0 }[havaS];
  const bRenk = kapali ? (geceMi ? '#2a3140' : '#5e6872') : (geceMi ? '#26304a' : '#ffffff');
  for (let i = 0; i < bulutSay; i++) { const x = tohum(i + 40) * W, y = 18 + tohum(i + 50) * 45, s = .7 + tohum(i + 60) * .9; p.push(`<g class="${anim ? 'bulut' : ''}" style="animation-duration:${(60 + tohum(i)*60).toFixed(0)}s;animation-delay:-${(tohum(i+5)*60).toFixed(0)}s" opacity="${kapali ? .9 : .75}"><g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${s.toFixed(2)})"><ellipse cx="0" cy="0" rx="26" ry="9" fill="${bRenk}"/><ellipse cx="-12" cy="-5" rx="13" ry="9" fill="${bRenk}"/><ellipse cx="10" cy="-7" rx="15" ry="11" fill="${bRenk}"/></g></g>`); }
  grafikUzak(p, { g, geceMi, kapali, anim, havaS });
  // uzak fener (fenerde değilken ufukta)
  const ufuk = 108;
  if (S.yer !== 'fener') {
    const fx = 345;
    p.push(`<path d="M${fx-16} ${ufuk} q16 -8 32 0z" fill="${karis(g.alt,'#2a2a2a',.6)}"/><rect x="${fx-2}" y="${ufuk-18}" width="4" height="14" fill="${geceMi ? '#2b2b33' : '#eee'}"/><rect x="${fx-3}" y="${ufuk-21}" width="6" height="4" fill="#333"/>`);
    if (S.lamba.acik && geceMi) p.push(`<circle cx="${fx}" cy="${ufuk-19}" r="10" fill="url(#isik)"/><g class="${anim ? 'don' : ''}" style="transform-origin:${fx}px ${ufuk-19}px"><polygon points="${fx},${ufuk-19} ${fx+140},${ufuk-34} ${fx+140},${ufuk-4}" fill="url(#huzme)"/></g>`);
  }
  // deniz (gelgit seviyesine göre)
  const dz = ufuk + (1.3 - Math.min(1.6, gg.seviye)) * 9;
  p.push(`<rect x="0" y="${ufuk}" width="${W}" height="${H - ufuk}" fill="url(#dz)"/>`);
  for (let i = 0; i < 4; i++) { const y = ufuk + 8 + i * 14; p.push(`<path class="${anim ? 'dalga' : ''}" style="animation-duration:${6 + i * 2}s" d="M-40 ${y} ${Array.from({length:12}, (_, j) => `q10 -${2 + i} 20 0 t20 0`).join(' ')}" stroke="${geceMi ? '#3d5a7a' : '#e8f4fa'}" stroke-opacity="${.25 + i * .08}" fill="none" stroke-width="1.2"/>`); }
  grafikDeniz(p, { g, geceMi, kapali, anim, ufuk });
  // bölge ön planı
  p.push('<g filter="url(#mevsimF)">');
  ({ fener:fenerCiz, koy:koyCiz, zeytin:zeytinCiz, burun:burunCiz, gemi:gemiCiz, koyk:koykCiz, resif:resifCiz, adacik:adacikCiz, cam:camCiz, tuzla:tuzlaCiz, tepe:tepeCiz }[S.yer] || (() => {}))(p, { g, geceMi, kapali, kis_, dz, anim, ufuk });
  p.push('</g>');
  // hava efektleri
  if (kapali && havaS !== 'sis' && havaS !== 'dolu') {
    const kar = kis_ && (h % 3 < 2);
    for (let i = 0; i < (havaS === 'firtina' ? 70 : 40); i++) { const x = tohum(i + 300) * W, y = tohum(i + 400) * H; p.push(kar ? `<circle class="${anim ? 'kar' : ''}" style="animation-delay:-${(tohum(i)*5).toFixed(2)}s;animation-duration:${(4 + tohum(i+1)*3).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.4" fill="#fff" opacity=".85"/>` : `<line class="${anim ? 'yagmur' : ''}" style="animation-delay:-${(tohum(i)*1).toFixed(2)}s" x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x-3).toFixed(0)}" y2="${(y+9).toFixed(0)}" stroke="#cfe3f2" stroke-opacity=".5" stroke-width="1"/>`); }
    if (havaS === 'firtina' && anim) p.push(`<rect class="simsek" width="${W}" height="${H}" fill="#fff" opacity="0"/>`);
  }
  ekSahne(p, { h, geceMi, havaS, anim, dz });
  if (geceMi) p.push(`<rect y="${GUST}" width="${W}" height="${H - GUST}" fill="#03060f" opacity=".18"/>`);
  grafikSon(p, { g });
  $('sahne-svg').innerHTML = p.join('');
}

// --- bölge çizimleri
function fenerCiz(p, o) {
  const kaya = o.geceMi ? '#1c1d24' : '#5b544c', kaya2 = o.geceMi ? '#26272f' : '#766c60';
  p.push(`<path d="M180 ${o.dz+6} q30 -40 70 -48 q40 -6 80 10 q40 14 70 38 L400 180 L170 180z" fill="${kaya}"/><path d="M215 ${o.dz-8} q35 -26 80 -28 q30 0 50 12 l-10 6 q-30 -8 -60 -2 q-35 8 -60 18z" fill="${kaya2}"/>`);
  if (o.kis_) p.push(`<path d="M232 ${o.dz-24} q40 -18 80 -14 q20 2 30 10 q-40 -6 -110 4z" fill="#eef3f7" opacity=".8"/>`);
  // kule
  const x = 285, alt = o.dz - 22, ust = 38;
  const duvar = o.geceMi ? '#c9c6bd' : '#f3efe4';
  p.push(`<polygon points="${x-17},${alt} ${x+17},${alt} ${x+11},${ust+12} ${x-11},${ust+12}" fill="${duvar}"/>`);
  for (let i = 0; i < 3; i++) { const y1 = ust + 26 + i * 22, y2 = y1 + 10, w1 = 11 + (y1 - ust - 12) / (alt - ust - 12) * 6, w2 = 11 + (y2 - ust - 12) / (alt - ust - 12) * 6; p.push(`<polygon points="${x-w1},${y1} ${x+w1},${y1} ${x+w2},${y2} ${x-w2},${y2}" fill="#c44034"/>`); }
  p.push(`<rect x="${x-15}" y="${ust+8}" width="30" height="5" fill="#2b2b33"/><rect x="${x-9}" y="${ust-6}" width="18" height="14" fill="${S.lamba.acik && o.geceMi ? '#fff1b0' : '#9fb6c8'}" stroke="#2b2b33" stroke-width="2"/><path d="M${x-11} ${ust-6} L${x} ${ust-17} L${x+11} ${ust-6}z" fill="#2b2b33"/>`);
  // pencere: ocak yanıyorsa
  p.push(`<rect x="${x-4}" y="${alt-26}" width="8" height="11" rx="4" fill="${S.ates > 0 ? '#ffb24d' : (o.geceMi ? '#15161b' : '#5d5a54')}"/>`);
  if (S.ates > 0) p.push(`<circle cx="${x}" cy="${alt-20}" r="14" fill="url(#isik)" opacity=".5"/><path class="${o.anim ? 'duman' : ''}" d="M${x+8} ${ust+12} q6 -10 0 -18 q-6 -8 2 -16" stroke="#cfcfcf" stroke-opacity=".35" stroke-width="3" fill="none"/>`);
  if (S.lamba.acik && o.geceMi) {
    p.push(`<circle cx="${x}" cy="${ust+1}" r="30" fill="url(#isik)"/>`);
    p.push(`<g class="${o.anim ? 'don' : ''}" style="transform-origin:${x}px ${ust+1}px"><polygon points="${x},${ust+1} ${x+260},${ust-30} ${x+260},${ust+32}" fill="url(#huzme)"/><polygon points="${x},${ust+1} ${x-260},${ust-30} ${x-260},${ust+32}" fill="url(#huzme)" opacity=".7"/></g>`);
  }
  // bahçe
  if (S.yapi.bahce) { p.push(`<rect x="${x+24}" y="${alt-8}" width="44" height="12" rx="2" fill="${o.geceMi ? '#2a2018' : '#6b4b2e'}" stroke="${o.geceMi ? '#3a3530' : '#9b8a72'}" stroke-width="2"/>`);
    if (S.bahce && S.bahce.ekili) for (let i = 0; i < 5; i++) { const by = Math.min(6, S.bahce.buyume); p.push(`<path d="M${x+29+i*8} ${alt-2} v-${3+by} m0 ${2} q-3 -2 -4 -4 m4 2 q3 -2 4 -4" stroke="${o.geceMi ? '#2f4a2a' : '#5f9a3a'}" stroke-width="1.6" fill="none"/>${by >= 6 ? `<circle cx="${x+31+i*8}" cy="${alt-6}" r="1.8" fill="#d8402e"/>` : ''}`); } }
  // kerem fenerin önünde
  if (S.kerem && S.kerem.durum === 'iyi' && !o.geceMi) p.push(`<g transform="translate(${x-34},${alt-2})"><circle cy="-15" r="3" fill="#3a2a1e"/><rect x="-2.5" y="-12" width="5" height="10" rx="2" fill="#35546e"/><rect x="-2" y="-2" width="1.6" height="6" fill="#222"/><rect x="0.6" y="-2" width="1.6" height="6" fill="#222"/></g>`);
}
function koyCiz(p, o) {
  const kum = o.geceMi ? '#3a3528' : '#e3cf9c';
  p.push(`<path d="M0 ${o.dz+16} q120 -16 220 4 q100 18 180 6 L400 180 L0 180z" fill="${kum}"/>`);
  p.push(`<path d="M0 ${o.dz+24} q120 -14 220 4 q100 16 180 6" stroke="${o.geceMi ? '#55606b' : '#f6f2e6'}" stroke-width="2" fill="none" opacity=".6"/>`);
  // batık direği uzakta
  p.push(`<g opacity=".8"><line x1="72" y1="${o.dz-2}" x2="86" y2="${o.dz-58}" stroke="${o.geceMi ? '#15161b' : '#3d3229'}" stroke-width="3"/><line x1="76" y1="${o.dz-34}" x2="102" y2="${o.dz-30}" stroke="${o.geceMi ? '#15161b' : '#3d3229'}" stroke-width="2"/><path d="M58 ${o.dz+2} q16 -10 40 -4" stroke="${o.geceMi ? '#15161b' : '#3d3229'}" stroke-width="5" fill="none"/></g>`);
  p.push(`<ellipse cx="320" cy="${o.dz+30}" rx="34" ry="12" fill="${o.geceMi ? '#22232a' : '#6e6559'}"/><ellipse cx="350" cy="${o.dz+24}" rx="18" ry="9" fill="${o.geceMi ? '#2a2b33' : '#7f7568'}"/>`);
  for (let i = 0; i < 5; i++) p.push(`<circle cx="${80 + i * 55}" cy="${o.dz + 40 + (i % 2) * 8}" r="2.2" fill="${o.geceMi ? '#444' : '#f0e6d2'}"/>`);
  if (S.fok && !o.geceMi) p.push(`<g transform="translate(330,${o.dz+16})"><ellipse rx="15" ry="5.5" fill="#6f6a66"/><circle cx="13" cy="-3" r="4.5" fill="#6f6a66"/><circle cx="15" cy="-4" r=".9" fill="#111"/></g>`);
  if (S.yapi.sal) p.push(`<g transform="translate(150,${o.dz+26}) rotate(-4)"><rect x="-26" y="-4" width="52" height="8" fill="${o.geceMi ? '#2a2016' : '#8a6a3c'}"/><line x1="0" y1="-4" x2="0" y2="-34" stroke="${o.geceMi ? '#2a2016' : '#5a4426'}" stroke-width="2.5"/><path d="M1 -32 q16 10 0 24z" fill="${o.geceMi ? '#555' : '#e8e0cc'}"/></g>`);
  if (S.yapi.tuzak) p.push(`<g transform="translate(190,${o.dz+8})"><ellipse rx="10" ry="5" fill="#8a6a3c"/><path d="M-10 0 q10 -10 20 0" stroke="#5a4426" fill="none" stroke-width="2"/></g>`);
}
function zeytinCiz(p, o) {
  const tepe = o.geceMi ? '#1d2a1c' : (o.kis_ ? '#7f8c74' : '#7a9a54'), tepe2 = o.geceMi ? '#243322' : (o.kis_ ? '#93a08a' : '#91ad66');
  p.push(`<path d="M0 ${o.dz-20} q90 -38 200 -18 q110 18 200 -6 L400 180 L0 180z" fill="${tepe}"/><path d="M0 ${o.dz+20} q120 -26 220 -6 q100 18 180 0 L400 180 L0 180z" fill="${tepe2}"/>`);
  const yaprak = o.geceMi ? '#1a2a1b' : (o.kis_ ? '#6d7c66' : '#5f7a46'), govde = o.geceMi ? '#1a1612' : '#5a4632';
  [[70,o.dz+6,1],[150,o.dz-6,.8],[250,o.dz+12,1.1],[330,o.dz-2,.85]].forEach(([x,y,s]) => {
    p.push(`<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 q-3 -14 2 -24 q4 -6 -2 -12" stroke="${govde}" stroke-width="5" fill="none"/><ellipse cx="-8" cy="-34" rx="16" ry="9" fill="${yaprak}"/><ellipse cx="9" cy="-38" rx="14" ry="9" fill="${yaprak}"/><ellipse cx="0" cy="-46" rx="13" ry="8" fill="${yaprak}"/>${M().zeytin && !o.geceMi ? '<circle cx="-6" cy="-32" r="1.6" fill="#2e2a3a"/><circle cx="7" cy="-40" r="1.6" fill="#2e2a3a"/>' : ''}</g>`);
  });
  p.push(`<ellipse cx="200" cy="${o.dz+44}" rx="22" ry="6" fill="${o.geceMi ? '#1e3550' : '#7ab7d6'}"/>`);
}
function burunCiz(p, o) {
  const k1 = o.geceMi ? '#1a1b21' : '#6a6f78', k2 = o.geceMi ? '#24252c' : '#858b94';
  p.push(`<path d="M120 180 L150 ${o.dz-50} q30 -22 70 -30 q60 -10 110 6 L400 ${o.dz-30} L400 180z" fill="${k1}"/><path d="M180 180 L205 ${o.dz-40} q40 -20 90 -12 L320 180z" fill="${k2}"/>`);
  if (o.kis_) p.push(`<path d="M155 ${o.dz-52} q40 -26 110 -26 q30 2 60 10 q-60 -4 -170 16z" fill="#eef3f7" opacity=".8"/>`);
  else p.push(`<path d="M150 ${o.dz-50} q40 -24 80 -26" stroke="${o.geceMi ? '#253024' : '#7d9a5a'}" stroke-width="5" fill="none"/>`);
  if (!o.geceMi) for (let i = 0; i < 4; i++) p.push(`<path class="${o.anim ? 'marti' : ''}" style="animation-delay:-${i * 1.3}s" d="M${100 + i * 40} ${40 + (i % 2) * 14} q4 -4 8 0 q4 -4 8 0" stroke="#f4f4f4" stroke-width="1.6" fill="none"/>`);
}
function gemiCiz(p, o) {
  const govde = o.geceMi ? '#16171c' : '#4a3a2c', boya = o.geceMi ? '#3a1d1a' : '#8c2f26';
  p.push(`<g transform="rotate(-14 200 ${o.dz})"><path d="M90 ${o.dz-4} L310 ${o.dz-24} L290 ${o.dz+24} L120 ${o.dz+30}z" fill="${govde}"/><path d="M95 ${o.dz+2} L306 ${o.dz-16}" stroke="${boya}" stroke-width="5"/><rect x="170" y="${o.dz-44}" width="40" height="22" fill="${o.geceMi ? '#22232a' : '#d8d2c4'}"/><line x1="240" y1="${o.dz-26}" x2="240" y2="${o.dz-90}" stroke="${govde}" stroke-width="4"/><line x1="225" y1="${o.dz-70}" x2="262" y2="${o.dz-76}" stroke="${govde}" stroke-width="2"/></g>`);
  p.push(`<path class="${o.anim ? 'kopuk' : ''}" d="M80 ${o.dz+20} q20 -10 40 0 q20 -10 40 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>`);
}
function koykCiz(p, o) {
  const tepe = o.geceMi ? '#2a2620' : '#b49c74';
  p.push(`<path d="M0 ${o.dz-14} q100 -30 200 -12 q110 18 200 -8 L400 180 L0 180z" fill="${tepe}"/>`);
  const duvar = o.geceMi ? '#5d5a54' : '#efe9dc', kapi = o.geceMi ? '#1d2a38' : '#3d6f9a';
  [[60,o.dz-4,40,30],[120,o.dz-12,46,36],[190,o.dz-2,38,28],[300,o.dz-8,44,32]].forEach(([x,y,w,h], i) => {
    p.push(`<rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${duvar}"/>${i !== 2 ? `<path d="M${x-3} ${y-h} L${x+w/2} ${y-h-12} L${x+w+3} ${y-h}z" fill="${o.geceMi ? '#3a2018' : '#a55a3a'}"/>` : `<path d="M${x} ${y-h} l8 6 l6 -4 l10 7 l14 -9" stroke="${duvar}" fill="none"/>`}<rect x="${x+w/2-5}" y="${y-14}" width="10" height="14" fill="${kapi}"/><rect x="${x+5}" y="${y-h+8}" width="7" height="7" fill="${kapi}"/>`);
  });
  p.push(`<g transform="translate(260,${o.dz+4})"><path d="M0 0 q-2 -12 2 -20" stroke="#5a4632" stroke-width="4" fill="none"/><circle cx="0" cy="-26" r="13" fill="${o.geceMi ? '#1a2a1b' : (o.kis_ ? '#8a8f78' : '#5f7a46')}"/></g>`);
}
function resifCiz(p, o) {
  const kum = o.geceMi ? '#2c2a24' : '#cdbb8e';
  p.push(`<path d="M0 ${o.dz+10} q100 -10 200 0 q100 10 200 0 L400 180 L0 180z" fill="${kum}" opacity=".9"/>`);
  const renk = o.geceMi ? ['#3a2230','#22303a'] : ['#e07a6a','#d9a24a','#8fbf9f','#c46d9a'];
  for (let i = 0; i < 9; i++) { const x = 30 + i * 42, y = o.dz + 14 + (i % 3) * 6; p.push(`<path d="M${x} ${y} q-6 -14 0 -20 q4 6 6 0 q4 -8 8 2 q2 10 -4 18z" fill="${renk[i % renk.length]}" opacity=".9"/>`); }
  const k = o.geceMi ? '#151515' : '#3b2c22';
  for (let i = 0; i < 6; i++) p.push(`<path d="M${170 + i * 16} ${o.dz+8} q${-6 + i} -26 ${8 + i} -38" stroke="${k}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
}
function adacikCiz(p, o) {
  const kum = o.geceMi ? '#2e2b24' : '#d8c696';
  p.push(`<ellipse cx="210" cy="${o.dz+24}" rx="170" ry="34" fill="${kum}"/><ellipse cx="240" cy="${o.dz+6}" rx="60" ry="20" fill="${o.geceMi ? '#25231e' : '#bfae80'}"/>`);
  // taş yığını
  p.push(`<g transform="translate(250,${o.dz-6})"><ellipse rx="12" ry="5" fill="#77706a"/><ellipse cy="-6" rx="9" ry="4" fill="#8a837c"/><ellipse cy="-11" rx="6" ry="3" fill="#77706a"/><ellipse cy="-15" rx="4" ry="2.4" fill="#948d85"/></g>`);
  // foklar
  [[110,o.dz+22],[150,o.dz+30],[320,o.dz+26]].forEach(([x,y]) => p.push(`<g transform="translate(${x},${y})"><ellipse rx="14" ry="5" fill="${o.geceMi ? '#2a2a2e' : '#6f6a66'}"/><circle cx="12" cy="-3" r="4" fill="${o.geceMi ? '#2a2a2e' : '#6f6a66'}"/></g>`));
}
function magaraCiz(p, gg) {
  p.push(`<rect y="${GUST}" width="${W}" height="${H - GUST}" fill="#0c0d14"/>`);
  // mağara ağzı: dışarıda deniz ışığı
  p.push(`<path d="M150 180 q10 -90 50 -110 q40 18 50 110z" fill="${karis(gokRenk(S.dk, false).alt, '#1d4f73', .4)}" opacity=".7"/>`);
  p.push(`<path d="M0 0 L400 0 L400 180 L330 180 q-20 -120 -130 -150 q-110 30 -130 150 L0 180z" fill="#17181f"/>`);
  p.push(`<path d="M20 40 q30 20 20 60 M370 30 q-20 40 0 90 M90 10 q20 30 10 50" stroke="#23242c" stroke-width="6" fill="none"/>`);
  const kx = [30,52,84,110,300,322,346,372,60,350,128,280];
  for (let i = 0; i < kx.length; i++) { const x = kx[i], y = 30 + tohum(i + 80) * 120, s = .8 + tohum(i) * .8; p.push(`<g transform="translate(${x},${y.toFixed(0)}) scale(${s.toFixed(2)})"><polygon class="${AYAR.anim ? 'kristal' : ''}" style="animation-delay:-${(tohum(i)*3).toFixed(1)}s" points="0,0 5,-14 10,0 5,7" fill="#6fe0d6" opacity=".85"/><polygon points="7,2 11,-8 14,2" fill="#9ff0e8" opacity=".6"/></g>`); }
  p.push(`<ellipse cx="200" cy="120" rx="150" ry="60" fill="#6fe0d6" opacity=".04"/>`);
  p.push(`<rect x="0" y="160" width="400" height="20" fill="#0d1a26" opacity=".9"/>`);
  if (S.odaAcik) p.push(`<rect x="60" y="110" width="22" height="34" fill="#ffb24d" opacity=".35"/>`);
  $('sahne-svg').innerHTML = p.join('');
}

// ================================================================ 0.7 SAHNE: yeni bölgeler, ufuktaki gemiler, sis/dolu/sıcak, kart çizimleri
function camCiz(p, o) {
  const z = o.geceMi ? '#16211a' : (o.kis_ ? '#7d8a78' : '#5d7a4a');
  p.push(`<path d="M0 ${o.dz-14} q100 -30 200 -12 q110 16 200 -10 L400 180 L0 180z" fill="${z}"/>`);
  const yap = o.geceMi ? '#0f1912' : '#2f4a2c', gov = o.geceMi ? '#161210' : '#4a3626';
  [[40,o.dz+20,1.1],[100,o.dz+4,.8],[170,o.dz+26,1.3],[250,o.dz+6,.9],[320,o.dz+22,1.2],[372,o.dz+2,.75]].forEach(([x,y,s]) => {
    p.push(`<g transform="translate(${x},${y}) scale(${s}) rotate(-6)"><rect x="-2" y="-30" width="4" height="30" fill="${gov}"/><path d="M-20 -26 q20 -12 40 0 q-20 -4 -40 0z M-16 -38 q16 -12 32 0 q-16 -4 -32 0z M-12 -50 q12 -10 24 0z" fill="${yap}" stroke="${yap}" stroke-width="5" stroke-linejoin="round"/></g>`);
  });
  if (o.kis_) p.push(`<path d="M0 ${o.dz-14} q100 -30 200 -12 q110 16 200 -10 l0 6 q-90 22 -200 8 q-100 -16 -200 12z" fill="#eef3f7" opacity=".7"/>`);
}
function tuzlaCiz(p, o) {
  const kum = o.geceMi ? '#34302a' : '#d9cba8', tuz = o.geceMi ? '#5a5d66' : '#f6f4ee';
  p.push(`<path d="M0 ${o.dz+4} q140 -10 260 2 q90 8 140 0 L400 180 L0 180z" fill="${kum}"/>`);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.push(`<rect x="${30 + i * 86}" y="${o.dz + 20 + j * 22}" width="70" height="14" rx="2" fill="${(i + j) % 2 ? tuz : (o.geceMi ? '#3d4855' : '#cfe3ea')}" stroke="${o.geceMi ? '#2a2620' : '#b9a882'}" stroke-width="2"/>`);
  if (!o.geceMi && mevsimId() !== 'kis') for (let i = 0; i < 3; i++) p.push(`<g transform="translate(${300 + i * 22},${o.dz + 12 + (i % 2) * 4})"><line x1="0" y1="0" x2="0" y2="-12" stroke="#e86f7d" stroke-width="1.2"/><path d="M0 -12 q6 -6 2 -12 q-2 -3 -5 -1" stroke="#e86f7d" stroke-width="3" fill="none"/></g>`);
}
function tepeCiz(p, o) {
  const k1 = o.geceMi ? '#1a1c1a' : (o.kis_ ? '#8a9188' : '#7e8a5a'), k2 = o.geceMi ? '#222422' : (o.kis_ ? '#a3aaa0' : '#98a46c');
  p.push(`<path d="M0 180 L0 ${o.dz+10} q120 -70 200 -84 q90 10 200 78 L400 180z" fill="${k1}"/><path d="M90 180 q60 -70 110 -96 q50 20 90 96z" fill="${k2}"/>`);
  if (S.tepeAnten) p.push(`<line x1="200" y1="${o.dz-74}" x2="206" y2="${o.dz-130}" stroke="#3a3328" stroke-width="2"/><line x1="206" y1="${o.dz-130}" x2="186" y2="${o.dz-80}" stroke="#555" stroke-width=".8"/><line x1="206" y1="${o.dz-130}" x2="226" y2="${o.dz-80}" stroke="#555" stroke-width=".8"/>`);
  if (o.kis_) p.push(`<path d="M150 ${o.dz-60} q50 -30 100 -2 q-50 -10 -100 2z" fill="#eef3f7" opacity=".8"/>`);
  // rüzgârda eğilen otlar
  for (let i = 0; i < 9; i++) p.push(`<path class="${o.anim ? 'ot' : ''}" style="animation-delay:-${i * .4}s" d="M${110 + i * 22} ${o.dz - 30 + Math.abs(i - 4) * 9} q4 -8 10 -10" stroke="${o.geceMi ? '#2a3326' : '#c9c27a'}" stroke-width="1.4" fill="none"/>`);
}

// ufuktaki gemi + hava katmanları (sahneCiz'in sonunda çağrılır)
function ekSahne(p, o) {
  const h = o.h, ufuk = 108;
  if (S.gemiGecer && (h >= 16.5 || h < 1) && S.yer !== 'magara') {
    const hh = h < 1 ? h + 24 : h, x = -30 + ((hh - 16.5) / 8.5) * 460;
    const siyah = o.geceMi ? '#0b0f1a' : '#3d3a40';
    p.push(`<g transform="translate(${x.toFixed(0)},${ufuk - 1})"><path d="M-16 0 l32 0 l-4 5 l-24 0z" fill="${siyah}"/><rect x="-8" y="-6" width="12" height="6" fill="${siyah}"/><rect x="-1" y="-12" width="3" height="6" fill="${siyah}"/>${o.geceMi ? `<circle cx="-12" cy="-1" r="1.3" fill="#ffe08a"/><circle cx="12" cy="-1" r="1.3" fill="#9cff9c"/><circle cx="0" cy="-12" r="1.1" fill="#fff"/>` : `<path class="${o.anim ? 'duman' : ''}" d="M1 -13 q4 -6 -1 -10 q-4 -4 2 -8" stroke="#888" stroke-opacity=".5" stroke-width="2" fill="none"/>`}</g>`);
  }
  if (o.havaS === 'sis') for (let i = 0; i < 5; i++) p.push(`<rect class="${o.anim ? 'sis' : ''}" style="animation-delay:-${i * 3}s" x="-60" y="${40 + i * 26}" width="520" height="34" rx="17" fill="${o.geceMi ? '#5d6370' : '#e9edf0'}" opacity="${.22 + i * .05}"/>`);
  if (o.havaS === 'dolu') for (let i = 0; i < 50; i++) { const x = tohum(i + 600) * W, y = tohum(i + 700) * H; p.push(`<circle class="${o.anim ? 'dolu' : ''}" style="animation-delay:-${(tohum(i)*2).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.8" fill="#f2f6fa"/>`); }
  if (o.havaS === 'sicak' && !o.geceMi) p.push(`<rect y="${GUST}" width="${W}" height="${H - GUST}" fill="#ff9a3c" opacity=".12"/>`);
}

// ---------------------------------------------------------------- KART ÇİZİMLERİ (emoji yerine)
const KR_RENK = { gok:'#9fc6dc', deniz:'#3f7fa6', kum:'#e3cf9c', kaya:'#7a7066', yesil:'#6f9a4a', koyu:'#2b241b', ates:'#f08a3a', sari:'#ffd36b', beyaz:'#f6f1e6', kirmizi:'#c44034', kahve:'#7a5634' };
const KART_CIZIM = {
  lamba:  c=>`<rect x="14" y="16" width="20" height="16" rx="2" fill="${S.lamba.acik ? c.sari : '#9fb6c8'}" stroke="${c.koyu}" stroke-width="2"/><path d="M11 16 L24 6 L37 16z" fill="${c.koyu}"/><rect x="12" y="32" width="24" height="5" fill="${c.koyu}"/>${S.lamba.acik ? `<circle cx="24" cy="24" r="5" fill="#fff6c8"/>` : ''}`,
  ocak:   c=>`<path d="M8 40 L8 22 Q24 6 40 22 L40 40z" fill="${c.kaya}"/><path d="M14 40 L14 28 Q24 18 34 28 L34 40z" fill="${c.koyu}"/>${S.ates > 0 ? `<path d="M24 38 q-8 -6 -2 -14 q1 5 4 6 q2 -6 6 -8 q2 8 -2 16z" fill="${c.ates}"/>` : ''}`,
  yatak:  c=>`<rect x="6" y="24" width="36" height="10" rx="2" fill="${c.beyaz}" stroke="${c.kahve}" stroke-width="2"/><rect x="8" y="20" width="10" height="6" rx="3" fill="#fff"/><rect x="6" y="34" width="3" height="6" fill="${c.kahve}"/><rect x="39" y="34" width="3" height="6" fill="${c.kahve}"/>`,
  telsiz: c=>`<rect x="8" y="18" width="32" height="20" rx="3" fill="${c.kahve}"/><circle cx="17" cy="28" r="5" fill="${c.koyu}"/><rect x="26" y="23" width="10" height="3" fill="${c.beyaz}"/><rect x="26" y="29" width="10" height="3" fill="${c.beyaz}"/><line x1="34" y1="18" x2="40" y2="6" stroke="${c.koyu}" stroke-width="2"/><circle cx="12" cy="22" r="1.6" fill="${S.leyla && S.leyla.ulasti ? '#7cff7c' : S.telsiz ? c.sari : '#555'}"/>`,
  sahil:  c=>`<rect width="48" height="22" fill="${c.gok}"/><rect y="20" width="48" height="10" fill="${c.deniz}"/><path d="M0 30 q24 -6 48 2 L48 48 L0 48z" fill="${c.kum}"/><rect x="30" y="34" width="10" height="5" rx="1" fill="${c.kahve}"/><circle cx="12" cy="38" r="2" fill="${c.beyaz}"/>`,
  kayalar:c=>`<rect width="48" height="48" fill="${c.deniz}"/><path d="M4 44 q6 -22 18 -24 q12 4 14 24z" fill="${c.kaya}"/><path d="M26 44 q6 -14 14 -14 q6 4 6 14z" fill="#8f857a"/><ellipse cx="16" cy="34" rx="3" ry="2" fill="#1d2433"/><ellipse cx="22" cy="38" rx="3" ry="2" fill="#1d2433"/>`,
  deniz:  c=>`<rect width="48" height="48" fill="${c.deniz}"/><path d="M0 16 q6 -4 12 0 t12 0 t12 0 t12 0 M0 30 q6 -4 12 0 t12 0 t12 0 t12 0" stroke="#bfe0f2" stroke-width="2" fill="none"/><path d="M16 38 q8 -6 16 0 q-8 6 -16 0z M32 38 l5 -4 l0 8z" fill="#d7e4ea"/>`,
  agaclar:c=>`<rect width="48" height="48" fill="#cfe2b4"/><path d="M24 44 q-2 -10 2 -18" stroke="${c.kahve}" stroke-width="4" fill="none"/><ellipse cx="16" cy="18" rx="12" ry="7" fill="#6d8a4c"/><ellipse cx="30" cy="14" rx="12" ry="8" fill="#5f7a46"/><circle cx="20" cy="20" r="1.6" fill="#2d2a3a"/><circle cx="32" cy="16" r="1.6" fill="#2d2a3a"/>`,
  kaynak: c=>`<rect width="48" height="48" fill="#a6c48a"/><path d="M6 30 q18 -14 36 0 q-18 14 -36 0z" fill="${c.kaya}"/><ellipse cx="24" cy="32" rx="14" ry="6" fill="#7ab7d6"/><path d="M24 12 q-4 8 0 12 q4 -4 0 -12z" fill="#bfe0f2"/>`,
  ambar:  c=>`<rect width="48" height="48" fill="#3a3a44"/><rect x="6" y="20" width="16" height="16" fill="${c.kahve}" stroke="#4a3626" stroke-width="2"/><rect x="22" y="26" width="18" height="12" fill="#9a7444"/><path d="M0 40 q24 -4 48 0 L48 48 L0 48z" fill="#2f5f80" opacity=".8"/>`,
  kadirga:c=>`<rect width="48" height="48" fill="#5d9cc0"/><path d="M6 40 q18 4 36 0" stroke="${c.koyu}" stroke-width="3" fill="none"/><path d="M10 40 q2 -16 4 -20 M18 40 q1 -18 2 -24 M26 40 q0 -18 0 -24 M34 40 q-1 -16 -2 -20" stroke="${c.koyu}" stroke-width="2.5" fill="none"/>`,
  duvarlar:c=>`<rect width="48" height="48" fill="#22202a"/><path d="M12 36 l4 -16 l4 16z M26 38 l5 -22 l5 22z M18 40 l2 -8 l3 8z" fill="#9fd8ff" opacity=".85"/>`,
  kapi:   c=>`<rect width="48" height="48" fill="#3a3530"/><rect x="14" y="10" width="20" height="32" rx="3" fill="#514a44" stroke="#262220" stroke-width="2"/><circle cx="29" cy="28" r="2" fill="${c.sari}"/>`,
  oda:    c=>`<rect width="48" height="48" fill="#2a221a"/><rect x="8" y="30" width="32" height="4" fill="${c.kahve}"/><rect x="20" y="22" width="6" height="8" fill="${c.beyaz}"/><circle cx="23" cy="20" r="3" fill="${c.sari}" opacity=".8"/><rect x="30" y="10" width="10" height="12" fill="#c9b99a"/>`,
  tasyigini:c=>`<rect width="48" height="48" fill="${c.gok}"/><path d="M0 40 q24 -8 48 0 L48 48 L0 48z" fill="${c.kum}"/><ellipse cx="24" cy="38" rx="12" ry="4" fill="${c.kaya}"/><ellipse cx="24" cy="32" rx="9" ry="4" fill="#8f857a"/><ellipse cx="24" cy="26" rx="6" ry="3" fill="${c.kaya}"/><ellipse cx="24" cy="21" rx="4" ry="2.5" fill="#a39888"/>`,
  foklar: c=>`<rect width="48" height="48" fill="${c.deniz}"/><path d="M0 40 q24 -12 48 0 L48 48 L0 48z" fill="${c.kaya}"/><ellipse cx="22" cy="34" rx="12" ry="5" fill="#6f6a66"/><circle cx="33" cy="30" r="4.5" fill="#6f6a66"/><circle cx="35" cy="29" r=".9" fill="#111"/>`,
  kumes:  c=>`<rect width="48" height="48" fill="#cfe2b4"/><ellipse cx="22" cy="30" rx="11" ry="8" fill="#f2ead8"/><circle cx="32" cy="22" r="5" fill="#f2ead8"/><path d="M31 16 q2 -3 4 0" fill="${c.kirmizi}" stroke="${c.kirmizi}" stroke-width="2"/><path d="M37 22 l4 1 l-4 1z" fill="${c.sari}"/><circle cx="33" cy="21" r=".9" fill="#111"/>`,
  agil:   c=>`<rect width="48" height="48" fill="#cfe2b4"/><ellipse cx="22" cy="28" rx="12" ry="7" fill="#f4f1ea"/><path d="M32 24 l6 -4 l2 6 l-6 3z" fill="#f4f1ea"/><path d="M36 20 q-2 -6 -6 -7 M38 20 q0 -6 2 -8" stroke="#8a7a62" stroke-width="1.4" fill="none"/><rect x="14" y="34" width="2" height="7" fill="#8a7a62"/><rect x="27" y="34" width="2" height="7" fill="#8a7a62"/>`,
  keci:   c=>`<rect width="48" height="48" fill="#9aa1a8"/><path d="M0 44 l16 -18 l12 8 l20 -10 L48 48 L0 48z" fill="${c.kaya}"/><ellipse cx="24" cy="24" rx="9" ry="5" fill="#8a6a4a"/><path d="M31 21 l5 -3 l1 5z" fill="#8a6a4a"/><path d="M35 18 q-2 -5 -5 -6" stroke="#3a2a1e" stroke-width="1.3" fill="none"/>`,
  sandal: c=>`<rect width="48" height="48" fill="#3a3a44"/><path d="M6 30 q18 10 36 0 l-4 -4 l-28 0z" fill="${c.kahve}"/><path d="M14 26 l2 6 M24 26 l0 7 M34 26 l-2 6" stroke="#4a3626" stroke-width="1.5"/><circle cx="20" cy="32" r="2" fill="#1d2433"/>`,
  sandalk:c=>`<rect width="48" height="48" fill="${c.deniz}"/><path d="M6 28 q18 10 36 0 l-4 -4 l-28 0z" fill="#9a7444"/><line x1="10" y1="20" x2="30" y2="34" stroke="${c.kahve}" stroke-width="2"/><path d="M0 38 q6 -3 12 0 t12 0 t12 0 t12 0" stroke="#bfe0f2" stroke-width="1.5" fill="none"/>`,
  tuccar: c=>`<rect width="48" height="48" fill="${c.gok}"/><rect y="32" width="48" height="16" fill="${c.deniz}"/><path d="M8 32 l32 0 l-4 6 l-24 0z" fill="${c.kahve}"/><line x1="24" y1="32" x2="24" y2="8" stroke="${c.koyu}" stroke-width="2"/><path d="M25 10 q12 10 0 20z" fill="${c.beyaz}"/><path d="M23 12 q-10 8 0 18z" fill="#e8d6b0"/>`,
  camlar: c=>`<rect width="48" height="48" fill="#cfe2b4"/><rect x="22" y="22" width="4" height="22" fill="${c.kahve}"/><path d="M8 26 q16 -10 32 0z M12 18 q12 -9 24 0z M16 10 q8 -7 16 0z" fill="#2f4a2c" stroke="#2f4a2c" stroke-width="4" stroke-linejoin="round"/><circle cx="26" cy="32" r="1.8" fill="#e8a33a"/>`,
  kozalak:c=>`<rect width="48" height="48" fill="#bfae86"/><ellipse cx="22" cy="26" rx="8" ry="12" fill="#7a5634"/><path d="M15 20 l14 0 M14 26 l16 0 M15 32 l14 0 M22 14 l0 24" stroke="#4a3626" stroke-width="1.2"/><ellipse cx="36" cy="36" rx="2.5" ry="3.5" fill="#efe1c0"/>`,
  tavalar:c=>`<rect width="48" height="48" fill="#d9cba8"/><rect x="4" y="10" width="18" height="12" fill="#f6f4ee" stroke="#b9a882" stroke-width="1.5"/><rect x="26" y="10" width="18" height="12" fill="#cfe3ea" stroke="#b9a882" stroke-width="1.5"/><rect x="4" y="26" width="18" height="12" fill="#cfe3ea" stroke="#b9a882" stroke-width="1.5"/><rect x="26" y="26" width="18" height="12" fill="#f6f4ee" stroke="#b9a882" stroke-width="1.5"/>`,
  lagun:  c=>`<rect width="48" height="48" fill="#a8d0dc"/><line x1="24" y1="44" x2="24" y2="26" stroke="#e86f7d" stroke-width="1.5"/><path d="M24 26 q10 -8 4 -16 q-3 -3 -7 0" stroke="#e86f7d" stroke-width="4" fill="none"/><ellipse cx="22" cy="26" rx="7" ry="4" fill="#f08d9a"/>`,
  zirve:  c=>`<rect width="48" height="48" fill="${c.gok}"/><path d="M0 48 L24 12 L48 48z" fill="#7e8a5a"/><path d="M18 21 L24 12 L30 21 q-6 3 -12 0z" fill="#eef3f7"/>${S.tepeAnten ? `<line x1="24" y1="12" x2="26" y2="2" stroke="${c.koyu}" stroke-width="1.5"/>` : ''}`,
  kusgozlem:c=>`<rect width="48" height="48" fill="${c.gok}"/><path d="M8 20 q5 -5 10 0 q5 -5 10 0 M24 12 q3 -3 6 0 q3 -3 6 0 M30 28 q3 -3 6 0 q3 -3 6 0" stroke="${c.koyu}" stroke-width="1.8" fill="none"/><path d="M0 48 L10 34 L30 38 L48 30 L48 48z" fill="${c.kaya}"/>`,
};
function kartResim(id) {
  const f = KART_CIZIM[id];
  if (!f) return null;
  try { return `<svg viewBox="0 0 48 48" class="kart-svg">${f(KR_RENK)}</svg>`; } catch (e) { return null; }
}

// ================================================================ 0.9 GRAFİK 2.0: doku, ışık, uzak adalar, yansımalar, mevsim renkleri, karlı tepeler, insanlar
const GUST = -46; // gökyüzü yukarı uzatıldı
const hex2 = (h) => [1,3,5].map(i => parseInt(h.substr(i, 2), 16) / 255);

function grafikDefs(g, geceMi, kapali) {
  const ms = mevsimId(), h = g.h;
  const bul = kapali ? (geceMi ? '#2b3242' : '#6e7882') : (geceMi ? '#2c3654' : (h < 7.5 || h > 17 ? karis('#ffffff', '#ffb27a', .45) : '#ffffff'));
  const [br, bg, bb] = hex2(bul);
  const mevsimMat = { ilkbahar:'1.05 0 0 0 0  0 1.12 0 0 0  0 0 1 0 0  0 0 0 1 0', yaz:'1.1 0 0 0 .02  0 1.03 0 0 .01  0 0 .9 0 0  0 0 0 1 0', sonbahar:'1.02 .22 0 0 .02  .12 .82 0 0 0  0 .05 .72 0 0  0 0 0 1 0', kis:'.86 .1 .04 0 .03  .07 .86 .07 0 .03  .07 .1 .9 0 .06  0 0 0 1 0' }[ms];
  const kar = ms === 'kis';
  return `<defs>
    <filter id="bulutF" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="${br} 0 0 0 0  0 ${bg} 0 0 0  0 0 ${bb} 0 0  0 0 0 1 0"/></filter>
    <filter id="mevsimF" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${mevsimMat}" result="renk"/>${kar ? `<feOffset in="SourceAlpha" dy="2.6" result="asagi"/><feComposite in="SourceAlpha" in2="asagi" operator="out" result="kenar"/><feFlood flood-color="${geceMi ? '#aab4c8' : '#ffffff'}" result="beyaz"/><feComposite in="beyaz" in2="kenar" operator="in" result="kar"/><feMerge><feMergeNode in="renk"/><feMergeNode in="kar"/></feMerge>` : ''}</filter>
    <pattern id="dokuP" width="128" height="128" patternUnits="userSpaceOnUse"><image href="${VARLIK.doku}" width="128" height="128"/></pattern>
    <radialGradient id="vinyet" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${geceMi ? .5 : .28}"/></radialGradient>
    <radialGradient id="gunesHale" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d0" stop-opacity=".75"/><stop offset=".35" stop-color="#ffe3a0" stop-opacity=".25"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    <linearGradient id="pus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.alt}" stop-opacity="0"/><stop offset="1" stop-color="${g.alt}" stop-opacity=".85"/></linearGradient>
    <linearGradient id="yansima" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${geceMi ? '#dfe6ff' : '#fff1c4'}" stop-opacity=".75"/><stop offset="1" stop-color="${geceMi ? '#dfe6ff' : '#fff1c4'}" stop-opacity="0"/></linearGradient>
    <mask id="adaM1" maskContentUnits="userSpaceOnUse"><image href="${VARLIK.ada_uzak}" x="-60" y="62" width="520" height="69" preserveAspectRatio="none"/></mask>
    <mask id="adaM2" maskContentUnits="userSpaceOnUse"><image href="${VARLIK.ada_yakin}" x="-120" y="70" width="560" height="44" preserveAspectRatio="none"/></mask>
  </defs>`;
}

// güneş ışınları, sprite bulutlar, uzak adalar (deniz çizilmeden önce)
function grafikUzak(p, o) {
  const { g, geceMi, kapali, anim, havaS } = o, h = g.h;
  if (h >= 5.5 && h <= 19.5 && !kapali) {
    const t = (h - 5.5) / 14, x = 30 + t * 340, y = 118 - Math.sin(t * Math.PI) * 66, alcak = y > 80;
    p.push(`<circle cx="${x}" cy="${y}" r="${alcak ? 70 : 52}" fill="url(#gunesHale)"/>`);
    p.push(`<g class="${anim ? 'isinlar' : ''}" style="transform-origin:${x}px ${y}px" opacity="${alcak ? .2 : .07}">${Array.from({ length:12 }, (_, i) => `<polygon points="${x},${y} ${x + Math.cos(i * .5236) * 140},${y + Math.sin(i * .5236) * 140} ${x + Math.cos(i * .5236 + .08) * 140},${y + Math.sin(i * .5236 + .08) * 140}" fill="#fff4c8"/>`).join('')}</g>`);
  }
  // resim bulutlar (eski elips bulutların üstüne yumuşak katman)
  const n = { acik:2, bulutlu:5, yagmur:6, firtina:7, sis:3, dolu:6, sicak:1 }[havaS] ?? 2;
  for (let i = 0; i < n; i++) {
    const x = tohum(i + 140) * 460 - 60, y = GUST + 6 + tohum(i + 150) * 70, s = .5 + tohum(i + 160) * .6;
    p.push(`<g class="${anim ? 'bulut' : ''}" style="animation-duration:${(90 + tohum(i) * 80).toFixed(0)}s;animation-delay:-${(tohum(i + 9) * 90).toFixed(0)}s"><image href="${VARLIK.bulut}" x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(160 * s).toFixed(0)}" height="${(70 * s).toFixed(0)}" filter="url(#bulutF)" opacity="${kapali ? .95 : .85}"/></g>`);
  }
  if (S.yer === 'magara') return;
  // uzak adalar: atmosfer perspektifi
  const uzak = karis(g.alt, geceMi ? '#1a2238' : '#7f93a8', geceMi ? .6 : .45), yakin = karis(g.alt, geceMi ? '#121a2c' : '#5d7088', geceMi ? .7 : .6);
  p.push(`<rect x="-60" y="60" width="520" height="49" fill="${uzak}" mask="url(#adaM1)" opacity="${havaS === 'sis' ? .25 : .85}"/>`);
  p.push(`<rect x="-120" y="68" width="560" height="41" fill="${yakin}" mask="url(#adaM2)" opacity="${havaS === 'sis' ? .3 : .9}"/>`);
  p.push(`<rect x="0" y="86" width="400" height="23" fill="url(#pus)" opacity=".7"/>`);
}

// denizde ışık yansıması, pırıltılar ve yakamoz
function grafikDeniz(p, o) {
  const { g, geceMi, kapali, anim, ufuk } = o, h = g.h;
  let kx = null;
  if (!kapali) {
    if (h >= 5.5 && h <= 19.5) kx = 30 + (h - 5.5) / 14 * 340;
    else { const hh = h < 6 ? h + 24 : h; kx = 40 + (hh - 19.5) / 10.5 * 320; }
  }
  if (kx !== null) {
    p.push(`<g class="${anim ? 'parilti' : ''}">${Array.from({ length:14 }, (_, i) => { const y = ufuk + 2 + i * 5, w = 6 + i * 3 + tohum(i + 500) * 8; return `<rect x="${(kx - w / 2 + (tohum(i + 520) - .5) * i * 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="1.4" rx=".7" fill="url(#yansima)" opacity="${(1 - i / 15).toFixed(2)}"/>`; }).join('')}</g>`);
  }
  if (!geceMi && !kapali) for (let i = 0; i < 26; i++) { const x = tohum(i + 600) * 400, y = ufuk + 4 + tohum(i + 640) * 70; p.push(`<rect class="${anim ? 'pirilti' : ''}" style="animation-delay:-${(tohum(i + 3) * 3).toFixed(2)}s" x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(3 + tohum(i) * 5).toFixed(1)}" height=".9" fill="#fff" opacity=".6"/>`); }
  const ms = mevsimId();
  if (geceMi && (ms === 'yaz' || ms === 'ilkbahar') && !kapali) for (let i = 0; i < 40; i++) { const x = tohum(i + 700) * 400, y = ufuk + 10 + tohum(i + 740) * 60; p.push(`<circle class="${anim ? 'yakamoz' : ''}" style="animation-delay:-${(tohum(i + 5) * 4).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(.6 + tohum(i) * .9).toFixed(2)}" fill="#7ff6ff"/>`); }
}

// ön plana mevsim/kar filtresi; sonunda renk derecelendirme, doku ve vinyet
function grafikSon(p, o) {
  const h = o.g.h;
  let renk = null, op = 0;
  if (h >= 5 && h < 8) { renk = '#ff9a6a'; op = .22 * (1 - Math.abs(h - 6.5) / 1.5); }
  else if (h >= 16 && h < 20) { renk = '#ff8a3c'; op = .3 * (1 - Math.abs(h - 18.5) / 2.5); }
  else if (h >= 20 || h < 5) { renk = '#1a2a6a'; op = .25; }
  if (renk && op > 0) p.push(`<rect x="0" y="${GUST}" width="${W}" height="${H - GUST}" fill="${renk}" opacity="${op.toFixed(2)}" style="mix-blend-mode:soft-light"/>`);
  if (AYAR.doku !== false) p.push(`<rect x="0" y="${GUST}" width="${W}" height="${H - GUST}" fill="url(#dokuP)" opacity=".22" style="mix-blend-mode:overlay"/>`);
  p.push(`<rect x="0" y="${GUST}" width="${W}" height="${H - GUST}" fill="url(#vinyet)"/>`);
  // oyun arka planını gökyüzüne uydur
  const kok = document.documentElement.style;
  kok.setProperty('--gok1', karis(o.g.ust, '#0a1424', .55));
  kok.setProperty('--gok2', karis(o.g.alt, '#0a1424', .78));
}

// ---------------------------------------------------------------- sahnede insanlar, köy, iskele, tekne
const INSAN_RENK = { hasan:'#2f5d8a', rifat:'#7a5634', nermin:'#b84a5a', selim:'#4a5a3a', lutfi:'#e8e4d8', kostas:'#1d3c5a', ayla:'#8a4a9a', mestan:'#6a6a5a', kerem:'#3a5a7a', es:'#a05a7a', yakin:'#d98a3a' };
function insanCiz(p, o, x, y, renk, i, olcek = 1) {
  const yuz = o.geceMi ? '#2a2420' : '#e0b08a';
  p.push(`<g class="${o.anim ? 'yuru' : ''}" style="animation-duration:${(14 + tohum(i) * 12).toFixed(0)}s;animation-delay:-${(tohum(i + 1) * 14).toFixed(0)}s"><g transform="translate(${x},${y}) scale(${olcek})"><circle cx="0" cy="-15" r="2.6" fill="${yuz}"/><path d="M-3 -12 L3 -12 L3.5 -4 L-3.5 -4z" fill="${o.geceMi ? karis(renk, '#0a0a12', .6) : renk}"/><g class="${o.anim ? 'adim' : ''}"><line x1="-1.5" y1="-4" x2="-2" y2="0" stroke="${o.geceMi ? '#111' : '#3a3028'}" stroke-width="1.4"/><line x1="1.5" y1="-4" x2="2" y2="0" stroke="${o.geceMi ? '#111' : '#3a3028'}" stroke-width="1.4"/></g></g></g>`);
}
function halkSahne(p, o) {
  if (!S.ev) return;
  const kisiler = [];
  for (const id in (S.sakin || {})) kisiler.push(id);
  if (S.kerem && S.kerem.durum === 'iyi') kisiler.push('kerem');
  if (S.aile && S.aile.geldi) kisiler.push('es', 'yakin');
  if (S.yannis && S.yannis.asama >= 4) kisiler.push('kostas');
  const yerler = { fener:[150, 360], koy:[110, 300], koyk:[40, 360], zeytin:[60, 300] };
  if (!yerler[S.yer] || o.geceMi && S.yer !== 'fener') return;
  const [a, b] = yerler[S.yer];
  kisiler.forEach((id, i) => {
    if (S.yer !== 'fener' && tohum(i * 3 + S.gun * 7) < .2) return;
    if (S.yer === 'fener' && o.geceMi && id !== 'es' && id !== 'yakin') return;
    const x = a + tohum(i * 7 + 3) * (b - a), y = o.dz + (S.yer === 'koy' ? 22 : S.yer === 'fener' ? -6 : 4) + tohum(i + 30) * 6;
    insanCiz(p, o, x.toFixed(0), y.toFixed(0), INSAN_RENK[id] || '#556', i, id === 'yakin' ? .72 : 1);
  });
}
function koyDetay(p, o) {
  const koyu = o.geceMi;
  if (S.yer === 'koy') {
    if (projeBitti('dalgakiran')) p.push(`<path d="M300 ${o.dz + 4} q50 -6 100 -2 l0 6 q-50 -4 -100 2z" fill="${koyu ? '#2a2a30' : '#8a8274'}"/>`);
    if (projeBitti('iskele')) { p.push(`<rect x="150" y="${o.dz + 10}" width="90" height="4" fill="${koyu ? '#2a2018' : '#8a6a44'}"/>`); for (let i = 0; i < 6; i++) p.push(`<rect x="${152 + i * 17}" y="${o.dz + 14}" width="3" height="14" fill="${koyu ? '#1e1812' : '#5a4632'}"/>`); }
    if (projeBitti('yelkenli')) p.push(`<g transform="translate(212,${o.dz + 18})"><g class="${o.anim ? 'salin' : ''}"><path d="M-22 0 l44 0 l-6 7 l-32 0z" fill="${koyu ? '#3a2a20' : '#f4efe4'}" stroke="${koyu ? '#111' : '#2f5d8a'}" stroke-width="1"/><line x1="0" y1="0" x2="0" y2="-42" stroke="${koyu ? '#222' : '#5a4632'}" stroke-width="1.6"/><path d="M1 -40 q16 18 0 36z" fill="${koyu ? '#4a4a55' : '#fffaf0'}"/><path d="M-1 -34 q-12 14 0 30z" fill="${koyu ? '#3a3a45' : '#efe5d0'}"/></g></g>`);
  }
  if (S.yer === 'koyk') {
    const evler = [['koyev2', 60, -4, 40, 30], ['koyev1', 120, -12, 46, 36], ['kahvehane', 190, -2, 38, 28], ['koyev3', 300, -8, 44, 32]];
    for (const [id, x, dy, w, h] of evler) {
      const y = o.dz + dy;
      if (projeBitti(id)) {
        p.push(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${koyu ? '#6a675f' : '#fbf8f0'}"/><path d="M${x - 3} ${y - h} L${x + w / 2} ${y - h - 13} L${x + w + 3} ${y - h}z" fill="${koyu ? '#5a2620' : '#c0492f'}"/><rect x="${x + 5}" y="${y - h + 8}" width="8" height="8" fill="${koyu ? '#ffc76a' : '#4a8ab0'}"/><rect x="${x + w / 2 - 5}" y="${y - 14}" width="10" height="14" fill="${koyu ? '#2a1d14' : '#2f6f8f'}"/><circle cx="${x + w - 6}" cy="${y - 3}" r="3" fill="${koyu ? '#2a3a20' : '#d94a6a'}"/>`);
        if (id === 'kahvehane') p.push(`<rect x="${x + 4}" y="${y - h - 4}" width="30" height="7" fill="${koyu ? '#3a2a1a' : '#7a5634'}"/><text x="${x + 19}" y="${y - h + 1.6}" font-size="5" text-anchor="middle" fill="#fff1c4" font-family="serif">KAHVE</text>`);
      } else p.push(`<rect x="${x + 5}" y="${y - h + 8}" width="8" height="8" fill="${koyu ? '#0b0b0f' : '#4a3a2a'}"/><path d="M${x + 5} ${y - h + 8} l8 8 M${x + 13} ${y - h + 8} l-8 8" stroke="${koyu ? '#222' : '#8a6a44'}" stroke-width="1"/><path d="M${x + w - 10} ${y - h + 4} l4 7 l-3 6" stroke="${koyu ? '#111' : '#6a5a4a'}" stroke-width=".8" fill="none"/>`);
    }
    if (projeBitti('okul')) p.push(`<g transform="translate(352,${o.dz - 6})"><rect x="-22" y="-26" width="44" height="26" fill="${koyu ? '#6a675f' : '#f4e8d0'}"/><path d="M-25 -26 L0 -40 L25 -26z" fill="${koyu ? '#5a2620' : '#b8442e'}"/><rect x="-4" y="-12" width="8" height="12" fill="#2f5d8a"/><line x1="16" y1="-40" x2="16" y2="-56" stroke="#555" stroke-width="1"/><rect x="16" y="-56" width="10" height="6" fill="#d22"/></g>`);
  }
}
const _ekSahne2 = ekSahne;
ekSahne = function (p, o) { koyDetay(p, o); _ekSahne2(p, o); halkSahne(p, o); };

document.documentElement.style.setProperty('--doku-url', `url(${VARLIK.doku})`);

// ================================================================ 1.0 GERÇEK ZAMANLI 3B SAHNE (three.js)
// Bütün ekranın arkasında canlı bir ada: gökyüzü, yansımalı deniz, gündüz/gece, mevsim, hava, fener huzmesi, ev, köy, kamera geçişleri.
const UC = { hazir:false, hata:false };
const UC_OLCEK = 0.6;
const ucXZ = (mx, my) => [(mx - 210) * UC_OLCEK, (my - 135) * UC_OLCEK];
const UC_YER = {
  fener:[300,62], koy:[210,140], zeytin:[120,82], burun:[362,128], gemi:[118,182], koyk:[42,48], resif:[238,200], adacik:[262,244], magara:[318,196], cam:[200,56], tuzla:[52,140], tepe:[352,38],
};
// --- küçük gürültü
function ucHash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function ucNoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; const a = ucHash(ix, iy), b = ucHash(ix + 1, iy), c = ucHash(ix, iy + 1), d = ucHash(ix + 1, iy + 1); const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
function ucFbm(x, y) { let v = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { v += a * ucNoise(x * f, y * f); f *= 2.03; a *= .5; } return v; }
const ucBump = (x, z, cx, cz, r, h) => { const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r); return h * Math.exp(-d2); };
// --- adanın yükseklik haritası
function ucYukseklik(x, z) {
  const ex = x / 118, ez = z / 84;
  let d = Math.sqrt(ex * ex + ez * ez);
  d += (ucFbm(x * .03 + 7, z * .03 + 3) - .5) * .55;
  let h = (1 - d) * 9;
  if (h < 0) h = h * 2.2;
  const P = (k) => ucXZ(...UC_YER[k]);
  const [tx, tz] = P('tepe'), [fx, fz] = P('fener'), [bx, bz] = P('burun'), [cx, cz] = P('cam'), [zx, zz] = P('zeytin'), [kx, kz] = P('koyk'), [ox, oz] = P('koy'), [gx, gz] = P('gemi'), [ux, uz] = P('tuzla'), [rx, rz] = P('resif'), [ax, az] = P('adacik'), [mx, mz] = P('magara');
  h += ucBump(x, z, tx, tz, 22, 16) + ucBump(x, z, fx, fz, 16, 8) + ucBump(x, z, bx, bz, 14, 7) + ucBump(x, z, cx, cz, 24, 6) + ucBump(x, z, zx, zz, 22, 3) + ucBump(x, z, kx, kz, 20, 3) + ucBump(x, z, mx, mz, 12, 7);
  h -= ucBump(x, z, ox, oz + 8, 24, 9) + ucBump(x, z, gx, gz + 4, 16, 4) + ucBump(x, z, ux, uz, 14, 4.2) + ucBump(x, z, rx, rz, 16, 6);
  // kum dilimi adacığı
  h = Math.max(h, ucBump(x, z, ax, az, 9, 3.2) - .6);
  // resif: sığ kayalar
  h = Math.max(h, ucBump(x, z, rx, rz, 18, .2) - .45 + (ucNoise(x * .4, z * .4) - .5) * .9 * Math.exp(-(((x - rx) ** 2 + (z - rz) ** 2) / 300)));
  h += (ucFbm(x * .12, z * .12) - .5) * 2.2 * Math.min(1, Math.max(0, h / 4));
  return h;
}
const ucZemin = (x, z) => Math.max(.2, ucYukseklik(x, z));

// --- deniz normal haritası (döşenebilir)
function ucSuNormal() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n);
  const h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0, a = 1;
    for (let o = 0; o < 5; o++) { const f = 4 << o; v += a * (Math.sin((x / n) * Math.PI * 2 * f + ucHash(o, 1) * 6.28) * Math.cos((y / n) * Math.PI * 2 * (f * .7 | 0 || 1) + ucHash(o, 2) * 6.28) + Math.sin(((x + y) / n) * Math.PI * 2 * (f / 2 | 0 || 1) + o)); a *= .55; }
    h[y * n + x] = v;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = h[y * n + ((x + 1) % n)] - h[y * n + ((x - 1 + n) % n)], dy = h[((y + 1) % n) * n + x] - h[((y - 1 + n) % n) * n + x];
    const nx = -dx * .35, ny = -dy * .35, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * n + x) * 4;
    img.data[i] = (nx / l * .5 + .5) * 255; img.data[i + 1] = (ny / l * .5 + .5) * 255; img.data[i + 2] = (nz / l * .5 + .5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------------------------------------------------------------- kurulum
function ucKur() {
  if (UC.hazir || UC.hata || AYAR.grafik === '2d' || typeof THREE === 'undefined') return false;
  try {
    const kanvas = document.createElement('canvas'); kanvas.id = 'uc-kanvas';
    document.body.prepend(kanvas);
    const r = new THREE.WebGLRenderer({ canvas:kanvas, antialias: AYAR.grafik !== 'dusuk', powerPreference:'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, AYAR.grafik === 'dusuk' ? 1 : 1.75));
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1;
    r.outputColorSpace = THREE.SRGBColorSpace;
    const sahne = new THREE.Scene();
    sahne.fog = new THREE.FogExp2(0xbfd6e6, .0016);
    const kam = new THREE.PerspectiveCamera(62, 1, .5, 4000);
    Object.assign(UC, { r, sahne, kam, kanvas, t0:performance.now(), saat:12, hedefSaat:12, kamPos:new THREE.Vector3(160, 60, 160), kamHedef:new THREE.Vector3(0, 4, 0), istPos:new THREE.Vector3(160, 60, 160), istHedef:new THREE.Vector3(0, 4, 0), anahtar:'', mevsim:'' });

    // gökyüzü
    const gokMat = new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
      uniforms:{ ust:{ value:new THREE.Color() }, alt:{ value:new THREE.Color() }, gunesYon:{ value:new THREE.Vector3(0, 1, 0) }, gunesRenk:{ value:new THREE.Color(1, .9, .7) }, gunesGuc:{ value:1 }, kapali:{ value:0 } },
      vertexShader:'varying vec3 vY; void main(){ vY = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:'uniform vec3 ust; uniform vec3 alt; uniform vec3 gunesYon; uniform vec3 gunesRenk; uniform float gunesGuc; uniform float kapali; varying vec3 vY; void main(){ float y = vY.y; vec3 c = mix(alt, ust, pow(clamp(y, 0.0, 1.0), 0.55)); if (y < 0.0) c = alt * (1.0 + y * 0.6); float d = clamp(dot(normalize(vY), normalize(gunesYon)), 0.0001, 1.0); c += gunesRenk * (pow(d, 900.0) * 3.0 * (1.0 - kapali) + pow(d, 12.0) * 0.45 + pow(d, 3.0) * 0.12) * gunesGuc; gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n #include <colorspace_fragment>\n }' });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), gokMat); sahne.add(sky); UC.sky = sky; UC.gokMat = gokMat;
    // yıldızlar
    const yg = new THREE.BufferGeometry(), yp = [];
    for (let i = 0; i < 1800; i++) { const u = Math.random() * Math.PI * 2, v = Math.acos(Math.random() * .95), R = 1500; yp.push(R * Math.sin(v) * Math.cos(u), R * Math.cos(v), R * Math.sin(v) * Math.sin(u)); }
    yg.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3));
    UC.yildiz = new THREE.Points(yg, new THREE.PointsMaterial({ color:0xffffff, size:2.2, sizeAttenuation:false, transparent:true, opacity:0, fog:false, depthWrite:false }));
    sahne.add(UC.yildiz);
    UC.ay = new THREE.Mesh(new THREE.SphereGeometry(22, 24, 16), new THREE.MeshBasicMaterial({ color:0xeef2ff, fog:false }));
    sahne.add(UC.ay);
    // ışıklar
    UC.gunes = new THREE.DirectionalLight(0xffffff, 2.2); UC.gunes.position.set(100, 120, 50); sahne.add(UC.gunes); sahne.add(UC.gunes.target);
    UC.hemi = new THREE.HemisphereLight(0xcfe6ff, 0x5a4a3a, .9); sahne.add(UC.hemi);
    // deniz
    const suGeo = new THREE.PlaneGeometry(6000, 6000);
    if (AYAR.grafik !== 'dusuk') {
      UC.su = new Water(suGeo, { textureWidth:512, textureHeight:512, waterNormals:ucSuNormal(), sunDirection:new THREE.Vector3(), sunColor:0xffffff, waterColor:0x0f4a66, distortionScale:2.4, fog:true });
      UC.su.material.uniforms.size.value = 2.2;
    } else {
      UC.su = new THREE.Mesh(suGeo, new THREE.MeshStandardMaterial({ color:0x1d5b7a, roughness:.25, metalness:.1, normalMap:ucSuNormal(), normalScale:new THREE.Vector2(.6, .6) }));
      UC.su.material.normalMap.repeat.set(160, 160);
    }
    UC.su.rotation.x = -Math.PI / 2; sahne.add(UC.su);
    ucAdaKur(); ucNesneler(); ucHava(); ucKuslar();
    // 1.1: yumuşak gölgeler ve parlama (yalnız tam 3B)
    UC.tam = AYAR.grafik !== 'dusuk';
    if (UC.tam) {
      r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
      const g = UC.gunes; g.castShadow = true; g.shadow.mapSize.set(2048, 2048);
      Object.assign(g.shadow.camera, { left:-175, right:175, top:140, bottom:-140, near:10, far:900 });
      g.shadow.bias = -0.0006; g.shadow.normalBias = .6; g.shadow.radius = 3; g.shadow.camera.updateProjectionMatrix();
      ucGolge();
      if (typeof EffectComposer !== 'undefined') {
        const kp = new EffectComposer(r);
        kp.addPass(new RenderPass(sahne, kam));
        UC.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .45, .55, .82);
        kp.addPass(UC.bloom); kp.addPass(new OutputPass());
        UC.kp = kp;
      }
    }
    window.addEventListener('resize', ucBoyut); ucBoyut();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) UC.t0 = performance.now(); });
    UC.hazir = true;
    document.body.classList.add('uc-aktif');
    requestAnimationFrame(ucDongu);
    return true;
  } catch (e) { console.warn('3B sahne kurulamadı', e); UC.hata = true; const k = $('uc-kanvas'); if (k) k.remove(); document.body.classList.remove('uc-aktif'); return false; }
}
function ucBoyut() {
  if (!UC.r) return;
  const w = window.innerWidth, h = window.innerHeight;
  UC.r.setSize(w, h, false);
  if (UC.kp) { UC.kp.setPixelRatio(UC.r.getPixelRatio()); UC.kp.setSize(w, h); UC.bloom.setSize(Math.round(w * .5), Math.round(h * .5)); }
  UC.kam.aspect = w / h;
  // nesneyi ekranın üst kısmına yerleştir: sanal görüntünün alt yarısını kırp
  const sh = ($('sahne') && $('sahne').offsetHeight) || 250; const ust = (S && !S.bitti && $('giris').classList.contains('gizli')) ? Math.min(.3, sh * .5 / h) : .42;
  // 1.1: bozulmasız kırpma (en ve boy aynı oranda); oyunda konu sağa kayar, başlık solda kalır
  const oyunda = S && !S.bitti && $('giris').classList.contains('gizli');
  const k = oyunda ? 1.3 : 1.15, dx = oyunda ? .14 : 0;
  const W = w * k, H = h * k; UC.kam.setViewOffset(W, H, (W - w) / 2 - w * dx, H / 2 - h * ust, w, h);
  UC.kam.updateProjectionMatrix();
}

// ---------------------------------------------------------------- ada ve renkleri
const UC_RENK = typeof THREE === 'undefined' ? {} : {
  kum:new THREE.Color(0xe6d4a2), islakKum:new THREE.Color(0xb9a77a), kaya:new THREE.Color(0x8b8378), kaya2:new THREE.Color(0x6e675f), kar:new THREE.Color(0xf4f6f8),
  cimen:{ ilkbahar:new THREE.Color(0x6fa84a), yaz:new THREE.Color(0x9ea85a), sonbahar:new THREE.Color(0xa8954a), kis:new THREE.Color(0x7f8a6e) },
  cimen2:{ ilkbahar:new THREE.Color(0x4f8a3c), yaz:new THREE.Color(0x7e8a44), sonbahar:new THREE.Color(0x8a6a34), kis:new THREE.Color(0x66705c) },
};
function ucAdaKur() {
  const geo = new THREE.PlaneGeometry(300, 220, 170, 124); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ucYukseklik(p.getX(i), p.getZ(i)));
  const g2 = geo.toNonIndexed(); g2.computeVertexNormals();
  g2.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g2.attributes.position.count * 3), 3));
  UC.ada = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:.95, metalness:0 }));
  UC.sahne.add(UC.ada);
  ucAdaRenk();
}
function ucAdaRenk() {
  const ms = S ? mevsimId() : 'yaz'; if (UC.mevsim === ms) return; UC.mevsim = ms;
  const g = UC.ada.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, tmp = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, x = p.getX(i), z = p.getZ(i), dik = n.getY(i);
    let col;
    if (y < .15) col = UC_RENK.islakKum;
    else if (y < 1.1) col = UC_RENK.kum;
    else if (dik < .72 || y > 17) col = ucNoise(x * .3, z * .3) > .5 ? UC_RENK.kaya : UC_RENK.kaya2;
    else col = tmp.copy(UC_RENK.cimen[ms]).lerp(UC_RENK.cimen2[ms], ucNoise(x * .15, z * .15));
    if (ms === 'kis' && y > 7 && dik > .7) col = tmp.copy(col).lerp(UC_RENK.kar, Math.min(1, (y - 7) / 5));
    const v = .92 + ucHash(x, z) * .16;
    for (let k = 0; k < 3; k++) c.setXYZ(i + k, col.r * v, col.g * v, col.b * v);
  }
  c.needsUpdate = true;
  if (UC.agaclar) UC.agaclar.forEach(a => a.material.color.copy(UC_RENK.cimen2[ms]).multiplyScalar(ms === 'sonbahar' ? 1.1 : .9));
}

// ---------------------------------------------------------------- nesneler
const ucMat = (renk, ek = {}) => new THREE.MeshStandardMaterial(Object.assign({ color:renk, roughness:.85, flatShading:true }, ek));
function ucKoy(obj, mx, my, dy = 0) { const [x, z] = ucXZ(mx, my); obj.position.set(x, ucZemin(x, z) + dy, z); UC.sahne.add(obj); return obj; }
function ucNesneler() {
  const S3 = UC.sahne;
  // --- fener kulesi
  const fener = new THREE.Group();
  const govdeH = 20;
  for (let i = 0; i < 5; i++) { const r1 = 2.6 - i * .22, r2 = 2.6 - (i + 1) * .22; const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, govdeH / 5, 20), ucMat(i % 2 ? 0xc44034 : 0xf3efe6, { roughness:.6, flatShading:false })); m.position.y = govdeH / 5 * (i + .5); fener.add(m); }
  const balkon = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .4, 20), ucMat(0x2b2b33)); balkon.position.y = govdeH + .2; fener.add(balkon);
  const kafes = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.4, 12, 1, true), new THREE.MeshStandardMaterial({ color:0xfff2c0, emissive:0xffd27a, emissiveIntensity:0, transparent:true, opacity:.55, side:THREE.DoubleSide })); kafes.position.y = govdeH + 1.6; fener.add(kafes); UC.fenerCam = kafes;
  const cati = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.8, 12), ucMat(0x2b2b33, { flatShading:false, metalness:.4, roughness:.4 })); cati.position.y = govdeH + 3.7; fener.add(cati);
  const lamba = new THREE.PointLight(0xffd27a, 0, 140, 1.6); lamba.position.y = govdeH + 1.6; fener.add(lamba); UC.fenerIsik = lamba;
  // huzme
  const huzmeMat = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, uniforms:{ guc:{ value:0 }, renk:{ value:new THREE.Color(1, .9, .62) } },
    vertexShader:'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader:'uniform float guc; uniform vec3 renk; varying float vY; void main(){ float t = clamp((vY + 70.0) / 140.0, 0.0, 1.0); gl_FragColor = vec4(renk, guc * t * t * 0.55); }' });
  const huzme = new THREE.Group(); huzme.position.y = govdeH + 1.6;
  for (const yon of [1, -1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(9, 140, 24, 1, true), huzmeMat); c.rotation.z = yon * Math.PI / 2; c.position.x = yon * 70; huzme.add(c); }
  fener.add(huzme); UC.huzme = huzme; UC.huzmeMat = huzmeMat;
  ucKoy(fener, ...UC_YER.fener, -.3); UC.fener = fener;
  // --- bekçi evi (seviyeye göre yeniden kurulur)
  UC.ev = new THREE.Group(); ucKoy(UC.ev, UC_YER.fener[0] - 14, UC_YER.fener[1] + 9, -.2);
  // --- zeytin ağaçları
  const zGovde = new THREE.CylinderGeometry(.25, .4, 2.2, 5), zTac = new THREE.IcosahedronGeometry(1.8, 0);
  const zg = [], zt = [];
  const ag = (mx, my, n, yar, tip) => { const [cx, cz] = ucXZ(mx, my); for (let i = 0; i < n; i++) { const a = ucHash(i, mx) * Math.PI * 2, d = Math.sqrt(ucHash(mx, i)) * yar, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, y = ucYukseklik(x, z); if (y < 1.2) continue; (tip === 'cam' ? zt : zg).push([x, y, z, .8 + ucHash(i, i) * .6]); } };
  ag(...UC_YER.zeytin, 46, 20, 'zeytin'); ag(150, 110, 14, 14, 'zeytin'); ag(...UC_YER.cam, 50, 22, 'cam'); ag(170, 36, 18, 14, 'cam');
  const dummy = new THREE.Object3D();
  const govdeM = new THREE.InstancedMesh(zGovde, ucMat(0x5a4632), zg.length + zt.length);
  const zeytinM = new THREE.InstancedMesh(zTac, ucMat(0x6f8a4c), zg.length);
  const camM = new THREE.InstancedMesh(new THREE.ConeGeometry(1.8, 5.5, 6), ucMat(0x2f5a34), zt.length);
  let gi = 0;
  zg.forEach(([x, y, z, s], i) => { dummy.position.set(x, y + 1 * s, z); dummy.scale.setScalar(s); dummy.rotation.set(0, i, 0); dummy.updateMatrix(); govdeM.setMatrixAt(gi++, dummy.matrix); dummy.position.y = y + 2.6 * s; dummy.scale.set(s * 1.3, s * .9, s * 1.2); dummy.updateMatrix(); zeytinM.setMatrixAt(i, dummy.matrix); });
  zt.forEach(([x, y, z, s], i) => { dummy.position.set(x, y + 1 * s, z); dummy.scale.setScalar(s); dummy.rotation.set(0, i, 0); dummy.updateMatrix(); govdeM.setMatrixAt(gi++, dummy.matrix); dummy.position.y = y + 4 * s; dummy.scale.set(s, s * 1.1, s); dummy.updateMatrix(); camM.setMatrixAt(i, dummy.matrix); });
  S3.add(govdeM, zeytinM, camM); UC.agaclar = [zeytinM]; UC.camlar = camM;
  // --- kayalar (burun, resif)
  const kayaG = new THREE.DodecahedronGeometry(1.6, 0), kayaPos = [];
  const kayalar = (mx, my, n, yar) => { const [cx, cz] = ucXZ(mx, my); for (let i = 0; i < n; i++) { const a = ucHash(i, my) * 6.28, d = Math.sqrt(ucHash(my, i)) * yar; kayaPos.push([cx + Math.cos(a) * d, cz + Math.sin(a) * d, .6 + ucHash(i, 3) * 1.6]); } };
  kayalar(...UC_YER.burun, 22, 14); kayalar(...UC_YER.resif, 30, 16); kayalar(...UC_YER.magara, 10, 8);
  const kayaM = new THREE.InstancedMesh(kayaG, ucMat(0x7a736a), kayaPos.length);
  kayaPos.forEach(([x, z, s], i) => { dummy.position.set(x, ucYukseklik(x, z) - .3, z); dummy.scale.set(s, s * .7, s * 1.1); dummy.rotation.set(ucHash(i, 1) * 3, ucHash(i, 2) * 3, 0); dummy.updateMatrix(); kayaM.setMatrixAt(i, dummy.matrix); });
  S3.add(kayaM);
  // --- batık gemi
  const gemi = new THREE.Group();
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(3, 2, 18, 8, 1, false, 0, Math.PI), ucMat(0x4a3626)); govde.rotation.set(0, 0, Math.PI / 2); gemi.add(govde);
  const direk = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 14, 6), ucMat(0x3d3229)); direk.position.set(2, 6, 0); direk.rotation.z = -.35; gemi.add(direk);
  const direk2 = direk.clone(); direk2.position.set(-5, 4, 0); direk2.scale.y = .6; direk2.rotation.z = .5; gemi.add(direk2);
  gemi.rotation.set(.15, .6, .25); ucKoy(gemi, ...UC_YER.gemi, .4);
  // --- köy evleri
  UC.koy = new THREE.Group(); UC.sahne.add(UC.koy);
  // --- tuz tavaları
  const [tx, tz] = ucXZ(...UC_YER.tuzla);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(5, .15, 3.4), ucMat(i % 2 ? 0xf6f4ee : 0xcfe3ea, { roughness:.4 })); m.position.set(tx - 6 + (i % 3) * 6, Math.max(.25, ucYukseklik(tx, tz)) + .1, tz - 2 + Math.floor(i / 3) * 4.2); S3.add(m); }
  // --- adacık taş yığını
  const [ax, az] = ucXZ(...UC_YER.adacik);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.9 - i * .17, 0), ucMat(0x8f857a)); m.position.set(ax, ucZemin(ax, az) + .4 + i * .6, az); S3.add(m); }
  // --- mağara ağzı
  const [mgx, mgz] = ucXZ(...UC_YER.magara);
  const agiz = new THREE.Mesh(new THREE.CircleGeometry(2.4, 10), new THREE.MeshBasicMaterial({ color:0x0b0b10 })); agiz.position.set(mgx - 3, ucZemin(mgx, mgz) + 1.4, mgz + 4); agiz.lookAt(mgx - 3, 2, mgz + 40); S3.add(agiz);
  // --- dinamik: iskele, yelkenli, değirmen, insanlar, gemi
  UC.dinamik = new THREE.Group(); S3.add(UC.dinamik);
  UC.ufukGemi = ucGemiYap(); S3.add(UC.ufukGemi);
  UC.insanlar = new THREE.Group(); S3.add(UC.insanlar);
}
function ucGemiYap() {
  const g = new THREE.Group();
  const govde = new THREE.Mesh(new THREE.BoxGeometry(14, 2.4, 3.6), ucMat(0x2b2b33)); govde.position.y = 1.2; g.add(govde);
  const ust = new THREE.Mesh(new THREE.BoxGeometry(5, 2.2, 2.6), ucMat(0xe8e4d8)); ust.position.set(-2, 3.4, 0); g.add(ust);
  const baca = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 2.6, 8), ucMat(0xb8442e)); baca.position.set(1, 4.2, 0); g.add(baca);
  const isik = new THREE.PointLight(0xfff0c0, 0, 40); isik.position.y = 4; g.add(isik); g.userData.isik = isik;
  const pen = new THREE.Mesh(new THREE.BoxGeometry(5.1, .5, 2.7), new THREE.MeshBasicMaterial({ color:0xffd58a })); pen.position.set(-2, 3.6, 0); g.add(pen); g.userData.pen = pen;
  g.visible = false; return g;
}
function ucEvYap(sv, esya) {
  const g = UC.ev; while (g.children.length) g.remove(g.children[0]);
  if (!sv) return;
  const tasRenk = sv >= 6 ? 0xf4efe4 : sv >= 3 ? 0x9a9184 : 0x8a6a44, catiRenk = sv >= 5 ? 0xb8442e : sv >= 3 ? 0x5a5048 : 0xa88a50;
  const w = sv >= 8 ? 9 : sv >= 4 ? 7 : sv >= 3 ? 6 : 4.6, d = sv >= 8 ? 7 : 5, h = sv >= 8 ? 6.5 : sv >= 3 ? 3.6 : 2.8;
  const govde = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ucMat(tasRenk)); govde.position.y = h / 2; g.add(govde);
  const cati = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * .78, sv >= 5 ? 3 : 2.2, 4), ucMat(catiRenk)); cati.position.y = h + (sv >= 5 ? 1.5 : 1.1); cati.rotation.y = Math.PI / 4; cati.scale.z = d / w; g.add(cati);
  const penMat = new THREE.MeshStandardMaterial({ color:0x9fc6dc, emissive:0xffb24d, emissiveIntensity:0, roughness:.2 }); UC.evPen = penMat;
  const pn = sv >= 8 ? [[-w / 4, h * .72], [w / 4, h * .72], [-w / 4, h * .28], [w / 4, h * .28]] : [[-w / 4, h * .55], [w / 4, h * .55]];
  pn.forEach(([x, y]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, .9), penMat); p.position.set(x, y, d / 2 + .02); g.add(p); });
  const kapi = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.8), ucMat(0x4a3626)); kapi.position.set(0, .9, d / 2 + .03); g.add(kapi);
  if (sv >= 7) { const ver = new THREE.Mesh(new THREE.BoxGeometry(w + 2, .2, 2.2), ucMat(0x7a5634)); ver.position.set(0, .3, d / 2 + 1.1); g.add(ver); for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 2.6, 5), ucMat(0x7a5634)); k.position.set(-w / 2 - .6 + i * (w + 1.2) / 3, 1.5, d / 2 + 2); g.add(k); } }
  if (sv >= 3) { const baca = new THREE.Mesh(new THREE.BoxGeometry(.7, 2, .7), ucMat(0x6f675c)); baca.position.set(w / 3, h + 1.6, 0); g.add(baca); UC.evBaca = baca; }
  if (sv >= 9) { const duvar = new THREE.Mesh(new THREE.BoxGeometry(w + 8, .9, .5), ucMat(0xa39888)); duvar.position.set(0, .45, d / 2 + 5); g.add(duvar); }
  g.rotation.y = -.5;
}
function ucKoyYap() {
  const g = UC.koy; while (g.children.length) g.remove(g.children[0]);
  const evler = [['koyev2', -14, 6], ['koyev1', -4, -2], ['kahvehane', 6, 4], ['koyev3', 14, -4], ['okul', 2, 14]];
  const [cx, cz] = ucXZ(...UC_YER.koyk);
  for (const [id, dx, dz] of evler) {
    const bitti = typeof projeBitti === 'function' && S && S.proj && projeBitti(id);
    if (id === 'okul' && !bitti) continue;
    const x = cx + dx, z = cz + dz, y = ucZemin(x, z);
    const e = new THREE.Group();
    const govde = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3, 4), ucMat(bitti ? 0xfbf8f0 : 0xc9bfa9)); govde.position.y = 1.5; e.add(govde);
    if (bitti || id !== 'kahvehane') { const c = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), ucMat(bitti ? 0xc0492f : 0x7a5a48)); c.position.y = 3.9; c.rotation.y = Math.PI / 4; e.add(c); }
    if (!bitti) e.rotation.z = .03;
    const pm = new THREE.MeshStandardMaterial({ color:bitti ? 0x4a8ab0 : 0x2a2018, emissive:0xffc76a, emissiveIntensity:0 }); if (bitti) (UC.koyPen = UC.koyPen || []).push(pm);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), pm); p.position.set(-1, 1.8, 2.02); e.add(p);
    e.position.set(x, y - .2, z); e.rotation.y = ucHash(dx, dz) * .6 - .3; g.add(e);
  }
}
function ucDinamikYap() {
  const g = UC.dinamik; while (g.children.length) g.remove(g.children[0]);
  const bitti = (id) => S && S.proj && typeof projeBitti === 'function' && projeBitti(id);
  const [kx, kz] = ucXZ(...UC_YER.koy);
  if (bitti('iskele')) { const i = new THREE.Mesh(new THREE.BoxGeometry(2.4, .3, 16), ucMat(0x8a6a44)); i.position.set(kx + 4, .9, kz + 16); g.add(i); for (let k = 0; k < 5; k++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 3, 5), ucMat(0x5a4632)); a.position.set(kx + 4 + (k % 2 ? 1 : -1), -.4, kz + 9 + k * 3.4); g.add(a); } }
  if (bitti('yelkenli') || (S && S.sandalYer)) {
    const t = new THREE.Group();
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .5, 7, 8, 1, false, 0, Math.PI), ucMat(0xf4efe4)); govde.rotation.set(Math.PI, 0, Math.PI / 2); t.add(govde);
    if (bitti('yelkenli')) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 8, 5), ucMat(0x5a4632)); d.position.y = 4; t.add(d); const y = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), new THREE.MeshStandardMaterial({ color:0xfffaf0, side:THREE.DoubleSide })); y.position.set(1.5, 4.5, 0); y.rotation.y = Math.PI / 2; t.add(y); }
    t.position.set(kx + 8, .2, kz + 22); t.rotation.y = .4; g.add(t); UC.tekne = t;
  } else UC.tekne = null;
  if (S && S.elek && S.elek.yel) { const [x, z] = ucXZ(...UC_YER.tepe); const y = ucZemin(x, z); const kule = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.4, 9, 6), ucMat(0xe8e0cc)); kule.position.set(x + 4, y + 4.5, z); g.add(kule); const kanat = new THREE.Group(); for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(.4, 6, .1), ucMat(0x8a6a44)); k.position.y = 3; const p = new THREE.Group(); p.add(k); p.rotation.z = i * Math.PI / 2; kanat.add(p); } kanat.position.set(x + 4, y + 9, z + 1); g.add(kanat); UC.kanat = kanat; } else UC.kanat = null;
  if (S && projeBitti && bitti('dalgakiran')) { const d = new THREE.Mesh(new THREE.BoxGeometry(30, 1.2, 2.4), ucMat(0x8a8274)); d.position.set(kx + 10, .3, kz + 34); d.rotation.y = -.2; g.add(d); }
  // insanlar
  const ig = UC.insanlar; while (ig.children.length) ig.remove(ig.children[0]);
  if (S && S.sakin) { const ids = Object.keys(S.sakin); if (S.aile && S.aile.geldi) ids.push('es', 'yakin'); ids.forEach((id, i) => { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.35, .9, 3, 6), ucMat(new THREE.Color(INSAN_RENK[id] || '#556'))); b.position.y = .8; p.add(b); const k = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), ucMat(0xe0b08a)); k.position.y = 1.65; p.add(k); if (id === 'yakin') p.scale.setScalar(.7); const yer = ['koy', 'koyk', 'fener', 'zeytin'][i % 4]; p.userData = { yer, faz:ucHash(i, 9) * 6.28, yar:4 + ucHash(i, 3) * 5 }; ig.add(p); }); }
}
// ---------------------------------------------------------------- hava parçacıkları ve bulutlar
function ucHava() {
  const n = 2600, pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 160, y = Math.random() * 80, z = (Math.random() - .5) * 160; pos.set([x, y, z, x + .2, y - 1.4, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  UC.yagmur = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color:0xbfd0e0, transparent:true, opacity:.45 })); UC.yagmur.visible = false; UC.sahne.add(UC.yagmur);
  const kp = new Float32Array(1800 * 3); for (let i = 0; i < 1800; i++) kp.set([(Math.random() - .5) * 160, Math.random() * 80, (Math.random() - .5) * 160], i * 3);
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.BufferAttribute(kp, 3));
  UC.kar = new THREE.Points(kg, new THREE.PointsMaterial({ color:0xffffff, size:.45, transparent:true, opacity:.9 })); UC.kar.visible = false; UC.sahne.add(UC.kar);
  // bulutlar: birleşik ikosahedronlar
  const parca = [];
  for (let i = 0; i < 7; i++) { const s = new THREE.IcosahedronGeometry(6 + ucHash(i, 4) * 6, 1); s.translate((i - 3) * 6.5, ucHash(i, 7) * 3, ucHash(i, 8) * 6 - 3); parca.push(s); }
  const bulutGeo = mergeGeometries(parca); bulutGeo.scale(1, .55, 1);
  UC.bulutMat = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1, flatShading:true, transparent:true, opacity:.92, fog:true });
  UC.bulutlar = new THREE.Group();
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(bulutGeo, UC.bulutMat); const a = ucHash(i, 11) * Math.PI * 2, R = 180 + ucHash(i, 12) * 380; b.position.set(Math.cos(a) * R, 70 + ucHash(i, 13) * 50, Math.sin(a) * R); b.scale.setScalar(.8 + ucHash(i, 14) * 1.2); b.rotation.y = a; UC.bulutlar.add(b); }
  UC.sahne.add(UC.bulutlar);
  // baca dumanı
  const dg = new THREE.BufferGeometry(), dp = new Float32Array(40 * 3); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  UC.duman = new THREE.Points(dg, new THREE.PointsMaterial({ color:0xcccccc, size:1.6, transparent:true, opacity:.35, depthWrite:false })); UC.sahne.add(UC.duman);
}

// ---------------------------------------------------------------- durum güncelle (ciz'den)
function ucGuncelle() {
  if (!UC.hazir) return;
  ucBoyut();
  if (!S) return;
  ucAdaRenk();
  const anahtar = [S.ev && S.ev.sv, S.proj && Object.keys(S.proj).filter(k => S.proj[k].bitti).join(), S.sandalYer, S.elek && S.elek.yel, Object.keys(S.sakin || {}).join(), S.aile && S.aile.geldi].join('|');
  if (anahtar !== UC.anahtar) { UC.anahtar = anahtar; UC.koyPen = []; ucEvYap(S.ev ? S.ev.sv : 0); ucKoyYap(); ucDinamikYap(); }
  // kamera hedefi: bulunulan yer
  const [mx, my] = UC_YER[S.yer] || UC_YER.fener, [x, z] = ucXZ(mx, my), y = ucZemin(x, z);
  const yon = new THREE.Vector2(x, z); if (yon.length() < 1) yon.set(0, 1); yon.normalize();
  // kamera: yerin iç tarafından denize doğru, 3/4 açıyla
  const ayar = { fener:[150, 6, 40, 10], koy:[95, 8, 25, 3], adacik:[85, 8, 40, 2], resif:[90, 8, 30, 2], tepe:[105, 9, 35, 7], magara:[80, 8, 20, 4], koyk:[95, 9, 30, 4], gemi:[90, 8, 30, 3] }[S.yer] || [95, 8, 30, 4];
  const [mesafe, egim, aci, yukari] = ayar, ar = THREE.MathUtils.degToRad(aci), er = THREE.MathUtils.degToRad(egim);
  const ic = new THREE.Vector2(-yon.x, -yon.y).rotateAround(new THREE.Vector2(), ar);
  UC.kamHedef.set(x, y + yukari, z);
  UC.kamPos.set(x + ic.x * mesafe * Math.cos(er), y + yukari + mesafe * Math.sin(er), z + ic.y * mesafe * Math.cos(er));
  { let enY = 0; for (let k = 0; k <= 1; k += .25) enY = Math.max(enY, ucYukseklik(UC.kamPos.x + (x - UC.kamPos.x) * k * .5, UC.kamPos.z + (z - UC.kamPos.z) * k * .5)); UC.kamPos.y = Math.max(UC.kamPos.y, enY + 4); }
  UC.hedefSaat = ((S.dk % 1440) + 1440) % 1440 / 60;
  if (UC.ilk === undefined) { UC.ilk = true; UC.saat = UC.hedefSaat; UC.istPos.copy(UC.kamPos).add(new THREE.Vector3(0, 30, 0)); UC.istHedef.copy(UC.kamHedef); }
}

// ---------------------------------------------------------------- her kare
const _v = { s:null };
function ucDongu(now) {
  if (!UC.hazir) return;
  requestAnimationFrame(ucDongu);
  if (document.hidden) return;
  const ham = (now - (UC.son || now)) / 1000;
  const dt = Math.min(.05, ham); UC.son = now;
  // 1.2: yavaş cihazda kendini hafifletir (gölge, ışıma, çözünürlük)
  if (UC.tam && ham > 0 && ham < 1) {
    UC.olc = UC.olc || { n:0, top:0 }; UC.olc.n++; UC.olc.top += ham;
    if (UC.olc.n >= 90) { const ort = UC.olc.top / UC.olc.n; UC.olc = { n:0, top:0 };
      if (ort > .045) { UC.tam = false; UC.kp = null; UC.r.shadowMap.enabled = false; UC.r.setPixelRatio(1);
        UC.sahne.traverse(o => { if (o.material) { const m = Array.isArray(o.material) ? o.material : [o.material]; m.forEach(x => x.needsUpdate = true); } });
        ucBoyut(); } } }
  const t = now / 1000;
  const oyunda = S && !S.bitti && $('giris').classList.contains('gizli');
  if (UC.oyundaOnce !== oyunda) { UC.oyundaOnce = oyunda; document.body.classList.toggle('giriste', !oyunda); ucBoyut(); }
  // saat yumuşak geçiş
  if (S) { let fark = UC.hedefSaat - UC.saat; if (fark < -12) fark += 24; if (fark > 12) fark -= 24; UC.saat = (UC.saat + fark * Math.min(1, dt * 1.6) + 24) % 24; }
  const h = S ? UC.saat : 18.2 + Math.sin(t * .02) * .6;
  // güneş konumu
  const gA = (h - 6) / 12 * Math.PI, elev = Math.sin(gA) * 62 - 4, az = 120 - (h - 6) / 12 * 120;
  const fi = THREE.MathUtils.degToRad(90 - elev), te = THREE.MathUtils.degToRad(az);
  const gunesV = (_v.s = _v.s || new THREE.Vector3()).setFromSphericalCoords(1, fi, te);
  const gunduz = THREE.MathUtils.clamp((elev + 6) / 18, 0, 1), alacakaranlik = THREE.MathUtils.clamp(1 - Math.abs(elev - 3) / 10, 0, 1);
  const hava = S ? (gece() ? S.geceHava : S.hava) : 'acik';
  const kapali = { acik:0, sicak:0, bulutlu:.45, sis:.6, yagmur:.8, dolu:.85, firtina:1 }[hava] ?? .3;
  const gk = gokRenk(h * 60, kapali > .5);
  const gu = UC.gokMat.uniforms; gu.ust.value.set(gk.ust); gu.alt.value.set(gk.alt); gu.gunesYon.value.copy(gunesV); gu.kapali.value = kapali; gu.gunesGuc.value = THREE.MathUtils.clamp((elev + 4) / 8, 0, 1); gu.gunesRenk.value.setHSL(.1, .9, .55 + gunduz * .25);
  UC.r.toneMappingExposure = 1;
  UC.gunes.position.copy(gunesV).multiplyScalar(300); UC.gunes.intensity = gunduz * (2.6 - kapali * 1.6) + .05;
  UC.gunes.color.setHSL(.09, .6 * alacakaranlik + .1, .62 + gunduz * .2);
  UC.hemi.intensity = .75 + gunduz * (1.0 - kapali * .3);
  UC.hemi.color.set(gk.ust).lerp(new THREE.Color(0xffffff), .35); UC.hemi.groundColor.setHSL(.08, .3, .22 + gunduz * .2); if (gunduz < .3) UC.hemi.color.lerp(new THREE.Color(0x6a84c0), .5);
  // gece: ay ve yıldızlar
  const geceK = 1 - gunduz;
  UC.yildiz.material.opacity = geceK * (1 - kapali) * .95;
  const ayA = gA + Math.PI; UC.ay.position.set(Math.cos(ayA) * 900, Math.sin(ayA) * 700 + 100, -600); UC.ay.visible = geceK > .2 && kapali < .7;
  // sis
  UC.sahne.fog.color.set(gk.alt); UC.sahne.fog.density = hava === 'sis' ? .012 : .0014 + kapali * .0025;
  // deniz
  if (UC.su.material.uniforms) { const u = UC.su.material.uniforms; u.time.value += dt * (.5 + kapali * .9); u.sunDirection.value.copy(gunesV).normalize(); u.distortionScale.value = 2 + kapali * 4; u.waterColor.value.setHSL(.55, .7, .06 + gunduz * .12); u.sunColor.value.setHSL(.1, .5, gunduz * .9 + .05); }
  else if (UC.su.material.normalMap) UC.su.material.normalMap.offset.set(t * .004, t * .003);
  // fener
  const yaniyor = S && S.lamba && S.lamba.acik;
  const karanlik = THREE.MathUtils.clamp(1 - gunduz * 1.3 + (hava === 'sis' ? .4 : 0), 0, 1);
  UC.fenerIsik.intensity = yaniyor ? 60 * karanlik + 4 : 0;
  UC.fenerCam.material.emissiveIntensity = yaniyor ? 1.6 : 0;
  UC.huzmeMat.uniforms.guc.value = yaniyor ? karanlik : 0;
  UC.huzme.rotation.y += dt * (S && S.lamba && (S.lamba.disli ?? 100) < 25 ? 0 : .9);
  // ev pencereleri ve baca dumanı
  const icIsik = S && (S.ates > 0 || (S.elek && S.elek.var));
  if (UC.evPen) UC.evPen.emissiveIntensity = icIsik ? karanlik * 1.4 : 0;
  (UC.koyPen || []).forEach(m => m.emissiveIntensity = karanlik * 1.2);
  if (UC.evBaca && S && S.ates > 0) { const p = UC.duman.geometry.attributes.position, b = new THREE.Vector3(); UC.evBaca.getWorldPosition(b); for (let i = 0; i < 40; i++) { const k = ((t * .25 + i / 40) % 1); p.setXYZ(i, b.x + Math.sin(i * 3 + t) * k * 1.4, b.y + 1 + k * 9, b.z + k * 2); } p.needsUpdate = true; UC.duman.visible = true; } else UC.duman.visible = false;
  // bulutlar
  UC.bulutlar.children.forEach((b, i) => { b.visible = i < 3 + kapali * 11; b.position.x += dt * (1.5 + kapali * 4); if (b.position.x > 600) b.position.x = -600; });
  UC.bulutMat.color.setHSL(.6, .1, .25 + gunduz * (.7 - kapali * .35) + alacakaranlik * .05);
  // yağış
  const kis_ = S && mevsimId() === 'kis', yagis = hava === 'yagmur' || hava === 'firtina' || hava === 'dolu';
  UC.yagmur.visible = yagis && !kis_; UC.kar.visible = yagis && kis_;
  const cp = UC.kam.position;
  if (UC.yagmur.visible) { UC.yagmur.position.set(cp.x, cp.y - 40 - ((t * 45) % 40), cp.z); }
  if (UC.kar.visible) { UC.kar.position.set(cp.x + Math.sin(t * .3) * 2, cp.y - 40 - ((t * 6) % 40), cp.z); }
  // şimşek
  if (hava === 'firtina' && Math.random() < .004) UC.simsek = 1;
  if (UC.simsek > 0) { UC.hemi.intensity += UC.simsek * 3; UC.simsek -= dt * 4; }
  // ufuktaki gemi
  const gemiVar = S && S.gemiGecer && (h >= 16.5 || h < 1);
  UC.ufukGemi.visible = !!gemiVar;
  if (gemiVar) { const hh = h < 1 ? h + 24 : h, k = (hh - 16.5) / 8.5; UC.ufukGemi.position.set(-500 + k * 1000, 0, -330); UC.ufukGemi.rotation.y = 0; UC.ufukGemi.userData.isik.intensity = karanlik * 30; UC.ufukGemi.userData.pen.visible = karanlik > .3; }
  // yel değirmeni, tekne sallantısı, insanlar
  if (UC.kanat) UC.kanat.rotation.z -= dt * (.6 + kapali * 2.4);
  if (UC.tekne) { UC.tekne.position.y = .2 + Math.sin(t * 1.3) * .15; UC.tekne.rotation.z = Math.sin(t * .9) * .05; }
  UC.insanlar.children.forEach((p, i) => { const d = p.userData; const [x0, z0] = ucXZ(...UC_YER[d.yer]); const a = d.faz + t * .08; const x = x0 + Math.cos(a) * d.yar, z = z0 + Math.sin(a * 1.3) * d.yar * .6; p.position.set(x, ucZemin(x, z), z); p.rotation.y = -a; p.visible = gunduz > .2 || d.yer === 'fener'; });
  // kamera: yumuşak uçuş + hafif nefes
  if (oyunda) {
    UC.istPos.lerp(UC.kamPos, Math.min(1, dt * 1.4)); UC.istHedef.lerp(UC.kamHedef, Math.min(1, dt * 1.8));
    UC.kam.position.copy(UC.istPos); UC.kam.position.x += Math.sin(t * .23) * .8; UC.kam.position.y += Math.sin(t * .31) * .4;
  } else {
    const a = t * .04; UC.kam.position.set(Math.cos(a) * 170, 46 + Math.sin(t * .1) * 6, Math.sin(a) * 170); UC.istHedef.set(10, 6, 0); UC.istPos.copy(UC.kam.position);
  }
  UC.kam.lookAt(UC.istHedef);
  ucKusDongu(t, dt, gunduz, kapali);
  if (UC.tam && (!UC.golgeT || t - UC.golgeT > 2)) { UC.golgeT = t; ucGolge(); }
  if (UC.kp) { UC.bloom.strength = .22 + karanlik * .3; UC.bloom.threshold = .93; UC.kp.render(dt); }
  else UC.r.render(UC.sahne, UC.kam);
}

// ---------------------------------------------------------------- 1.1: gölgeler
function ucGolge() {
  UC.sahne.traverse(o => {
    if (!(o.isMesh || o.isInstancedMesh) || o.userData.golgesiz) return;
    if (o === UC.su || o === UC.sky || o === UC.ay) return;
    const m = o.material; if (!m || m.isShaderMaterial || m.isMeshBasicMaterial || m.transparent) return;
    if (!o.castShadow) { o.castShadow = true; o.receiveShadow = true; }
  });
}

// ---------------------------------------------------------------- 1.1: martılar
function ucKuslar() {
  UC.kuslar = new THREE.Group();
  const kanatGeo = new THREE.BufferGeometry();
  kanatGeo.setAttribute('position', new THREE.Float32BufferAttribute([0,0,-.35, 0,0,.35, 1.7,.05,0], 3)); kanatGeo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color:0xf4f4f0, roughness:.8, side:THREE.DoubleSide });
  const govGeo = new THREE.CapsuleGeometry(.18, .7, 2, 6); govGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 9; i++) {
    const k = new THREE.Group();
    const gov = new THREE.Mesh(govGeo, mat); k.add(gov);
    const sol = new THREE.Mesh(kanatGeo, mat), sag = new THREE.Mesh(kanatGeo, mat); sag.scale.x = -1;
    sol.rotation.y = Math.PI / 2; sag.rotation.y = Math.PI / 2; k.add(sol, sag);
    k.userData = { sol, sag, r:18 + Math.random() * 30, h:16 + Math.random() * 22, hiz:(.18 + Math.random() * .2) * (Math.random() < .5 ? 1 : -1), faz:Math.random() * 6.3, kanat:Math.random() * 6 };
    k.scale.setScalar(.9 + Math.random() * .5);
    k.traverse(o => o.userData.golgesiz = true);
    UC.kuslar.add(k);
  }
  UC.sahne.add(UC.kuslar);
}
function ucKusDongu(t, dt, gunduz, kapali) {
  if (!UC.kuslar) return;
  UC.kuslar.visible = gunduz > .25 && kapali < .9;
  if (!UC.kuslar.visible) return;
  const m = UC.istHedef;
  UC.kuslar.children.forEach((k, i) => {
    const d = k.userData, a = d.faz + t * d.hiz;
    const x = m.x + Math.cos(a) * d.r, z = m.z + Math.sin(a) * d.r * .8, y = m.y + d.h + Math.sin(t * .7 + i) * 2;
    k.position.set(x, y, z);
    k.rotation.y = -a - (d.hiz > 0 ? Math.PI / 2 : -Math.PI / 2);
    k.rotation.z = Math.sin(t * .5 + i) * .25;
    const c = Math.sin(t * 7 + d.kanat) * .55 * (Math.sin(t * .4 + i * 2) > -.3 ? 1 : .15);
    d.sol.rotation.x = c; d.sag.rotation.x = -c;
  });
}

// ================================================================ SES: kodla üretilen ortam sesleri ve efektler
// Hiç ses dosyası yok: deniz, rüzgâr, yağmur ve ateş gürültü + filtrelerle sentezlenir.
const SES = { ctx:null, ana:null, kanal:{}, atesZaman:null };
function sesBaslat() {
  if (SES.ctx || !(window.AudioContext || window.webkitAudioContext)) { if (SES.ctx && SES.ctx.state === 'suspended') SES.ctx.resume(); return; }
  try {
    const ctx = SES.ctx = new (window.AudioContext || window.webkitAudioContext)();
    SES.ana = ctx.createGain(); SES.ana.gain.value = AYAR.ses; SES.ana.connect(ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = buf.getChannelData(0);
    let son = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; son = (son + .02 * w) / 1.02; d[i] = son * 3.5; } // kahverengi gürültü
    const wbuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), wd = wbuf.getChannelData(0);
    for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
    SES.beyaz = wbuf;
    const kanal = (tampon, filtreTip, frekans, q) => {
      const src = ctx.createBufferSource(); src.buffer = tampon; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = filtreTip; f.frequency.value = frekans; if (q) f.Q.value = q;
      const sw = ctx.createGain(); sw.gain.value = .8;
      const gn = ctx.createGain(); gn.gain.value = 0;
      src.connect(f); f.connect(sw); sw.connect(gn); gn.connect(SES.ana); src.start();
      return { src, f, g:gn, sw };
    };
    SES.kanal.deniz = kanal(buf, 'lowpass', 420);
    SES.kanal.ruzgar = kanal(wbuf, 'bandpass', 700, .7);
    SES.kanal.yagmur = kanal(wbuf, 'highpass', 2500);
    // dalga kabarması: deniz kanalının sesini yavaşça dalgalandır
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .11; lg.gain.value = .12; lfo.connect(lg); lg.gain.value = .35; lg.connect(SES.kanal.deniz.sw.gain); lfo.start();
    const lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = .07; lg2.gain.value = 300; lfo2.connect(lg2); lg2.connect(SES.kanal.ruzgar.f.frequency); lfo2.start();
    SES.atesZaman = setInterval(atesCitirti, 180);
    sesGuncelle();
    muzikKur();
  } catch (e) { SES.ctx = null; }
}
function sesGuncelle() {
  if (!SES.ctx || !S) return;
  const t = SES.ctx.currentTime, acik = AYAR.ortam;
  SES.ana.gain.setTargetAtTime(AYAR.ses, t, .2);
  const geceMi = gece(), havaS = geceMi ? S.geceHava : S.hava, ic = S.yer === 'fener' || S.yer === 'magara';
  const firt = havaS === 'firtina', yag = havaS === 'yagmur' || havaS === 'dolu' || firt;
  const ayar = (k, v) => SES.kanal[k].g.gain.setTargetAtTime(acik ? v : 0, t, 1.2);
  ayar('deniz', (S.yer === 'zeytin' || S.yer === 'koyk' ? .08 : ic ? .14 : .3) * (firt ? 1.6 : 1));
  ayar('ruzgar', (firt ? .22 : yag ? .1 : S.yer === 'burun' ? .09 : .035) * (ic ? .5 : 1));
  ayar('yagmur', yag ? (ic ? .03 : .07) * (firt ? 1.5 : 1) : 0);
  SES.kanal.deniz.f.frequency.setTargetAtTime(S.yer === 'magara' ? 250 : 420, t, .5);
}
function atesCitirti() {
  if (!SES.ctx || !S || !AYAR.ortam || S.yer !== 'fener' || S.ates <= 0 || Math.random() > .35) return;
  const ctx = SES.ctx, src = ctx.createBufferSource(); src.buffer = SES.beyaz;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 2500; f.Q.value = 2;
  const g = ctx.createGain(), t = ctx.currentTime; g.gain.setValueAtTime(.06 + Math.random() * .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
  src.connect(f); f.connect(g); g.connect(SES.ana); src.start(t, Math.random()); src.stop(t + .06);
}
function ton(frek, sure, tip='sine', ses=.12, gecikme=0) {
  const ctx = SES.ctx, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + gecikme;
  o.type = tip; o.frequency.value = frek; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
  o.connect(g); g.connect(SES.ana); o.start(t); o.stop(t + sure + .05);
}
function sesEfekt(tur) {
  if (!SES.ctx || !AYAR.efekt) return;
  try {
    if (tur === 'eylem') ton(660, .08, 'triangle', .05);
    else if (tur === 'uret') { ton(180, .12, 'square', .05); ton(150, .12, 'square', .05, .14); }
    else if (tur === 'sivi') { ton(520, .1, 'sine', .06); ton(780, .1, 'sine', .05, .08); }
    else if (tur === 'ates') { ton(90, .4, 'sawtooth', .04); }
    else if (tur === 'olay') { ton(392, .9, 'sine', .08); ton(587, .9, 'sine', .06, .05); }
    else if (tur === 'bolum') [523, 659, 784, 1046].forEach((f, i) => ton(f, .8, 'sine', .08, i * .14));
    else if (tur === 'son') [262, 330, 392, 523].forEach((f, i) => ton(f, 2.5, 'sine', .07, i * .25));
  } catch (e) {}
}

// ================================================================ 0.7 MÜZİK: kodla üretilen ud/gitar ezgileri (Hicaz ve Uşşak makamları)
// Karplus-Strong telli çalgı sentezi: kısa bir gürültü patlaması geri beslemeli gecikmeden geçer.
const MUZIK = { zaman:null, sonraki:0, duduk:0 };
const MAKAM = {
  hicaz: [0, 1, 4, 5, 7, 8, 10, 12],   // D Eb F# G A Bb C D
  ussak: [0, 1.5, 3, 5, 7, 8, 10, 12], // yaklaşık çeyrek ses ile
};
function tel(frek, zaman, ses = .12, sure = 2.4) {
  const ctx = SES.ctx, sr = ctx.sampleRate, n = Math.round(sr / frek);
  const uz = Math.round(sr * sure), buf = ctx.createBuffer(1, uz, sr), d = buf.getChannelData(0);
  const hat = new Float32Array(n); for (let i = 0; i < n; i++) hat[i] = Math.random() * 2 - 1;
  let j = 0;
  for (let i = 0; i < uz; i++) { const a = hat[j], b = hat[(j + 1) % n]; const v = (a + b) * .4985; hat[j] = v; d[i] = a; j = (j + 1) % n; }
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
  const g = ctx.createGain(); g.gain.value = ses;
  src.connect(f); f.connect(g); g.connect(MUZIK.cikis); src.start(zaman);
}
function muzikKur() {
  if (!SES.ctx || MUZIK.cikis) return;
  const ctx = SES.ctx;
  MUZIK.cikis = ctx.createGain(); MUZIK.cikis.gain.value = 0;
  // basit oda yankısı
  const gec = ctx.createDelay(); gec.delayTime.value = .23; const gb = ctx.createGain(); gb.gain.value = .28;
  MUZIK.cikis.connect(SES.ana); MUZIK.cikis.connect(gec); gec.connect(gb); gb.connect(gec); gb.connect(SES.ana);
  MUZIK.zaman = setInterval(muzikAdim, 1000);
}
function muzikAdim() {
  if (!SES.ctx || !S || S.bitti) return;
  const acik = AYAR.muzik !== false;
  MUZIK.cikis.gain.setTargetAtTime(acik ? .9 : 0, SES.ctx.currentTime, .8);
  if (!acik || performance.now() < MUZIK.sonraki) return;
  const geceMi = gece(), mor = S.g.mor;
  const makam = mor < 40 || geceMi ? MAKAM.hicaz : MAKAM.ussak;
  const kok = 146.83; // Re
  const not = (d) => kok * Math.pow(2, makam[Math.max(0, Math.min(makam.length - 1, d))] / 12);
  // kısa bir taksim cümlesi: komşu derecelerde gezinip karara iner
  let d = rnd(2, 5), t = SES.ctx.currentTime + .1;
  const uzun = rnd(5, 9), tempo = geceMi ? .62 : .44;
  for (let i = 0; i < uzun; i++) {
    tel(not(d), t, .09 + Math.random() * .04);
    if (Math.random() < .2) tel(not(d) * 2, t + tempo * .5, .04);
    t += tempo * (Math.random() < .25 ? 2 : 1);
    d += sec([[-1, 4], [1, 3], [-2, 1], [2, 1], [0, 1]]);
    d = Math.max(0, Math.min(7, d));
  }
  tel(not(0), t, .1, 3.2); tel(not(0) / 2, t, .06, 3.2);
  MUZIK.sonraki = performance.now() + (t - SES.ctx.currentTime) * 1000 + rnd(9, 22) * 1000;
}
// gemi düdüğü
function sesDuduk() {
  if (!SES.ctx || !AYAR.efekt) return;
  const ctx = SES.ctx, t = ctx.currentTime;
  [[110, .09], [138.6, .06]].forEach(([f, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 600; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .3); g.gain.setValueAtTime(v, t + 1.8); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6); o.connect(fl); fl.connect(g); g.connect(SES.ana); o.start(t); o.stop(t + 2.7); });
}

// ================================================================ ARAYÜZ
const $ = (id) => document.getElementById(id);
const UI = {
  burada:['Burada','Here', 'Aquí'], durumun:['Durumun','Condition', 'Estado'], cantan:['Çantan','Your bag', 'Tu bolsa'],
  git:['🧭 Git','🧭 Go', '🧭 Ir'], uret:['🔨 Üret','🔨 Craft', '🔨 Fabricar'], gorev:['🎯 Görev','🎯 Tasks', '🎯 Tareas'], gunluk:['📖 Günlük','📖 Journal', '📖 Diario'],
  yeni:['Yeni Oyun','New Game', 'Nueva partida'], devam:['Devam Et','Continue', 'Continuar'], ayarlar:['Ayarlar','Settings', 'Ajustes'], altbaslik:['Son Bekçi','The Last Keeper', 'El Último Farero'],
  giris:['Ege\'de ıssız bir ada. Batık bir gemi. Yanmış bir telsiz.<br>Ve on yıl önce iz bırakmadan kaybolan bir bekçi.','A lonely island in the Aegean. A wrecked ship. A burnt-out radio.<br>And a keeper who vanished without a trace ten years ago.', 'Una isla solitaria en el Egeo. Un barco naufragado. Una radio quemada.<br>Y un farero que desapareció sin dejar rastro hace diez años.'],
  zorluk:['Zorluk','Difficulty', 'Dificultad'], ev:['🏠 Ev','🏠 Home', '🏠 Casa'], rutin:['☀️ Sabah rutini','☀️ Morning routine', '☀️ Rutina matinal'], sonsuz:['♾️ Sonsuz bekçi modu (kurtarma yok, ne kadar dayanırsın?)','♾️ Endless keeper mode (no rescue: how long can you last?)', '♾️ Modo farero infinito (sin rescate: ¿cuánto aguantarás?)'], karakter:['Bekçi','Keeper', 'Farero'], karakterAlt:['Kimin hikâyesini yaşayacaksın?','Whose story will you live?', '¿Qué historia vivirás?'], zorlukAlt:['Sonradan değiştirilemez.','Cannot be changed later.', 'No se puede cambiar después.'], tekrar:['Ana menü','Main menu', 'Menú principal'], geri:['Geri','Back', 'Atrás'],
};
function metinleriUygula() {
  document.querySelectorAll('[data-t]').forEach(el => { const m = N(UI[el.dataset.t]); if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('alt')) { const i = m.indexOf(' '); el.innerHTML = `<span class="aik">${m.slice(0, i)}</span><span class="aet">${m.slice(i + 1)}</span>`; } else el.innerHTML = m; });
  document.documentElement.lang = AYAR.dil;
  document.body.classList.toggle('buyuk', AYAR.yazi === 'buyuk');
  document.body.classList.toggle('animsiz', !AYAR.anim);
}

const G_LISTE = [['tok','🍞',['Tokluk','Food', 'Comida'],'#D9A441'],['su','💧',['Su','Water', 'Agua'],'#4A9BD1'],['en','⚡',['Enerji','Energy', 'Energía'],'#E3D36A'],['isi','🌡️',['Isı','Warmth', 'Calor'],'#E07B4F'],['sag','❤️',['Sağlık','Health', 'Salud'],'#D9534F'],['mor','☀️',['Moral','Morale', 'Moral'],'#9FC46A']];

function ciz() {
  if (!S) return;
  const hv = HAVALAR[gece() ? S.geceHava : S.hava], ms = M();
  $('gun').innerHTML = `${ms.ik} ${L('Gün','Day', 'Día')} ${S.gun}`;
  $('saat').textContent = saatStr(S.dk);
  $('hava').textContent = hv.ik + ' ' + N(hv.ad);
  const gg = gelgitBilgi();
  $('gelgit').innerHTML = gg.cekik ? L(`🌊 Sular çekik · yükselme <b>${gg.saat}</b>`, `🌊 Low tide · rises at <b>${gg.saat}</b>`, `🌊 Marea baja · sube a las <b>${gg.saat}</b>`) : L(`🌊 Sular yüksek · çekilme <b>${gg.saat}</b>`, `🌊 High tide · ebbs at <b>${gg.saat}</b>`, `🌊 Marea alta · baja a las <b>${gg.saat}</b>`);
  $('gelgit').className = 'rozet-ust' + (gg.cekik ? ' cekik' : '');
  const y = YERLER[S.yer];
  $('yerad').textContent = y.ik + ' ' + N(y.ad);
  $('yeracik').textContent = N(y.acik) + (y.gelgit ? L(` Su ${gg.kalan} dk sonra yükselecek!`, ` The tide rises in ${gg.kalan} min!`, ` ¡La marea sube en ${gg.kalan} min!`) : '');
  sahneCiz();
  $('yerler').innerHTML = yerKartlari(S.yer).map(id => {
    const yk = YERKART[id];
    let d = '';
    if (id === 'lamba') d = (S.lamba.acik ? L('💡 Yanıyor','💡 Lit', '💡 Encendida') : L('Sönük','Unlit', 'Apagada')) + ` · ${S.lamba.yakit % 1 ? S.lamba.yakit.toFixed(1) : S.lamba.yakit} ${L('sa','h')}` + (S.lamba.mercek < 45 ? ' · 🧂' : '');
    if (id === 'ocak') d = S.ates > 0 ? `🔥 ${S.ates} ${L('dk','min')}` : L('Soğuk','Cold', 'Frío');
    if (id === 'ambar') d = S.gemiStok > 0 ? '' : L('Boş','Empty', 'Vacío');
    if (id === 'kapi') d = `📄 ${S.sayfaNo}/5`;
    if (id === 'telsiz') d = S.leyla.ulasti ? L('📶 Bağlı','📶 Linked', '📶 Conectada') : S.telsiz ? L('Onarıldı','Repaired', 'Reparado') : L('Bozuk','Broken', 'Averiada');
    if (id === 'kerem') d = { yarali:L('🩹 Yaralı','🩹 Injured', '🩹 Herido'), ates:L('🤒 Ateşli','🤒 Fever', '🤒 Fiebre'), iyi:L('💪 İyi','💪 Well', '💪 Bien') }[S.kerem.durum];
    if (id === 'cardak') d = S.kurutma.length ? `🐟 ${S.kurutma.length}` + (S.kurutma.some(x => x.bit <= S.dk) ? L(' · hazır',' · ready', ' · listo') : '') : L('Boş','Empty', 'Vacío');
    if (id === 'sarnic') d = `💧 ${S.sarnicSu}/8`;
    if (id === 'tuzak') d = S.tuzakBalik ? `🐟 ${S.tuzakBalik}` : L('Boş','Empty', 'Vacío');
    if (id === 'bahce') d = !S.bahce || !S.bahce.ekili ? L('Boş','Empty', 'Vacío') : S.bahce.buyume >= 6 ? L('🍅 Olgun','🍅 Ripe', '🍅 Maduro') : `🌱 ${S.bahce.buyume}/6` + (S.bahce.sulandi === S.gun ? ' 💧' : '');
    if (id === 'sal') d = L('Hazır','Ready', 'Listo');
    if (id === 'kumes') d = S.hayvan.yumurta ? `🥚 ${S.hayvan.yumurta}` : '';
    if (id === 'agil') d = S.hayvan.sut ? `🥛 ${S.hayvan.sut}` : '';
    if (id === 'keci') d = '🤍'.repeat(S.hayvan.keci || 0);
    if (id === 'tuccar') d = L('Takas','Trade', 'Comerciar');
    const parla = (id === 'lamba' && S.lamba.acik) || (id === 'ocak' && S.ates > 0) || (id === 'telsiz' && S.leyla.ulasti);
    const dikkat = (id === 'bahce' && S.bahce && S.bahce.ekili && (S.bahce.buyume >= 6 || S.bahce.sulandi !== S.gun)) || (id === 'kerem' && S.kerem.durum !== 'iyi') || (id === 'cardak' && S.kurutma.some(x => x.bit <= S.dk)) || (id === 'tuzak' && S.tuzakBalik > 0);
    return `<div class="kart yer${yk.sinif ? ' ' + yk.sinif : ''}${parla ? ' yaniyor' : ''}${dikkat ? ' dikkat' : ''}" onclick="yerKart('${id}')"><div class="ik">${kartResim(id) || yk.ik}</div><div class="ad">${N(yk.ad)}</div>${d ? `<div class="durum">${d}</div>` : ''}</div>`;
  }).join('');
  $('son').innerHTML = N(S.son);
  const ip = ipucuBul(); $('ipucu').classList.toggle('gizli', !ip); if (ip) $('ipucu').innerHTML = N(ip);
  const dur = Object.keys(S.durum);
  $('durumBolum').classList.toggle('gizli', !dur.length);
  $('durumlar').innerHTML = dur.map(id => `<div class="kart durumk" onclick="durumKart('${id}')"><div class="ik">${DURUMLAR[id].ik}</div><div class="ad">${N(DURUMLAR[id].ad)}</div></div>`).join('');
  const ids = Object.keys(S.canta);
  const sira = (id) => { const k = K[id]; return k.hatira ? 0 : k.yakit ? 1 : k.yemek || k.icecek ? 2 : k.alet ? 4 : 3; };
  ids.sort((a,b) => sira(a) - sira(b));
  $('canta').innerHTML = ids.length ? ids.map(id => {
    const k = K[id];
    const cls = 'kart' + (k.hatira ? ' hatira' : k.yemek || k.icecek ? ' yemek' : k.yakit ? ' yakit' : k.alet ? ' alet' : '');
    const taze = S.taze[id] && S.taze[id].length ? Math.ceil((S.taze[id][0] - S.dk) / 60) : null;
    return `<div class="${cls}" onclick="cantaKart('${id}')"><div class="ik">${k.ik}</div><div class="ad">${N(k.ad)}</div>${taze !== null ? `<div class="durum${taze <= 6 ? ' acil' : ''}">⏳ ${taze} ${L('sa','h')}</div>` : ''}${S.canta[id] > 1 ? `<div class="sayi">${S.canta[id]}</div>` : ''}</div>`;
  }).join('') : `<div class="bos">${L('Çantan boş.','Your bag is empty.', 'Tu bolsa está vacía.')}</div>`;
  $('gostergeler').innerHTML = G_LISTE.map(([k,ik,ad,renk]) => {
    const v = Math.round(S.g[k]);
    return `<div class="gs" id="gs-${k}"><div class="ust2"><span>${ik} ${N(ad)}</span><span class="${v < 25 ? 'kritik' : ''}">${v}</span></div><div class="bar"><i style="width:${v}%;background:${renk}"></i></div></div>`;
  }).join('');
  ekCiz();
  sesGuncelle();
}

function degisimGoster(once) {
  if (!AYAR.anim) return;
  for (const [k] of G_LISTE) {
    const fark = Math.round(S.g[k] - once[k]);
    if (Math.abs(fark) < 2) continue;
    setTimeout(() => { const el = $('gs-' + k); if (!el) return; const f = document.createElement('div'); f.className = 'fark ' + (fark > 0 ? 'arti' : 'eksi'); f.textContent = (fark > 0 ? '+' : '') + fark; el.appendChild(f); setTimeout(() => f.remove(), 1500); }, 30);
  }
}

// ---------------------------------------------------------------- PENCERELER
function sayfaAc(html) { $('sayfa').innerHTML = html; $('sayfa').scrollTop = 0; $('perde').style.display = 'block'; requestAnimationFrame(()=>$('sayfa').classList.add('acik')); }
const KUYRUK = [];
const sayfaAcikMi = () => $('sayfa').classList.contains('acik');
function kapat() { $('sayfa').classList.remove('acik'); $('perde').style.display = 'none'; if (KUYRUK.length) setTimeout(() => { if (!sayfaAcikMi() && KUYRUK.length) sayfaAc(KUYRUK.shift()); }, 280); }
function sirayaAl(html) { KUYRUK.push(html); setTimeout(() => { if (!sayfaAcikMi() && KUYRUK.length) sayfaAc(KUYRUK.shift()); }, 150); }
$('perde').onclick = () => { if (!AKTIF_OLAY && !BL && !DL && !MORS_DURUM) kapat(); };
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('goster'); clearTimeout(toast.z); toast.z = setTimeout(()=>t.classList.remove('goster'), 2400); }

let EYL = [];
const sureStr = (dk) => dk >= 60 ? (dk/60).toFixed(dk % 60 ? 1 : 0) + ' ' + L('sa','h') : dk + ' ' + L('dk','min');
function eylemHtml(liste) {
  EYL = liste;
  return liste.map((e, i) => {
    if (e.bilgi) return `<div class="bilgi">${e.bilgi}</div>`;
    const ok = e.kosul === undefined || e.kosul;
    return `<button class="eylem${e.ana ? ' ana' : ''}" ${ok ? '' : 'disabled'} onclick="eylem(${i})"><span>${e.ad}</span>${e.dk || e.en ? `<small>${e.dk ? sureStr(e.dk) : ''}${e.en ? (e.dk ? ' · ' : '') + '⚡' + e.en : ''}</small>` : ''}</button>${ok ? '' : `<div class="uyari">${e.neden||''}</div>`}`;
  }).join('');
}
function eylem(i) { const e = EYL[i]; if (!e) return; if (e.ozel) { e.ozel(); return; } yap(e.dk, e.en, e.fn, e.opt, e.once); }
const kapatBtn = () => `<button class="kapat" onclick="kapat()">${L('Kapat','Close', 'Cerrar')}</button>`;
function yerKart(id) { const yk = YERKART[id]; sayfaAc(`<h3><span>${yk.ik}</span>${N(yk.ad)}</h3><div class="aciklama">${N(yk.acik)}</div>${eylemHtml(yerEylemleri(id))}${kapatBtn()}`); }
function cantaKart(id) { const k = K[id]; sayfaAc(`<h3><span>${k.ik}</span>${N(k.ad)}${S.canta[id] > 1 ? ' ×' + S.canta[id] : ''}</h3><div class="aciklama">${N(k.acik)}${k.alet ? `<br><b class="normal">${L('Alet: kullanınca kaybolmaz.','Tool: not used up.', 'Herramienta: no se gasta.')}</b>` : ''}</div>${eylemHtml(cantaEylemleri(id))}${kapatBtn()}`); }
function durumKart(id) { const d = DURUMLAR[id]; sayfaAc(`<h3><span>${d.ik}</span>${N(d.ad)}</h3><div class="aciklama">${N(d.acik)}</div>${eylemHtml(durumEylemleri(id))}${kapatBtn()}`); }

// ---------------------------------------------------------------- HARİTA
const HARITA = { fener:[300,62], burun:[362,128], koy:[210,140], gemi:[118,182], zeytin:[120,82], koyk:[42,48], resif:[238,200], magara:[318,196], adacik:[262,244] };
// 1.2: uzun yer adlarını iki satıra böl (harita etiketleri üst üste binmesin)
function haritaEtiket(ad, x) {
  if (ad.length <= 11 || !ad.includes(' ')) return ad;
  const o = ad.length / 2; let i = -1, en = 1e9;
  for (let k = 0; k < ad.length; k++) if (ad[k] === ' ' && Math.abs(k - o) < en) { en = Math.abs(k - o); i = k; }
  return `<tspan x="${x}" dy="0">${ad.slice(0, i)}</tspan><tspan x="${x}" dy="11">${ad.slice(i + 1)}</tspan>`;
}
function haritaAc() {
  const gg = gelgitBilgi(), kom = komsular(S.yer);
  const yollar = Object.keys(YOL).filter(k => { const [a,b] = k.split('-'); return (a !== 'adacik' && b !== 'adacik') || S.harita; }).map(k => { const [a,b] = k.split('-'), A = HARITA[a], B = HARITA[b], aktif = a === S.yer || b === S.yer; return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${aktif ? '#8B6A42' : '#b9a882'}" stroke-width="${aktif ? 2.5 : 1.5}" stroke-dasharray="${YERLER[a].gelgit || YERLER[b].gelgit ? '4 4' : ''}"/>`; }).join('');
  const dugum = Object.entries(HARITA).filter(([y]) => y !== 'adacik' || S.harita).map(([y,[x,yy]]) => {
    const burada = y === S.yer, komsu = kom.find(k => k[0] === y), kapali = YERLER[y].gelgit && !gg.cekik;
    return `<g ${komsu ? `onclick="git('${y}')" style="cursor:pointer"` : ''} opacity="${kapali && !burada ? .55 : 1}"><circle cx="${x}" cy="${yy}" r="${burada ? 17 : 14}" fill="${burada ? '#2B241B' : komsu ? '#fff' : '#efe6d2'}" stroke="${komsu ? '#8B6A42' : '#c8b898'}" stroke-width="${komsu ? 2.5 : 1}"/><text x="${x}" y="${yy + 5}" text-anchor="middle" font-size="15">${YERLER[y].ik}</text><text x="${x < 60 ? Math.max(4, x - 16) : x > 340 ? Math.min(396, x + 16) : x}" y="${yy + 30}" text-anchor="${x < 60 ? 'start' : x > 340 ? 'end' : 'middle'}" font-size="10" fill="#4A3F31" font-family="system-ui">${haritaEtiket(N(YERLER[y].ad), x < 60 ? Math.max(4, x - 16) : x > 340 ? Math.min(396, x + 16) : x)}</text>${komsu ? `<text x="${x}" y="${yy - 20}" text-anchor="middle" font-size="9" fill="#8B6A42" font-family="system-ui">${komsu[1]} ${L('dk','min')}</text>` : ''}</g>`;
  }).join('');
  const svg = `<svg viewBox="0 0 400 270" class="harita"><path d="M30 30 q60 -20 140 10 q80 -30 150 -6 q60 22 60 90 q10 60 -40 90 q-50 30 -120 20 q-80 8 -150 -10 q-60 -20 -60 -80 q-10 -70 20 -114z" fill="#d9c9a0" stroke="#b9a882"/><path d="M190 180 q40 30 90 20 q30 -6 30 20 q-10 40 -60 40 q-50 -4 -70 -30z" fill="#a9c9cf" opacity=".6"/>${yollar}${dugum}</svg>`;
  const liste = kom.map(([y, dk]) => {
    const Y = YERLER[y], kapali = Y.gelgit && (!gg.cekik || gg.kalan < dk + 15);
    return { ad:`${Y.ik} ${N(Y.ad)}`, dk, en:3, kosul:!kapali, neden: !gg.cekik ? L(`Sadece sular çekikken gidilir. Çekilme: ${gg.saat}`, `Only reachable at low tide. Ebbs at ${gg.saat}`, `Solo accesible con marea baja. Baja a las ${gg.saat}`) : L('Su çok yakında yükselecek, yetişemezsin.','The tide rises too soon; you won\'t make it.', 'La marea sube demasiado pronto; no llegarás.'),
      fn:()=>{ S.yer = y; if (y === 'adacik') S.ist.adacik++; return [Y.varis[0] + (Y.gelgit ? ` Suların yükselme saati: ${saatStr(gelgitMerkez(S.dk) + GG.yarim)}.` : ''), Y.varis[1] + (Y.gelgit ? ` The tide rises at ${saatStr(gelgitMerkez(S.dk) + GG.yarim)}.` : ''), (Y.varis[2] ?? Y.varis[1]) + (Y.gelgit ? ` La marea sube a las ${saatStr(gelgitMerkez(S.dk) + GG.yarim)}.` : '')]; } };
  });
  sayfaAc(`<h3><span>🧭</span>${L('Kumcuk Adası','Kumcuk Island', 'Isla de Kumcuk')}</h3><div class="aciklama">${gece() ? L('Gece yürümek soğuk ve tehlikeli.','Walking at night is cold and dangerous.', 'Caminar de noche es frío y peligroso.') : L('Komşu yerlere dokun. Kesikli yollar sadece cezirde açılır.','Tap a neighbouring place. Dashed paths open only at low tide.', 'Toca un lugar vecino. Los caminos discontinuos solo se abren con la marea baja.')}</div>${svg}${eylemHtml(liste)}${kapatBtn()}`);
}
function git(y) { const i = EYL.findIndex(e => e.ad && e.ad.includes(N(YERLER[y].ad))); if (i >= 0 && !document.querySelectorAll('#sayfa .eylem')[i]?.disabled) eylem(i); else toast(L('Şu an oraya gidemezsin.','You can\'t go there right now.', 'Ahora mismo no puedes ir allí.')); }

// ---------------------------------------------------------------- ÜRETİM
function uretAc() {
  const tarif = TARIFLER.map(t => {
    const eksik = eksikler(t.ist, t.alet);
    if (t.ates && !(S.yer === 'fener' && S.ates > 0)) eksik.push(L('fenerde yanan ocak','a lit hearth at the lighthouse', 'un hogar encendido en el faro'));
    const v = Object.keys(t.ver)[0], n = t.ver[v];
    const malz = Object.entries(t.ist).map(([id,c]) => `${K[id].ik} ${c} ${N(K[id].ad)}`).concat((t.alet||[]).map(a => `${K[a].ik} ${N(K[a].ad)} ${L('(kalır)','(kept)', '(se conserva)')}`)).concat(t.ates ? [L('🔥 ocak','🔥 hearth', '🔥 hogar')] : []).join(' + ');
    return `<div class="tarif"><div class="tb"><b>${K[v].ik} ${N(K[v].ad)}${n > 1 ? ' ×' + n : ''}</b><button ${eksik.length ? 'disabled' : ''} onclick="uret('${t.id}')">${L('Üret','Craft', 'Artesanía')} · ${zSure(t.sure)} ${L('dk','min')}</button></div><div class="malz">${malz}</div>${eksik.length ? `<div class="uyari">${L('Eksik','Missing', 'Falta')}: ${eksik.join(', ')}</div>` : ''}</div>`;
  }).join('');
  const yapi = Object.entries(YAPILAR).map(([id, y]) => {
    const yk = YERKART[id];
    if (S.yapi[id]) return `<div class="tarif"><div class="tb"><b>${yk.ik} ${N(yk.ad)}</b><span class="iyi-yazi">✓ ${L('Kuruldu','Built', 'Construido')}</span></div></div>`;
    const eksik = eksikler(y.ist, y.alet);
    if (S.yer !== y.yer) eksik.push(L(`${YERLER[y.yer].ad[0]} bölgesinde kurulur`, `Built at: ${YERLER[y.yer].ad[1]}`, `Construido en: ${N(YERLER[y.yer].ad)}`));
    const malz = Object.entries(y.ist).map(([id,c]) => `${K[id].ik} ${c} ${N(K[id].ad)}`).concat((y.alet||[]).map(a => `${K[a].ik} ${N(K[a].ad)} ${L('(kalır)','(kept)', '(se conserva)')}`)).join(' + ');
    return `<div class="tarif"><div class="tb"><b>${yk.ik} ${N(yk.ad)}</b><button ${eksik.length ? 'disabled' : ''} onclick="insa('${id}')">${L('Kur','Build', 'Construir')} · ${sureStr(zSure(y.sure))}</button></div><div class="malz">${N(y.acik)}<br>${malz}</div>${eksik.length ? `<div class="uyari">${L('Eksik','Missing', 'Falta')}: ${eksik.join(', ')}</div>` : ''}</div>`;
  }).join('');
  sayfaAc(`<h3><span>🔨</span>${L('Üret','Craft', 'Artesanía')}</h3><div class="aciklama">${L('Aletler kullanılınca kaybolmaz. Zanaat seviyen','Tools are not used up. Craft level', 'Las herramientas no se gastan. Nivel de fabricación')}: ${sev('zanaat')}</div>${tarif}<h3 class="alt-baslik"><span>🏗️</span>${L('Yapılar','Structures', 'Estructuras')}</h3><div class="aciklama">${L('Kalıcıdır; hayatı kolaylaştırır, kışa hazırlar.','Permanent; they make life easier and prepare you for winter.', 'Permanentes; facilitan la vida y te preparan para el invierno.')}</div>${yapi}${kapatBtn()}`);
}

// ---------------------------------------------------------------- GÜNLÜK (sekme)
let GUNLUK_SEKME = 'gunluk';
function gunlukAc(sekme) {
  GUNLUK_SEKME = sekme || GUNLUK_SEKME;
  const sek = [['gunluk',L('Günlük','Journal', 'Diario')],['seyir',L('Seyir defteri','Ship log', 'Bitácora')],['beceri',L('Beceriler','Skills', 'Habilidades')],['basarim',L('Başarımlar','Achievements', 'Logros')],['sonlar',L('Sonlar','Endings', 'Finales')],['ansik',L('Ansiklopedi','Encyclopedia', 'Enciclopedia')],['rekor',L('Rekorlar','Records', 'Récords')]];
  let icerik = '';
  if (GUNLUK_SEKME === 'gunluk') icerik = `<div class="gunlukmetin">${S.gunluk.slice().reverse().slice(0, 80).map(g => `<p><b>${L('Gün','Day', 'Día')} ${g.gun}.</b> ${N(g.m)}</p>`).join('')}</div>`;
  else if (GUNLUK_SEKME === 'seyir') icerik = S.seyir.length ? `<div class="aciklama">${L('Işığını gören gemiler:','Ships that saw your light:', 'Barcos que vieron tu luz:')} <b>${S.seyir.length}</b></div>` + S.seyir.slice().reverse().map(s => `<div class="seyir-satir"><span>${s.firt ? '⛈️' : '🚢'} ${N(s.ad)}</span><small>${L('Gün','Day', 'Día')} ${s.gun}</small></div>`).join('') : `<div class="aciklama">${L('Henüz hiçbir gemi ışığını görmedi. Akşamüstü ufukta duman görürsen o gece feneri yak.','No ship has seen your light yet. If you see smoke on the horizon at dusk, light the lamp that night.', 'Ningún barco ha visto tu luz todavía. Si ves humo en el horizonte al atardecer, enciende la lámpara esa noche.')}</div>`;
  else if (GUNLUK_SEKME === 'beceri') icerik = Object.entries(BECERILER).map(([b, d]) => { const l = sev(b), x = S.bec[b] || 0, alt = ESIK[l], ust = ESIK[l+1], yz = ust ? Math.round((x - alt) / (ust - alt) * 100) : 100; return `<div class="beceri"><span>${d.ik} ${N(d.ad)}</span><b>${L('Sv','Lv', 'Nv')} ${l}</b><div class="bar"><i style="width:${yz}%;background:#8B6A42"></i></div></div>`; }).join('') + `<div class="ipucu">${L('Yaptıkça gelişir: balık tuttukça balıkçılık, topladıkça toplayıcılık…','Skills grow with use: fish to improve fishing, forage to improve foraging…', 'Las habilidades crecen con el uso: pesca para mejorar en la pesca, recolecta para mejorar en la recolección…')}</div>`;
  else if (GUNLUK_SEKME === 'basarim') icerik = `<div class="aciklama">${AYAR.basarim.length}/${BASARIMLAR.length}</div>` + BASARIMLAR.map(b => { const ok = AYAR.basarim.includes(b.id); return `<div class="seyir-satir${ok ? '' : ' kilitli'}"><span>${ok ? b.ik : '🔒'} <b>${N(b.ad)}</b><br><small>${N(b.acik)}</small></span></div>`; }).join('');
  else if (GUNLUK_SEKME === 'ansik') icerik = ansiklopediHtml();
  else if (GUNLUK_SEKME === 'rekor') icerik = rekorHtml();
  else icerik = Object.entries(SONLAR).map(([id, s]) => `<div class="seyir-satir"><span>${AYAR.sonlar.includes(id) ? s.ik + ' ' + N(s.ad) : '❔ ' + L('Henüz bulunmadı','Not found yet', 'Aún no encontrado')}</span></div>`).join('') + `<div class="ipucu">${L('Seçimlerin hangi sona ulaşacağını belirler.','Your choices decide which ending you reach.', 'Tus decisiones deciden a qué final llegas.')}</div>`;
  sayfaAc(`<h3><span>📖</span>${L('Bekçinin Defteri','The Keeper\'s Book', 'El Libro del Farero')}</h3><div class="sekmeler">${sek.map(([id, ad]) => `<button class="${id === GUNLUK_SEKME ? 'secili' : ''}" onclick="gunlukAc('${id}')">${ad}</button>`).join('')}</div>${icerik}${kapatBtn()}`);
}

// ---------------------------------------------------------------- GÖREVLER
function gorevAc() {
  const b = BOLUMLER[S.bolum];
  const liste = b.gorev.map(g => { const ok = g.ok(); return `<div class="gorev${ok ? ' bitti' : ''}"><span>${ok ? '✅' : '⬜'}</span><span>${N(g.ad)}${g.ilerleme && !ok ? ` <small>(${g.ilerleme()})</small>` : ''}</span></div>`; }).join('');
  const biten = BOLUMLER.slice(0, S.bolum).map(x => `<div class="biten">✔ ${x.ik} ${N(x.ad)}</div>`).join('');
  const yan = [];
  if (S.kerem) yan.push(`🧑 Kerem: ${{ yarali:L('Yaralı, bakımına muhtaç','Injured, needs your care', 'Herido, necesita tus cuidados'), ates:L('Ateşler içinde! İlaç bul','Feverish! Find medicine', '¡Con fiebre! Busca medicina'), iyi:S.kerem.gercek ? L('Gerçeği anlattı','Told you the truth', 'Te contó la verdad') : L('İyileşti. Akşamları onunla konuş','Recovered. Talk to him in the evenings', 'Recuperado. Habla con él por las tardes'), terk:L('Kıyıda kaldı…','Left on the shore…', 'Abandonado en la orilla…'), oldu:L('🕯️ Kaybedildi','🕯️ Lost', '🕯️ Perdido') }[S.kerem.durum]}`);
  if (S.riza.asama) yan.push(`🚤 Rıza: ${S.riza.yapti ? L('Anlaşmayı yaptın. Nazlı…','You made the deal. Nazlı…', 'Hiciste el trato. Nazlı…') : S.riza.kizgin ? L('Ona kafa tuttun','You stood up to him', 'Le plantaste cara') : S.riza.asama === 2 ? L('Bu gece fener sönük kalacak','The lamp stays dark tonight', 'La lámpara sigue apagada esta noche') : L('Tanıştınız','You\'ve met', 'Os habéis conocido')}`);
  if (S.fok) yan.push(`🦭 Mavi: ${L('Kurtardığın fok','The seal you saved', 'La foca que salvaste')}`);
  const hedef = `<div class="ipucu ust-cizgi"><b>${L('Kurtuluş yolları','Ways home', 'Caminos a casa')}</b><br>🚢 ${L('Erzak gemisi','Supply ship', 'Barco de suministros')}: ${L('Gün','Day', 'Día')} ${Z().erzak} (${Math.max(0, Z().erzak - S.gun)} ${L('gün kaldı','days left', 'días restantes')})<br>⚓ ${L('Ün','Renown', 'Fama')}: <b>${UN(S.puan)}</b> · ${L(`${Z().hedefGun}. günden sonra efsane olursan bir gemi uğrar`, `after day ${Z().hedefGun}, become a legend and a ship will come`, `después del día ${Z().hedefGun}, conviértete en leyenda y vendrá un barco`)}<br>📻 ${L('Telsiz','Radio')}: ${S.leyla.kurtarmaGunu ? L(`Kurtarma ${S.leyla.kurtarmaGunu}. günde!`, `Rescue on day ${S.leyla.kurtarmaGunu}!`, `¡Rescate el día ${S.leyla.kurtarmaGunu}!`) : S.telsiz ? L('Onarıldı. Geceleri İzmir\'i çağır.','Repaired. Call İzmir at night.', 'Reparada. Llama a Esmirna de noche.') : L('Bozuk','Broken', 'Averiada')}</div>`;
  sayfaAc(`<h3><span>${b.ik}</span>${L('Bölüm','Chapter', 'Capítulo')} ${S.bolum + 1}: ${N(b.ad)}</h3><div class="aciklama">${N(b.giris)}</div>${liste}${yan.length ? `<div class="yan"><b>${L('Yan hikâyeler','Side stories', 'Historias secundarias')}</b>${yan.map(x => `<div>${x}</div>`).join('')}</div>` : ''}${biten ? `<div class="bitenler">${biten}</div>` : ''}${hedef}<div class="ipucu">${L('Zorluk','Difficulty', 'Dificultad')}: ${Z().ik} ${N(Z().ad)}</div>${kapatBtn()}`);
}

// ---------------------------------------------------------------- AYARLAR
function ayarAc() {
  const sw = (k, ad) => `<div class="ayar"><span>${ad}</span><button class="anahtar${AYAR[k] ? ' acik' : ''}" onclick="ayarDegis('${k}', ${!AYAR[k]})">${AYAR[k] ? L('Açık','On', 'Sí') : L('Kapalı','Off', 'No')}</button></div>`;
  sayfaAc(`<h3><span>⚙️</span>${L('Ayarlar','Settings', 'Ajustes')}</h3>
    <div class="ayar"><span>🌐 ${L('Dil','Language', 'Idioma')}</span><div class="ikili"><button class="${AYAR.dil === 'tr' ? 'secili' : ''}" onclick="ayarDegis('dil','tr')">Türkçe</button><button class="${AYAR.dil === 'en' ? 'secili' : ''}" onclick="ayarDegis('dil','en')">English</button><button class="${AYAR.dil === 'es' ? 'secili' : ''}" onclick="ayarDegis('dil','es')">Español</button></div></div>
    <button class="eylem" onclick="kapat();setTimeout(()=>egitimAc(0),320)"><span>🎓 ${L('Nasıl oynanır','How to play', 'Cómo se juega')}</span></button>
    <div class="ayar"><span>🎨 ${L('Grafik','Graphics', 'Gráficos')}</span><div class="ikili">${[['3d', L('3B','3D')], ['dusuk', L('3B hafif','3D lite', '3D ligero')], ['2d', '2B', '2D']].map(([v, a]) => `<button class="${(AYAR.grafik || '3d') === v ? 'secili' : ''}" onclick="grafikSec('${v}')">${a}</button>`).join('')}</div></div>
    ${sw('ortam', '🌊 ' + L('Ortam sesleri (deniz, rüzgâr, yağmur)','Ambient sound (sea, wind, rain)', 'Sonido ambiente (mar, viento, lluvia)'))}
    ${sw('efekt', '🔔 ' + L('Efekt sesleri','Sound effects', 'Efectos de sonido'))}
    <div class="ayar"><span>🔊 ${L('Ses seviyesi','Volume', 'Volumen')}</span><input type="range" min="0" max="1" step="0.05" value="${AYAR.ses}" oninput="ayarDegis('ses', +this.value, true)"></div>
    <div class="ayar"><span>🔠 ${L('Yazı boyutu','Text size', 'Tamaño del texto')}</span><div class="ikili"><button class="${AYAR.yazi === 'normal' ? 'secili' : ''}" onclick="ayarDegis('yazi','normal')">${L('Normal','Normal')}</button><button class="${AYAR.yazi === 'buyuk' ? 'secili' : ''}" onclick="ayarDegis('yazi','buyuk')">${L('Büyük','Large', 'Grande')}</button></div></div>
    ${sw('muzik', '🪕 ' + L('Müzik (ud ezgileri)','Music (oud melodies)', 'Música (melodías de laúd)'))}
    ${sw('mini', '🎯 ' + L('Mini oyunlar (olta, Mors, dalış)','Mini-games (fishing, Morse, diving)', 'Minijuegos (pesca, Morse, buceo)'))}
    ${sw('anim', '✨ ' + L('Animasyonlar','Animations', 'Animaciones'))}
    ${sw('ipucu', '💡 ' + L('Rehber ipuçları','Guide hints', 'Consejos de guía'))}
    <div class="ipucu">${L('Sesler ilk dokunuşta başlar. Hepsi kodla üretilir, internet gerekmez.','Sound starts on your first tap. Everything is generated in code; no internet needed.', 'El sonido empieza con tu primer toque. Todo se genera con código; no hace falta internet.')}</div>
    ${S && !S.bitti && S.sonsuz ? `<button class="eylem" onclick="sonsuzBitir()"><span>🏮 ${L('Bekçiliği bırak ve hikâyeyi bitir','Retire and end the story', 'Jubilarse y terminar la historia')}</span></button>` : ''}
    ${S && !S.bitti ? `<button class="kapat tehlike" onclick="if(window.__sor){kayitSil();location.reload();}else{window.__sor=1;this.textContent='${L('Emin misin? Tekrar dokun','Sure? Tap again', '¿Seguro? Toca otra vez')}';}">${L('Oyunu sıfırla','Reset game', 'Reiniciar partida')}</button>` : ''}
    <div class="hakkinda">Fener: Son Bekçi · ${L('Sürüm','Version','Versión')} 2.1<br>${L('Yapımcı','Created by', 'Creado por')}: Serhat Tutak</div>
    ${kapatBtn()}`);
}
function ayarDegis(k, v, sessiz) {
  AYAR[k] = v; ayarKaydet();
  if (k === 'dil' || k === 'yazi' || k === 'anim' || k === 'ipucu') { metinleriUygula(); if (S) { SAHNE_ANAHTAR = ''; ciz(); } girisCiz(); }
  if (k === 'ortam' || k === 'ses') { sesBaslat(); sesGuncelle(); }
  if (!sessiz) ayarAc();
}

// ---------------------------------------------------------------- BAŞLANGIÇ
let ESKI = yukle();
function girisCiz() {
  $('bDevam').classList.toggle('gizli', !(ESKI && !ESKI.bitti));
  $('zorlukListe').innerHTML = Object.entries(ZORLUK).map(([id, z]) => `<button class="zorluk${id === 'normal' ? ' ana' : ''}" onclick="karakterEkrani('${id}')"><b>${z.ik} ${N(z.ad)}</b><span>${N(z.acik)}</span><small>${L('Erzak gemisi','Supply ship', 'Barco de suministros')}: ${L('Gün','Day', 'Día')} ${z.erzak}</small></button>`).join('');
  $('girisSonlar').innerHTML = AYAR.sonlar.length ? `${L('Bulunan sonlar','Endings found', 'Finales encontrados')}: ${AYAR.sonlar.length}/${Object.keys(SONLAR).length} ${Object.entries(SONLAR).map(([id, s]) => AYAR.sonlar.includes(id) ? s.ik : '❔').join(' ')}` : '';
}
function zorlukEkrani() { $('girisAna').classList.add('gizli'); $('karakterSec').classList.add('gizli'); $('zorlukSec').classList.remove('gizli'); }
let SECILEN_ZORLUK = 'normal';
function karakterEkrani(z) {
  SECILEN_ZORLUK = z;
  $('zorlukSec').classList.add('gizli'); $('karakterSec').classList.remove('gizli');
  $('karakterListe').innerHTML = Object.entries(KARAKTERLER).map(([id, c]) => `<button class="zorluk${id === 'halil' ? ' ana' : ''}" onclick="basla('${SECILEN_ZORLUK}','${id}')"><b>${c.ik} ${c.ad} · <i style="font-weight:400">${N(c.unvan)}</i></b><span>${N(c.ozet)}</span><small>✦ ${N(c.yetenek)}</small></button>`).join('');
}
function basla(z, k = 'halil') {
  yeniOyun(z, k); ESKI = null;
  S.sonsuz = !!($('sonsuzCb') && $('sonsuzCb').checked);
  $('giris').classList.add('gizli');
  SAHNE_ANAHTAR = ''; ciz(); kaydet();
  prolog(0);
}
function prolog(i) {
  const PR = PROLOGLAR[S.karakter || 'halil'];
  if (i >= PR.length) { kapat(); gorevAc(); adaGoster(); return; }
  const p = PR[i];
  sayfaAc(`<div class="prolog-ik">${p.ik}</div><h3 style="justify-content:center">${N(p.baslik)}</h3><div class="aciklama mektup">${N(p.metin).replace('{ERZAK}', Z().erzak)}</div><button class="eylem ana" onclick="prolog(${i + 1})"><span>${i < PR.length - 1 ? L('Devam','Continue', 'Continuar') : L('Başla','Begin', 'Empezar')}</span><small>${i + 1}/${PR.length}</small></button>`);
}
$('bYeni').onclick = zorlukEkrani;
$('bGeri').onclick = () => { $('zorlukSec').classList.add('gizli'); $('girisAna').classList.remove('gizli'); };
$('bGeri2').onclick = () => { $('karakterSec').classList.add('gizli'); $('zorlukSec').classList.remove('gizli'); };
$('bDevam').onclick = () => { S = ESKI; dunyaHazirla(); $('giris').classList.add('gizli'); SAHNE_ANAHTAR = ''; ciz(); };
$('bGirisAyar').onclick = ayarAc;
$('bAyar').onclick = ayarAc;
$('bHarita').onclick = haritaAc;
$('bUret').onclick = () => uretAc();
$('bGorev').onclick = gorevAc;
$('bEv').onclick = () => evAc();
$('bGunluk').onclick = () => gunlukAc('gunluk');
$('bTekrar').onclick = () => { $('son-ekran').classList.add('gizli'); $('giris').classList.remove('gizli'); $('zorlukSec').classList.add('gizli'); $('karakterSec').classList.add('gizli'); $('girisAna').classList.remove('gizli'); ESKI = null; girisCiz(); };
document.addEventListener('pointerdown', sesBaslat, { once:false, passive:true });
metinleriUygula(); girisCiz();

Object.assign(HARITA, { cam:[200,56], tuzla:[52,140], tepe:[352,38] });
// ================================================================ 0.7 ARAYÜZ: uyarı çubuğu, sabah rutini, sonsuz mod
function uyarilar() {
  const u = [], h = saat(), gg = gelgitBilgi();
  if (YERLER[S.yer].gelgit && gg.cekik && gg.kalan <= 120 && !(S.yer === 'adacik' && S.sandalYer === 'adacik')) u.push(['acil', L(`🌊 Su ${gg.kalan} dk sonra yükseliyor!`, `🌊 Tide rises in ${gg.kalan} min!`, `🌊 ¡La marea sube en ${gg.kalan} min!`)]);
  else if (!gg.cekik && gg.kalan <= 120) u.push(['', L(`🌊 Sular ${gg.kalan} dk sonra çekilecek`, `🌊 Low tide in ${gg.kalan} min`, `🌊 Marea baja en ${gg.kalan} min`)]);
  for (const id in S.taze) { const kalan = Math.ceil((S.taze[id][0] - S.dk) / 60); if (kalan <= 6) { u.push([kalan <= 2 ? 'acil' : '', L(`${K[id].ik} ${K[id].ad[0]} ${kalan} saatte bozulacak`, `${K[id].ik} ${K[id].ad[1]} spoils in ${kalan} h`, `${K[id].ik} ${N(K[id].ad)} se estropea en ${kalan} h`)]); break; } }
  if (h >= 14 && h < 20 && S.lamba.yakit < 10) { const top = S.lamba.yakit + (S.canta.gaz || 0) * 10 + (S.canta.yag || 0) * 4 + (S.canta.balikyagi || 0) * 3 + (S.canta.recine || 0) * 1.5; u.push([top < 10 ? 'acil' : '', top < 10 ? L(`🛢️ Bu gece için yakıt yetmiyor (${top.toFixed(0)} sa)`, `🛢️ Not enough fuel for tonight (${top.toFixed(0)} h)`, `🛢️ No hay combustible suficiente para esta noche (${top.toFixed(0)} h)`) : L('🛢️ Lambaya yakıt koymayı unutma','🛢️ Remember to fuel the lamp', '🛢️ Acuérdate de echar combustible a la lámpara')]); }
  if ((S.lamba.fitil ?? 100) < 20) u.push(['acil', L('🕯️ Fitil bitmek üzere','🕯️ The wick is nearly gone', '🕯️ La mecha casi se ha acabado')]);
  if (S.lamba.cam === false) u.push(['acil', L('🪟 Fenerin camı kırık','🪟 The lantern glass is broken', '🪟 El cristal de la linterna está roto')]);
  if (S.gemiGecer && S.ipucu && h >= 18 && h < 20 && !S.lamba.acik) u.push(['', L('🚢 Bu gece bir gemi geçebilir','🚢 A ship may pass tonight', '🚢 Puede que pase un barco esta noche')]);
  if (S.ates > 0 && S.ates <= 30 && gece() && S.yer === 'fener') u.push(['', L('🔥 Ateş sönmek üzere','🔥 The fire is dying', '🔥 El fuego se apaga')]);
  if (S.tuccar && S.tuccar.burada === S.gun && h < 19 && S.yer !== 'koy') u.push(['', L('⛵ Hüsnü Kaptan koyda','⛵ Captain Hüsnü is in the cove', '⛵ El capitán Hüsnü está en la cala')]);
  if (S.hava === 'sicak' && h >= 11 && h <= 15 && S.yer !== 'fener') u.push(['', L('🥵 Öğle sıcağı: gölgede kal','🥵 Midday heat: stay in the shade', '🥵 Calor de mediodía: quédate a la sombra')]);
  return u.slice(0, 2);
}
function ekCiz() {
  const u = uyarilar(), b = $('uyariBar');
  if (b) { b.classList.toggle('gizli', !u.length); b.innerHTML = u.map(([c, m]) => `<span class="${c}">${m}</span>`).join(''); }
  const r = $('rutinBtn');
  if (r) r.classList.toggle('gizli', !(S.yer === 'fener' && saat() >= 6 && saat() < 11 && S.rutinGun !== S.gun && !S.bitti));
  // gemi geçerken lamba yanıyorsa düdük
  if (S.gemiGecer && S.lamba.acik && gece() && saat() >= 22 && S.dudukGun !== S.gun) { S.dudukGun = S.gun; S.gece.yanmisti = true; if (typeof sesDuduk === 'function') sesDuduk(); toast(L('🚢 Geçen gemi seni gördü, düdüğünü çaldı!','🚢 A passing ship saw you and sounded its horn!', '🚢 ¡Un barco que pasaba te vio y tocó la sirena!')); }
  if (S.lamba.acik && gece()) S.gece.yanmisti = true;
}

// --- tek dokunuşla sabah rutini
function sabahRutini() {
  const yapilan = [];
  let dk = 0;
  const RUT_ES = [[/^💧 drank from the cistern$/, '💧 bebiste del aljibe'], [/^💧 drank a bottle of water$/, '💧 bebiste una botella de agua'], [/^🍽️ ate (.*)$/, '🍽️ comiste: $1'], [/^🥚 collected (\d+) egg\(s\)$/, '🥚 recogiste $1 huevo(s)'], [/^🐔 fed the hens$/, '🐔 diste de comer a las gallinas'], [/^🥛 milked Pamuk$/, '🥛 ordeñaste a Pamuk'], [/^🐐 fed Pamuk$/, '🐐 diste de comer a Pamuk'], [/^🐠 collected (\d+) dried fish$/, '🐠 recogiste $1 pescado(s) seco(s)'], [/^🎋 hung raw fish on the rack$/, '🎋 colgaste el pescado crudo en el tendedero'], [/^✨ wiped the lens$/, '✨ limpiaste la lente'], [/^🛢️ fuelled the lamp$/, '🛢️ echaste combustible a la lámpara'], [/^🔥 revived the fire from the embers$/, '🔥 reavivaste el fuego con las brasas']];
  const rutEs = (en) => { for (const [r, t] of RUT_ES) if (r.test(en)) return en.replace(r, t); return en; };
  const is = (sure, tr, en, fn) => { dk += sure; fn(); yapilan.push(L(tr, en, rutEs(en))); };
  yap(0, 0, () => {
    if (S.g.su < 75) { if (S.sarnicSu > 0) is(5, '💧 sarnıçtan su içtin', '💧 drank from the cistern', () => { S.sarnicSu--; S.g.su = kis(S.g.su + 30); }); else if (var_('tsu')) is(5, '💧 bir şişe su içtin', '💧 drank a bottle of water', () => { ekle('tsu', -1); ekle('sise'); S.g.su = kis(S.g.su + 38); }); }
    if (S.g.tok < 65) { const y = Object.keys(S.canta).filter(id => K[id].yemek && !K[id].risk && id !== 'konserve').sort((a, b) => ((S.taze[a] || [1e9])[0]) - ((S.taze[b] || [1e9])[0]))[0]; if (y) is(15, `🍽️ ${K[y].ad[0].toLowerCase()} yedin`, `🍽️ ate ${K[y].ad[1].toLowerCase()}`, () => { const k = K[y].yemek; ekle(y, -1); S.g.tok = kis(S.g.tok + (k.tok || 0)); S.g.su = kis(S.g.su + (k.su || 0)); S.g.mor = kis(S.g.mor + (k.moral || 0)); diyet(y); }); }
    if (S.hayvan && S.hayvan.yumurta) is(5, `🥚 ${S.hayvan.yumurta} yumurta topladın`, `🥚 collected ${S.hayvan.yumurta} egg(s)`, () => { ekle('yumurta', S.hayvan.yumurta); S.hayvan.yumurta = 0; });
    if (S.hayvan && S.hayvan.tavuk && S.hayvan.yemGun !== S.gun && var_('zeytin', 2)) is(10, '🐔 tavuklara yem verdin', '🐔 fed the hens', () => { ekle('zeytin', -2); S.hayvan.yemGun = S.gun; });
    if (S.hayvan && S.hayvan.keci === 'evcil') { if (S.hayvan.sut) is(15, '🥛 Pamuk\'u sağdın', '🥛 milked Pamuk', () => { ekle('sut', S.hayvan.sut); S.hayvan.sut = 0; }); const ot = var_('adacayi') ? 'adacayi' : var_('kekik') ? 'kekik' : null; if (ot && S.hayvan.keciYem !== S.gun) is(10, '🐐 Pamuk\'a ot verdin', '🐐 fed Pamuk', () => { ekle(ot, -1); S.hayvan.keciYem = S.gun; }); }
    if (S.yapi.cardak) { const hazir = S.kurutma.filter(x => x.bit <= S.dk).length; if (hazir) is(10, `🐠 ${hazir} kuru balık topladın`, `🐠 collected ${hazir} dried fish`, () => { S.kurutma = S.kurutma.filter(x => x.bit > S.dk); ekle('kurubalik', hazir); S.ist.kurubalik += hazir; }); if (var_('balik') && S.kurutma.length < 8) is(10, '🎋 çiğ balıkları çardağa astın', '🎋 hung raw fish on the rack', () => { const n = Math.min(S.canta.balik, 8 - S.kurutma.length); ekle('balik', -n); for (let i = 0; i < n; i++) S.kurutma.push({ bit:S.dk + 720 }); }); }
    if (S.lamba.mercek < 70 && var_('bez')) is(30, '✨ merceği sildin', '✨ wiped the lens', () => { ekle('bez', -1); S.lamba.mercek = 100; });
    if (S.lamba.yakit < 10 && var_('gaz')) is(15, '🛢️ lambaya gaz koydun', '🛢️ fuelled the lamp', () => { ekle('gaz', -1); S.lamba.yakit += 10; S.ist.yakit++; });
    if (S.ates <= 0 && S.kor > 0 && var_('odun')) is(10, '🔥 közden ateşi canlandırdın', '🔥 revived the fire from the embers', () => { ekle('odun', -1); S.ates += 60; });
    S.rutinGun = S.gun;
    if (dk) ilerle(dk);
    if (!yapilan.length) return tr2('Sabah rutini: yapılacak bir şey yok, her şey yolunda.','Morning routine: nothing to do, all is well.', 'Rutina matinal: nada que hacer, todo está bien.');
    S.g.mor = kis(S.g.mor + 2);
    return [`☀️ Sabah rutini (${dk} dk): ` + yapilan.join(', ') + '.', `☀️ Morning routine (${dk} min): ` + yapilan.join(', ') + '.', `☀️ Rutina matinal (${dk} min): ` + yapilan.join(', ') + '.'];
  });
}

// --- sonsuz mod ve ek ayarlar
function sonsuzBitir() { if (!S || !S.sonsuz) return; kapat(); bitir('bekci'); }

// ================================================================ 0.8 EV PANELİ, YER KARTLARI, SAHNE
// ---------------------------------------------------------------- yer kartları ve eylemleri
const _dunyaKartlari = dunyaKartlari;
dunyaKartlari = function (y) {
  const l = _dunyaKartlari(y);
  if (!S.ev) evKur();
  if (y === 'fener') { l.unshift('ev'); if (sakinSay() || (S.aile && S.aile.geldi)) l.push('halk'); if (S.kopek) l.push('karabas'); }
  if (Object.entries(PROJELER).some(([id, P]) => P.yer === y && !projeBitti(id) && P.kosul())) l.push('santiye');
  return l;
};
const _ekYerEylemleri = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYerEylemleri(id, e);
  switch (id) {
    case 'ev': e.push({ ad:L('🏠 Ev panelini aç','🏠 Open the house panel', '🏠 Abrir el panel de la casa'), dk:0, en:0, ana:true, ozel:()=>evAc('ev') }); break;
    case 'halk': e.push({ ad:L('👥 Ada halkı','👥 The islanders', '👥 Los isleños'), dk:0, en:0, ana:true, ozel:()=>evAc('halk') }); break;
    case 'santiye': e.push({ ad:L('🏗️ Projeleri gör','🏗️ See the projects', '🏗️ Ver los proyectos'), dk:0, en:0, ana:true, ozel:()=>evAc('proje') }); break;
    case 'karabas':
      e.push({ ad:L('Karabaş\'ı sev','Pet Karabaş', 'Acariciar a Karabaş'), dk:10, en:0, ana:true, kosul: S.bakti.kopek !== S.gun, neden:L('Bugün sevdin; o hâlâ kuyruk sallıyor.','You did today; he\'s still wagging.', 'Ya lo hiciste hoy; aún mueve la cola.'), fn:()=>{ S.bakti.kopek = S.gun; S.g.mor = kis(S.g.mor + 6); return tr2('Karabaş sırtüstü yatıp karnını uzattı.','Karabaş rolled over for a belly rub.', 'Karabaş se tumbó panza arriba para que le rascaras.'); } });
      e.push({ bilgi:L('Gece baskınlarına karşı +30 savunma. Kumsalda bazen bir şeyler bulur.','+30 defence against night raids. Sometimes finds things on the beach.', '+30 de defensa contra asaltos nocturnos. A veces encuentra cosas en la playa.') });
      break;
    case 'tasocagi':
      e.push({ ad:L('Kazmayla taş kes','Cut stone with the pickaxe', 'Cortar piedra con el pico') + sk('tasocak'), dk:90, en:12, ana:true, opt:{agir:true}, kosul: var_('kazma') && stokVar('tasocak'), neden: !var_('kazma') ? L('Kazma gerekli (Üret: dal + demir + halat).','You need a pickaxe (Craft: branch + iron + rope).', 'Necesitas un pico (Fabricar: rama + hierro + cuerda).') : L('Yorgun damarlar; yarın yine gel.','The seam is spent; come back tomorrow.', 'La veta está agotada; vuelve mañana.'),
        fn:()=>{ beceri('dayan', .5); return L('Kestin: ','You cut: ', 'Cortas:') + topla('tasocak', Array(rnd(2, 3) + (var_('cekic') ? 1 : 0)).fill('tas')) + '.' + yaralan(.04); } });
      e.push({ ad:L('Gevşek taşları elle sök','Prise loose stones by hand', 'Arrancar piedras sueltas a mano'), dk:90, en:10, opt:{agir:true}, ...stokKosul('tasocak'), fn:()=>L('Söktün: ','You prise out: ', 'Arrancas:') + topla('tasocak', ['tas']) + '.' + yaralan(.08) });
      break;
    case 'kilyatagi':
      e.push({ ad:L('Kil kaz','Dig clay', 'Cavar arcilla') + sk('kil'), dk:60, en:7, ana:true, ...stokKosul('kil', L('Kil kurumuş; yağmurdan sonra yumuşar.','The clay has dried; it softens after rain.', 'La arcilla se ha secado; se ablanda después de llover.')), fn:()=>L('Kazdın: ','You dig: ', 'Cavas:') + topla('kil', Array(rnd(2, 3)).fill('kil')) + '.' });
      break;
    case 'camlar':
      e.push({ ad:L('Çam kes, kereste biç','Fell a pine and saw timber', 'Talar un pino y serrar madera') + sk('camagac'), dk:150, en:14, opt:{agir:true}, kosul: var_('testere') && stokVar('camagac'), neden: !var_('testere') ? L('Testere gerekli (Üret: 2 demir + dal).','You need a saw (Craft: 2 iron + a branch).', 'Necesitas una sierra (Fabricar: 2 de hierro + una rama).') : L('Koruyu kel bırakmamak için biraz bekle.','Wait a while so the grove isn\'t stripped bare.', 'Espera un poco para no dejar pelado el pinar.'),
        fn:()=>{ beceri('zanaat', 1); return L('Biçtin: ','You saw: ', 'Sierras:') + topla('camagac', Array(rnd(2, 3)).fill('kereste')) + '.' + yaralan(.05); } });
      break;
    case 'makine':
      e.push({ ad:L('Hurda demir sök','Strip scrap iron', 'Arrancar chatarra') + sk('hurda'), dk:90, en:10, ana:true, opt:{agir:true}, ...stokKosul('hurda', L('Sökülecek demir kalmadı.','No more iron to strip.', 'No queda más hierro que arrancar.')),
        fn:()=>{ const l = Array(rnd(1, 2) + (var_('cekic') ? 1 : 0)).fill('demir'); if (sans(.25)) l.push('civi'); if (sans(.12)) l.push('bakirtel'); return L('Söktün: ','You strip: ', 'Arrancas:') + topla('hurda', l) + '.' + yaralan(.06); } });
      if (!S.dinamoAlindi) e.push({ ad:L('Bozuk jeneratörü sök ve çıkar','Unbolt and haul out the generator', 'Desatornillar y sacar el generador'), dk:180, en:18, opt:{agir:true}, kosul: var_('kazma') && var_('halat', 2), neden:L('Kazma ve 2 halat gerekli.','You need a pickaxe and 2 ropes.', 'Necesitas un pico y 2 cuerdas.'),
        fn:()=>{ S.dinamoAlindi = true; ekle('dinamo'); ekle('ampul', 3); beceri('zanaat', 2); gunlukYaz('Gemiden bir dinamo çıkardım. Yanında talaşa sarılı üç ampul vardı. Bu adaya elektrik gelebilir!','I hauled a dynamo out of the wreck, with three bulbs packed in sawdust beside it. This island could have electricity!', 'Saqué una dinamo del naufragio, con tres bombillas en serrín al lado. ¡Esta isla podría tener electricidad!'); return tr2('Saatlerce uğraştın; sonunda dinamo halatlarla kıyıya çıktı. Yanındaki sandıkta 3 ampul! ⚙️💡 (Evde makine dairesi kurmalısın.)','Hours of struggle; at last the dynamo comes ashore on ropes. A crate beside it holds 3 bulbs! ⚙️💡 (Build an engine room at the house.)', 'Horas de lucha; por fin la dinamo llega a tierra con cuerdas. ¡Una caja al lado trae 3 bombillas! ⚙️💡 (Construye una sala de máquinas en la casa.)'); } });
      break;
    case 'evler':
      if (!S.kitapAlindi) e.push({ ad:L('Okulun raflarındaki kitapları topla','Gather the books from the school shelves', 'Recoger los libros de los estantes de la escuela'), dk:30, en:1, fn:()=>{ S.kitapAlindi = true; ekle('kitap', 3); return tr2('Rutubetten kabarmış ama okunur üç kitap. 📕','Three books, swollen with damp but readable. 📕', 'Tres libros, hinchados por la humedad pero legibles. 📕'); } });
      break;
    case 'kadirga':
      e.push({ ad:L('Kumda eski para ara','Search the sand for old coins', 'Buscar monedas antiguas en la arena'), dk:60, en:4, kosul: S.bakti.para !== S.gun, neden:L('Bugün yeterince aradın.','You\'ve searched enough today.', 'Ya has buscado bastante hoy.'), fn:()=>{ S.bakti.para = S.gun; const k = sans(.4) && kolBul('para'); return k ? tr2('Kumun içinde yeşillenmiş bir sikke parladı!' + k[0], 'A green-crusted coin glints in the sand!' + k[1], '¡Una moneda cubierta de verdín brilla en la arena!' + (k[2] ?? k[1])) : tr2('Sadece kum ve kırık çanak parçaları.','Only sand and potsherds.', 'Solo arena y cascotes de cerámica.'); } });
      break;
    case 'tuccar': {
      const t = S.tuccar;
      for (const [mid, v] of Object.entries({ demir:3, ampul:4, bakirtel:4, pil:4, kitap:3, gramofon:14, kereste:2 })) e.push({ ad:L(`Al: ${K[mid].ik} ${K[mid].ad[0]} (−${v})`, `Buy: ${K[mid].ik} ${K[mid].ad[1]} (−${v})`, `Comprar: ${K[mid].ik} ${N(K[mid].ad)} (−${v})`), dk:5, en:0, kosul: t.kredi >= v, neden:'', fn:()=>{ t.kredi -= v; ekle(mid); return tr2(`${K[mid].ad[0]} aldın.`, `You get: ${K[mid].ad[1].toLowerCase()}.`, `Recibes: ${N(K[mid].ad).toLowerCase()}.`); } });
      if (S.kol && S.kol.para.length >= PARALAR.length && !S.paraSatildi) e.push({ ad:L('Sikke koleksiyonunu sat (+30)','Sell the coin collection (+30)', 'Vender la colección de monedas (+30)'), dk:10, en:0, fn:()=>{ S.paraSatildi = true; t.kredi += 30; return tr2('Kaptan büyüteçle uzun uzun baktı, sonra ıslık çaldı.','The captain studied them through a lens for a long time, then whistled.', 'El capitán las estudió largo rato con una lupa y luego silbó.'); } });
      break;
    }
  }
};
// takas değerleri: balık pahalı haftası
Object.defineProperty(TAKAS_DEGER, 'balik', { get(){ return S && S.balikPahali >= S.gun ? 2 : 1; }, enumerable:true, configurable:true });
// kumsal: kabuk koleksiyonu ve sahile vuran kereste
const _sahilTara = sahilTara;
sahilTara = function () {
  const r = _sahilTara();
  let tr = Array.isArray(r) ? r[0] : r, en = Array.isArray(r) ? r[1] : r, es = Array.isArray(r) ? (r[2] ?? r[1]) : r;
  if (sans(.14)) { const k = kolBul('kabuk'); if (k) { tr += k[0]; en += k[1]; es += k[2] ?? k[1]; } }
  if (sans(.2)) { ekle('kereste'); tr += ' Dalgalar düzgün bir tahta da atmış: 🪵 kereste.'; en += ' The waves also threw up a good plank: 🪵 timber.'; es += ' Las olas también trajeron un buen tablón: 🪵 madera.'; }
  if (S.kopek && sans(.3)) { const b = sec([['halat',2],['sise',2],['civi',2],['kumas',1],['demir',1]]); ekle(b); tr += ` Karabaş kumu eşeledi: ${K[b].ik} ${K[b].ad[0].toLowerCase()}!`; en += ` Karabaş dug in the sand: ${K[b].ik} ${K[b].ad[1].toLowerCase()}!`; es += ` Karabaş escarbó en la arena: ${K[b].ik} ${N(K[b].ad).toLowerCase()}!`; }
  return [tr, en, es];
};
// telsiz: aile ve dost
function aileVeDostEylemi(e) {
  if (!S.ev) return;
  if (!S.aile && S.ev.sv >= 6 && (S.yakinMektup || 0) >= 2) e.push({ ad:L('{ES_DAT} ve {YAKIN_DAT} haber gönder: “Adaya gelin”','Send word to {ES} and {YAKIN}: “Come to the island”', 'Mandar aviso a {ES} y {YAKIN}: “Venid a la isla”'), dk:30, en:0, ana:true,
    fn:()=>{ S.aile = { gelis:S.gun + 7 }; gunlukYaz('Aileme adaya gelmelerini söyledim. Bir hafta sonra tüccar teknesiyle gelecekler.','I told my family to come to the island. They\'ll arrive with the trader\'s boat in a week.', 'Les dije a los míos que vinieran a la isla. Llegarán con el barco del comerciante dentro de una semana.'); return tr2('Leyla mesajı iletti. Cevap ertesi akşam geldi: “Geliyoruz! Bir hafta sonra.”','Leyla passed on the message. The answer came the next evening: “We\'re coming! In a week.”', 'Leyla transmitió el mensaje. La respuesta llegó a la tarde siguiente: “¡Vamos! Dentro de una semana.”'); } });
  else if (!S.aile && S.ev.sv < 6) e.push({ bilgi:L('🏡 Ev “Sıvalı, camlı ev” seviyesine gelince ve {YAKIN} ile iki mektuplaşınca ailen adaya gelebilir.','🏡 Once the house reaches “Plastered house with windows” and you\'ve exchanged two letters with {YAKIN}, your family can come to the island.', '🏡 Cuando la casa llegue a “Casa encalada con ventanas” y hayas intercambiado dos cartas con {YAKIN}, tu familia podrá venir a la isla.') });
  if (oda('misafir') && !S.ziyaret) { const bekle = S.dostGun && S.gun < S.dostGun + 20; e.push({ ad:L('Eski bir dostu davet et','Invite an old friend', 'Invitar a un viejo amigo'), dk:30, en:0, kosul:!bekle, neden:L('Son ziyaretten beri 20 gün geçmeli.','20 days must pass since the last visit.', 'Deben pasar 20 días desde la última visita.'),
    fn:()=>{ const d = DOSTLAR[rnd(0, DOSTLAR.length - 1)]; S.dostGun = S.gun; S.ziyaret = { ad:d, bit:S.gun + 5 }; ekle('gaz', 2); ekle('konserve', 3); ekle('kahve'); S.g.mor = kis(S.g.mor + 15); return tr2(`${d[0]} iki gün sonra bir balıkçı teknesiyle geldi; yanında gaz, konserve ve kahve! Beş gün kalıp inşaatta yardım edecek.`, `${d[1]} arrived two days later on a fishing boat, with kerosene, tins and coffee! They\'ll stay five days and help with the building.`, `¡${d[2] || d[1]} llegó dos días después en una barca de pesca, con queroseno, conservas y café! Se quedará cinco días y ayudará con la obra.`); } }); }
}
const DOSTLAR = [['Eski dostun Kaptan Ömer','Your old friend Captain Ömer', 'Tu viejo amigo el capitán Ömer'],['Mahalleden Sevim Abla','Sevim from the old neighbourhood', 'Sevim, del antiguo barrio'],['Kuzenin Rüştü','Your cousin Rüştü', 'Tu primo Rüştü'],['Askerlik arkadaşın Cemal','Cemal, your old army mate', 'Cemal, tu antiguo compañero de la mili']];

// ---------------------------------------------------------------- EV PANELİ
let EV_SEKME = 'ev';
const istYaz = (ist, kondu = null) => Object.entries(ist).map(([id, n]) => { const k = kondu ? (kondu[id] || 0) : null, c = S.canta[id] || 0, tam = kondu ? k >= n : c >= n; return `<span class="malz-ogesi${tam ? ' mtam' : ''}">${K[id].ik} ${N(K[id].ad)} ${kondu ? `${k}/${n}` : n}${!tam ? ` <small>(${L('çantada','in bag', 'en la bolsa')} ${c})</small>` : ''}</span>`; }).join(' ');
const aletYaz = (alet) => (alet || []).map(a => `<span class="malz-ogesi${var_(a) ? ' mtam' : ''}">${K[a].ik} ${N(K[a].ad)}</span>`).join(' ');
const cubuk = (v, max, renk = '#d9a441') => `<div class="ev-cubuk"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%;background:${renk}"></i></div>`;

function evAc(sekme) {
  if (!S.ev) evKur();
  EV_SEKME = sekme || EV_SEKME;
  const ev = S.ev, sek = [['ev','🏠',L('Ev','House', 'Casa')],['oda','🚪',L('Odalar','Rooms', 'Cuartos')],['esya','🛋️',L('Eşya','Furniture', 'Muebles')],['halk','👥',L('Halk','People', 'Gente')],['proje','🏗️',L('Projeler','Projects', 'Proyectos')],['guc','⚡',L('Elektrik','Power', 'Energía')]];
  const L_ = []; // eylem listesi
  let ust = '';
  const yerde = evde();
  if (EV_SEKME === 'ev') {
    const d = EV_SV[ev.sv], s = EV_SV[ev.sv + 1];
    ust = `<div class="ev-kart"><div class="ev-ik">${d.ik}</div><div><b>${N(d.ad)}</b> <small>· ${L('Seviye','Level', 'Nivel')} ${ev.sv}/${EV_SV.length - 1}</small><br><small>${N(d.acik)}</small></div></div>
      <div class="ev-satir"><span>🛋️ ${L('Konfor','Comfort', 'Confort')}: <b>${konfor()}</b> · ${konforAd()}</span></div>
      ${ev.sv ? `<div class="ev-satir"><span>🧱 ${L('Sağlamlık','Soundness', 'Solidez')}: ${Math.round(ev.saglam)}/${d.dayan}</span>${cubuk(ev.saglam, d.dayan, ev.saglam < 30 ? '#d9534f' : '#5cb85c')}</div>` : ''}
      <div class="ev-satir"><span>🎖️ ${unvan()} · ${L('İtibar','Standing', 'Reputación')} ${itibar()}</span></div>
      <div class="bilgi">${L('Konfor her sabah moral ve enerji verir. Büyük ev kışın daha çok odun yakar, fırtınalar sağlamlığı düşürür.','Comfort gives morale and energy every morning. A big house burns more wood in winter; storms wear down its soundness.', 'El confort da moral y energía cada mañana. Una casa grande gasta más leña en invierno; las tormentas desgastan su solidez.')}</div>`;
    if (s) {
      if (!ev.proje) {
        ust += `<h4>${L('Sıradaki aşama','Next stage', 'Siguiente etapa')}: ${s.ik} ${N(s.ad)}</h4><div class="malz">${N(s.acik)}<br>${istYaz(s.ist)} ${aletYaz(s.alet)} · ⏱️ ${s.is} ${L('saat iş','work hours', 'horas de trabajo')}</div>`;
        L_.push({ ad:L(`🏗️ İnşaata başla: ${s.ad[0]}`, `🏗️ Start building: ${s.ad[1]}`, `🏗️ Empezar a construir: ${N(s.ad)}`), dk:10, en:0, ana:true, kosul: yerde, neden:L('Fenerde olmalısın.','You must be at the lighthouse.', 'Debes estar en el faro.'), fn:()=>evProjeBaslat() });
      } else {
        const p = ev.proje;
        ust += `<h4>🏗️ ${N(s.ad)}</h4><div class="malz">${istYaz(s.ist, p.kondu)}<br>${aletYaz(s.alet)}</div><div class="ev-satir"><span>⏱️ ${L('İş','Work', 'Trabajar')}: ${p.is.toFixed(1)}/${s.is} ${L('saat','h')}</span>${cubuk(p.is, s.is)}</div>`;
        const eks = yiginEksik(s.ist, p.kondu), konabilir = Object.keys(eks).some(id => var_(id));
        L_.push({ ad:L('📦 Malzemeleri yığ','📦 Pile up materials', '📦 Amontonar materiales'), dk:10, en:1, kosul: yerde && konabilir, neden: !yerde ? L('Fenerde olmalısın.','You must be at the lighthouse.', 'Debes estar en el faro.') : L('Çantanda gereken malzeme yok.','You have none of the needed materials.', 'No tienes ninguno de los materiales necesarios.'),
          fn:()=>{ const k = yig(s.ist, p.kondu); const b = evProjeKontrol(); return b || tr2('Yığdın: ' + k.join(', '), 'Piled: ' + k.join(', ')); } });
        const aletOk = (s.alet || []).every(a => var_(a));
        L_.push({ ad:L('🔨 İnşaatta çalış','🔨 Work on the build', '🔨 Trabajar en la obra'), dk:120, en:12, opt:{agir:true}, kosul: yerde && aletOk && p.is < s.is, neden: !yerde ? L('Fenerde olmalısın.','You must be at the lighthouse.', 'Debes estar en el faro.') : !aletOk ? L('Gereken aletler eksik.','Missing tools.', 'Faltan herramientas.') : L('İş tamam; malzemeler bekleniyor.','The work is done; waiting for materials.', 'El trabajo está hecho; esperando materiales.'),
          fn:()=>{ const x = 2 * [1, 1.2, 1.4, 1.6][oda('atolye')]; p.is += x; beceri('zanaat', 1); const b = evProjeKontrol(); return b || tr2(`İki saat çalıştın (+${x.toFixed(1)} saat iş).`, `You worked two hours (+${x.toFixed(1)} work hours).`, `Trabajaste dos horas (+${x.toFixed(1)} horas de trabajo).`); } });
      }
    } else ust += `<div class="bilgi">🏯 ${L('Evin tamamlandı. Ege\'de bunun bir eşi daha yok.','Your house is complete. There\'s nothing like it in the Aegean.', 'Tu casa está terminada. No hay otra igual en el Egeo.')}</div>`;
    if (ev.sv && ev.saglam < EV_SV[ev.sv].dayan) {
      const ist = ev.sv <= 2 ? { dal:3, lif:3 } : { kereste:2, civi:2, harc:1 };
      L_.push({ ad:L(`🔧 Evi onar (+30 sağlamlık): ${Object.entries(ist).map(([i, n]) => K[i].ik + n).join(' ')}`, `🔧 Repair the house (+30 soundness): ${Object.entries(ist).map(([i, n]) => K[i].ik + n).join(' ')}`, `🔧 Reparar la casa (+30 de solidez): ${Object.entries(ist).map(([i, n]) => K[i].ik + n).join(' ')}`), dk:90, en:8, opt:{agir:true}, kosul: yerde && Object.entries(ist).every(([i, n]) => var_(i, n)), neden:L('Malzeme eksik ya da fenerde değilsin.','Missing materials, or you\'re not at the lighthouse.', 'Faltan materiales, o no estás en el faro.'),
        fn:()=>{ for (const [i, n] of Object.entries(ist)) ekle(i, -n); ev.saglam = Math.min(EV_SV[ev.sv].dayan, ev.saglam + 30); return tr2('Çatlakları kapadın, gevşeyen yerleri sağlamlaştırdın.','You sealed the cracks and shored up the loose spots.', 'Sellaste las grietas y apuntalaste los puntos flojos.'); } });
    }
    if (oda('hamam')) { const k = oda('hamam'); L_.push({ ad:L('🛁 Hamamda yıkan','🛁 Bathe', '🛁 Bañarse'), dk:60, en:0, kosul: yerde && var_('tsu', 2) && (k < 2 || var_('odun')) && S.bakti.hamam !== S.gun, neden: S.bakti.hamam === S.gun ? L('Bugün yıkandın.','You bathed today.', 'Ya te bañaste hoy.') : L(`2 şişe tatlı su${k >= 2 ? ' ve 1 odun' : ''} gerekli.`, `Needs 2 bottles of fresh water${k >= 2 ? ' and 1 wood' : ''}.`, `Necesita 2 botellas de agua dulce${k >= 2 ? ' y 1 de leña' : ''}.`),
      fn:()=>{ S.bakti.hamam = S.gun; ekle('tsu', -2); ekle('sise', 2); if (k >= 2) ekle('odun', -1); S.g.mor = kis(S.g.mor + 10 + k * 5); if (k >= 2) S.g.sag = kis(S.g.sag + k * 3); delete S.durum.gunes; if (k >= 3) delete S.durum.bel; return tr2('Sıcak su, buhar… Yeniden doğmuş gibisin.','Hot water, steam… You feel reborn.', 'Agua caliente, vapor… Te sientes renacer.'); } }); }
  }
  if (EV_SEKME === 'oda') {
    const kurulu = Object.keys(ev.oda).length, slot = EV_SV[ev.sv].slot;
    ust = `<div class="bilgi">${L(`Oda yeri: <b>${kurulu}/${slot}</b>. Ev büyüdükçe yeni oda yeri açılır. Odalar 3 kademe geliştirilebilir.`, `Room slots: <b>${kurulu}/${slot}</b>. More slots open as the house grows. Each room has 3 tiers.`, `Espacios para cuartos: <b>${kurulu}/${slot}</b>. Se abren más espacios a medida que crece la casa. Cada cuarto tiene 3 niveles.`)}</div>`;
    for (const [id, o] of Object.entries(ODALAR)) {
      const k = oda(id), sonraki = o.k[k];
      ust += `<div class="tarif"><div class="tb"><b>${o.ik} ${N(o.ad)} ${'★'.repeat(k)}${'☆'.repeat(3 - k)}</b></div><div class="malz">${N(o.acik)}${k ? `<br>✓ ${o.etki(k)}` : ''}${sonraki ? `<br>${L('Sonraki','Next', 'Siguiente')}: ${o.etki(k + 1)}<br>${istYaz(sonraki.ist)}` : ''}</div></div>`;
      if (sonraki) { const yerOk = k > 0 || kurulu < slot, ok = yerde && yerOk && Object.entries(sonraki.ist).every(([i, n]) => var_(i, n)) && (id !== 'makine' || k > 0 || ev.sv >= 3);
        L_.push({ ad:L(`${o.ik} ${k ? 'Geliştir' : 'Kur'}: ${o.ad[0]} ${'★'.repeat(k + 1)}`, `${o.ik} ${k ? 'Upgrade' : 'Build'}: ${o.ad[1]} ${'★'.repeat(k + 1)}`, `${o.ik} ${k ? 'Mejorar' : 'Construir'}: ${N(o.ad)} ${'★'.repeat(k + 1)}`), dk:Math.round(zSure(sonraki.sure) * atolyeK() / 5) * 5, en:Math.round(sonraki.sure / 18), opt:{agir:true}, kosul:ok,
          neden: !yerde ? L('Fenerde olmalısın.','You must be at the lighthouse.', 'Debes estar en el faro.') : !yerOk ? L('Boş oda yeri yok; evi büyüt.','No free room slot; grow the house.', 'No hay espacio libre para cuartos; agranda la casa.') : L('Malzeme eksik.','Missing materials.', 'Faltan materiales.'),
          fn:()=>{ for (const [i, n] of Object.entries(sonraki.ist)) ekle(i, -n); ev.oda[id] = k + 1; beceri('zanaat', 2); S.puan += 2; gunlukYaz(`${o.ad[0]} ${k ? 'geliştirildi' : 'kuruldu'}.`, `${o.ad[1]} ${k ? 'upgraded' : 'built'}.`, `${N(o.ad)}: ${k ? 'mejorado' : 'construido'}.`); return tr2(`${o.ik} ${o.ad[0]} ${'★'.repeat(k + 1)} hazır! ${o.etki(k + 1)}`, `${o.ik} ${o.ad[1]} ${'★'.repeat(k + 1)} ready! ${o.etki(k + 1)}`, `¡${o.ik} ${N(o.ad)} ${'★'.repeat(k + 1)} listo! ${o.etki(k + 1)}`); } }); }
    }
  }
  if (EV_SEKME === 'esya') {
    ust = `<div class="bilgi">${L('Her eşya konfor verir; bazılarının özel bir faydası var.','Each piece adds comfort; some have special uses.', 'Cada mueble añade confort; algunos tienen usos especiales.')} 🛋️ ${konfor()}</div>`;
    for (const [id, f] of Object.entries(ESYALAR)) {
      const var__ = !!ev.esya[id];
      ust += `<div class="tarif esya${var__ ? ' tamam' : ''}"><div class="tb"><b>${f.ik} ${N(f.ad)}</b><span>${var__ ? '✓ ' : ''}+${f.konfor} 🛋️</span></div><div class="malz">${f.etki ? N(f.etki) + '<br>' : ''}${var__ ? '' : istYaz(f.ist)}</div></div>`;
      if (!var__) { const svOk = ev.sv >= f.sv, odaOk = !f.oda || oda(f.oda), kOk = !f.kosul || f.kosul(), mOk = Object.entries(f.ist).every(([i, n]) => var_(i, n));
        L_.push({ ad:`${f.ik} ${L('Yap','Make', 'Hacer')}: ${N(f.ad)}`, dk:Math.round(zSure(f.sure) * atolyeK() / 5) * 5, en:Math.round(f.sure / 20), kosul: yerde && svOk && odaOk && kOk && mOk,
          neden: !yerde ? L('Fenerde olmalısın.','You must be at the lighthouse.', 'Debes estar en el faro.') : !svOk ? L(`Ev seviyesi ${f.sv} gerekli (${EV_SV[f.sv].ad[0]}).`, `Needs house level ${f.sv} (${EV_SV[f.sv].ad[1]}).`, `Necesita la casa en nivel ${f.sv} (${N(EV_SV[f.sv].ad)}).`) : !odaOk ? L(`${ODALAR[f.oda].ad[0]} gerekli.`, `Needs a ${ODALAR[f.oda].ad[1].toLowerCase()}.`, `Necesita: ${N(ODALAR[f.oda].ad).toLowerCase()}.`) : !kOk ? N(f.neden) : L('Malzeme eksik.','Missing materials.', 'Faltan materiales.'),
          fn:()=>{ for (const [i, n] of Object.entries(f.ist)) ekle(i, -n); ev.esya[id] = true; beceri('zanaat', 1); return tr2(`${f.ik} ${f.ad[0]} yerine kondu. Konfor +${f.konfor}.`, `${f.ik} ${f.ad[1]} is in place. Comfort +${f.konfor}.`, `${f.ik} ${N(f.ad)} ya está en su sitio. Confort +${f.konfor}.`); } }); }
    }
  }
  if (EV_SEKME === 'halk') {
    const n = sakinSay();
    ust = `<div class="ev-satir"><span>👥 ${n} ${L('kişi','people', 'personas')} · 🛏️ ${L('Yatak','Beds', 'Camas')} ${kapasite()} · 🍽️ ${L('Günde','Per day', 'Al día')} ${Math.ceil(n * (sakinVar('nermin') ? .7 : 1))} ${L('öğün','meals', 'comidas')}</span></div>
      <div class="bilgi">${L('Ada halkı fırtınadan sonra kurtardığın kazazedelerden ve onarılan köy evlerine gelenlerden oluşur. Her biri bir iş yapar ama yemek ister. Aç ya da yataksız kalırlarsa mutsuz olur, sonunda giderler.','The islanders are castaways you rescued after storms and settlers who came to the restored village houses. Each does a job but needs food. If they go hungry or without a bed they grow unhappy and eventually leave.', 'Los isleños son náufragos que rescataste tras las tormentas y colonos que vinieron a las casas restauradas del pueblo. Cada uno tiene un oficio, pero necesita comida. Si pasan hambre o no tienen cama, se ponen tristes y acaban yéndose.')}</div>`;
    if (S.aile && S.aile.geldi) ust += `<div class="tarif"><div class="tb"><b>👨‍👩‍👧 ${L('{ES} ve {YAKIN}','{ES} and {YAKIN}', '{ES} y {YAKIN}')}</b></div><div class="malz">${L('Ailen seninle. Her gün moral +8; günde 2 öğün yerler.','Your family is with you. +8 morale a day; they eat 2 meals a day.', 'Tu familia está contigo. +8 de moral al día; comen 2 veces al día.')}</div></div>`;
    if (S.ziyaret) ust += `<div class="tarif"><div class="tb"><b>🧳 ${N(S.ziyaret.ad)}</b></div><div class="malz">${L(`${S.ziyaret.bit - S.gun} gün daha kalacak.`, `Staying ${S.ziyaret.bit - S.gun} more days.`, `Se queda ${S.ziyaret.bit - S.gun} días más.`)}</div></div>`;
    for (const [id, s] of Object.entries(S.sakin)) {
      const d = SAKINLER[id];
      ust += `<div class="tarif"><div class="tb"><b>${d.ik} ${N(d.ad)}</b><span>${s.mutlu >= 70 ? '😊' : s.mutlu >= 40 ? '😐' : '😟'} ${Math.round(s.mutlu)}</span></div>${cubuk(s.mutlu, 100, s.mutlu < 30 ? '#d9534f' : '#5cb85c')}<div class="malz">${N(d.is)}${!s.istek ? `<br>💬 ${N(d.istek.metin)}<br>${istYaz(d.istek.ist)}` : `<br>✓ ${N(d.istek.odul)}`}</div></div>`;
      L_.push({ ad:L(`💬 ${d.ad[0]} ile sohbet et`, `💬 Talk with ${d.ad[1]}`, `💬 Hablar con ${N(d.ad)}`), dk:30, en:0, kosul: yerde && s.sohbet !== S.gun, neden: s.sohbet === S.gun ? L('Bugün konuştunuz.','You talked today.', 'Ya hablasteis hoy.') : L('Fenerde olmalısın.','You must be at the lighthouse.', 'Debes estar en el faro.'),
        fn:()=>{ s.sohbet = S.gun; s.mutlu = Math.min(100, s.mutlu + 10); S.g.mor = kis(S.g.mor + 5); delete S.durum.yalniz; return tr2(`${d.ad[0]} ile uzun uzun konuştunuz. İkiniz de hafifledin.`, `You and ${d.ad[1]} talked for a long time. You both feel lighter.`, `Tú y ${N(d.ad)} hablasteis largo rato. Los dos os sentís más ligeros.`); } });
      if (!s.istek) L_.push({ ad:L(`🎁 ${d.ad[0]}: isteğini karşıla`, `🎁 ${d.ad[1]}: fulfil the request`, `🎁 ${N(d.ad)}: cumplir su petición`), dk:15, en:0, kosul: Object.entries(d.istek.ist).every(([i, c]) => var_(i, c)), neden:L('Malzeme eksik.','Missing items.', 'Faltan objetos.'),
        fn:()=>{ for (const [i, c] of Object.entries(d.istek.ist)) ekle(i, -c); s.istek = true; s.mutlu = 100; S.puan += 4; if (id === 'lutfi') ekle('ilac', 2); gunlukYaz(`${d.ad[0]}\'ın isteğini yerine getirdim.`, `I did what ${d.ad[1]} asked.`, `Hice lo que ${N(d.ad)} me pidió.`); return tr2(`${d.ik} ${N(d.istek.odul)}`, `${d.ik} ${N(d.istek.odul)}`); } });
    }
    if (!n) ust += `<div class="bilgi">${L('Henüz adada senden başka kimse yok. Fırtınalı gecelerden sonra denizi gözle.','No one else lives on the island yet. Watch the sea after stormy nights.', 'Todavía no vive nadie más en la isla. Vigila el mar después de las noches de tormenta.')}</div>`;
    ust += `<div class="ev-satir"><span>🛡️ ${L('Baskın savunması','Raid defence', 'Defensa contra asaltos')}: ${savunma()}/100</span>${cubuk(savunma(), 100, '#4a9bd1')}</div><div class="bilgi">${L('Çit +30, köpek +30, kilit +15, her sakin +10.','Fence +30, dog +30, lock +15, each islander +10.', 'Valla +30, perro +30, cerradura +15, cada isleño +10.')}</div>`;
  }
  if (EV_SEKME === 'proje') {
    ust = `<div class="bilgi">${L('Büyük işler haftalar sürer: malzemeyi yığar, sonra yerinde çalışırsın. Marangoz ve misafirler de yardım eder.','Big works take weeks: pile up the materials, then work on site. The carpenter and guests help too.', 'Las grandes obras llevan semanas: amontona los materiales y luego trabaja en la obra. El carpintero y los invitados también ayudan.')}</div>`;
    for (const [id, P] of Object.entries(PROJELER)) {
      const s = S.proj[id], acik = P.kosul();
      if (!acik && !s) { ust += `<div class="tarif kilitli"><div class="tb"><b>🔒 ${N(P.ad)}</b></div></div>`; continue; }
      const burada = S.yer === P.yer;
      ust += `<div class="tarif${s && s.bitti ? ' tamam' : ''}"><div class="tb"><b>${P.ik} ${N(P.ad)}</b><span>${s && s.bitti ? '✓' : '📍 ' + N(YERLER[P.yer].ad)}</span></div><div class="malz">${N(P.acik)}${s && s.bitti ? '' : `<br>${istYaz(P.ist, s ? s.kondu : null)} ${aletYaz(P.alet)}${s ? `<br>⏱️ ${s.is.toFixed(1)}/${P.is} ${L('saat','h')}` : ''}`}</div>${s && !s.bitti ? cubuk(s.is, P.is) : ''}</div>`;
      if (s && s.bitti) continue;
      if (!s) { L_.push({ ad:L(`${P.ik} Başlat: ${P.ad[0]}`, `${P.ik} Start: ${P.ad[1]}`, `${P.ik} Empezar: ${N(P.ad)}`), dk:10, en:0, kosul: burada, neden:L(`${YERLER[P.yer].ad[0]} bölgesinde olmalısın.`, `You must be at ${YERLER[P.yer].ad[1]}.`, `Debes estar en: ${N(YERLER[P.yer].ad)}.`), fn:()=>{ S.proj[id] = { kondu:{}, is:0 }; return tr2(`${P.ad[0]} için yer işaretlendi.`, `The site for the ${P.ad[1].toLowerCase()} is marked out.`, `Se ha marcado el terreno: ${N(P.ad).toLowerCase()}.`); } }); continue; }
      const eks = yiginEksik(P.ist, s.kondu), aletOk = (P.alet || []).every(a => var_(a));
      L_.push({ ad:L(`📦 Yığ: ${P.ad[0]}`, `📦 Pile up: ${P.ad[1]}`, `📦 Amontonar: ${N(P.ad)}`), dk:10, en:1, kosul: burada && Object.keys(eks).some(i => var_(i)), neden: !burada ? L(`${YERLER[P.yer].ad[0]} bölgesinde olmalısın.`, `You must be at ${YERLER[P.yer].ad[1]}.`, `Debes estar en: ${N(YERLER[P.yer].ad)}.`) : L('Gereken malzeme yok.','None of the needed materials.', 'No tienes ninguno de los materiales necesarios.'), fn:()=>{ const k = yig(P.ist, s.kondu); return projeKontrol(id) || tr2('Yığdın: ' + k.join(', '), 'Piled: ' + k.join(', ')); } });
      L_.push({ ad:L(`🔨 Çalış: ${P.ad[0]}`, `🔨 Work: ${P.ad[1]}`, `🔨 Trabajar: ${N(P.ad)}`), dk:120, en:12, opt:{agir:true}, kosul: burada && aletOk && s.is < P.is, neden: !burada ? L(`${YERLER[P.yer].ad[0]} bölgesinde olmalısın.`, `You must be at ${YERLER[P.yer].ad[1]}.`, `Debes estar en: ${N(YERLER[P.yer].ad)}.`) : !aletOk ? L('Gereken aletler eksik.','Missing tools.', 'Faltan herramientas.') : L('İş tamam; malzeme bekleniyor.','Work done; waiting for materials.', 'Trabajo hecho; esperando materiales.'),
        fn:()=>{ const x = 2 * [1, 1.2, 1.4, 1.6][oda('atolye')]; s.is += x; beceri('zanaat', 1); return projeKontrol(id) || tr2(`İki saat çalıştın (+${x.toFixed(1)}).`, `You worked two hours (+${x.toFixed(1)}).`, `Trabajaste dos horas (+${x.toFixed(1)}).`); } });
    }
  }
  if (EV_SEKME === 'guc') {
    const el = S.elek, am = akuMax();
    ust = `<div class="ev-satir"><span>⚡ ${el.var ? L('Elektrik var','Power on', 'Hay electricidad') : L('Elektrik yok','No power', 'Sin electricidad')}${am ? ` · 🔋 ${Math.round(el.sarj)}/${am}` : ''}</span>${am ? cubuk(el.sarj, am, '#f0c040') : ''}</div>
      <div class="malz">⚙️ ${L('Jeneratör','Generator', 'Generador')}: ${el.jen ? (el.acik ? L('çalışıyor (5 saatte 1 gaz)','running (1 kerosene per 5 h)', 'en marcha (1 de queroseno cada 5 h)') : L('durduruldu','stopped', 'parado')) : L('yok','none', 'ninguno')} · 🌬️ ${L('Yel değirmeni','Windmill', 'Molino de viento')}: ${el.yel ? L('dönüyor','turning', 'girando') : L('yok','none', 'ninguno')} · 💡 ${L('Elektrikli fener','Electric lamp', 'Lámpara eléctrica')}: ${el.lambaE ? '✓' : '—'}</div>
      <div class="bilgi">${L('Elektrikli fener ne gaz ne fitil yakar. Akü, rüzgârın ve jeneratörün ürettiğini saklar. Önce gemiden dinamoyu çıkar, sonra evde makine dairesi kur.','The electric lamp burns neither oil nor wick. The battery stores what the wind and generator make. First haul the dynamo out of the wreck, then build an engine room.', 'La lámpara eléctrica no gasta aceite ni mecha. La batería guarda lo que producen el viento y el generador. Primero saca la dinamo del naufragio y luego construye una sala de máquinas.')}</div>`;
    if (!el.jen) L_.push({ ad:L('⚙️ Jeneratörü kur','⚙️ Install the generator', '⚙️ Instalar el generador'), dk:240, en:14, opt:{agir:true}, kosul: yerde && oda('makine') >= 1 && var_('dinamo') && var_('bakirtel', 2) && var_('demir', 3) && var_('yag'), neden:L('Makine dairesi ★, bozuk jeneratör, 2 bakır tel, 3 demir ve 1 zeytinyağı gerekli.','Needs engine room ★, the broken generator, 2 copper wire, 3 iron and 1 olive oil.', 'Necesita sala de máquinas ★, el generador averiado, 2 de alambre de cobre, 3 de hierro y 1 de aceite de oliva.'),
      fn:()=>{ ekle('dinamo', -1); ekle('bakirtel', -2); ekle('demir', -3); ekle('yag', -1); ekle('sise'); el.jen = true; el.acik = true; beceri('zanaat', 4); S.puan += 5; gunlukYaz('Jeneratör çalıştı! Kumcuk\'ta ilk kez elektrik var.','The generator runs! For the first time there\'s electricity on Kumcuk.', '¡El generador funciona! Por primera vez hay electricidad en Kumcuk.'); return tr2('Bobinleri yeniden sardın, yağladın, ipi çektin… Pat pat pat! Ampul titredi ve yandı! ⚡','You rewound the coils, oiled it, pulled the cord… Put-put-put! The bulb flickered and lit! ⚡', 'Rebobinaste las bobinas, lo engrasaste, tiraste del cordón… ¡Put-put-put! ¡La bombilla parpadeó y se encendió! ⚡'); } });
    else L_.push({ ad: el.acik ? L('⏹️ Jeneratörü durdur','⏹️ Stop the generator', '⏹️ Parar el generador') : L('▶️ Jeneratörü çalıştır','▶️ Start the generator', '▶️ Arrancar el generador'), dk:5, en:0, kosul: yerde && (el.acik || var_('gaz')), neden:L('Gaz yağı gerekli.','Needs kerosene.', 'Necesita queroseno.'), fn:()=>{ el.acik = !el.acik; return el.acik ? tr2('Jeneratör gürültüyle çalıştı.','The generator roars to life.', 'El generador ruge al arrancar.') : tr2('Jeneratör sustu.','The generator falls silent.', 'El generador se calla.'); } });
    if (!el.lambaE) L_.push({ ad:L('💡 Fenere elektrikli lamba tak','💡 Fit an electric lamp in the lighthouse', '💡 Instalar una lámpara eléctrica en el faro'), dk:180, en:8, kosul: yerde && (el.jen || el.yel) && var_('ampul') && var_('bakirtel', 2), neden:L('Jeneratör ya da yel değirmeni, 1 ampul ve 2 bakır tel gerekli.','Needs a generator or windmill, 1 bulb and 2 copper wire.', 'Necesita un generador o un molino, 1 bombilla y 2 de alambre de cobre.'),
      fn:()=>{ ekle('ampul', -1); ekle('bakirtel', -2); el.lambaE = true; S.puan += 5; gunlukYaz('Fenere elektrikli lamba taktım. Nikos bunu görse ne derdi?','I fitted an electric lamp in the lighthouse. What would Nikos say if he saw it?', 'Instalé una lámpara eléctrica en el faro. ¿Qué diría Nikos si la viera?'); return tr2('Kabloyu kuleye çektin, ampulü merceğin odağına yerleştirdin. Artık gaz da fitil de gerekmez; yeter ki elektrik olsun.','You ran the cable up the tower and set the bulb at the lens\'s focus. No more oil or wicks, as long as there\'s power.', 'Subiste el cable por la torre y pusiste la bombilla en el foco de la lente. Se acabaron el aceite y las mechas, mientras haya electricidad.'); } });
    else L_.push({ ad:L('💡 Elektrikli feneri yak','💡 Switch on the electric lamp', '💡 Encender la lámpara eléctrica'), dk:5, en:0, kosul: el.var && !S.lamba.acik && S.riza.geceGun !== S.gun, neden: S.lamba.acik ? L('Zaten yanıyor.','Already lit.', 'Ya está encendida.') : L('Elektrik yok.','No power.', 'No hay electricidad.'), fn:()=>{ S.lamba.acik = true; S.lamba.yakit = Math.max(S.lamba.yakit, .5); S.ist.yakit++; return tr2('Şalteri kaldırdın. Fener bembeyaz bir ışıkla parladı. ⚡','You threw the switch. The lamp blazed with white light. ⚡', 'Bajaste el interruptor. La lámpara brilló con luz blanca. ⚡'); } });
  }
  const tab = sek.map(([id, ik, ad]) => `<button class="sekme${EV_SEKME === id ? ' secili' : ''}" onclick="evAc('${id}')">${ik} ${ad}</button>`).join('');
  sayfaAc(`<h3><span>🏠</span>${L('Bekçi evi','Keeper\'s house', 'Casa del farero')}</h3><div class="sekmeler ev-sekmeler">${tab}</div>${ust}${L_.length ? `<h4>${L('Yapılabilecekler','What you can do', 'Lo que puedes hacer')}</h4>` : ''}${eylemHtml(L_)}${kapatBtn()}`);
}

// ---------------------------------------------------------------- üretim menüsü: sekmeli
let URET_SEKME = 'yemek';
function uretAc(sekme) {
  URET_SEKME = sekme || URET_SEKME;
  const kat = (t) => { const v = Object.keys(t.ver)[0]; if (URET_KAT.alet.includes(t.id) || K[v].alet) return 'alet'; if (URET_KAT.malzeme.includes(t.id) || t.yapi) return 'malzeme'; if (K[v].yemek || K[v].icecek) return 'yemek'; return 'malzeme'; };
  const sek = [['yemek','🍲',L('Yemek','Food', 'Comida')],['alet','🔧',L('Alet','Tools', 'Herramientas')],['malzeme','🧱',L('Malzeme','Materials', 'Materiales')],['yapi','🏗️',L('Yapılar','Structures', 'Estructuras')]];
  let icerik = '';
  if (URET_SEKME !== 'yapi') icerik = TARIFLER.filter(t => kat(t) === URET_SEKME).map(t => {
    const eksik = eksikler(t.ist, t.alet);
    if (t.ates && !(S.yer === 'fener' && S.ates > 0)) eksik.push(L('fenerde yanan ocak','a lit hearth at the lighthouse', 'un hogar encendido en el faro'));
    if (t.yapi && !(S.yapi[t.yapi] && S.yer === YAPILAR[t.yapi].yer)) eksik.push(L('fenerdeki tuğla fırını','the brick kiln at the lighthouse', 'el horno de ladrillos del faro'));
    const v = Object.keys(t.ver)[0], n = t.ver[v];
    const malz = Object.entries(t.ist).map(([id,c]) => `${K[id].ik} ${c} ${N(K[id].ad)}`).concat((t.alet||[]).map(a => `${K[a].ik} ${N(K[a].ad)} ${L('(kalır)','(kept)', '(se conserva)')}`)).concat(t.ates ? [L('🔥 ocak','🔥 hearth', '🔥 hogar')] : []).concat(t.yapi ? [L('🧱 fırın','🧱 kiln', '🧱 horno')] : []).join(' + ');
    const sure = Math.round(zSure(t.sure) * atolyeK() / 5) * 5;
    return `<div class="tarif${eksik.length ? '' : ' hazir'}"><div class="tb"><b>${K[v].ik} ${N(K[v].ad)}${n > 1 ? ' ×' + n : ''}</b><button ${eksik.length ? 'disabled' : ''} onclick="uret('${t.id}')">${L('Üret','Craft', 'Artesanía')} · ${sure} ${L('dk','min')}</button></div><div class="malz">${malz}</div>${eksik.length ? `<div class="uyari">${L('Eksik','Missing', 'Falta')}: ${eksik.join(', ')}</div>` : ''}</div>`;
  }).sort((a, b) => (b.includes(' hazir') ? 1 : 0) - (a.includes(' hazir') ? 1 : 0)).join('');
  else icerik = Object.entries(YAPILAR).map(([id, y]) => {
    const yk = YERKART[id];
    if (S.yapi[id]) return `<div class="tarif"><div class="tb"><b>${yk.ik} ${N(yk.ad)}</b><span class="iyi-yazi">✓ ${L('Kuruldu','Built', 'Construido')}</span></div></div>`;
    const eksik = eksikler(y.ist, y.alet);
    if (S.yer !== y.yer) eksik.push(L(`${YERLER[y.yer].ad[0]} bölgesinde kurulur`, `Built at: ${YERLER[y.yer].ad[1]}`, `Construido en: ${N(YERLER[y.yer].ad)}`));
    const malz = Object.entries(y.ist).map(([id,c]) => `${K[id].ik} ${c} ${N(K[id].ad)}`).concat((y.alet||[]).map(a => `${K[a].ik} ${N(K[a].ad)} ${L('(kalır)','(kept)', '(se conserva)')}`)).join(' + ');
    return `<div class="tarif"><div class="tb"><b>${yk.ik} ${N(yk.ad)}</b><button ${eksik.length ? 'disabled' : ''} onclick="insa('${id}')">${L('Kur','Build', 'Construir')} · ${sureStr(Math.round(zSure(y.sure) * atolyeK() / 5) * 5)}</button></div><div class="malz">${N(y.acik)}<br>${malz}</div>${eksik.length ? `<div class="uyari">${L('Eksik','Missing', 'Falta')}: ${eksik.join(', ')}</div>` : ''}</div>`;
  }).join('');
  const tab = sek.map(([id, ik, ad]) => `<button class="sekme${URET_SEKME === id ? ' secili' : ''}" onclick="uretAc('${id}')">${ik} ${ad}</button>`).join('');
  sayfaAc(`<h3><span>🔨</span>${L('Üret','Craft', 'Artesanía')}</h3><div class="sekmeler">${tab}</div><div class="aciklama">${L('Aletler kullanılınca kaybolmaz. Zanaat seviyen','Tools are not used up. Craft level', 'Las herramientas no se gastan. Nivel de fabricación')}: ${sev('zanaat')}${oda('atolye') ? ' · 🛠️ ' + L('atölye hızı','workshop speed', 'velocidad del taller') : ''}</div>${icerik || `<div class="bilgi">—</div>`}${kapatBtn()}`);
}

// ---------------------------------------------------------------- kurtarmada yeni seçenekler ve son
SONLAR.ada = { ik:'🏡', ad:['Kumcuk Köyü','Kumcuk Village', 'El pueblo de Kumcuk'] };
const _kurtarmaSec = OLAYLAR.kurtarma.secenek;
OLAYLAR.kurtarma.secenek = () => [
  ..._kurtarmaSec(),
  ...(S.aile && S.aile.geldi ? [{ ad:['Ailecek adada kal','Stay on the island with the family', 'Quedarse en la isla con la familia'], fn:()=>{ bitir('ada'); } }] : []),
  { ad:['Kal; ada artık evim (oyun sürer)','Stay; the island is my home now (keep playing)', 'Quedarse; la isla es ahora mi hogar (seguir jugando)'], fn:()=>{ S.sonsuz = true; S.kaldi = true; S.puan += 5; gunlukYaz('Kurtarma gemisine el salladım ve iskelede kaldım. Burası artık evim.','I waved the rescue ship off and stayed on the jetty. This is my home now.', 'Despedí al barco de rescate y me quedé en el muelle. Este es mi hogar ahora.'); return ['Kaptan şapkasını salladı: “Erzak gemisi her ay uğrayacak, bekçi!” Gemi uzaklaşırken arkanı döndün; ev, fener ve yapılacak bir sürü iş seni bekliyor.', 'The captain waved his cap: “The supply ship will call every month, keeper!” As the ship pulled away you turned around: the house, the lighthouse and plenty of work are waiting.', 'El capitán agitó la gorra: “¡El barco de suministros pasará cada mes, farero!” Mientras el barco se alejaba te diste la vuelta: te esperan la casa, el faro y mucho trabajo.']; } },
];
const _SON = SON_METINLERI;
SON_METINLERI = function (son, o) {
  if (son !== 'ada') return _SON(son, o);
  const n = sakinSay(), ev = EV_SV[S.ev.sv];
  return [`Kurtarma gemisi boş döndü. Kaptan iskelede durup uzun uzun baktı: fener, ${ev.ad[0].toLowerCase()}, ${n ? n + ' kişinin yaşadığı köy evleri, ' : ''}bahçe, çocuk sesleri.<br><br>“Burası artık bir köy,” dedi.<br><br>Yıllar sonra haritalarda Kumcuk\'un yanına küçük bir işaret kondu: <i>yerleşim</i>. {AD} her akşam lambayı yakmadan önce verandada oturdu, {ES} kahveyi getirdi, {YAKIN} ise feneri saymayı öğrendi: bir, iki, üç… ve ışık.`,
          `The rescue ship sailed home empty. The captain stood on the jetty and looked for a long time: the lighthouse, the ${ev.ad[1].toLowerCase()}, ${n ? 'village houses where ' + n + ' people lived, ' : ''}the garden, children\'s voices.<br><br>“This is a village now,” he said.<br><br>Years later the charts marked a small sign beside Kumcuk: <i>settlement</i>. Every evening before lighting the lamp {AD} sat on the veranda, {ES} brought the coffee, and {YAKIN} learned to count the light: one, two, three… and the flash.`, `El barco de rescate volvió vacío. El capitán se quedó en el muelle mirando largo rato: el faro, ${N(ev.ad).toLowerCase()}, ${n ? 'casas del pueblo donde vivían ' + n + ' personas, ' : ''}el huerto, voces de niños.<br><br>“Esto ya es un pueblo”, dijo.<br><br>Años después las cartas náuticas marcaron una pequeña señal junto a Kumcuk: <i>asentamiento</i>. Cada tarde, antes de encender la lámpara, {AD} se sentaba en el porche, {ES} traía el café y {YAKIN} aprendía a contar la luz: una, dos, tres… y el destello.`];
};

// ---------------------------------------------------------------- sahne: ev, değirmen, köpek
function evCiz(p, o) {
  const ev = S.ev; if (!ev) return;
  if (S.yer === 'tepe' && S.elek.yel) {
    const x = 120, y = o.dz - 40;
    p.push(`<polygon points="${x-6},${y} ${x+6},${y} ${x+3},${y-46} ${x-3},${y-46}" fill="${o.geceMi ? '#2a2620' : '#e8e0cc'}"/><g class="${o.anim ? 'don' : ''}" style="transform-origin:${x}px ${y-46}px">${[0,90,180,270].map(a => `<rect x="${x-2}" y="${y-76}" width="4" height="30" fill="${o.geceMi ? '#3a3328' : '#8a6a44'}" transform="rotate(${a} ${x} ${y-46})"/>`).join('')}</g>`);
  }
  if (S.yer !== 'fener') return;
  if (S.kopek) p.push(`<g transform="translate(330,${o.dz - 2})"><ellipse cx="0" cy="0" rx="8" ry="4" fill="#1a1a1a"/><circle cx="8" cy="-4" r="3.5" fill="#1a1a1a"/><path d="M-8 -1 q-4 -4 -3 -8" stroke="#1a1a1a" stroke-width="1.6" fill="none"/></g>`);
  const sv = ev.sv; if (!sv) return;
  const gece_ = o.geceMi, isik = gece_ && (S.ates > 0 || (S.elek.var && ev.esya.ampulE) || ev.esya.gazlamba);
  const pen = isik ? (S.elek.var && ev.esya.ampulE ? '#fff3c4' : '#ffb24d') : (gece_ ? '#14161c' : (sv >= 6 ? '#9fc6dc' : '#3a332a'));
  const tas = sv >= 6 ? (gece_ ? '#bdb8ad' : '#f4efe4') : sv >= 3 ? (gece_ ? '#4a4a4f' : '#9a9184') : (gece_ ? '#3a2c20' : '#8a6a44');
  const cati = sv >= 5 ? (gece_ ? '#5a2620' : '#b8442e') : sv >= 3 ? (gece_ ? '#2b2b2b' : '#5a5048') : (gece_ ? '#3a3020' : '#a88a50');
  const w = sv >= 8 ? 70 : sv >= 4 ? 52 : sv >= 3 ? 46 : 36, h = sv >= 8 ? 40 : sv >= 3 ? 24 : 18;
  const x = (sv >= 8 ? 226 : 236) - w / 2, y = o.dz - 10;
  if (sv >= 9) p.push(`<rect x="${x - 26}" y="${y - 8}" width="${w + 40}" height="8" fill="${gece_ ? '#3d3a35' : '#a39888'}"/><circle cx="${x - 16}" cy="${y - 20}" r="12" fill="${gece_ ? '#1e2a1c' : '#5f8a3a'}"/><rect x="${x - 17}" y="${y - 10}" width="3" height="10" fill="#4a3626"/>`);
  if (sv >= 3) p.push(`<rect x="${x - 3}" y="${y - 4}" width="${w + 6}" height="6" fill="${gece_ ? '#2a2a2e' : '#6f675c'}"/>`);
  p.push(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${tas}" stroke="${gece_ ? '#111' : '#3a332a'}" stroke-width="1"/>`);
  if (sv >= 8) p.push(`<line x1="${x}" y1="${y - h / 2}" x2="${x + w}" y2="${y - h / 2}" stroke="${gece_ ? '#222' : '#b9b2a4'}" stroke-width="1.2"/>`);
  p.push(`<polygon points="${x - 5},${y - h} ${x + w + 5},${y - h} ${x + w / 2},${y - h - (sv >= 5 ? 18 : 14)}" fill="${cati}"/>`);
  if (sv <= 2) p.push(`<path d="M${x - 5} ${y - h} l${w + 10} 0" stroke="${gece_ ? '#2a2018' : '#7a6030'}" stroke-width="2" stroke-dasharray="3 2"/>`);
  p.push(`<rect x="${x + w / 2 - 4}" y="${y - 12}" width="8" height="12" fill="${gece_ ? '#1d1712' : '#4a3626'}"/>`);
  const pencere = sv >= 8 ? [[x + 8, y - h + 5], [x + w - 18, y - h + 5], [x + 8, y - 17], [x + w - 18, y - 17]] : sv >= 2 ? [[x + 5, y - h + 6], [x + w - 15, y - h + 6]] : [[x + 5, y - h + 5]];
  pencere.forEach(([px, py]) => p.push(`<rect x="${px}" y="${py}" width="10" height="${sv >= 6 ? 9 : 7}" fill="${pen}" stroke="${gece_ ? '#111' : '#3a332a'}" stroke-width=".8"/>`));
  if (isik) p.push(`<circle cx="${x + w / 2}" cy="${y - h / 2}" r="${w * .7}" fill="url(#isik)" opacity=".35"/>`);
  if (sv >= 7) { p.push(`<rect x="${x - 8}" y="${y - 12}" width="${w + 16}" height="2.5" fill="${gece_ ? '#2a2018' : '#7a5634'}"/>`); for (let i = 0; i < 5; i++) p.push(`<rect x="${x - 7 + i * (w + 12) / 4}" y="${y - 12}" width="2" height="12" fill="${gece_ ? '#2a2018' : '#7a5634'}"/>`); }
  if (ev.saglam < 30) p.push(`<path d="M${x + 6} ${y - h + 2} l6 8 l-4 6" stroke="#222" stroke-width="1.2" fill="none"/>`);
  if (S.ates > 0 && sv >= 3) p.push(`<rect x="${x + w - 12}" y="${y - h - 16}" width="5" height="10" fill="${gece_ ? '#2b2b2b' : '#6f675c'}"/>`);
  if (S.elek.jen && S.elek.acik && !gece_) p.push(`<path class="${o.anim ? 'duman' : ''}" d="M${x + w + 6} ${y - 6} q4 -6 0 -10" stroke="#888" stroke-opacity=".5" stroke-width="2" fill="none"/>`);
}
const _ekSahne = ekSahne;
ekSahne = function (p, o) { evCiz(p, o); _ekSahne(p, o); };

// ================================================================ 0.9 RAHATLIK: günlük görevler, kayıt yuvaları, ansiklopedi, eğitim, rekorlar
Object.assign(TAKAS_DEGER, { sizma:9, bal:4, pekmez:4, uzum:1, kalamar:1, buyukbalik:3 });

// ---------------------------------------------------------------- sayaçlar
const _ekle09 = ekle;
ekle = function (id, n = 1) {
  const r = _ekle09(id, n);
  if (n > 0 && S) { S.gorEsya = S.gorEsya || []; if (!S.gorEsya.includes(id)) S.gorEsya.push(id); if (S.gg) S.gg.say['al:' + id] = (S.gg.say['al:' + id] || 0) + n; }
  return r;
};
const _uret09 = uret;
uret = function (id) {
  const t = TARIFLER.find(x => x.id === id);
  if (t && S.gg && !eksikler(t.ist, t.alet).length) S.gg.say.uret = (S.gg.say.uret || 0) + 1;
  return _uret09(id);
};
const _diyet09 = diyet;
diyet = function (id) { if (S.gg && TARIFLER.some(t => t.ver[id])) S.gg.say.ye = (S.gg.say.ye || 0) + 1; return _diyet09(id); };

// ---------------------------------------------------------------- GÜNLÜK GÖREVLER
const GG_TIP = {
  balik:   { ik:'🐟', n:[2,4], say:'al:balik', ad:n=>[`${n} balık tut`, `Catch ${n} fish`, `Pesca ${n} peces`] },
  odun:    { ik:'🪵', n:[3,6], say:'al:odun', ad:n=>[`${n} odun topla`, `Gather ${n} wood`, `Recoge ${n} de leña`] },
  su:      { ik:'💧', n:[2,3], say:'al:tsu', ad:n=>[`${n} şişe tatlı su doldur`, `Fill ${n} bottles of fresh water`, `Llena ${n} botellas de agua dulce`] },
  midye:   { ik:'🦪', n:[3,6], say:'al:midye', ad:n=>[`${n} midye topla`, `Gather ${n} mussels`, `Recoge ${n} mejillones`] },
  zeytin:  { ik:'🫒', n:[5,10], say:'al:zeytin', ad:n=>[`${n} zeytin topla`, `Pick ${n} olives`, `Recoge ${n} aceitunas`], kosul:()=>mevsimId() === 'sonbahar' },
  tas:     { ik:'🧱', n:[2,4], say:'al:tas', ad:n=>[`${n} taş kes`, `Cut ${n} stone`, `Corta ${n} piedras`], kosul:()=>var_('kazma') },
  kereste: { ik:'🪚', n:[2,3], say:'al:kereste', ad:n=>[`${n} kereste biç`, `Saw ${n} timber`, `Sierra ${n} de madera`], kosul:()=>var_('testere') },
  uret:    { ik:'🔨', n:[1,3], say:'uret', ad:n=>[`${n} şey üret`, `Craft ${n} thing(s)`, `Fabrica ${n} cosa(s)`] },
  gez:     { ik:'🧭', n:[2,4], say:'yer', ad:n=>[`${n} kez yer değiştir`, `Travel ${n} times`, `Viaja ${n} veces`] },
  ye:      { ik:'🍲', n:[1,1], say:'ye', ad:()=>['Pişmiş bir yemek ye','Eat a cooked dish', 'Come un plato cocinado'] },
  sohbet:  { ik:'💬', n:[1,2], say:'sohbet', ad:n=>[`${n} kişiyle sohbet et`, `Talk with ${n} people`, `Habla con ${n} personas`], kosul:()=>sakinSay() >= 1 },
  lif:     { ik:'🌾', n:[3,5], say:'al:lif', ad:n=>[`${n} lif topla`, `Gather ${n} fibre`, `Recoge ${n} de fibra`] },
};
function ggYeni() {
  const onceki = S.gg;
  const seri = onceki && onceki.gorev.every(g => g.ok) ? (onceki.seri || 0) : 0;
  const uygun = Object.keys(GG_TIP).filter(k => !GG_TIP[k].kosul || GG_TIP[k].kosul()), sec3 = [];
  while (sec3.length < 3 && uygun.length) sec3.push(uygun.splice(rnd(0, uygun.length - 1), 1)[0]);
  S.gg = { gun:S.gun, say:{}, seri, sonYer:S.yer, bonus:false, gorev:sec3.map(tip => ({ tip, n:rnd(...GG_TIP[tip].n), ok:false })) };
}
function ggKontrol() {
  if (!S || S.bitti) return;
  if (!S.gg || S.gg.gun !== S.gun) ggYeni();
  const gg = S.gg;
  if (gg.sonYer !== S.yer) { gg.say.yer = (gg.say.yer || 0) + 1; gg.sonYer = S.yer; S.gezilen = S.gezilen || []; if (!S.gezilen.includes(S.yer)) S.gezilen.push(S.yer); }
  gg.say.sohbet = Object.values(S.sakin || {}).filter(s => s.sohbet === S.gun).length;
  for (const g of gg.gorev) {
    if (g.ok) continue;
    if ((gg.say[GG_TIP[g.tip].say] || 0) >= g.n) { g.ok = true; S.tuccar.kredi += 3; S.g.mor = kis(S.g.mor + 4); toast(`✅ ${GG_TIP[g.tip].ik} ${N(GG_TIP[g.tip].ad(g.n))} · +3 💰`); }
  }
  if (!gg.bonus && gg.gorev.every(g => g.ok)) { gg.bonus = true; gg.seri = (gg.seri || 0) + 1; const b = Math.min(10, 2 * gg.seri); S.tuccar.kredi += b; S.puan += 2; setTimeout(() => toast(L(`🌟 Bugünün bütün görevleri tamam! Seri: ${gg.seri} gün · +${b} 💰`, `🌟 All of today's tasks done! Streak: ${gg.seri} days · +${b} 💰`, `🌟 ¡Todas las tareas de hoy hechas! Racha: ${gg.seri} días · +${b} 💰`)), 1500); }
}
function ggCiz() {
  const el = $('ggBar'); if (!el || !S || !S.gg) return;
  el.innerHTML = `<span>📋</span>` + S.gg.gorev.map(g => `<span class="${g.ok ? 'ok' : ''}">${GG_TIP[g.tip].ik} ${Math.min(g.n, S.gg.say[GG_TIP[g.tip].say] || 0)}/${g.n}</span>`).join('') + (S.gg.seri ? `<span>🔥${S.gg.seri}</span>` : '');
}
function ggAc() {
  const gg = S.gg;
  sayfaAc(`<h3><span>📋</span>${L('Günün görevleri','Today\'s tasks', 'Tareas de hoy')}</h3><div class="aciklama">${L('Her sabah üç yeni görev gelir. Her biri +3 lira ve moral verir; hepsini bitirirsen seri bonusu alırsın.','Three new tasks every morning. Each gives +3 lira and morale; finish them all for a streak bonus.', 'Tres tareas nuevas cada mañana. Cada una da +3 liras y moral; termínalas todas para un bonus de racha.')}</div>
    ${gg.gorev.map(g => `<div class="gorev${g.ok ? ' bitti' : ''}"><span>${g.ok ? '✅' : '⬜'}</span><span>${GG_TIP[g.tip].ik} ${N(GG_TIP[g.tip].ad(g.n))} <small>(${Math.min(g.n, gg.say[GG_TIP[g.tip].say] || 0)}/${g.n})</small></span></div>`).join('')}
    <div class="ipucu ust-cizgi">🔥 ${L('Seri','Streak', 'Racha')}: <b>${gg.seri || 0}</b> ${L('gün','days', 'días')} · 💰 ${S.tuccar.kredi} ${L('lira','lira', 'liras')}</div>${kapatBtn()}`);
}
const _ekCiz09 = ekCiz;
ekCiz = function () { _ekCiz09(); ggKontrol(); ggCiz(); };

// ---------------------------------------------------------------- KAYIT YUVALARI
const YUVALAR = ['fener-v05', 'fener-v05-2', 'fener-v05-3'];
function yuvaOku(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function yuvaCiz() {
  const el = $('yuvalar'); if (!el) return;
  el.innerHTML = YUVALAR.map((k, i) => {
    const d = yuvaOku(k), dolu = d && !d.bitti;
    const c = dolu ? (KARAKTERLER[d.karakter || 'halil'] || KARAKTERLER.halil) : null;
    const bilgi = dolu ? `${c.ik} <b>${c.ad}</b> · ${N(ZORLUK[d.zorluk].ad)}<br><small>${L('Gün','Day', 'Día')} ${d.gun}${d.ev ? ` · 🏠 ${N(EV_SV[d.ev.sv].ad)}` : ''}${d.sakin && Object.keys(d.sakin).length ? ` · 👥 ${Object.keys(d.sakin).length}` : ''}${d.sonsuz ? ' · ♾️' : ''}</small>` : `<small>${L('Boş yuva','Empty slot', 'Espacio vacío')}</small>`;
    return `<div class="yuva${dolu ? ' yuva-dolu' : ''}"><div class="yuva-no">${i + 1}</div><div class="yuva-bilgi">${bilgi}</div><div class="yuva-btn">${dolu ? `<button class="ana" onclick="yuvaDevam(${i})">${L('Devam','Continue', 'Continuar')}</button>` : ''}<button onclick="yuvaYeni(${i})">${dolu ? L('Yeni','New', 'Nuevo') : L('Yeni oyun','New game', 'Nueva partida')}</button>${dolu ? `<button class="sil" onclick="yuvaSil(${i})">✕</button>` : ''}</div></div>`;
  }).join('');
  $('bYeni').classList.add('gizli'); $('bDevam').classList.add('gizli');
}
function yuvaDevam(i) { KAYIT = YUVALAR[i]; S = yuvaOku(KAYIT); dunyaHazirla(); $('giris').classList.add('gizli'); SAHNE_ANAHTAR = ''; ciz(); }
function yuvaYeni(i) { const d = yuvaOku(YUVALAR[i]); if (d && !d.bitti && !confirm(L('Bu yuvadaki oyunun üzerine yazılacak. Emin misin?','This will overwrite the game in this slot. Are you sure?', 'Esto sobrescribirá la partida de este espacio. ¿Seguro?'))) return; KAYIT = YUVALAR[i]; zorlukEkrani(); }
function yuvaSil(i) { if (!confirm(L('Bu kayıt silinsin mi?','Delete this save?', '¿Borrar esta partida?'))) return; try { localStorage.removeItem(YUVALAR[i]); } catch (e) {} yuvaCiz(); }
const _girisCiz09 = girisCiz;
girisCiz = function () { _girisCiz09(); yuvaCiz(); rekorGiris(); };

// ---------------------------------------------------------------- REKORLAR
function rekorGuncelle() {
  const r = AYAR.rekor = AYAR.rekor || { gun:{}, gemi:0, ev:0, sakin:0, ada:0, balik:0, oyun:0 };
  const k = S.karakter || 'halil';
  let yeni = false;
  const yaz = (anahtar, v) => { if (v > (r[anahtar] || 0)) { r[anahtar] = v; yeni = true; } };
  if (S.gun > (r.gun[k] || 0)) { r.gun[k] = S.gun; yeni = true; }
  yaz('gemi', S.seyir.length); yaz('ev', S.ev ? S.ev.sv : 0); yaz('sakin', sakinSay()); yaz('ada', (S.adalar || []).length); yaz('balik', (S.balikDefter || []).length);
  if (yeni) ayarKaydet();
}
function rekorHtml() {
  const r = AYAR.rekor || { gun:{} };
  const sat = (ik, tr, en, v) => `<div class="seyir-satir"><span>${ik} ${L(tr, en)}</span><b>${v}</b></div>`;
  return `<div class="aciklama">${L('Bütün oyunlarındaki en iyi sonuçların.','Your best results across all games.', 'Tus mejores resultados de todas las partidas.')}</div>` +
    Object.entries(KARAKTERLER).map(([id, c]) => sat(c.ik, `${c.ad}: en uzun hayatta kalma`, `${c.ad}: longest survival`, `${r.gun[id] || 0} ${L('gün','days', 'días')}`)).join('') +
    sat('🚢', 'Bir oyunda kurtarılan gemi', 'Ships saved in one game', r.gemi || 0) + sat('🏠', 'En büyük ev', 'Biggest house', N(EV_SV[r.ev || 0].ad)) + sat('👥', 'En kalabalık ada', 'Most islanders', r.sakin || 0) + sat('🏝️', 'Keşfedilen ada', 'Islands discovered', r.ada || 0) + sat('🐟', 'Balık türü', 'Fish species', `${r.balik || 0}/${BALIKLAR.length}`) + sat('🎮', 'Biten oyun', 'Games finished', r.oyun || 0) + sat('📜', 'Bulunan son', 'Endings found', `${AYAR.sonlar.length}/${Object.keys(SONLAR).length}`);
}
function rekorGiris() { const el = $('girisSonlar'); const r = AYAR.rekor; if (!el || !r) return; const en = Math.max(0, ...Object.values(r.gun || {})); if (en) el.innerHTML += `<div style="margin-top:6px">🏆 ${L('En uzun','Longest', 'Más larga')}: ${en} ${L('gün','days', 'días')} · 🚢 ${r.gemi || 0}</div>`; }
const _evSabahRekor = evSabah;
evSabah = function () { const r = _evSabahRekor(); rekorGuncelle(); return r; };
const _bitir09 = bitir;
bitir = function (son) { rekorGuncelle(); AYAR.rekor.oyun = (AYAR.rekor.oyun || 0) + 1; ayarKaydet(); return _bitir09(son); };

// ---------------------------------------------------------------- ANSİKLOPEDİ
let ANS_SEKME = 'esya';
function ansiklopediHtml() {
  const gor = S.gorEsya || [], gez = S.gezilen || [];
  const sek = [['esya','🎒',L('Eşyalar','Items', 'Objetos')],['yer','🗺️',L('Yerler','Places', 'Lugares')],['kisi','👥',L('Kişiler','People', 'Gente')],['doga','🐟',L('Doğa','Nature', 'Naturaleza')],['kol','🐚',L('Koleksiyon','Collections', 'Colecciones')]];
  let ic = '';
  const kart = (ik, ad, acik, acik_) => `<div class="ans${acik_ ? '' : ' kapali'}"><span class="ans-ik">${acik_ ? ik : '❔'}</span><div><b>${acik_ ? ad : '???'}</b>${acik_ && acik ? `<br><small>${acik}</small>` : ''}</div></div>`;
  if (ANS_SEKME === 'esya') { const ids = Object.keys(K).filter(id => !K[id].hatira); ic = `<div class="aciklama">${gor.filter(x => K[x]).length}/${ids.length} ${L('eşya bulundu','items found', 'objetos encontrados')}</div>` + ids.map(id => kart(K[id].ik, N(K[id].ad), N(K[id].acik || ['','']), gor.includes(id) || var_(id))).join(''); }
  if (ANS_SEKME === 'yer') ic = Object.entries(YERLER).map(([id, y]) => kart(y.ik, N(y.ad), N(y.acik), gez.includes(id) || id === 'fener' || S.yer === id)).join('');
  if (ANS_SEKME === 'kisi') {
    const kisiler = [['🧑', ['Kerem','Kerem'], ['Kazazede genç tayfa. Gerçeği biliyor.','A young castaway deckhand. He knows the truth.', 'Un joven marinero náufrago. Sabe la verdad.'], !!S.kerem], ['🚤', ['Rıza','Rıza'], ['Midilli\'li kaçakçı. Tehlikeli teklifleri var.','A smuggler from Lesbos with dangerous offers.', 'Un contrabandista de Lesbos con ofertas peligrosas.'], !!S.riza.asama], ['📻', ['Leyla','Leyla'], ['İzmir\'deki telsizci. Dış dünyaya açılan kapın.','The radio operator in İzmir. Your door to the outside world.', 'La radiotelegrafista de Esmirna. Tu puerta al mundo exterior.'], !!S.leyla.ulasti], ['🧔', ['Yannis Kalafatis','Yannis Kalafatis'], ['Nikos\'un kayıp oğlu.','Nikos\'s lost son.', 'El hijo perdido de Nikos.'], !!(S.yannis && S.yannis.asama >= 3)], ['⛵', ['Hüsnü Kaptan','Captain Hüsnü', 'Capitán Hüsnü'], ['Adalar arasında dolaşan tüccar.','A trader working the islands.', 'Un comerciante que recorre las islas.'], !!(S.tuccar && S.tuccar.burada)], ['🎩', ['Sabri Bey','Sabri Bey'], ['İzmirli armatör. Her kötülüğün arkasında o var.','An İzmir shipowner. Behind every wrong.', 'Un armador de Esmirna. Detrás de todos los males.'], !!(S.kerem && S.kerem.gercek)]];
    ic = kisiler.map(([ik, ad, ac, ok]) => kart(ik, N(ad), N(ac), ok)).join('') + Object.entries(SAKINLER).map(([id, s]) => kart(s.ik, N(s.ad), N(s.hikaye), sakinVar(id) || (S.gidenler || []).includes(id))).join('');
  }
  if (ANS_SEKME === 'doga') { const bd = S.balikDefter || [], kd = S.kuslar || []; ic = `<h4>🐟 ${L('Balık defteri','Fish log', 'Registro de peces')} ${bd.length}/${BALIKLAR.length}</h4>` + BALIKLAR.map(b => kart(b.ik, N(b.ad), b.ms ? b.ms.map(m => N(MEVSIMLER[m].ad)).join(', ') : L('Her mevsim','All seasons', 'Todas las estaciones'), bd.includes(b.id))).join('') + `<h4>🦅 ${L('Kuş defteri','Bird log', 'Cuaderno de aves')} ${kd.length}/10</h4><div class="aciklama">${L('Rüzgârlı Tepe\'deki kuş gözlem kayasından gözlenir.','Observed from the birdwatching rock on Windy Hill.', 'Observadas desde la roca para ver aves de la Colina Ventosa.')}</div>`; }
  if (ANS_SEKME === 'kol') { const kol = S.kol || { kabuk:[], para:[] }; ic = `<h4>🐚 ${L('Kabuklar','Shells', 'Conchas')} ${kol.kabuk.length}/${KABUKLAR.length}</h4>` + KABUKLAR.map((k, i) => kart('🐚', N(k), '', kol.kabuk.includes(i))).join('') + `<h4>🪙 ${L('Eski paralar','Old coins', 'Monedas antiguas')} ${kol.para.length}/${PARALAR.length}</h4>` + PARALAR.map((k, i) => kart('🪙', N(k), '', kol.para.includes(i))).join(''); }
  return `<div class="sekmeler">${sek.map(([id, ik, ad]) => `<button class="${id === ANS_SEKME ? 'secili' : ''}" onclick="ANS_SEKME='${id}';gunlukAc('ansik')">${ik} ${ad}</button>`).join('')}</div>${ic}`;
}

// ---------------------------------------------------------------- EĞİTİM
const EGITIM = [
  { ik:'❤️', m:['<b>Hayatta kal.</b> Alttaki altı gösterge senin hayatın: tokluk, su, enerji, ısı, sağlık ve moral. Biri sıfıra inerse sağlığın erir.','<b>Stay alive.</b> The six bars at the bottom are your life: food, water, energy, warmth, health and morale. If one hits zero your health drains.', '<b>Mantente con vida.</b> Las seis barras de abajo son tu vida: comida, agua, energía, calor, salud y moral. Si una llega a cero, tu salud baja.'] },
  { ik:'🃏', m:['<b>Kartlara dokun.</b> “Burada” bölümündeki kartlar bulunduğun yerdeki şeylerdir. Her eylem zaman alır; saat ilerler, gelgit değişir.','<b>Tap the cards.</b> The cards under “Here” are the things around you. Every action takes time; the clock moves and the tide turns.', '<b>Toca las cartas.</b> Las cartas bajo “Aquí” son las cosas que te rodean. Cada acción lleva tiempo; el reloj avanza y la marea cambia.'] },
  { ik:'🌊', m:['<b>Gelgiti izle.</b> Resif ve Kum Dilimi\'ne yalnızca sular çekikken gidilir. Su yükselirken orada kalırsan dalgalar seni sürükler.','<b>Watch the tide.</b> You can only reach the reef and Sand Sliver at low tide. Stay there as the water rises and the waves will drag you.', '<b>Vigila la marea.</b> Solo puedes llegar al arrecife y a la Lengua de Arena con marea baja. Si te quedas allí cuando sube el agua, las olas te arrastrarán.'] },
  { ik:'🗼', m:['<b>Her gece feneri yak.</b> Işığını gören gemiler seyir defterine geçer; kurtarılmanın ve hikâyenin anahtarı budur.','<b>Light the lamp every night.</b> Ships that see your light go into the log; they are the key to rescue and to the story.', '<b>Enciende la lámpara cada noche.</b> Los barcos que ven tu luz entran en la bitácora; son la clave del rescate y de la historia.'] },
  { ik:'🏠', m:['<b>Uzun vadeyi düşün.</b> “Ev” düğmesinden evini kur, oda ve eşya ekle. Fırtınadan sonra denizi gözle: kurtardıkların adaya yerleşir.','<b>Think long-term.</b> Build your house from the “Home” button, adding rooms and furniture. Watch the sea after storms: those you rescue settle on the island.', '<b>Piensa a largo plazo.</b> Construye tu casa con el botón “Casa”, añadiendo cuartos y muebles. Vigila el mar después de las tormentas: los que rescates se instalan en la isla.'] },
  { ik:'📋', m:['<b>Küçük yardımcılar.</b> Üstteki uyarı çubuğu tehlikeleri, 📋 çubuğu günün görevlerini gösterir. Sabahları “Sabah rutini” tek dokunuşla işleri halleder.','<b>Little helpers.</b> The warning bar shows dangers and the 📋 bar shows today\'s tasks. In the mornings, “Morning routine” handles the chores in one tap.', '<b>Pequeñas ayudas.</b> La barra de avisos muestra los peligros y la barra 📋 las tareas de hoy. Por las mañanas, “Rutina matinal” hace las tareas con un toque.'] },
];
function egitimAc(i = 0) {
  if (i >= EGITIM.length) { AYAR.egitim = true; ayarKaydet(); kapat(); return; }
  const s = EGITIM[i];
  sayfaAc(`<div class="prolog-ik">${s.ik}</div><h3 style="justify-content:center">${L('Nasıl oynanır','How to play', 'Cómo se juega')} · ${i + 1}/${EGITIM.length}</h3><div class="aciklama">${N(s.m)}</div><button class="eylem ana" onclick="egitimAc(${i + 1})"><span>${i < EGITIM.length - 1 ? L('Sonraki','Next', 'Siguiente') : L('Anladım','Got it', 'Entendido')}</span></button>${i < EGITIM.length - 1 ? `<button class="kapat" onclick="AYAR.egitim=true;ayarKaydet();kapat()">${L('Geç','Skip', 'Saltar')}</button>` : ''}`);
}
const _adaGoster09 = adaGoster;
adaGoster = function () { _adaGoster09(); if (!AYAR.egitim) setTimeout(() => sirayaAl(`<div class="prolog-ik">🎓</div><h3 style="justify-content:center">${L('İlk kez mi oynuyorsun?','First time playing?', '¿Primera vez que juegas?')}</h3><div class="aciklama">${L('Altı kısa sayfada temel kurallar.','The basics in six short pages.', 'Lo básico en seis páginas cortas.')}</div><button class="eylem ana" onclick="egitimAc(0)"><span>${L('Bana göster','Show me', 'Enséñamelo')}</span></button><button class="kapat" onclick="AYAR.egitim=true;ayarKaydet();kapat()">${L('Gerek yok','No need', 'No hace falta')}</button>`), 100); };

yuvaCiz(); rekorGiris();

// ---------------------------------------------------------------- 3B sahne bağlantısı
const _ekCiz3 = ekCiz;
ekCiz = function () { _ekCiz3(); if (!UC.hazir && !UC.hata) ucKur(); ucGuncelle(); };
function grafikSec(v) { AYAR.grafik = v; ayarKaydet(); try { kaydet(); } catch (e) {} location.reload(); }
if (AYAR.grafik === undefined) AYAR.grafik = '3d';
ucKur();

// 1.2: uygulama arka plana geçince kaydet ve sesi durdur; geri gelince sesi sürdür
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { kaydet(); try { if (SES.ctx && SES.ctx.state === 'running') SES.ctx.suspend(); } catch(e) {} }
  else { try { if (SES.ctx && SES.ctx.state === 'suspended') SES.ctx.resume(); } catch(e) {} }
});
window.addEventListener('pagehide', () => kaydet());

// ============================================================
// 1.4 — Tanıtım modu, reklam gizlilik seçenekleri, Hikâye modu, kedi Tekir,
//        Batık Denizaltı, fener yükseltmeleri, günlük giriş ödülü, oyun sonu karnesi
// ============================================================

// ---------- 1) Hikâye modu (en kolay zorluk, listenin başında) ----------
(() => {
  const eski = { ...ZORLUK }; for (const k in ZORLUK) delete ZORLUK[k];
  ZORLUK.hikaye = { ad:['Hikâye','Story','Historia'], ik:'📖',
    acik:['Sadece hikâyeyi yaşamak isteyenler için. İhtiyaçlar çok yavaş azalır, bol erzakla başlarsın, ölüm yok.',
          'For players who just want the story. Needs drop very slowly, you start with plenty of supplies, and there is no death.',
          'Para quien solo quiere vivir la historia. Las necesidades bajan muy despacio, empiezas con muchas provisiones y no hay muerte.'],
    tuket:.45, bozul:3, yara:.3, olum:false, erzak:50, hedef:25, hedefGun:30, gemi:1.5,
    ekle:{ gaz:2, konserve:4, tsu:3, sise:2, kibrit:6, olta:1 } };
  Object.assign(ZORLUK, eski);
})();

// ---------- 2) Reklam gizlilik seçenekleri (Ayarlar) ----------
const _ayarAc14 = ayarAc;
ayarAc = function () {
  _ayarAc14.apply(this, arguments);
  const s = $('sayfa'); const ilk = s.querySelector('button.eylem'); if (!ilk) return;
  const d = document.createElement('div');
  d.innerHTML = `<button class="eylem" onclick="kapat();setTimeout(tanitimBasla,320)"><span>▶️ ${L('Tanıtım modu (2 dk)', 'Demo mode (2 min)', 'Modo demostración (2 min)')}</span><small>${L('Oyun kendi kendine oynar; kayıtlarına dokunmaz', 'The game plays itself; your saves are untouched', 'El juego se juega solo; no toca tus partidas')}</small></button>`;
  ilk.before(d);
};

// ---------- 3) Kedi Tekir ----------
Object.assign(YERKART, {
  kedi: { ad:['Tekir','Tekir','Tekir'], ik:'🐈', acik:['Kıyıya vuran sandıktan çıkan tekir kedi. Fareler artık erzakına yaklaşamıyor.', 'The tabby cat from the crate that washed ashore. Rats keep away from your stores now.', 'La gata atigrada de la caja que llegó a la orilla. Las ratas ya no se acercan a tus provisiones.'] },
  denizalti: { ad:['Batık denizaltı','Sunken submarine','Submarino hundido'], ik:'🛟', acik:['Resifin dibinde, kumun içinde yarı gömülü kara bir gövde.', 'A dark hull half buried in the sand at the foot of the reef.', 'Un casco oscuro medio enterrado en la arena al pie del arrecife.'] },
});
Object.assign(OLAYLAR, {
  kedi: { ik:'🐈', baslik:['Sandıktaki ses','A voice in the crate','Una voz en la caja'],
    metin:()=>['Sabah kıyıya kırık bir tahta sandık vurmuş. İçinden ince bir miyavlama geliyor. Kapağı kaldırınca sırılsıklam, tekir bir kedi yavrusu gözlerini sana dikiyor.',
               'A broken wooden crate has washed ashore this morning. A thin mewing comes from inside. When you lift the lid, a soaked tabby kitten stares up at you.',
               'Esta mañana ha llegado a la orilla una caja de madera rota. Dentro se oye un maullido débil. Al levantar la tapa, una gatita atigrada empapada te mira fijamente.'],
    secenek:()=>{ const y = ['balik','pbalik','kurubalik','tuzbalik','konserve','sut'].find(x => K[x] && var_(x)); return [
      { ad:['Kurula ve besle','Dry it and feed it','Sécala y dale de comer'], kosul:!!y, neden:['Balık, konserve ya da süt gerekli.','You need fish, a tin or milk.','Necesitas pescado, una lata o leche.'],
        fn:()=>{ ekle(y, -1); S.kedi = { gun:S.gun }; S.g.mor = kis(S.g.mor + 15);
          gunlukYaz('Sandıktan bir kedi yavrusu çıktı. Adını Tekir koydum. Fener artık daha az sessiz.', 'A kitten came out of a crate. I named her Tekir. The lighthouse is a little less quiet now.', 'De una caja salió una gatita. La llamé Tekir. El faro ya no está tan silencioso.');
          return ['Tekir sütünü içti, kucağında kıvrılıp uyudu. Artık fenerde yaşıyor. 🐈 (Fareler erzakına yaklaşamaz, her gün moral verir.)',
                  'Tekir ate, curled up in your lap and fell asleep. She lives at the lighthouse now. 🐈 (Rats keep away from your stores, and she lifts your morale every day.)',
                  'Tekir comió, se acurrucó en tu regazo y se durmió. Ahora vive en el faro. 🐈 (Las ratas no se acercan a tus provisiones y te sube la moral cada día.)']; } },
      { ad:['Kendi haline bırak','Leave it be','Déjala'], fn:()=>{ S.kediGun = S.gun + 8; return null; } },
    ]; } },
});
EK_OLAYLAR.push(() => !S.kedi && S.gun >= 4 && S.gun >= (S.kediGun || 0) && sans(.1) ? 'kedi' : null);

// kedi: her sabah moral, fareleri kovar
const _dunyaSabah14 = dunyaSabah;
dunyaSabah = function () {
  const kapanYok = S.kedi && !S.yapi.kapan; if (kapanYok) S.yapi.kapan = 1;
  let r = _dunyaSabah14.apply(this, arguments);
  if (kapanYok) {
    delete S.yapi.kapan;
    r = [r[0].replace('Kapana bir fare yakalanmış.', 'Tekir gece bir fare yakalamış, kapının önüne bırakmış.'),
         r[1].replace('A rat was caught in the trap.', 'Tekir caught a rat in the night and left it at the door.'),
         (r[2] ?? r[1]).replace('Una rata cayó en la trampa.', 'Tekir cazó una rata por la noche y la dejó en la puerta.').replace('A rat was caught in the trap.', 'Tekir cazó una rata por la noche y la dejó en la puerta.')];
  }
  if (S.kedi) S.g.mor = kis(S.g.mor + 2);
  return r;
};

// ---------- 4) Fener yükseltmeleri ----------
const LAMBA_RENK = { beyaz:[[1, .9, .62], ['Sıcak beyaz','Warm white','Blanco cálido']], gumus:[[.75, .88, 1], ['Gümüş','Silver','Plateado']], yesil:[[.55, 1, .6], ['Yeşil','Green','Verde']], kirmizi:[[1, .45, .38], ['Kırmızı','Red','Rojo']] };
const KADEME = { 2:{ kristal:3, bakirtel:1, recine:1 }, 3:{ kristal:5, bakirtel:2, ayna:1 } };
const _lambaVerim14 = lambaVerim;
lambaVerim = function () { const k = (S.lamba && S.lamba.kademe) || 1; return Math.min(100, _lambaVerim14() + (k - 1) * 8); };

// ---------- 5) Kartlar ----------
const _dunyaKartlari14 = dunyaKartlari;
dunyaKartlari = function (y) {
  const l = _dunyaKartlari14(y);
  if (y === 'fener' && S.kedi) l.push('kedi');
  if (y === 'resif' && S.gun >= 6 && !(S.dz && S.dz.bitti)) l.push('denizalti');
  return l;
};
const DZ_ADIM = [
  { tr:'Gövdedeki yazıyı okudun: italyanca bir isim, "Tritone". Kum içinde paslı bir kapak buldun.', en:'You read the name on the hull: Italian, "Tritone". You found a rusted hatch in the sand.', es:'Leíste el nombre del casco: italiano, «Tritone». Encontraste una escotilla oxidada en la arena.', ver:{ demir:2 } },
  { tr:'Kapağı açtın. Kontrol odasında bir subay defteri: "Eylül 1943. Mürettebat Kumcuk fenerinin ışığını gördü, ama mayına çarptık." Nikos o gece ışığı yakmıştı.', en:'You opened the hatch. In the control room, an officer\'s log: "September 1943. The crew saw the Kumcuk light, but we hit a mine." Nikos had lit the lamp that night.', es:'Abriste la escotilla. En la sala de control, el cuaderno de un oficial: «Septiembre de 1943. La tripulación vio la luz de Kumcuk, pero chocamos con una mina». Nikos había encendido la lámpara esa noche.', ver:{ bakirtel:2 } },
  { tr:'Kaptan kamarasındaki çelik kasayı açtın: altın sikkeler ve mürettebatın ailelerine yazdığı mektuplar. Mektupları İzmir\'deki İtalyan konsolosluğuna göndereceksin.', en:'You opened the steel safe in the captain\'s cabin: gold coins and letters the crew wrote to their families. You will send the letters to the Italian consulate in İzmir.', es:'Abriste la caja fuerte del camarote del capitán: monedas de oro y cartas de la tripulación a sus familias. Enviarás las cartas al consulado italiano de Esmirna.', ver:{ hazine:1, inci:2 } },
];
const _ekYer14 = ekYerEylemleri;
ekYerEylemleri = function (id, e) {
  _ekYer14(id, e);
  if (id === 'kedi') {
    e.push({ ad:L('Tekir\'i sev', 'Pet Tekir', 'Acariciar a Tekir'), dk:10, en:0, ana:true, kosul:S.kedi.sev !== S.gun, neden:L('Bugün sevdin, mırlıyor.', 'You did today; she\'s purring.', 'Ya lo hiciste hoy; está ronroneando.'),
      fn:()=>{ S.kedi.sev = S.gun; S.g.mor = kis(S.g.mor + 6); return tr2('Tekir sırtını eline sürttü ve mırlamaya başladı.', 'Tekir rubs against your hand and starts to purr.', 'Tekir se frota contra tu mano y empieza a ronronear.'); } });
    e.push({ bilgi:L('Fareler erzakına yaklaşamaz, her sabah moral +2.', 'Rats keep away from your stores; +2 morale every morning.', 'Las ratas no se acercan a tus provisiones; +2 de moral cada mañana.') });
  }
  if (id === 'denizalti') {
    S.dz = S.dz || { adim:0 };
    const a = DZ_ADIM[S.dz.adim];
    e.push({ bilgi:L(`Keşif: ${S.dz.adim}/3`, `Explored: ${S.dz.adim}/3`, `Explorado: ${S.dz.adim}/3`) });
    if (a) e.push({ ad:L('Denizaltıya dal', 'Dive to the submarine', 'Bucear hasta el submarino'), dk:60, en:12, ana:true,
      kosul: var_('gozluk') && !gece() && S.hava !== 'firtina' && S.dz.gun !== S.gun,
      neden: !var_('gozluk') ? L('Dalış gözlüğü gerekli.', 'You need diving goggles.', 'Necesitas gafas de buceo.') : S.dz.gun === S.gun ? L('Bugün yeterince daldın.', 'You\'ve dived enough today.', 'Ya has buceado bastante hoy.') : L('Gündüz ve sakin havada dalabilirsin.', 'You can dive in daylight and calm weather.', 'Puedes bucear de día y con buen tiempo.'),
      fn:()=>{ S.dz.gun = S.gun; S.dz.adim++; for (const [k, n] of Object.entries(a.ver)) if (K[k]) ekle(k, n); S.g.isi = Math.max(0, S.g.isi - 10);
        gunlukYaz('Batık denizaltı: ' + a.tr, 'The sunken submarine: ' + a.en, 'El submarino hundido: ' + a.es);
        if (S.dz.adim >= 3) { S.dz.bitti = true; S.g.mor = kis(S.g.mor + 15); }
        return [a.tr, a.en, a.es]; } });
  }
  if (id === 'lamba') {
    const k = S.lamba.kademe || 1, ist = KADEME[k + 1];
    e.push({ bilgi:L(`🔆 Mercek kademesi: ${k}/3 · Işık: ${N(LAMBA_RENK[S.lamba.renk || 'beyaz'][1])}`, `🔆 Lens grade: ${k}/3 · Light: ${N(LAMBA_RENK[S.lamba.renk || 'beyaz'][1])}`, `🔆 Grado de lente: ${k}/3 · Luz: ${N(LAMBA_RENK[S.lamba.renk || 'beyaz'][1])}`) });
    if (ist) {
      const yaz = Object.entries(ist).map(([i, n]) => `${K[i] ? K[i].ik : ''}${n}`).join(' ');
      const tamam = Object.entries(ist).every(([i, n]) => (S.canta[i] || 0) >= n);
      e.push({ ad:L(`Merceği yükselt → kademe ${k + 1} (${yaz})`, `Upgrade the lens → grade ${k + 1} (${yaz})`, `Mejorar la lente → grado ${k + 1} (${yaz})`), dk:90, en:6,
        kosul:tamam, neden:L('Malzeme eksik. Kristal mağarada, bakır tel batıkta.', 'Missing materials. Crystal is in the cave, copper wire in the wreck.', 'Faltan materiales. El cristal está en la cueva y el alambre de cobre en el naufragio.'),
        fn:()=>{ for (const [i, n] of Object.entries(ist)) ekle(i, -n); S.lamba.kademe = k + 1; S.lamba.mercek = 100;
          gunlukYaz(`Fenerin merceğini ${k + 1}. kademeye yükselttim. Işık artık daha uzağa gidiyor.`, `I upgraded the lens to grade ${k + 1}. The light reaches further now.`, `Mejoré la lente al grado ${k + 1}. Ahora la luz llega más lejos.`);
          return tr2('Kristal prizmaları tek tek yerleştirdin. Işık artık çok daha uzağa ulaşıyor. 🔆', 'You fitted the crystal prisms one by one. The light reaches much further now. 🔆', 'Colocaste los prismas de cristal uno a uno. Ahora la luz llega mucho más lejos. 🔆'); } });
    }
    if (k >= 2) {
      const sira = Object.keys(LAMBA_RENK), yeni = sira[(sira.indexOf(S.lamba.renk || 'beyaz') + 1) % sira.length];
      e.push({ ad:L(`Işık camını değiştir → ${N(LAMBA_RENK[yeni][1])}`, `Change the light glass → ${N(LAMBA_RENK[yeni][1])}`, `Cambiar el cristal de la luz → ${N(LAMBA_RENK[yeni][1])}`), dk:15, en:1,
        fn:()=>{ S.lamba.renk = yeni; return tr2(`Fenerin ışığı artık ${N(LAMBA_RENK[yeni][1]).toLowerCase()} yanacak.`, `The light will now burn ${N(LAMBA_RENK[yeni][1]).toLowerCase()}.`, `Ahora la luz será de color ${N(LAMBA_RENK[yeni][1]).toLowerCase()}.`); } });
    }
  }
};
// 3B huzme rengi
setInterval(() => { try { if (UC && UC.huzmeMat && UC.huzmeMat.uniforms.renk && S && S.lamba) UC.huzmeMat.uniforms.renk.value.set(...LAMBA_RENK[S.lamba.renk || 'beyaz'][0]); } catch (e) {} }, 1000);

// başarımlar
BASARIMLAR.push(
  { id:'tekir', ik:'🐈', ad:['Tekir','Tekir','Tekir'], acik:['Sandıktaki kediyi sahiplen.', 'Adopt the cat from the crate.', 'Adopta a la gata de la caja.'], ok:()=>!!S.kedi },
  { id:'tritone', ik:'🛟', ad:['Tritone\'un Sırrı','The Secret of the Tritone','El secreto del Tritone'], acik:['Batık denizaltıyı baştan sona keşfet.', 'Fully explore the sunken submarine.', 'Explora por completo el submarino hundido.'], ok:()=>!!(S.dz && S.dz.bitti) },
  { id:'mercek3', ik:'🔆', ad:['En Parlak Işık','The Brightest Light','La luz más brillante'], acik:['Fener merceğini 3. kademeye yükselt.', 'Upgrade the lens to grade 3.', 'Mejora la lente al grado 3.'], ok:()=>(S.lamba && S.lamba.kademe) >= 3 },
);

// ---------- 6) Günlük giriş ödülü (gerçek günler, 7 günlük takvim) ----------
const GIRIS_ODUL = [{ kibrit:3 }, { konserve:1, tsu:1 }, { gaz:1 }, { ilac:1 }, { kahve:2, konserve:1 }, { gaz:1, bez:2 }, { inci:2, gaz:2, konserve:2 }];
function bugunStr() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function girisOdulKontrol() {
  if (window.TANITIM || !S || S.bitti || sayfaAcikMi() || !$('giris').classList.contains('gizli') || KUYRUK.length) return;
  let g; try { g = JSON.parse(localStorage.getItem('fener-giris') || '{}'); } catch (e) { g = {}; }
  const bugun = bugunStr(); if (g.son === bugun) return;
  const dun = new Date(Date.now() - 864e5); const dunStr = `${dun.getFullYear()}-${dun.getMonth() + 1}-${dun.getDate()}`;
  const seri = g.son === dunStr ? (g.seri % 7) + 1 : 1;
  try { localStorage.setItem('fener-giris', JSON.stringify({ son:bugun, seri })); } catch (e) {}
  const odul = GIRIS_ODUL[seri - 1]; for (const [k, n] of Object.entries(odul)) if (K[k]) ekle(k, n); kaydet();
  const kutu = GIRIS_ODUL.map((o, i) => `<div class="go-gun${i + 1 < seri ? ' alindi' : i + 1 === seri ? ' bugun' : ''}"><b>${i + 1}</b><span>${Object.entries(o).filter(([k]) => K[k]).map(([k, n]) => K[k].ik + n).join(' ')}</span></div>`).join('');
  sayfaAc(`<h3><span>🎁</span>${L('Günlük hediye', 'Daily gift', 'Regalo diario')}</h3>
    <div class="aciklama">${L(`Erzak teknesi bugün de uğradı! Art arda ${seri}. gün.`, `The supply boat stopped by again today! Day ${seri} in a row.`, `¡La barca de provisiones ha vuelto a pasar hoy! Día ${seri} seguido.`)}</div>
    <div class="go-takvim">${kutu}</div>
    <div class="ipucu">${L('Her gün oyuna gir, 7. günün hediyesi en büyüğü. Bir gün kaçırırsan takvim baştan başlar.', 'Play every day: day 7 has the biggest gift. Miss a day and the calendar starts over.', 'Juega cada día: el día 7 trae el mayor regalo. Si faltas un día, el calendario empieza de nuevo.')}</div>
    <button class="eylem ana" onclick="kapat();ciz()"><span>${L('Teşekkürler', 'Thanks', 'Gracias')}</span></button>`);
}
setInterval(girisOdulKontrol, 3000);

// ---------- 7) Oyun sonu karnesi ----------
const _bitir14 = bitir;
bitir = function (son) {
  const r = _bitir14.apply(this, arguments);
  try {
    const el = $('sonMetin'); if (!el || window.TANITIM) return r;
    const s = SONLAR[son] || {};
    const satir = [
      ['📅', L('Hayatta kalınan gün', 'Days survived', 'Días sobrevividos'), S.gun],
      ['🚢', L('Işığını gören gemi', 'Ships that saw your light', 'Barcos que vieron tu luz'), (S.seyir || []).length],
      ['🏠', L('Ev', 'House', 'Casa'), N(EV_SV[(S.ev && S.ev.sv) || 0].ad)],
      ['👥', L('Ada halkı', 'Islanders', 'Isleños'), typeof sakinSay === 'function' ? sakinSay() : 0],
      ...(typeof rutbeAd === 'function' ? [['⚓', L('Rütbe', 'Rank', 'Rango'), rutbeAd()], ['🔦', L('Kılavuzlanan gemi', 'Ships guided', 'Barcos guiados'), S.kilavuz || 0]] : []),
      ['🏆', L('Başarım', 'Achievements', 'Logros'), `${AYAR.basarim.length}/${BASARIMLAR.length}`],
    ];
    const metin = `${L('Fener: Son Bekçi', 'Fener: The Last Keeper', 'Fener: El Último Farero')} — ${s.ik || '🏮'} ${s.ad ? N(s.ad) : ''}\n` + satir.map(x => `${x[0]} ${x[1]}: ${x[2]}`).join('\n');
    window.KARNE = metin;
    const d = document.createElement('div'); d.className = 'karne';
    d.innerHTML = `<div class="karne-baslik">📜 ${L('Bekçi karnesi', 'Keeper\'s report', 'Informe del farero')}</div>` + satir.map(x => `<div class="karne-satir"><span>${x[0]} ${x[1]}</span><b>${x[2]}</b></div>`).join('') +
      `<button class="eylem" onclick="karnePaylas()"><span>📤 ${L('Karneyi paylaş', 'Share the report', 'Compartir el informe')}</span></button>`;
    el.after(d);
  } catch (e) {}
  return r;
};
async function karnePaylas() {
  const t = window.KARNE || '';
  try { if (navigator.share) { await navigator.share({ text:t }); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(t); toast(L('Karne kopyalandı.', 'Report copied.', 'Informe copiado.')); } catch (e) { toast(t.split('\n')[0]); }
}

// ---------- 8) Tanıtım modu (oyun 2 dakika kendi kendine oynar) ----------
window.TANITIM = false;
function tanitimBasla() {
  if (window.TANITIM) return;
  window.TANITIM = true; window.TANITIM_KAYIT = KAYIT; KAYIT = 'fener-tanitim';
  yeniOyun('normal', 'halil'); ESKI = null;
  $('giris').classList.add('gizli'); $('son-ekran').classList.add('gizli');
  SAHNE_ANAHTAR = ''; ciz();
  const b = document.createElement('div'); b.id = 'tanitimBant';
  b.innerHTML = `<span>▶️ ${L('Tanıtım modu', 'Demo mode', 'Modo demostración')}</span><button onclick="tanitimBitir()">${L('Bitir', 'Stop', 'Terminar')}</button>`;
  document.body.appendChild(b);
  const ilkKart = (y) => { const k = yerKartlari(S.yer); return k.includes(y) ? y : k[0]; };
  const eylemSec = (kelime) => { const i = (EYL || []).findIndex(e => !e.bilgi && (e.kosul === undefined || e.kosul) && !e.ozel && (!kelime || String(e.ad).toLowerCase().includes(kelime))); if (i >= 0) eylem(i); else kapat(); };
  const ADIM = [
    () => toast(L('Fener: Son Bekçi — 1953, Ege\'de ıssız bir ada', 'Fener: The Last Keeper — 1953, a lonely Aegean island', 'Fener: El Último Farero — 1953, una isla solitaria del Egeo')),
    () => yerKart(ilkKart('lamba')),
    () => eylemSec(),
    () => { kapat(); yerKart(ilkKart('ocak')); },
    () => eylemSec(),
    () => { kapat(); haritaAc(); },
    () => { const i = (EYL || []).findIndex(e => (e.kosul === undefined || e.kosul) && !e.bilgi); if (i >= 0) eylem(i); else kapat(); },
    () => { kapat(); const k = yerKartlari(S.yer); yerKart(k[Math.min(1, k.length - 1)]); },
    () => eylemSec(),
    () => { kapat(); uretAc(); },
    () => { kapat(); evAc(); },
    () => { kapat(); gorevAc(); },
    () => { kapat(); ggAc(); },
    () => { kapat(); gunlukAc('gunluk'); },
    () => { kapat(); gunlukAc('seyir'); },
    () => { kapat(); S.dk = Math.floor(S.dk / 1440) * 1440 + 19 * 60; S.lamba.acik = true; S.lamba.yakit = Math.max(S.lamba.yakit, 6); SAHNE_ANAHTAR = ''; ciz(); toast(L('Gece: fenerin ışığı denizi tarıyor', 'Night: the lighthouse beam sweeps the sea', 'Noche: el haz del faro barre el mar')); },
    () => { kapat(); S.geceHava = 'firtina'; S.kilavuzGemi = GEMI_ADLARI[0]; if (typeof kilavuzBaslat === 'function') { kilavuzBaslat(); if (KLV) KLV.hedef = { x:KLV.liman.x, y:KLV.liman.y }; } },
    () => { if (typeof KLV !== 'undefined' && KLV) { KLV.bitti = true; KLV = null; } kapat(); gorevAc(); },
    () => { kapat(); haritaAc(); },
    () => { kapat(); ayarAc(); },
    () => { kapat(); egitimAc(0); },
    () => { kapat(); toast(L('Tanıtım bitti', 'Demo finished', 'Fin de la demostración')); },
    () => tanitimBitir(),
  ];
  let i = 0;
  window.TANITIM_ZAMAN = setInterval(() => { if (!window.TANITIM) return; try { KUYRUK.length = 0; if (AKTIF_OLAY && !sayfaAcikMi()) AKTIF_OLAY = null; ADIM[i](); } catch (e) {} i++; if (i >= ADIM.length) clearInterval(window.TANITIM_ZAMAN); }, 5500);
}
function tanitimBitir() {
  clearInterval(window.TANITIM_ZAMAN);
  try { localStorage.removeItem('fener-tanitim'); } catch (e) {}
  KAYIT = window.TANITIM_KAYIT || KAYIT; window.TANITIM = false;
  location.reload();
}
// tanıtımda reklam yok
if (typeof gecisReklam === 'function') { const _gr = gecisReklam; gecisReklam = function () { if (!window.TANITIM) return _gr.apply(this, arguments); }; }
// giriş ekranına tanıtım düğmesi
(() => { const a = $('bGirisAyar'); if (!a) return; const b = document.createElement('button'); b.id = 'bTanitim'; b.onclick = tanitimBasla; a.after(b);
  const yaz = () => { b.textContent = '▶️ ' + L('Tanıtım (2 dk)', 'Demo (2 min)', 'Demostración (2 min)'); }; yaz(); setInterval(yaz, 2000); })();

// ============================================================
// 1.5 BÜYÜK GÜNCELLEME — "Fırtına Kılavuzu" ve "Liman İdaresi"
//  • Fırtınalı/sisli gecelerde kayalara sürüklenen gemilere ışıkla yol gösterme mini oyunu
//  • Liman İdaresi: hizmet puanı, 5 rütbe, rütbe mektupları ve ödülleri
//  • Her 14 günde bir Müfettiş Cemal Bey'in teftişi (A–D not, ödül/uyarı)
//  • Görevler sayfasında Liman İdaresi paneli, yeni başarımlar, karnede rütbe
// ============================================================

const RUTBELER = [
  { min:0,   ik:'🪪', ad:['Geçici Bekçi','Temporary Keeper','Farero interino'] },
  { min:20,  ik:'⚓', ad:['Bekçi','Keeper','Farero'], odul:{ gaz:2, konserve:2 } },
  { min:50,  ik:'🎖️', ad:['Kıdemli Bekçi','Senior Keeper','Farero veterano'], odul:{ gaz:3, ilac:1, kahve:2, kristal:1 } },
  { min:95,  ik:'🏅', ad:['Baş Bekçi','Head Keeper','Farero jefe'], odul:{ gaz:4, konserve:3, bakirtel:1, ilac:1 } },
  { min:160, ik:'👑', ad:['Ege\'nin Işığı','Light of the Aegean','Luz del Egeo'], odul:{ gaz:5, inci:3, konserve:4 } },
];
function hizmet() {
  return (S.seyir || []).length * 3 + (S.kilavuz || 0) * 8 + ((S.ist && S.ist.tamGece) || 0) +
    (((S.lamba && S.lamba.kademe) || 1) - 1) * 8 + (S.mufPuan || 0);
}
function rutbeNo(h = hizmet()) { let r = 0; RUTBELER.forEach((x, i) => { if (h >= x.min) r = i; }); return r; }
const rutbeAd = (i = rutbeNo()) => RUTBELER[i].ik + ' ' + N(RUTBELER[i].ad);

// ---------------------------------------------------------------- Fırtına kılavuzu (gece olayı)
const _geceOlayi15 = geceOlayi;
geceOlayi = function () {
  const r = _geceOlayi15.apply(this, arguments); if (r) return r;
  if (S.gemiGecer && S.lamba.acik && S.kilavuzGun !== S.gun && S.gun >= 3) {
    const p = S.geceHava === 'firtina' ? .6 : S.geceHava === 'sis' ? .5 : 0;
    if (p && sans(p)) { S.kilavuzGun = S.gun; S.kilavuzGemi = GEMI_ADLARI[rnd(0, GEMI_ADLARI.length - 1)]; return 'kilavuz'; }
  }
  return null;
};
const kGemi = (i) => { const g = S.kilavuzGemi || ['Bir gemi', 'A ship', 'Un barco']; return i === 2 ? (g[2] || g[1]) : g[i]; };
Object.assign(OLAYLAR, {
  kilavuz: { ik:'🌊', baslik:['Kayalara sürüklenen gemi','A ship drifting onto the rocks','Un barco a la deriva hacia las rocas'],
    metin:()=>[`Gece yarısına doğru ${S.geceHava === 'sis' ? 'sisin' : 'fırtınanın'} içinden bir geminin ışıkları beliriyor: ${kGemi(0)}. Rotasını kaybetmiş, doğruca batı kayalıklarına gidiyor! Fenerin huzmesini ona çevirip koya kadar yol gösterebilirsin.`,
               `Near midnight a ship's lights appear through the ${S.geceHava === 'sis' ? 'fog' : 'storm'}: the ${kGemi(1)}. She has lost her course and is heading straight for the western rocks! You can turn the beam on her and guide her into the bay.`,
               `Cerca de medianoche aparecen las luces de un barco entre ${S.geceHava === 'sis' ? 'la niebla' : 'la tormenta'}: el ${kGemi(2)}. Ha perdido el rumbo y va directo a las rocas del oeste. Puedes dirigir el haz hacia él y guiarlo hasta la cala.`],
    secenek:()=>[
      { ad:['Huzmeyi çevir, yol göster','Turn the beam and guide her','Girar el haz y guiarlo'], fn:()=>{ setTimeout(() => kilavuzBaslat(), 350); return null; } },
      { ad:['Sis düdüğünü çal ve umut et','Sound the foghorn and hope','Tocar la sirena y esperar'], fn:()=> kilavuzSonuc(sans(.35 + lambaVerim() / 400), true) },
    ] },
});

let KLV = null;
function kilavuzBaslat() {
  if (!AYAR.mini) { const r = kilavuzSonuc(sans(.45 + lambaVerim() / 300)); sirayaAl(`<div class="aciklama mektup">${N(r)}</div><button class="kapat" onclick="kapat()">${L('Devam', 'Continue', 'Continuar')}</button>`); return; }
  sayfaAc(`<h3><span>🔦</span>${L('Gemiye yol göster', 'Guide the ship', 'Guía al barco')}</h3>
    <div class="aciklama">${L('Parmağını denizde gezdir: huzme oraya döner, gemi ışığı izler. Kayalara çarpmadan <b>yeşil koya</b> getir!', 'Drag your finger across the sea: the beam follows it and the ship follows the light. Bring her into the <b>green bay</b> without hitting the rocks!', 'Desliza el dedo por el mar: el haz lo sigue y el barco sigue la luz. ¡Llévalo a la <b>cala verde</b> sin chocar con las rocas!')}</div>
    <canvas id="klvTuval" class="klv-tuval"></canvas>
    <div class="klv-alt"><span id="klvSure"></span><button class="kapat" onclick="kilavuzBitir(false, true)">${L('Vazgeç', 'Give up', 'Rendirse')}</button></div>`);
  const cv = $('klvTuval'); const ctx = cv && cv.getContext && cv.getContext('2d');
  if (!ctx) { KLV = { bitti:false }; kilavuzBitir(sans(.5)); return; }
  const W = Math.min(340, (cv.parentElement.clientWidth || 340) - 8), H = Math.round(W * 1.2), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.scale(dpr, dpr);
  const firt = S.geceHava === 'firtina', zor = { kolay:.7, hikaye:.6, normal:1, zor:1.25 }[S.zorluk] || 1;
  // kayalar: 3 sıra, her sırada geçilebilir bir boşluk
  const kaya = [], bosluk = [];
  for (let s = 0; s < 3; s++) {
    const y = H * (.28 + s * .19), bos = W * (.22 + Math.random() * .56), gen = W * .34; bosluk.push({ x:bos, y });
    for (let x = 16; x < W - 8; x += 40 + Math.random() * 16) if (Math.abs(x - bos) > gen / 2 + 12) kaya.push({ x, y:y + (Math.random() - .5) * 14, r:9 + Math.random() * 6 });
  }
  const liman = { x:W * (.25 + Math.random() * .5), y:H - 22, r:W * .13 };
  KLV = { W, H, ctx, kaya, bosluk, liman, firt, zor, gemi:{ x:W * (.2 + Math.random() * .6), y:22, a:Math.PI / 2 }, hedef:null, t0:performance.now(), son:performance.now(), sure:45, bitti:false,
    yag:Array.from({ length:firt ? 70 : 0 }, () => [Math.random() * W, Math.random() * H]), simsek:0 };
  const nokta = (ev) => { const b = cv.getBoundingClientRect(); KLV.hedef = { x:(ev.clientX - b.left) * W / b.width, y:(ev.clientY - b.top) * H / b.height }; };
  cv.addEventListener('pointerdown', (ev) => { ev.preventDefault(); nokta(ev); });
  cv.addEventListener('pointermove', (ev) => { if (ev.buttons || ev.pointerType === 'touch') nokta(ev); });
  cv.style.touchAction = 'none';
  requestAnimationFrame(kilavuzKare);
}
function kilavuzKare(now) {
  const k = KLV; if (!k || k.bitti) return;
  if (!$('klvTuval')) { kilavuzBitir(false, true); return; }
  const dt = Math.min(.05, (now - k.son) / 1000); k.son = now;
  const g = k.gemi, gecen = (now - k.t0) / 1000;
  // dümen: ışığa dön
  if (k.hedef) {
    let ist = Math.atan2(k.hedef.y - g.y, k.hedef.x - g.x), fark = ist - g.a;
    while (fark > Math.PI) fark -= 2 * Math.PI; while (fark < -Math.PI) fark += 2 * Math.PI;
    g.a += Math.max(-1, Math.min(1, fark)) * 3 * dt;
  }
  const hiz = k.H / 26 * k.zor;
  const ruzgar = (k.firt ? 6 : 3) * k.zor * Math.sin(gecen * .7);
  g.x += (Math.cos(g.a) * hiz + ruzgar) * dt; g.y += Math.sin(g.a) * hiz * dt;
  g.x = Math.max(8, Math.min(k.W - 8, g.x)); g.y = Math.max(8, g.y);
  if (g.y > k.H - 6) g.y = k.H - 6;
  // çarpışma / varış
  for (const r of k.kaya) if (Math.hypot(g.x - r.x, g.y - r.y) < r.r + 4) return kilavuzBitir(false);
  if (Math.hypot(g.x - k.liman.x, g.y - k.liman.y) < k.liman.r) return kilavuzBitir(true);
  if (g.y >= k.H - 8 && Math.abs(g.x - k.liman.x) > k.liman.r) return kilavuzBitir(false);
  if (gecen > k.sure) return kilavuzBitir(false);
  kilavuzCiz(gecen);
  const s = $('klvSure'); if (s) s.textContent = '⏱ ' + Math.ceil(k.sure - gecen);
  requestAnimationFrame(kilavuzKare);
}
function kilavuzCiz(gecen) {
  const { ctx, W, H, kaya, liman, gemi } = KLV;
  // deniz
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1424'); gr.addColorStop(1, '#13263d');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(160,190,220,.10)'; ctx.lineWidth = 1;
  for (let y = 14; y < H; y += 22) { ctx.beginPath(); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, y + Math.sin(x * .05 + gecen * 2 + y) * 3); ctx.stroke(); }
  // kıyı ve koy
  ctx.fillStyle = '#2a2418'; ctx.fillRect(0, H - 10, W, 10);
  ctx.fillStyle = 'rgba(90,200,120,.28)'; ctx.beginPath(); ctx.arc(liman.x, liman.y + 10, liman.r, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(120,230,150,.8)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
  // fener ve huzme
  const fx = 14, fy = H - 18;
  if (KLV.hedef) {
    const a = Math.atan2(KLV.hedef.y - fy, KLV.hedef.x - fx), u = Math.hypot(W, H);
    const rk = (S.lamba && S.lamba.renk && typeof LAMBA_RENK !== 'undefined' && LAMBA_RENK[S.lamba.renk]) ? LAMBA_RENK[S.lamba.renk][0].map(v => Math.round(v * 255)) : [255, 230, 158];
    const hg = ctx.createRadialGradient(fx, fy, 4, fx, fy, u); hg.addColorStop(0, `rgba(${rk},.55)`); hg.addColorStop(1, `rgba(${rk},0)`);
    ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a - .13) * u, fy + Math.sin(a - .13) * u); ctx.lineTo(fx + Math.cos(a + .13) * u, fy + Math.sin(a + .13) * u); ctx.fill();
  }
  ctx.fillStyle = '#e9e2d0'; ctx.fillRect(fx - 4, fy - 6, 8, 16); ctx.fillStyle = '#ffd58a'; ctx.beginPath(); ctx.arc(fx, fy - 8, 4, 0, 7); ctx.fill();
  // kayalar
  for (const r of kaya) { ctx.fillStyle = '#3a3a3e'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const aa = i / 7 * 6.283, rr = r.r * (.8 + ((i * 37 + r.x) % 5) / 12); ctx.lineTo(r.x + Math.cos(aa) * rr, r.y + Math.sin(aa) * rr); } ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(r.x, r.y, r.r + 3 + Math.sin(gecen * 3 + r.x) * 1.5, 0, 7); ctx.stroke(); }
  // gemi
  ctx.save(); ctx.translate(gemi.x, gemi.y); ctx.rotate(gemi.a); ctx.scale(1.4, 1.4);
  ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-8, -5); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-3, -1.5, 3, 3); ctx.restore();
  // yağmur, sis, şimşek
  if (KLV.firt) { ctx.strokeStyle = 'rgba(200,215,235,.35)'; ctx.beginPath(); for (const p of KLV.yag) { p[1] += 9; p[0] -= 2; if (p[1] > H) { p[1] = 0; p[0] = Math.random() * W; } ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - 3, p[1] + 9); } ctx.stroke();
    if (Math.random() < .006) KLV.simsek = 1; if (KLV.simsek > 0) { ctx.fillStyle = `rgba(230,235,255,${KLV.simsek * .45})`; ctx.fillRect(0, 0, W, H); KLV.simsek -= .08; } }
  else { ctx.fillStyle = 'rgba(190,200,210,.16)'; ctx.fillRect(0, 0, W, H); }
}
function kilavuzBitir(ok, vazgec) {
  if (!KLV || KLV.bitti) return; KLV.bitti = true; KLV = null;
  const r = kilavuzSonuc(ok && !vazgec);
  kapat();
  setTimeout(() => { sirayaAl(`<h3><span>${ok ? '⚓' : '💥'}</span>${ok ? L('Gemi kurtuldu!', 'The ship is safe!', '¡El barco está a salvo!') : L('Gemi kayalara oturdu', 'The ship ran aground', 'El barco encalló')}</h3><div class="aciklama mektup">${N(r)}</div><button class="kapat" onclick="kapat()">${L('Devam', 'Continue', 'Continuar')}</button>`); ciz(); kaydet(); }, 300);
}
function kilavuzSonuc(ok, duduk) {
  if (ok) {
    S.kilavuz = (S.kilavuz || 0) + 1; S.puan += 5; S.g.mor = kis(S.g.mor + 18); S.kaptanHediye = true;
    S.seyir.push({ gun:S.gun, ad:S.kilavuzGemi || ['Gemi', 'Ship', 'Barco'], firt:S.geceHava === 'firtina', kurtarildi:true });
    gunlukYaz(`Gece ${kGemi(0)} kayalara gidiyordu. Huzmeyi çevirdim, koya kadar ışığı izledi. Kaptan üç kez düdük çaldı.`, `Tonight the ${kGemi(1)} was heading for the rocks. I turned the beam and she followed the light into the bay. The captain blew the horn three times.`, `Esta noche el ${kGemi(2)} iba hacia las rocas. Giré el haz y siguió la luz hasta la cala. El capitán tocó la sirena tres veces.`);
    basarimKontrol();
    return [`${duduk ? 'Düdüğünün sesini duydular! ' : ''}${kGemi(0)} kayaların arasından süzülüp koya demir attı. Güvertede insanlar el sallıyor; kaptan üç kez düdük çaldı. Sabah koyda bir teşekkür sandığı bulacaksın. (+18 moral, +8 hizmet puanı)`,
            `${duduk ? 'They heard your horn! ' : ''}The ${kGemi(1)} slipped between the rocks and anchored in the bay. People wave from the deck; the captain blows the horn three times. In the morning you'll find a thank-you crate in the bay. (+18 morale, +8 service points)`,
            `${duduk ? '¡Oyeron tu sirena! ' : ''}El ${kGemi(2)} se deslizó entre las rocas y fondeó en la cala. La gente saluda desde cubierta; el capitán toca la sirena tres veces. Por la mañana encontrarás una caja de agradecimiento en la cala. (+18 de moral, +8 puntos de servicio)`];
  }
  S.g.mor = kis(S.g.mor - 12); S.sandik = true; S.gemiStok = (S.gemiStok || 0) + 4; S.kazaGun = S.gun;
  gunlukYaz(`${kGemi(0)} gece batı kayalıklarına oturdu. Mürettebat filikalarla kurtuldu ama gemi orada kaldı.`, `The ${kGemi(1)} ran aground on the western rocks. The crew escaped in the lifeboats, but the ship stayed there.`, `El ${kGemi(2)} encalló en las rocas del oeste. La tripulación se salvó en los botes, pero el barco se quedó allí.`);
  return [`Gövde kayalara bindi; korkunç bir gıcırtı rüzgâra karıştı. Mürettebat filikalarla kıyıya çıktı, kimse ölmedi. Sabah kıyıya enkaz vuracak. (−12 moral)`,
          `The hull rode up onto the rocks with a terrible groan. The crew made it ashore in the lifeboats; nobody died. Wreckage will wash up by morning. (−12 morale)`,
          `El casco montó sobre las rocas con un crujido terrible. La tripulación llegó a la orilla en los botes; nadie murió. Por la mañana llegarán restos a la costa. (−12 de moral)`];
}

// ---------------------------------------------------------------- Liman İdaresi: rütbe, teftiş
const _dunyaSabah15 = dunyaSabah;
dunyaSabah = function () {
  const r = _dunyaSabah15.apply(this, arguments).slice();
  if (r[2] == null) r[2] = r[1];
  const ek = (a, b, c) => { r[0] += ' ' + a; r[1] += ' ' + b; r[2] += ' ' + c; };
  if (S.kaptanHediye) {
    S.kaptanHediye = false; const h = { konserve:2, gaz:2, kahve:1, ilac:1 }; for (const [k, n] of Object.entries(h)) if (K[k]) ekle(k, n);
    ek('Koyda kaptanın bıraktığı bir sandık var: konserve, gaz yağı, kahve ve ilaç. Üstünde "Teşekkürler bekçi" yazıyor.', 'In the bay is a crate the captain left: tins, kerosene, coffee and medicine. On it: "Thank you, keeper."', 'En la cala hay una caja que dejó el capitán: latas, queroseno, café y medicinas. Pone: «Gracias, farero».');
  }
  const rn = rutbeNo();
  if (S.rutbe == null) S.rutbe = rn;
  else if (rn > S.rutbe) { S.rutbe++; S.rutbeOlay = S.rutbe; }
  return r;
};
Object.assign(OLAYLAR, {
  rutbe: { ik:'📜', baslik:['Liman Reisliği\'nden mektup','A letter from the Harbour Office','Carta de la Capitanía'],
    metin:()=>{ const x = RUTBELER[S.rutbeGoster || 1]; return [
      `Erzak teknesi mühürlü bir zarf bıraktı. "Kumcuk Feneri bekçisine: Seyir defterlerindeki kayıtlar ve kaptanların raporları sonucunda <b>${N(x.ad).toLocaleUpperCase('tr')}</b> rütbesine terfi ettirilmiş bulunmaktasınız. Ekli erzak, hizmetinizin karşılığıdır." — İzmir Liman Reisliği`,
      `The supply boat left a sealed envelope. "To the keeper of Kumcuk Light: based on the ship logs and the captains' reports, you are hereby promoted to <b>${N(x.ad).toUpperCase()}</b>. The enclosed supplies are in return for your service." — İzmir Harbour Office`,
      `La barca de provisiones dejó un sobre sellado. «Al farero de Kumcuk: según los cuadernos de bitácora y los informes de los capitanes, queda usted ascendido a <b>${N(x.ad).toUpperCase()}</b>. Las provisiones adjuntas corresponden a su servicio». — Capitanía de Esmirna`]; },
    secenek:()=>[{ ad:['Mektubu çerçevelet','Frame the letter','Enmarcar la carta'], fn:()=>{ const i = S.rutbeGoster || 1, x = RUTBELER[i]; for (const [k, n] of Object.entries(x.odul || {})) if (K[k]) ekle(k, n);
      S.g.mor = kis(S.g.mor + 15); gunlukYaz(`Rütbem yükseldi: ${x.ad[0]}.`, `I've been promoted: ${x.ad[1]}.`, `Me han ascendido: ${x.ad[2]}.`); basarimKontrol();
      const od = Object.entries(x.odul || {}).filter(([k]) => K[k]).map(([k, n]) => K[k].ik + n).join(' ');
      return [`Yeni rütben: ${x.ik} ${x.ad[0]}. Gelen erzak: ${od}`, `Your new rank: ${x.ik} ${x.ad[1]}. Supplies received: ${od}`, `Tu nuevo rango: ${x.ik} ${x.ad[2]}. Provisiones recibidas: ${od}`]; } }] },
  mufettis: { ik:'🧐', baslik:['Müfettiş Cemal Bey','Inspector Cemal Bey','El inspector Cemal Bey'],
    metin:()=>[`Liman İdaresi'nin motoru iskeleye yanaştı. Siyah paltolu, ince bıyıklı Müfettiş Cemal Bey elinde defteriyle kuleye çıkıyor: "Teftiş, bekçi efendi. Lamba, mercek, yakıt ve seyir defteri. Bakalım bu iki haftayı nasıl geçirmişsiniz."`,
               `The Harbour Office launch pulls up to the jetty. Inspector Cemal Bey, in a black coat and a thin moustache, climbs the tower with his notebook: "Inspection, keeper. Lamp, lens, fuel and ship log. Let's see how you've spent these two weeks."`,
               `La lancha de la Capitanía atraca en el muelle. El inspector Cemal Bey, con abrigo negro y bigote fino, sube a la torre con su cuaderno: «Inspección, señor farero. Lámpara, lente, combustible y bitácora. Veamos cómo ha pasado estas dos semanas».`],
    secenek:()=>[
      { ad:['Kuleyi gezdir','Show him the tower','Enseñarle la torre'], fn:()=> mufettisNot(0) },
      { ad:['Önce bir kahve ikram et','Offer him a coffee first','Ofrecerle antes un café'], kosul:var_('kahve'), neden:['Kahve gerekli.','You need coffee.','Necesitas café.'], fn:()=>{ ekle('kahve', -1); return mufettisNot(6); } },
    ] },
});
function mufettisNot(bonus) {
  const o = S.mufSon || { gemi:0, tam:0 };
  const gemi = S.seyir.length - o.gemi, tam = (S.ist.tamGece || 0) - o.tam;
  let p = Math.min(30, tam * 3) + Math.min(25, gemi * 6) + Math.round(lambaVerim() / 4) + Math.min(10, (S.lamba.yakit || 0) + (S.canta.gaz || 0) * 2) + bonus;
  const not = p >= 70 ? 'A' : p >= 50 ? 'B' : p >= 30 ? 'C' : 'D';
  S.mufSon = { gemi:S.seyir.length, tam:S.ist.tamGece || 0 }; S.mufNot = not; S.mufSay = (S.mufSay || 0) + 1; if (not === 'A') S.mufA = (S.mufA || 0) + 1;
  const odul = { A:{ gaz:3, konserve:3, ilac:1 }, B:{ gaz:2, konserve:1 }, C:{}, D:{} }[not];
  for (const [k, n] of Object.entries(odul)) if (K[k]) ekle(k, n);
  S.mufPuan = (S.mufPuan || 0) + { A:10, B:5, C:0, D:-5 }[not];
  S.g.mor = kis(S.g.mor + { A:12, B:5, C:0, D:-10 }[not]);
  const od = Object.entries(odul).filter(([k]) => K[k]).map(([k, n]) => K[k].ik + n).join(' ');
  gunlukYaz(`Müfettiş Cemal Bey teftişe geldi. Not: ${not}.`, `Inspector Cemal Bey came to inspect. Grade: ${not}.`, `El inspector Cemal Bey vino a inspeccionar. Nota: ${not}.`);
  basarimKontrol();
  const T = { A:['Defterine uzun uzun yazdı, sonra elini sıktı: "Böyle bekçi az bulunur." Not: <b>A</b>. Teknesinden erzak indirtti: ' + od, 'He wrote at length, then shook your hand: "Keepers like you are rare." Grade: <b>A</b>. He had supplies unloaded from his launch: ' + od, 'Escribió largo rato y luego te dio la mano: «Fareros así hay pocos». Nota: <b>A</b>. Hizo descargar provisiones de su lancha: ' + od],
    B:['"Fena değil, bekçi efendi. Ama mercek daha parlak olabilir." Not: <b>B</b>. Bıraktığı erzak: ' + od, '"Not bad, keeper. But the lens could be brighter." Grade: <b>B</b>. He left: ' + od, '«No está mal, señor farero. Pero la lente podría brillar más». Nota: <b>B</b>. Dejó: ' + od],
    C:['Dudak büktü: "Idare eder. Geceleri daha düzenli yakmalısınız." Not: <b>C</b>.', 'He pursed his lips: "Passable. You must light it more regularly at night." Grade: <b>C</b>.', 'Frunció los labios: «Pasable. Debe encenderla con más regularidad por las noches». Nota: <b>C</b>.'],
    D:['Kaşlarını çattı: "Bu fener karanlıkta kalmış! Bir dahaki teftişe kadar düzelmezse rapor yazarım." Not: <b>D</b>. (−10 moral)', 'He frowned: "This light has been left dark! If it doesn\'t improve by the next inspection, I\'ll write a report." Grade: <b>D</b>. (−10 morale)', 'Frunció el ceño: «¡Este faro se ha quedado a oscuras! Si no mejora para la próxima inspección, escribiré un informe». Nota: <b>D</b>. (−10 de moral)'] }[not];
  return T;
}
EK_OLAYLAR.unshift(
  () => { if (S.rutbeOlay) { S.rutbeGoster = S.rutbeOlay; S.rutbeOlay = 0; return 'rutbe'; } return null; },
  () => { if (S.mufGun == null) S.mufGun = Math.max(10, S.gun + 9); if (S.gun >= S.mufGun) { S.mufGun = S.gun + 14; return 'mufettis'; } return null; },
);

// ---------------------------------------------------------------- Görevler sayfasına Liman İdaresi paneli
const _gorevAc15 = gorevAc;
gorevAc = function () {
  _gorevAc15.apply(this, arguments);
  const s = $('sayfa'); if (!s) return;
  const h = hizmet(), i = rutbeNo(h), son = RUTBELER[i + 1];
  const yuzde = son ? Math.round((h - RUTBELER[i].min) / (son.min - RUTBELER[i].min) * 100) : 100;
  const d = document.createElement('div'); d.className = 'liman-panel';
  d.innerHTML = `<div class="liman-baslik">⚓ ${L('Liman İdaresi', 'Harbour Office', 'Capitanía')}</div>
    <div class="liman-rutbe">${rutbeAd(i)} <small>${h} ${L('hizmet puanı', 'service points', 'puntos de servicio')}</small></div>
    <div class="liman-cubuk"><i style="width:${yuzde}%"></i></div>
    <small>${son ? L(`Sonraki rütbe: ${N(son.ad)} (${son.min})`, `Next rank: ${N(son.ad)} (${son.min})`, `Próximo rango: ${N(son.ad)} (${son.min})`) : L('En yüksek rütbedesin.', 'You hold the highest rank.', 'Tienes el rango más alto.')}</small>
    <div class="liman-satir"><span>🔦 ${L('Kılavuzlanan gemi', 'Ships guided', 'Barcos guiados')}</span><b>${S.kilavuz || 0}</b></div>
    <div class="liman-satir"><span>🧐 ${L('Sonraki teftiş', 'Next inspection', 'Próxima inspección')}</span><b>${L('Gün', 'Day', 'Día')} ${S.mufGun || Math.max(10, S.gun + 9)}</b></div>
    ${S.mufNot ? `<div class="liman-satir"><span>📋 ${L('Son teftiş notu', 'Last inspection grade', 'Última nota de inspección')}</span><b>${S.mufNot}</b></div>` : ''}
    <div class="ipucu">${L('Hizmet puanı: ışığını gören her gemi +3, kılavuzladığın gemi +8, tam yanan gece +1, mercek kademesi +8, teftiş notu.', 'Service points: each ship that sees your light +3, each ship you guide +8, each full night +1, each lens grade +8, plus inspection grades.', 'Puntos de servicio: cada barco que ve tu luz +3, cada barco guiado +8, cada noche completa +1, cada grado de lente +8, más las notas de inspección.')}</div>`;
  const k = s.querySelector('button.kapat'); if (k) k.before(d); else s.appendChild(d);
};

// ---------------------------------------------------------------- başarımlar
BASARIMLAR.push(
  { id:'kilavuz1', ik:'🔦', ad:['Fırtına Kılavuzu','Storm Pilot','Piloto de tormenta'], acik:['Kayalara giden bir gemiyi ışıkla koya getir.', 'Guide a ship headed for the rocks into the bay with your light.', 'Guía con tu luz a la cala un barco que iba hacia las rocas.'], ok:()=>(S.kilavuz || 0) >= 1 },
  { id:'kilavuz5', ik:'🌊', ad:['Kayaların Efendisi','Master of the Rocks','Señor de las rocas'], acik:['5 gemiyi kayalardan kurtar.', 'Save 5 ships from the rocks.', 'Salva 5 barcos de las rocas.'], ok:()=>(S.kilavuz || 0) >= 5 },
  { id:'basbekci', ik:'🏅', ad:['Baş Bekçi','Head Keeper','Farero jefe'], acik:['Liman İdaresi\'nde Baş Bekçi rütbesine yüksel.', 'Reach the rank of Head Keeper at the Harbour Office.', 'Alcanza el rango de farero jefe en la Capitanía.'], ok:()=>(S.rutbe || 0) >= 3 },
  { id:'mufA', ik:'🧐', ad:['Tam Not','Top Marks','Matrícula'], acik:['Müfettiş Cemal Bey\'den A notu al.', 'Get an A from Inspector Cemal Bey.', 'Consigue una A del inspector Cemal Bey.'], ok:()=>(S.mufA || 0) >= 1 },
);

// ============================================================
// 1.6 — Tam sürüm (tek seferlik uygulama içi satın alma, App Store / StoreKit)
//  • Reklamlar tamamen kaldırıldı.
//  • Ücretsiz bölüm: Bölüm 1 ve 2 (Nikos'un izini bulana kadar) ya da en fazla 14 gün.
//  • Sonrası için tek seferlik "Tam Sürüm" satın alması; abonelik yok.
//  • Satın alma yalnızca iOS uygulamasında (@capgo/native-purchases). Ödeme onaylanmadan açılmaz.
//  • Ayarlarda "Satın alımları geri yükle" (Apple şartı).
// ============================================================
const TAM_URUN = 'com.serhattutak.fener.tamsurum';
const TAM_GUN = 15;                 // bu güne gelindiğinde (bölüm 2 bitmemiş olsa da) satın alma istenir
const TAM = { fiyat:'', mesgul:false };

function satinEklenti() {
  try { const C = window.Capacitor; if (!C || !(C.isNativePlatform && C.isNativePlatform())) return null;
    return (C.Plugins && C.Plugins.NativePurchases) || (C.registerPlugin ? C.registerPlugin('NativePurchases') : null); } catch (e) { return null; }
}
function tamSurum() { try { return localStorage.getItem('fener-tam') === '1'; } catch (e) { return false; } }
function tamAc(kaynak) {
  try { localStorage.setItem('fener-tam', '1'); } catch (e) {}
  if (TAM_KILIT) { TAM_KILIT = false; kapat(); }
  toast(L('Tam sürüm açıldı. İyi bekçilikler! 🏮', 'Full version unlocked. Good keeping! 🏮', 'Versión completa desbloqueada. ¡Buena guardia! 🏮'));
  if (S) { SAHNE_ANAHTAR = ''; ciz(); kaydet(); }
}
async function tamFiyat() {
  const P = satinEklenti(); if (!P) return;
  try { const r = await P.getProducts({ productIdentifiers:[TAM_URUN], productType:'inapp' }); const p = (r.products || [])[0]; if (p) TAM.fiyat = p.priceString || ''; } catch (e) {}
}
// açılışta: daha önce alınmışsa (yeniden yükleme, yeni telefon) sessizce geri yükle
async function tamDenetle(sesli) {
  const P = satinEklenti();
  if (!P) { if (sesli) toast(L('Satın alma yalnızca App Store uygulamasında yapılabilir.', 'Purchases are only available in the App Store app.', 'Las compras solo están disponibles en la app de la App Store.')); return false; }
  try {
    if (sesli && P.restorePurchases) await P.restorePurchases();
    const r = await P.getPurchases({ productType:'inapp' });
    const var_ = (r.purchases || []).some(t => t.productIdentifier === TAM_URUN && !t.revocationDate);
    if (var_) { if (!tamSurum() || sesli) tamAc(); return true; }
    if (sesli) toast(L('Bu Apple hesabında geri yüklenecek satın alma bulunamadı.', 'No purchase to restore was found on this Apple account.', 'No se encontró ninguna compra para restaurar en esta cuenta de Apple.'));
  } catch (e) { if (sesli) toast(L('Geri yükleme şu an yapılamadı. İnternet bağlantını kontrol et.', 'Restore failed right now. Check your connection.', 'No se pudo restaurar ahora. Comprueba tu conexión.')); }
  return false;
}
async function tamSatinAl() {
  const P = satinEklenti();
  if (!P) { toast(L('Satın alma yalnızca App Store\'dan indirilen Fener uygulamasında yapılabilir.', 'Purchases can only be made in the Fener app from the App Store.', 'Las compras solo pueden hacerse en la app Fener de la App Store.')); return; }
  if (TAM.mesgul) return; TAM.mesgul = true;
  const b = $('bTamAl'); if (b) b.classList.add('yukleniyor');
  try {
    const t = await P.purchaseProduct({ productIdentifier:TAM_URUN, productType:'inapp', quantity:1, isConsumable:false });
    if (t && (t.transactionId || t.productIdentifier)) tamAc('satin');
  } catch (e) {
    const m = String((e && (e.message || e.code)) || e);
    toast(/cancel|iptal/i.test(m) ? L('Satın alma iptal edildi.', 'Purchase cancelled.', 'Compra cancelada.')
      : /pending|bekle/i.test(m) ? L('Ödeme onay bekliyor (ör. Aile Paylaşımı onayı). Onaylanınca tam sürüm açılır.', 'Payment is pending approval (e.g. Ask to Buy). The full version unlocks once approved.', 'El pago está pendiente de aprobación (p. ej. «Preguntar para comprar»). Se desbloqueará al aprobarse.')
      : L('Ödeme tamamlanamadı. Daha sonra tekrar dene.', 'The payment could not be completed. Please try again later.', 'No se pudo completar el pago. Inténtalo más tarde.'));
  } finally { TAM.mesgul = false; if (b) b.classList.remove('yukleniyor'); }
}

// ------------------------------------------------ kilit
let TAM_KILIT = false;
function tamGerekli() {
  if (!S || S.bitti || window.TANITIM || tamSurum()) return false;
  return (S.bolum || 0) >= 2 || S.gun >= TAM_GUN;
}
function tamSayfa() {
  TAM_KILIT = true;
  const fiyat = TAM.fiyat ? ` — ${TAM.fiyat}` : '';
  const bolumBitti = (S.bolum || 0) >= 2;
  const madde = [
    ['📄', L('4 yeni bölüm: Kayıp Bekçi, Nikos\'un Yolu, Sessiz Telsiz ve Son Işık', '4 more chapters: The Lost Keeper, Nikos\'s Path, The Silent Radio and The Last Light', '4 capítulos más: El farero perdido, El camino de Nikos, La radio muda y La última luz')],
    ['🏮', L('Hikâyenin bütün sonları ve sonsuz bekçi modu', 'Every ending of the story, plus endless keeper mode', 'Todos los finales de la historia y el modo farero infinito')],
    ['⛵', L('Deniz seferleri, ada pazarları, Batık Denizaltı ve Liman İdaresi rütbeleri', 'Sea voyages, island markets, the Sunken Submarine and Harbour Office ranks', 'Travesías, mercados de las islas, el Submarino Hundido y los rangos de la Capitanía')],
    ['🏠', L('Evini Fener Köşkü\'ne kadar büyüt, ada halkını topla', 'Grow your home into the Lighthouse Mansion and gather the islanders', 'Convierte tu casa en la Mansión del Faro y reúne a los isleños')],
    ['🚫', L('Tek seferlik ödeme. Reklam yok, abonelik yok. Gelecek güncellemeler dahil.', 'One-time payment. No ads, no subscription. Future updates included.', 'Pago único. Sin anuncios ni suscripción. Futuras actualizaciones incluidas.')],
  ].map(x => `<div class="tam-madde"><span>${x[0]}</span><span>${x[1]}</span></div>`).join('');
  sayfaAc(`<div class="tam-ust"><div class="tam-rozet">🏮</div>
    <h3 style="justify-content:center">${L('Hikâye devam ediyor…', 'The story goes on…', 'La historia continúa…')}</h3></div>
    <div class="aciklama mektup">${bolumBitti
      ? L('Bu adada senden önce biri daha yalnız kalmış. Nikos Kalafatis\'in sayfaları seni bekliyor: 1943\'te ne oldu, Nikos nereye gitti, Ege Yıldızı\'nın gerçeği ne?', 'Someone was alone on this island before you. Nikos Kalafatis\'s pages are waiting: what happened in 1943, where did Nikos go, and what is the truth about the Ege Yıldızı?', 'Alguien estuvo solo en esta isla antes que tú. Las páginas de Nikos Kalafatis te esperan: ¿qué pasó en 1943, adónde fue Nikos y cuál es la verdad del Ege Yıldızı?')
      : L(`${S.gun}. gündesin ve fener hâlâ yanıyor. Ücretsiz bölüm burada bitiyor; Kumcuk\'un asıl sırrı yeni başlıyor.`, `You've reached day ${S.gun} and the light still burns. The free part ends here; Kumcuk's real secret is just beginning.`, `Has llegado al día ${S.gun} y la luz sigue encendida. La parte gratuita termina aquí; el verdadero secreto de Kumcuk acaba de empezar.`)}</div>
    <div class="tam-liste">${madde}</div>
    <button class="eylem ana" id="bTamAl" onclick="tamSatinAl()"><span>🔓 ${L('Tam sürümü aç', 'Unlock the full version', 'Desbloquear la versión completa')}${fiyat}</span><small>${L('İlerlemen kaldığı yerden devam eder', 'Your progress continues right where you left off', 'Tu progreso continúa donde lo dejaste')}</small></button>
    <button class="eylem" onclick="tamDenetle(true)"><span>↩️ ${L('Satın alımları geri yükle', 'Restore purchases', 'Restaurar compras')}</span></button>
    <button class="eylem" onclick="tamMenu()"><span>🏠 ${L('Ana menüye dön', 'Back to the main menu', 'Volver al menú principal')}</span><small>${L('Oyunun kaydedildi', 'Your game is saved', 'Tu partida está guardada')}</small></button>
    <div class="ipucu">${L('Ödeme Apple hesabından alınır. Aynı Apple hesabıyla başka cihazlarda geri yükleyebilirsin.', 'Payment is charged to your Apple account. You can restore it on other devices with the same Apple account.', 'El pago se carga a tu cuenta de Apple. Puedes restaurarlo en otros dispositivos con la misma cuenta.')}</div>`);
}
function tamMenu() { TAM_KILIT = false; try { kaydet(); } catch (e) {} location.reload(); }
// kilit açıkken sayfa kapatılırsa (kaydırma, dışarı dokunma) geri aç
const _kapat16 = kapat;
kapat = function () {
  if (TAM_KILIT && !tamSurum()) { if (!$('sayfa').querySelector('#bTamAl')) tamSayfa(); return; }
  return _kapat16.apply(this, arguments);
};
// kilitliyken oyun eylemleri çalışmaz
const _eylem16 = eylem;
eylem = function () { if (tamGerekli()) { tamKontrol(); return; } return _eylem16.apply(this, arguments); };
function tamKontrol() {
  if (!tamGerekli()) return;
  if (TAM_KILIT && $('sayfa').querySelector('#bTamAl') && sayfaAcikMi()) return;
  if (!$('giris').classList.contains('gizli')) return;
  if (KUYRUK.length || (sayfaAcikMi() && !TAM_KILIT)) return;   // bölüm bitti sayfası vb. önce okunsun
  tamSayfa();
}
setInterval(tamKontrol, 1200);

// ------------------------------------------------ Ayarlar: tam sürüm durumu ve geri yükleme
const _ayarAc16 = ayarAc;
ayarAc = function () {
  _ayarAc16.apply(this, arguments);
  const s = $('sayfa'); const ilk = s.querySelector('button.eylem'); if (!ilk) return;
  const d = document.createElement('div');
  d.innerHTML = tamSurum()
    ? `<div class="tam-durum">🏮 ${L('Tam sürüm açık. Teşekkürler!', 'Full version unlocked. Thank you!', 'Versión completa desbloqueada. ¡Gracias!')}</div>`
    : `<button class="eylem ana" onclick="kapat();setTimeout(tamSayfa,320)"><span>🔓 ${L('Tam sürümü aç', 'Unlock the full version', 'Desbloquear la versión completa')}${TAM.fiyat ? ' — ' + TAM.fiyat : ''}</span><small>${L('Ücretsiz bölüm: ilk 2 bölüm ya da 14 gün', 'Free part: first 2 chapters or 14 days', 'Parte gratuita: 2 primeros capítulos o 14 días')}</small></button>
       <button class="eylem" onclick="tamDenetle(true)"><span>↩️ ${L('Satın alımları geri yükle', 'Restore purchases', 'Restaurar compras')}</span></button>`;
  ilk.before(d);
};
// giriş ekranında küçük not
(() => { const a = $('girisAna'); if (!a) return; const n = document.createElement('div'); n.id = 'tamNot'; a.appendChild(n);
  const yaz = () => { n.textContent = tamSurum() ? '🏮 ' + L('Tam sürüm', 'Full version', 'Versión completa') : L('İlk 2 bölüm ücretsiz', 'First 2 chapters free', 'Los 2 primeros capítulos gratis'); }; yaz(); setInterval(yaz, 2500); })();

setTimeout(() => { tamFiyat(); tamDenetle(false); }, 2000);

