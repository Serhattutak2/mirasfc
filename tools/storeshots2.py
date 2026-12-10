"""App Store tanıtım görselleri v2 (dikkat çekici, parlak): her slayt kendi renginde,
büyük başlık, iri ve hafif eğik telefon, alttan taşan ekran, süs (ışık, konfeti, top).
Kullanım: python3 tools/storeshots2.py raw_dir out_dir tr|en  (fontlar: FONTDIR=/tmp/fonts)"""
import sys, os, html
from playwright.sync_api import sync_playwright

raw, out, lang = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
FD = os.environ.get('FONTDIR', '/tmp/fonts')
os.makedirs(out, exist_ok=True)
# (ham ekran, renk teması, üst etiket, başlık 1. satır, vurgulu 2. satır, alt yazı, eğim)
SLIDES = {
    'tr': [
        ('07a_aim', 'grass', '⚽ FUTBOLCU HAYAT OYUNU', 'GERİYE ÇEK,', 'GOLÜ SEN AT!', 'Her pozisyonu parmağınla oyna', -3),
        ('07a_aim_after', 'fire', '🎯 VURUŞ ANI', 'TOPA VUR,', 'FALSOYU VER', 'Ortası güç · altı havalı · yanı falso', 3),
        ('15_goal', 'gold', '🔥 TRİBÜNLER AYAKTA', 'GOOOL!', 'ADIN DİLLERDE', 'Son dakikada fileleri sen sars', -3),
        ('05_matchcard', 'blue', '🚀 KARİYER', 'MAHALLEDEN', 'YILDIZLIĞA', 'İlk imza, transferler, kupalar, milli takım', 3),
        ('07d_dplay', 'purple', '📅 HER GÜN YENİ', 'SON DAKİKA', 'PENALTISI', 'Günün pozisyonu: tek hak, jeton ödülü', -3),
        ('03_childyears', 'rose', '❤️ HAYATIN SENİN', 'HER KARARIN', 'BİR BEDELİ VAR', 'Aile, para, hırs, sadakat: sen seç', 3),
        ('10_coach', 'teal', '📋 TEKNİK DİREKTÖR', 'KRAMPONLARI AS,', 'TAKIMI YÖNET', 'Taktik, kadro, basın, yönetim', -3),
        ('13_film', 'night', '🎬 HAYATININ FİLMİ', 'BÜTÜN HAYATIN', 'ALTI KAREDE', 'Biten her hayat paylaşılacak bir film olur', 3),
        ('14_scen', 'green2', '⭐ SENARYO MODU', 'HAZIR BİR HAYAT,', 'TEK HEDEF', 'Çapraz bağdan dönüş, borç batağı, memlekete dönüş', -3),
    ],
    'en': [
        ('07a_aim', 'grass', '⚽ FOOTBALL LIFE GAME', 'PULL BACK,', 'SCORE THE GOAL!', 'Play every chance with your finger', -3),
        ('07a_aim_after', 'fire', '🎯 THE STRIKE', 'HIT THE BALL,', 'BEND IT IN', 'Centre = power · bottom = lift · side = curl', 3),
        ('15_goal', 'gold', '🔥 THE CROWD ROARS', 'GOAL!', 'YOUR NAME IN LIGHTS', 'Win it in the last minute', -3),
        ('05_matchcard', 'blue', '🚀 CAREER', 'FROM THE STREETS', 'TO STARDOM', 'First contract, transfers, trophies, caps', 3),
        ('07d_dplay', 'purple', '📅 NEW EVERY DAY', 'LAST-MINUTE', 'PENALTY', 'Moment of the Day: one try, coin rewards', -3),
        ('03_childyears', 'rose', '❤️ YOUR LIFE', 'EVERY CHOICE', 'HAS A PRICE', 'Family, money, ambition, loyalty: you decide', 3),
        ('10_coach', 'teal', '📋 MANAGER', 'HANG UP YOUR BOOTS,', 'RUN THE CLUB', 'Tactics, squad, press, the board', -3),
        ('13_film', 'night', '🎬 YOUR LIFE IN FILM', 'YOUR WHOLE LIFE', 'IN SIX FRAMES', 'Every finished life becomes a film to share', 3),
        ('14_scen', 'green2', '⭐ SCENARIO MODE', 'A READY-MADE LIFE,', 'ONE GOAL', 'Comeback, debt, homecoming: collect the stars', -3),
    ],
}
THEME = {
    'grass': ('#0f9d47', '#7ddc3c', '#fff35c'), 'fire': ('#ff4d1a', '#ffb000', '#fff7c2'), 'gold': ('#b86b00', '#ffd23f', '#ffffff'),
    'blue': ('#1747d1', '#29b6f6', '#ffe34d'), 'purple': ('#6a1bd1', '#ff4fa3', '#ffe34d'), 'rose': ('#d81b60', '#ff8a65', '#fff3c4'),
    'teal': ('#00897b', '#26c6da', '#ffe34d'), 'night': ('#151a3a', '#5b3cc4', '#ffd23f'), 'green2': ('#0b6b3a', '#1ec28b', '#ffe34d'),
}
fonts = ''.join(f'<link rel="stylesheet" href="file://{FD}/fontsource-{n}-5.3.1/{w}.css">' for n, w in [('barlow-condensed', 800), ('barlow-condensed', 700), ('barlow', 600), ('barlow', 700)])
CSS = """
* { box-sizing:border-box; margin:0; padding:0; }
html,body { width:1290px; height:2796px; overflow:hidden; }
.s { position:relative; width:1290px; height:2796px; overflow:hidden; background:linear-gradient(160deg, var(--a) 0%, var(--b) 100%); }
.rays { position:absolute; inset:-400px; background:repeating-conic-gradient(from 0deg at 50% 46%, rgba(255,255,255,.10) 0 8deg, transparent 8deg 20deg); }
.vig { position:absolute; inset:0; background:radial-gradient(900px 700px at 50% 1650px, rgba(255,255,255,.28), transparent 70%), linear-gradient(180deg, rgba(0,0,0,.18), transparent 30%, transparent 70%, rgba(0,0,0,.35)); }
.cap { position:absolute; left:70px; right:70px; top:120px; z-index:4; text-align:center; }
.eb { display:inline-block; font:700 46px/1 'Barlow', sans-serif; letter-spacing:.06em; color:#fff; background:rgba(0,0,0,.28); padding:18px 34px; border-radius:60px; }
h1 { margin-top:34px; font:800 168px/.9 'Barlow Condensed', sans-serif; color:#fff; text-transform:uppercase; text-shadow:0 10px 0 rgba(0,0,0,.22), 0 24px 50px rgba(0,0,0,.35); }
h1 span { display:block; white-space:nowrap; }
h1 .g { display:inline-block; margin-top:14px; color:#111; background:var(--c); padding:6px 30px 12px; border-radius:22px; transform:rotate(-2deg); text-shadow:none; box-shadow:0 16px 0 rgba(0,0,0,.18); }
p { margin-top:40px; font:600 50px/1.25 'Barlow', sans-serif; color:#fff; text-shadow:0 4px 20px rgba(0,0,0,.35); }
.ph { position:absolute; left:50%; width:1080px; z-index:3; border-radius:140px; padding:26px; background:linear-gradient(145deg,#3a403c,#0b0e0c 40%,#262b28);
  box-shadow: 0 0 0 4px rgba(255,255,255,.12) inset, 0 80px 160px rgba(0,0,0,.55); }
.ph .scr { width:1028px; border-radius:116px; overflow:hidden; background:#0b1611; }
.ph .scr img { display:block; width:1028px; }
.ph .isl { position:absolute; top:52px; left:50%; transform:translateX(-50%); width:270px; height:78px; border-radius:44px; background:#000; }
.ball { position:absolute; z-index:5; width:260px; height:260px; border-radius:50%; background:#fff; box-shadow:0 30px 60px rgba(0,0,0,.35);
  background-image: radial-gradient(circle at 50% 50%, #1b1f24 0 18%, transparent 19%), radial-gradient(circle at 50% -2%, #1b1f24 0 14%, transparent 15%), radial-gradient(circle at 100% 40%, #1b1f24 0 14%, transparent 15%), radial-gradient(circle at 0% 40%, #1b1f24 0 14%, transparent 15%), radial-gradient(circle at 80% 100%, #1b1f24 0 14%, transparent 15%), radial-gradient(circle at 20% 100%, #1b1f24 0 14%, transparent 15%), radial-gradient(circle at 35% 30%, #fff, #d9dee2); }
.conf { position:absolute; z-index:2; width:26px; height:46px; border-radius:6px; opacity:.85; }
"""


def slide(key, th, eb, a, b, sub, rot, idx):
    A, B, C = THEME[th]
    conf = ''.join(f'<i class="conf" style="left:{(idx * 97 + k * 173) % 1250}px;top:{(k * 331 + idx * 53) % 2700}px;background:{["#fff", C, "#ff4fa3", "#29b6f6"][k % 4]};transform:rotate({k * 37}deg)"></i>' for k in range(14))
    ball = f'<div class="ball" style="{"right:-70px" if rot < 0 else "left:-70px"};top:{1180 + (idx % 3) * 220}px;transform:rotate({idx * 40}deg)"></div>' if idx in (1, 3, 5, 7) else ''
    return f'''<!doctype html><html><head><meta charset="utf-8">{fonts}<style>{CSS}</style></head><body>
<div class="s" style="--a:{A};--b:{B};--c:{C}"><div class="rays"></div><div class="vig"></div>{conf}
<div class="cap"><div class="eb">{html.escape(eb)}</div><h1><span>{html.escape(a)}</span><span class="g">{html.escape(b)}</span></h1><p>{html.escape(sub)}</p></div>
<div class="ph" id="ph" style="transform:translateX(-50%) rotate({rot}deg)"><div class="scr"><img src="file://{raw}/{key}.png"></div><div class="isl"></div></div>{ball}
</div></body></html>'''


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1290, 'height': 2796}, device_scale_factor=1)
    for i, (key, th, eb, a, bb, sub, rot) in enumerate(SLIDES[lang], 1):
        f = os.path.join(out, f'_s{i}.html'); open(f, 'w').write(slide(key, th, eb, a, bb, sub, rot, i))
        pg.goto('file://' + f); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(500)
        pg.evaluate("()=>{ const h=document.querySelector('h1'); let f=168; while(f>90 && [...h.children].some(x=>x.scrollWidth>h.clientWidth+4)){ f-=4; h.style.fontSize=f+'px'; } }")
        pg.evaluate("()=>{ const c=document.querySelector('.cap'), ph=document.getElementById('ph'); ph.style.top=(c.getBoundingClientRect().bottom+90)+'px'; }")
        name = os.path.join(out, f'MirasFC_{lang.upper()}_{i}.png'); pg.screenshot(path=name); os.remove(f); print(name)
    b.close()
