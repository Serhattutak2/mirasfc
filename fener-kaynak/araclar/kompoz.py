from PIL import Image, ImageDraw, ImageFont, ImageFilter
CAP = {
 'tr':[("Fırtınada gemileri kurtar","Işığınla kayalardan koya yol göster"),("Işığı her gece yak","Issız bir Ege adasında hayatta kal"),("Sisin içindeki sırrı çöz","Gizemli işaretler, unutulmuş bir bekçi"),("Evini kur, adayı canlandır","Odalar, bahçe, hayvanlar ve ada halkı"),("Adalar arasında yelken aç","Pazarlar, ıssız adalar, batık hazineler"),("Reklamsız · İnternetsiz","İlk 2 bölüm ücretsiz, tek seferlik tam sürüm")],
 'en':[("Save ships in the storm","Guide them past the rocks with your light"),("Keep the light burning","Survive on a lonely Aegean island"),("Solve the mystery in the fog","Strange signals, a forgotten keeper"),("Build a home on the island","Rooms, garden, animals and islanders"),("Sail between islands","Markets, wild isles, sunken treasure"),("No ads · Plays offline","First 2 chapters free, one-time full unlock")],
 'es':[("Salva barcos en la tormenta","Guíalos entre las rocas con tu luz"),("Mantén la luz encendida","Sobrevive en una isla del Egeo"),("Resuelve el misterio","Señales en la niebla, un farero olvidado"),("Construye tu hogar","Habitaciones, huerto, animales e isleños"),("Navega entre islas","Mercados, islas salvajes, tesoros hundidos"),("Sin anuncios · Sin conexión","2 capítulos gratis, desbloqueo único")],
}
HF = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 92)
SF = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 50)
W, H = 1290, 2796
def sigdir(d, metin, font, maxw):
    sz = font.size
    while d.textlength(metin, font=font) > maxw and sz > 40: sz -= 4; font = ImageFont.truetype(font.path, sz)
    return font
for l, caps in CAP.items():
    for i, (bas, alt) in enumerate(caps, 1):
        bg = Image.new('RGB', (W, H)); d = ImageDraw.Draw(bg)
        for y in range(H):
            t = y / H; d.line([(0, y), (W, y)], fill=(int(10 + 14 * t), int(20 + 18 * t), int(44 + 22 * t)))
        # ışık hâlesi
        hl = Image.new('RGBA', (W, H)); hd = ImageDraw.Draw(hl); hd.ellipse([W * .1, -300, W * .9, 520], fill=(255, 210, 120, 60)); hl = hl.filter(ImageFilter.GaussianBlur(80)); bg.paste(hl, (0, 0), hl); d = ImageDraw.Draw(bg)
        hf = sigdir(d, bas, HF, W - 120); sf = sigdir(d, alt, SF, W - 140)
        d.text((W / 2, 230), bas, font=hf, fill=(255, 226, 150), anchor='mm')
        d.text((W / 2, 350), alt, font=sf, fill=(232, 226, 210), anchor='mm')
        sh = Image.open(f'/tmp/mg/{l}{i}.png').convert('RGB')
        tw = 1040; th = int(sh.height * tw / sh.width); sh = sh.resize((tw, th), Image.LANCZOS)
        x0, y0 = (W - tw) // 2, 470
        mask = Image.new('L', (tw, th), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, tw - 1, th - 1], 64, fill=255)
        gol = Image.new('RGBA', (W, H)); gd = ImageDraw.Draw(gol); gd.rounded_rectangle([x0 - 4, y0 + 16, x0 + tw + 4, y0 + th + 30], 70, fill=(0, 0, 0, 150)); gol = gol.filter(ImageFilter.GaussianBlur(24)); bg.paste(gol, (0, 0), gol)
        bg.paste(sh, (x0, y0), mask); d = ImageDraw.Draw(bg)
        d.rounded_rectangle([x0 - 6, y0 - 6, x0 + tw + 6, y0 + th + 6], 70, outline=(242, 180, 95), width=6)
        bg.save(f'/tmp/mg/out_{l}_{i}.png')
print('ok')
