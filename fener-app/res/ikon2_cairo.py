import cairocffi as cairo, math, random
N=1024; random.seed(7)
s=cairo.ImageSurface(cairo.FORMAT_RGB24,N,N); c=cairo.Context(s)
# gece gökyüzü
g=cairo.LinearGradient(0,0,0,N); g.add_color_stop_rgb(0,.03,.06,.14); g.add_color_stop_rgb(.62,.08,.13,.27); g.add_color_stop_rgb(1,.02,.05,.11)
c.set_source(g); c.paint()
# yıldızlar
for i in range(70):
    x,y=random.random()*N,random.random()*N*.55; r=random.random()*2.2+.6
    c.set_source_rgba(1,1,.95,.35+random.random()*.5); c.arc(x,y,r,0,7); c.fill()
lx,ly=N*.5,N*.30
# ışık huzmeleri
for ang,w,a in [(-2.95,.22,.42),(-.2,.17,.30)]:
    c.save(); c.translate(lx,ly)
    gr=cairo.RadialGradient(0,0,10,0,0,N*1.1); gr.add_color_stop_rgba(0,1,.93,.62,a); gr.add_color_stop_rgba(1,1,.93,.62,0)
    c.set_source(gr); c.move_to(0,0); c.arc(0,0,N*1.2,ang-w/2,ang+w/2); c.close_path(); c.fill(); c.restore()
# hale
gr=cairo.RadialGradient(lx,ly,0,lx,ly,N*.2); gr.add_color_stop_rgba(0,1,.95,.7,.9); gr.add_color_stop_rgba(.25,1,.85,.45,.45); gr.add_color_stop_rgba(1,1,.8,.4,0)
c.set_source(gr); c.arc(lx,ly,N*.2,0,7); c.fill()
# kayalık
c.set_source_rgb(.05,.06,.09)
c.move_to(N*.18,N*.86); c.curve_to(N*.3,N*.74,N*.38,N*.71,N*.5,N*.70); c.curve_to(N*.62,N*.71,N*.72,N*.74,N*.84,N*.86); c.line_to(N*.84,N); c.line_to(N*.18,N); c.close_path(); c.fill()
# kule (kırmızı-beyaz şeritli, konik)
tb, tt, wb, wt = N*.75, N*.37, N*.125, N*.08
c.save()
c.move_to(lx-wb,tb); c.line_to(lx-wt,tt); c.line_to(lx+wt,tt); c.line_to(lx+wb,tb); c.close_path(); c.clip()
for i in range(6):
    y0=tt+(tb-tt)*i/6; c.rectangle(0,y0,N,(tb-tt)/6+1)
    c.set_source_rgb(*( (.86,.18,.16) if i%2==0 else (.97,.95,.9))); c.fill()
gl=cairo.LinearGradient(lx-wb,0,lx+wb,0); gl.add_color_stop_rgba(0,0,0,0,.35); gl.add_color_stop_rgba(.45,0,0,0,0); gl.add_color_stop_rgba(1,0,0,0,.45)
c.set_source(gl); c.paint(); c.restore()
# balkon ve lamba odası
c.set_source_rgb(.12,.12,.15); c.rectangle(lx-N*.11,tt-N*.014,N*.22,N*.028); c.fill()
c.set_source_rgb(1,.92,.6); c.rectangle(lx-N*.065,tt-N*.09,N*.13,N*.078); c.fill()
c.set_source_rgba(.12,.12,.15,1); c.set_line_width(N*.008)
for k in (-1,0,1): c.move_to(lx+k*N*.03,tt-N*.085); c.line_to(lx+k*N*.03,tt-N*.012); c.stroke()
c.move_to(lx-N*.075,tt-N*.085); c.line_to(lx,tt-N*.14); c.line_to(lx+N*.075,tt-N*.085); c.close_path(); c.set_source_rgb(.86,.18,.16); c.fill()
# deniz ve dalgalar
sea=cairo.LinearGradient(0,N*.8,0,N); sea.add_color_stop_rgb(0,.06,.14,.28); sea.add_color_stop_rgb(1,.02,.06,.13)
c.set_source(sea); c.move_to(0,N*.84)
for x in range(0,N+40,40): c.line_to(x,N*.84+math.sin(x*.025)*N*.012)
c.line_to(N,N); c.line_to(0,N); c.close_path(); c.fill()
c.set_source_rgba(.95,.85,.55,.55); c.set_line_width(N*.006)
for row in range(5):
    y=N*.875+row*N*.026; w=N*(.2-row*.03)
    c.move_to(lx-w/2,y); c.line_to(lx+w/2,y); c.stroke()
c.set_source_rgba(.7,.85,1,.35); c.set_line_width(N*.005)
for y0 in (N*.9,N*.95):
    c.move_to(0,y0)
    for x in range(0,N+30,30): c.line_to(x,y0+math.sin(x*.04+y0)*N*.008)
    c.stroke()
s.write_to_png('/tmp/ik/icon-1024.png')
