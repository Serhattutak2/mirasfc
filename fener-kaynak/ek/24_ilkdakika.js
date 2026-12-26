// ============================================================
// 2.1 — İLK DAKİKALAR
//  • Sinematik açılış (ilk yeni oyunda, atlanabilir)
//  • Rehber ipucunun gösterdiği kartı / düğmeyi parlatma
//  • İlk 10 dakikada üç kolay rozet
// ============================================================

// ---------------------------------------------------------------- sinematik açılış
const SINEMA_YAZI = [
  [0.6, ['Ege, sonbahar 1953.', 'The Aegean, autumn 1953.', 'El Egeo, otoño de 1953.']],
  [3.4, ['Bir fırtına gecesi, küçük bir kayıkla Kumcuk Adası\'na vurdun.', 'On a stormy night, a small boat carried you to Kumcuk Island.', 'Una noche de tormenta, una barca pequeña te dejó en la isla de Kumcuk.']],
  [7.0, ['Adanın feneri yıllardır karanlık.', 'The island\'s lighthouse has been dark for years.', 'El faro de la isla lleva años apagado.']],
  [10.2, ['Ve bu gece, kayalara doğru giden gemiler var…', 'And tonight there are ships heading for the rocks…', 'Y esta noche hay barcos que van hacia las rocas…']],
  [13.4, ['Işığı yak. Hayatta kal.', 'Light the lamp. Stay alive.', 'Enciende la luz. Sobrevive.']],
];
function sinemaAc(bitince) {
  const d = document.createElement('div'); d.id = 'sinema';
  d.innerHTML = `<canvas id="sinemaTuval"></canvas><div id="sinemaYazi"></div><button id="sinemaAtla">${L('Atla', 'Skip', 'Saltar')} ›</button>`;
  document.body.appendChild(d);
  const cv = $('sinemaTuval'), ctx = cv.getContext && cv.getContext('2d');
  let bitti = false, onceki = null, t = 0, son = -1;
  const kapa = () => { if (bitti) return; bitti = true; AYAR.sinemaGordu = true; ayarKaydet(); d.classList.add('kapan'); setTimeout(() => { d.remove(); if (bitince) bitince(); }, 600); };
  $('sinemaAtla').onclick = kapa;
  if (!ctx) { kapa(); return; }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const boy = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; };
  boy();
  const yag = Array.from({ length:120 }, () => [Math.random(), Math.random()]);
  let simsek = 0;
  const kare = (now) => {
    if (bitti) return;
    t += onceki === null ? 0 : Math.min(.1, Math.max(0, (now - onceki) / 1000)); onceki = now;
    const W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060b16'); g.addColorStop(.6, '#101d33'); g.addColorStop(1, '#050a14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (t < 12 && Math.random() < .012) simsek = 1;
    // ada ve fener
    const ax = W * .66, ay = H * .62;
    ctx.fillStyle = '#04070d'; ctx.beginPath(); ctx.moveTo(W * .42, ay + H * .04); ctx.quadraticCurveTo(ax, ay - H * .08, W * 1.05, ay + H * .02); ctx.lineTo(W * 1.05, H); ctx.lineTo(W * .42, H); ctx.fill();
    const fx = ax + W * .04, fy = ay - H * .2, fw = W * .028;
    ctx.fillStyle = '#c9c2b2'; ctx.beginPath(); ctx.moveTo(fx - fw, ay - H * .04); ctx.lineTo(fx - fw * .65, fy); ctx.lineTo(fx + fw * .65, fy); ctx.lineTo(fx + fw, ay - H * .04); ctx.fill();
    ctx.fillStyle = '#8f2a22'; for (let i = 0; i < 3; i++) { const y0 = fy + (ay - H * .04 - fy) * (i * 2 + 1) / 6, y1 = y0 + (ay - H * .04 - fy) / 6; ctx.fillRect(fx - fw, y0, fw * 2, y1 - y0); }
    const isik = Math.max(0, Math.min(1, (t - 12.6) / 1.2));
    ctx.fillStyle = isik ? `rgba(255,224,150,${.4 + isik * .6})` : '#222'; ctx.fillRect(fx - fw * .6, fy - H * .03, fw * 1.2, H * .03);
    if (isik) {
      const a = (t - 12.6) * .9 - .6, u = W * 1.6;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const yon of [a, a + Math.PI]) {
        const gr = ctx.createRadialGradient(fx, fy - H * .015, 2, fx, fy - H * .015, u); gr.addColorStop(0, `rgba(255,225,150,${.5 * isik})`); gr.addColorStop(1, 'rgba(255,225,150,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(fx, fy - H * .015); ctx.lineTo(fx + Math.cos(yon - .12) * u, fy - H * .015 + Math.sin(yon - .12) * u * .1); ctx.lineTo(fx + Math.cos(yon + .12) * u, fy - H * .015 + Math.sin(yon + .12) * u * .1); ctx.fill();
      }
      const hl = ctx.createRadialGradient(fx, fy - H * .015, 0, fx, fy - H * .015, W * .12); hl.addColorStop(0, `rgba(255,236,180,${.8 * isik})`); hl.addColorStop(1, 'rgba(255,236,180,0)');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(fx, fy - H * .015, W * .12, 0, 7); ctx.fill(); ctx.restore();
    }
    // kayık
    const kx = W * (-.1 + Math.min(1, t / 11) * .6), ky = H * .7 + Math.sin(t * 2.2) * H * .01;
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(Math.sin(t * 2) * .12);
    ctx.fillStyle = '#2b1d12'; ctx.beginPath(); ctx.moveTo(-W * .06, 0); ctx.lineTo(W * .06, 0); ctx.lineTo(W * .045, H * .018); ctx.lineTo(-W * .045, H * .018); ctx.fill();
    ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.arc(-W * .02, -H * .008, W * .006, 0, 7); ctx.fill(); ctx.restore();
    // dalgalar
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = `rgba(${12 + k * 6},${26 + k * 8},${48 + k * 10},.9)`; ctx.beginPath(); ctx.moveTo(0, H);
      const yk = H * (.7 + k * .075);
      for (let x = 0; x <= W; x += W / 40) ctx.lineTo(x, yk + Math.sin(x / W * (8 + k * 3) + t * (1.6 + k * .4)) * H * (.012 + k * .004));
      ctx.lineTo(W, H); ctx.fill();
    }
    // yağmur ve şimşek
    ctx.strokeStyle = 'rgba(190,205,230,.35)'; ctx.lineWidth = dpr; ctx.beginPath();
    for (const p of yag) { p[1] = (p[1] + .022) % 1; p[0] = (p[0] - .004 + 1) % 1; const x = p[0] * W, y = p[1] * H; ctx.moveTo(x, y); ctx.lineTo(x - W * .008, y + H * .03); }
    ctx.stroke();
    if (simsek > 0) { ctx.fillStyle = `rgba(220,228,255,${simsek * .5})`; ctx.fillRect(0, 0, W, H); simsek -= .07; }
    // yazı
    let i = -1; SINEMA_YAZI.forEach((y, j) => { if (t >= y[0]) i = j; });
    if (i !== son) { son = i; const y = $('sinemaYazi'); if (y && i >= 0) { y.classList.remove('gor'); void y.offsetWidth; y.textContent = N(SINEMA_YAZI[i][1]); y.classList.add('gor'); } }
    if (t > 16.2 && !$('sinemaBasla')) { const b = document.createElement('button'); b.id = 'sinemaBasla'; b.textContent = '🏮 ' + L('Feneri yak', 'Light the lamp', 'Encender el faro'); b.onclick = kapa; d.appendChild(b); }
    requestAnimationFrame(kare);
  };
  requestAnimationFrame(kare);
}
const _basla24 = basla;
basla = function () {
  const r = _basla24.apply(this, arguments);
  try { if (!AYAR.sinemaGordu && !window.TANITIM && !window.MEYDAN) sinemaAc(); } catch (e) {}
  return r;
};

// ---------------------------------------------------------------- rehber hedefini parlat
const REHBER_HEDEF = [
  [/lamba|lamp|lámpara|feneri yak|light the lamp|enciende/i, '[onclick="yerKart(\'lamba\')"]'],
  [/ocak|hearth|hogar/i, '[onclick="yerKart(\'ocak\')"]'],
  [/“Git”|"Go"|“Go”|«Ir»|“Ir”|Git” ile|Use “Go”/i, '#bHarita'],
  [/Üret|Craft|Fabrica/i, '#bUret'],
  [/“Ev”|Home|Casa/i, '#bEv'],
];
setInterval(() => {
  try {
    if (!S || !$('giris').classList.contains('gizli')) return;
    document.querySelectorAll('.rehber-parla').forEach(e => e.classList.remove('rehber-parla'));
    if (S.gun > 4 || sayfaAcikMi()) return;
    const ip = ipucuBul(); if (!ip) return;
    const m = REHBER_HEDEF.find(x => x[0].test(N(ip)));
    if (m) { const el = document.querySelector(m[1]); if (el) el.classList.add('rehber-parla'); }
  } catch (e) {}
}, 900);

// ---------------------------------------------------------------- ilk rozetler
BASARIMLAR.unshift(
  { id:'ilkadim', ik:'🛢️', ad:['İlk Adım', 'First Step', 'Primer paso'], acik:['Fenerin lambasına ilk kez yakıt koy.', 'Fuel the lamp for the first time.', 'Echa combustible a la lámpara por primera vez.'], ok:()=>(S.ist.yakit || 0) > 0 },
  { id:'ilkates', ik:'🔥', ad:['Sıcak Bir Köşe', 'A Warm Corner', 'Un rincón cálido'], acik:['Ocağı yak.', 'Light the hearth.', 'Enciende el hogar.'], ok:()=>(S.ates || 0) > 0 },
  { id:'ilksabah', ik:'🌅', ad:['İlk Sabah', 'First Morning', 'Primera mañana'], acik:['Adadaki ilk geceyi atlat.', 'Survive your first night on the island.', 'Sobrevive a tu primera noche en la isla.'], ok:()=>S.gun >= 2 },
);
setInterval(() => { try { if (S && !S.bitti && !window.TANITIM && $('giris').classList.contains('gizli')) basarimKontrol(); } catch (e) {} }, 4000);
