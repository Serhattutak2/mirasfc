import cairocffi as cairo, math, random
from PIL import Image, ImageDraw, ImageFont
def sahne(W, H, yol, lx_o=.5, ly_o=.33, olcek=1.0):
    random.seed(11); s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); c=cairo.Context(s); N=min(W,H)*olcek
    g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,.03,.06,.14); g.add_color_stop_rgb(.6,.09,.14,.28); g.add_color_stop_rgb(1,.02,.05,.11); c.set_source(g); c.paint()
    for i in range(160):
        x,y,r=random.random()*W,random.random()*H*.6,random.random()*2.2+.5; c.set_source_rgba(1,1,.95,.3+random.random()*.5); c.arc(x,y,r,0,7); c.fill()
    lx,ly=W*lx_o,H*ly_o
    for ang,w,a in [(-2.95,.2,.42),(-.18,.16,.3)]:
        c.save(); c.translate(lx,ly); gr=cairo.RadialGradient(0,0,10,0,0,max(W,H)*1.1); gr.add_color_stop_rgba(0,1,.93,.62,a); gr.add_color_stop_rgba(1,1,.93,.62,0)
        c.set_source(gr); c.move_to(0,0); c.arc(0,0,max(W,H)*1.2,ang-w/2,ang+w/2); c.close_path(); c.fill(); c.restore()
    gr=cairo.RadialGradient(lx,ly,0,lx,ly,N*.22); gr.add_color_stop_rgba(0,1,.95,.7,.9); gr.add_color_stop_rgba(.25,1,.85,.45,.45); gr.add_color_stop_rgba(1,1,.8,.4,0); c.set_source(gr); c.arc(lx,ly,N*.22,0,7); c.fill()
    base=ly+N*.43
    c.set_source_rgb(.05,.06,.09); c.move_to(lx-N*.55,base+N*.12); c.curve_to(lx-N*.3,base-N*.02,lx-N*.1,base-N*.04,lx,base-N*.04); c.curve_to(lx+N*.15,base-N*.03,lx+N*.35,base,lx+N*.6,base+N*.12); c.line_to(lx+N*.6,H); c.line_to(lx-N*.55,H); c.close_path(); c.fill()
    tb,tt,wb,wt=base-N*.03,ly+N*.04,N*.11,N*.07
    c.save(); c.move_to(lx-wb,tb); c.line_to(lx-wt,tt); c.line_to(lx+wt,tt); c.line_to(lx+wb,tb); c.close_path(); c.clip()
    for i in range(6):
        y0=tt+(tb-tt)*i/6; c.rectangle(0,y0,W,(tb-tt)/6+1); c.set_source_rgb(*((.86,.18,.16) if i%2==0 else (.97,.95,.9))); c.fill()
    gl=cairo.LinearGradient(lx-wb,0,lx+wb,0); gl.add_color_stop_rgba(0,0,0,0,.35); gl.add_color_stop_rgba(.45,0,0,0,0); gl.add_color_stop_rgba(1,0,0,0,.45); c.set_source(gl); c.paint(); c.restore()
    c.set_source_rgb(.12,.12,.15); c.rectangle(lx-N*.1,tt-N*.013,N*.2,N*.026); c.fill()
    c.set_source_rgb(1,.92,.6); c.rectangle(lx-N*.058,tt-N*.085,N*.116,N*.073); c.fill()
    c.move_to(lx-N*.075,tt-N*.085); c.line_to(lx,tt-N*.14); c.line_to(lx+N*.075,tt-N*.085); c.close_path(); c.set_source_rgb(.86,.18,.16); c.fill()
    # kar örtüsü
    c.set_source_rgba(.92,.95,1,.85); c.move_to(lx-N*.5,base+N*.1); c.curve_to(lx-N*.3,base-N*.01,lx-N*.1,base-N*.03,lx,base-N*.03); c.curve_to(lx+N*.15,base-N*.02,lx+N*.35,base+N*.01,lx+N*.55,base+N*.1); c.line_to(lx+N*.55,base+N*.12); c.curve_to(lx+N*.3,base+N*.03,lx-N*.3,base+N*.03,lx-N*.5,base+N*.12); c.close_path(); c.fill()
    sea=cairo.LinearGradient(0,base,0,H); sea.add_color_stop_rgb(0,.06,.14,.28); sea.add_color_stop_rgb(1,.02,.06,.13); c.set_source(sea); c.move_to(0,base+N*.08)
    for x in range(0,W+40,40): c.line_to(x,base+N*.08+math.sin(x*.02)*N*.012)
    c.line_to(W,H); c.line_to(0,H); c.close_path(); c.fill()
    c.set_source_rgba(.95,.85,.55,.55); c.set_line_width(N*.006)
    for row in range(6): y=base+N*.11+row*N*.03; w=N*(.22-row*.03); c.move_to(lx-w/2,y); c.line_to(lx+w/2,y); c.stroke()
    for i in range(260):
        x,y,r=random.random()*W,random.random()*H,random.random()*3.2+1; c.set_source_rgba(1,1,1,.5+random.random()*.4); c.arc(x,y,r,0,7); c.fill()
    s.write_to_png(yol)
T = {'tr':("Kış Fırtınası","Kar, yılbaşı hediyeleri ve Günün Denemesi"),'en':("Winter Storm","Snow, New Year gifts and a Daily Challenge"),'es':("Tormenta de invierno","Nieve, regalos y un reto diario")}
HF='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; SF='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
sahne(1920,1080,'/tmp/ev/y.png',lx_o=.72,ly_o=.3,olcek=.95); sahne(1080,1920,'/tmp/ev/d.png',lx_o=.5,ly_o=.24,olcek=1.0)
for l,(bas,alt) in T.items():
    im=Image.open('/tmp/ev/y.png').convert('RGB'); d=ImageDraw.Draw(im)
    f=ImageFont.truetype(HF,120)
    while d.textlength(bas,font=f)>900: f=ImageFont.truetype(HF,f.size-4)
    d.text((110,420),bas,font=f,fill=(255,226,150)); sf=ImageFont.truetype(SF,46)
    while d.textlength(alt,font=sf)>900: sf=ImageFont.truetype(SF,sf.size-2)
    d.text((112,590),alt,font=sf,fill=(235,230,215)); d.text((112,680),"Fener 2.1",font=ImageFont.truetype(HF,54),fill=(201,151,63))
    im.save(f'/tmp/ev/kart_{l}.png')
    im=Image.open('/tmp/ev/d.png').convert('RGB'); d=ImageDraw.Draw(im)
    f=ImageFont.truetype(HF,104)
    while d.textlength(bas,font=f)>960: f=ImageFont.truetype(HF,f.size-4)
    d.text((540,1560),bas,font=f,fill=(255,226,150),anchor='mm'); sf=ImageFont.truetype(SF,44)
    while d.textlength(alt,font=sf)>980: sf=ImageFont.truetype(SF,sf.size-2)
    d.text((540,1680),alt,font=sf,fill=(235,230,215),anchor='mm'); im.save(f'/tmp/ev/detay_{l}.png')
print('ok')
