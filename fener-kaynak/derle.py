#!/usr/bin/env python3
# Fener derleyici: bas.html + varlik + cekirdek.js + ek/*.js (sırayla) + son.html -> cikti/index.html
import glob, os
D = os.path.dirname(os.path.abspath(__file__))
r = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
ek = sorted(glob.glob(os.path.join(D, 'ek', '[0-9][0-9]*_*.js')))
css = os.path.join(D, 'ek', 'stil.css')
bas = r('bas.html')
if os.path.exists(css): bas = bas.replace('</style>', open(css, encoding='utf-8').read() + '\n</style>', 1)
out = bas + r('varlik.txt') + r('cekirdek.js') + ''.join('\n// ==== ' + os.path.basename(f) + '\n' + open(f, encoding='utf-8').read() for f in ek) + '\n' + r('son.html')
os.makedirs(os.path.join(D, 'cikti'), exist_ok=True)
open(os.path.join(D, 'cikti', 'index.html'), 'w', encoding='utf-8').write(out)
print('derlendi', len(out) // 1024, 'KB', len(ek), 'ek modül')
