"""i18n/<dil>*.txt ('Türkçe ⇒ çeviri' satırları) -> src/<dil>.js (EN_DICT, DE_DICT, ES_DICT, ZH_DICT)."""
import pathlib, json
root = pathlib.Path(__file__).resolve().parent.parent
for lang in ['en', 'de', 'es', 'zh']:
    d = {}
    files = sorted((root / 'i18n').glob(lang + '[0-9]*.txt'), key=lambda p: int(''.join(c for c in p.stem if c.isdigit()) or 0))
    keys = json.loads((root / 'i18n' / 'keys.json').read_text()) if (root / 'i18n' / 'keys.json').exists() else []
    for f in sorted((root / 'i18n').glob(lang + '_t*.txt'), key=lambda p: int(''.join(c for c in p.stem.split('_t')[1] if c.isdigit()) or 0)):
        for line in f.read_text().split('\n'):
            if '\t' not in line: continue
            i, v = line.split('\t', 1)
            if i.strip().isdigit() and int(i) < len(keys) and v.strip(): d[keys[int(i)]] = v.strip()
    for f in files:
        for line in f.read_text().split('\n'):
            if ' ⇒ ' not in line: continue
            a, b = line.split(' ⇒ ', 1)
            if a.strip() and b.strip(): d[a.strip()] = b.strip()
    (root / 'src' / (lang + '.js')).write_text(f'/* Otomatik üretildi: tools/i18n_build.py — i18n/{lang}*.txt dosyalarını düzenle */\nconst {lang.upper()}_DICT = ' + json.dumps(d, ensure_ascii=False, indent=0) + ';\n')
    print(lang + '.js', len(d), 'kalıp')
