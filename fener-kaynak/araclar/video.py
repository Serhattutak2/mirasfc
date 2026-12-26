import json, sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
l = sys.argv[1]; D = f'/tmp/vid/k_{l}'; O = f'/tmp/vid/c_{l}'; os.makedirs(O, exist_ok=True)
CAP = {'tr':{1:"Işığı her gece yak",2:"Fırtınada gemileri kurtar",3:"Sisin içindeki sırrı çöz",4:"Unutulmuş bir bekçi",5:"Fenerini geliştir",6:"Adalar arasında yelken aç"},
       'en':{1:"Keep the light burning",2:"Save ships in the storm",3:"Solve the mystery in the fog",4:"A forgotten keeper",5:"Upgrade your lighthouse",6:"Sail between islands"},
       'es':{1:"Mantén la luz encendida",2:"Salva barcos en la tormenta",3:"Resuelve el misterio",4:"Un farero olvidado",5:"Mejora tu faro",6:"Navega entre islas"}}[l]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 62)
log = json.load(open(f'{D}/log.json'))
cache = {}
for n, t, sahne in log:
    im = Image.open(f'{D}/{n:04d}.jpg').convert('RGB')
    if im.size != (886, 1920): im = im.resize((886, 1920))
    if sahne not in cache:
        txt = CAP[sahne]; d0 = ImageDraw.Draw(im); f = F
        while d0.textlength(txt, font=f) > 740: f = ImageFont.truetype(F.path, f.size - 3)
        w = d0.textlength(txt, font=f)
        lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay)
        x0 = (886 - w) / 2 - 34; d.rounded_rectangle([x0, 150, x0 + w + 68, 250], 50, fill=(10, 18, 32, 200), outline=(242, 198, 109, 255), width=3)
        d.text((443, 200), txt, font=f, fill=(255, 226, 150), anchor='mm'); cache[sahne] = lay
    im.paste(cache[sahne], (0, 0), cache[sahne]); im.save(f'{O}/{n:04d}.jpg', quality=90)
out = f'/home/claude/mirasfc/fener-app/magaza/onizleme_{l}.mp4'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '12', '-i', f'{O}/%04d.jpg', '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
  '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'high', '-level', '4.0', '-b:v', '8M', '-maxrate', '10M', '-bufsize', '16M',
  '-c:a', 'aac', '-b:a', '128k', '-shortest', '-t', '29.5', '-movflags', '+faststart', out], check=True)
r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate:format=duration,size', '-of', 'compact', out], capture_output=True, text=True)
print(r.stdout)
