/* Build: 2026-12-22 v5.1.0 (gönderim) — reklamsız: ücretsiz dene + tek seferlik Tam Sürüm */
/* ============================================================
   MİRAS FC — Reklam: sıklık + Google AdMob (mobil uygulamada)
   - Geçiş reklamı (v4.4): doğal molalarda, en az 4 dk arayla
     (abonelere hiç; oturumun ilk 3 dk'sında yok; maç/olay/pazarlık ortasında asla).
   - "4 hafta / Sezonu simüle et" önce bir ödüllü reklam gösterir, sonra simüle eder.
   - AdMob: uygulama iOS'ta çalışırken @capacitor-community/admob
     eklentisiyle gerçek reklam; tarayıcıda deneme ekranı.
   - ADCFG.test = true iken Google'ın resmi TEST reklamları gösterilir.
     Gerçek kimlikler gelince ADCFG'yi doldur, test'i false yap ve
     Info.plist'teki GADApplicationIdentifier'ı değiştir.
   ============================================================ */
const ADCFG = {
  test: false,
  ios: { inter: 'ca-app-pub-4873666267587702/4724847012', reward: 'ca-app-pub-4873666267587702/4066371465' },
  everyWeeks: 1, minGap: 240000, grace: 180000, /* v4.4: reklam azaltıldı — en az 4 dk arayla, oturumun ilk 3 dk'sı reklamsız */
};
const AD_T0 = Date.now(); /* oturumun ilk ADCFG.grace (3 dk) süresinde geçiş reklamı yok */
let AD_SIM = 0; /* hafta/sezon simülasyonunda geçiş reklamı bastırılır (önce tek ödüllü reklam gösterildi) */
function adInterNow() { if (AD_SIM) return; const A = acct(); if (A.sub) return; const now = Date.now(); if (now - AD_T0 < ADCFG.grace) return; if (now - (A.lastInter || 0) < ADCFG.minGap) return; A.lastInter = now; acctSave(); setTimeout(() => AD.inter(), 350); }
function adWeekTick(n) { const A = acct(); A.adWk = (A.adWk || 0) + (n || 1); if (A.adWk >= ADCFG.everyWeeks) { A.adWk = 0; acctSave(); adInterNow(); } else acctSave(); }
/* geçiş reklamı doğal molalarda, en az 4 dk arayla (sezon sonu da aynı kurala tabi) */
const _weekEndAd = weekEnd;
weekEnd = function () { const s0 = g && g.season; _weekEndAd.apply(this, arguments); if (!g) return; if (g.season !== s0) adInterNow(); else adWeekTick(1); };
if (typeof coachWeekEnd === 'function') { const _cwe = coachWeekEnd; coachWeekEnd = function () { const s0 = g && g.season; _cwe.apply(this, arguments); if (!g) return; if (g.season !== s0) adInterNow(); else adWeekTick(1); }; }
/* hafta/sezon simülasyonu: önce ödüllü reklam, simülasyon sırasında geçiş reklamı bastırılır */
function adSkipWeeks(n) { if (typeof simWeeks !== 'function') return; const run = () => { AD_SIM = 1; try { simWeeks(n); } finally { AD_SIM = 0; } }; if (typeof adRewarded === 'function') adRewarded('skip', run); else run(); } /* hafta/sezon simülasyonu ödüllü reklamla açılır */

/* v5.1: reklam yok — AdMob köprüsü kaldırıldı (Tam Sürüm modeli, bkz. full19.js) */
