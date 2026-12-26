#!/usr/bin/env python3
# Fener: Son Bekçi — "mağaza sayfası A/B testi (Product Page Optimization) taslağı: B seçeneğinde ilk görsel "Işığı her gece yak" (gece sahnesi). Uygulamanın yayındaki sürümü gerekir.
# Ürün: com.serhattutak.fener.tamsurum (tüketilmeyen / NON_CONSUMABLE), taban fiyat ABD 2,99 $.
# Yalnızca ürün bilgilerini hazırlar (ad, açıklama, fiyat, ülkeler, inceleme görseli ve notu).
# İncelemeye GÖNDERMEZ — ürün, uygulama sürümüyle birlikte "gonder" adımında gönderilir.
# Ortam: KID, ISS, P8
import os, sys, time, json, hashlib, urllib.request, urllib.error
import jwt

BUNDLE = "com.serhattutak.fener"
URUN = "com.serhattutak.fener.tamsurum"
FIYAT_USD = os.environ.get("FIYAT", "2.99")
FIYAT_TR = os.environ.get("FIYAT_TR", "49.99")   # Türkiye için elle belirlenen fiyat
GORSEL = "fener-app/magaza/iap_inceleme.png"
KID = "".join(c for c in os.environ.get("KID", "") if c.isalnum())
ISS = "".join(c for c in os.environ.get("ISS", "") if c.isalnum() or c == "-")
P8 = "\n".join(l.strip() for l in os.environ.get("P8", "").replace("\r", "").split("\n") if l.strip()) + "\n"
BASE = "https://api.appstoreconnect.apple.com"
LOK = {
    "tr": ("Tam Sürüm", "Hikâyenin tamamını ve tüm sonları açar."),
    "en-US": ("Full Version", "Unlocks the whole story and every ending."),
    "es-ES": ("Versión completa", "Desbloquea toda la historia y los finales."),
}
NOT = ("Non-consumable purchase that permanently unlocks the rest of the game after the free part "
       "(the first two chapters or 14 in-game days). To reach it quickly: start a new game, open Settings "
       "(gear icon) and tap \"Unlock the full version\". \"Restore purchases\" is on the same screen.")


def token():
    now = int(time.time())
    return jwt.encode({"iss": ISS, "iat": now, "exp": now + 1000, "aud": "appstoreconnect-v1"}, P8, algorithm="ES256", headers={"kid": KID, "typ": "JWT"})


def api(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            raw = r.read(); return r.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        raw = e.read()
        try: return e.code, json.loads(raw)
        except Exception: return e.code, {"raw": raw.decode(errors="replace")[:600]}


def err(r): return "; ".join(f"{e.get('title')}: {e.get('detail')}" for e in r.get("errors", [])) or str(r)[:400]
def die(m, r=None): print("HATA:", m, ("— " + err(r)) if r else ""); sys.exit(1)


def hepsi(path):
    out = []
    while path:
        st, r = api("GET", path)
        if st != 200: print("  okunamadı", path, err(r)); break
        out += r.get("data", [])
        nxt = (r.get("links") or {}).get("next"); path = nxt.replace(BASE, "") if nxt else None
    return out


import os
MD = "fener-app/magaza"
SIRA_B = [2, 1, 3, 4, 5, 6]   # B: gece sahnesi önde
st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1"); APP = r["data"][0]["id"]
st, r = api("POST", "/v2/appStoreVersionExperiments", {"data": {"type": "appStoreVersionExperiments", "attributes": {"name": "Ilk gorsel: gece feneri", "trafficProportion": 50, "platform": "IOS"},
            "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
if st not in (200, 201): die("deney oluşturulamadı (uygulamanın onaylı ve yayında bir sürümü olmalı)", r)
XID = r["data"]["id"]; print("✓ deney", XID)
st, r = api("POST", "/v1/appStoreVersionExperimentTreatments", {"data": {"type": "appStoreVersionExperimentTreatments", "attributes": {"name": "B - Gece feneri"},
            "relationships": {"appStoreVersionExperimentV2": {"data": {"type": "appStoreVersionExperiments", "id": XID}}}}})
if st not in (200, 201): die("seçenek oluşturulamadı", r)
TID = r["data"]["id"]
for loc, tag in {"tr": "tr", "en-US": "en", "es-ES": "es"}.items():
    st, r = api("POST", "/v1/appStoreVersionExperimentTreatmentLocalizations", {"data": {"type": "appStoreVersionExperimentTreatmentLocalizations", "attributes": {"locale": loc},
                "relationships": {"appStoreVersionExperimentTreatment": {"data": {"type": "appStoreVersionExperimentTreatments", "id": TID}}}}})
    if st not in (200, 201): print("✗", loc, err(r)); continue
    lid = r["data"]["id"]
    st, r = api("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": "APP_IPHONE_67"},
                "relationships": {"appStoreVersionExperimentTreatmentLocalization": {"data": {"type": "appStoreVersionExperimentTreatmentLocalizations", "id": lid}}}}})
    if st not in (200, 201): print("✗ set", loc, err(r)); continue
    sset = r["data"]["id"]
    for i in SIRA_B:
        p = os.path.join(MD, f"{tag}_{i}.png"); data = open(p, "rb").read()
        st, r = api("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(p), "fileSize": len(data)}, "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sset}}}}})
        if st not in (200, 201): print("✗", p, err(r)); continue
        oid = r["data"]["id"]
        for op in r["data"]["attributes"]["uploadOperations"]:
            q = urllib.request.Request(op["url"], data=data[op["offset"]:op["offset"] + op["length"]], method=op["method"])
            for h in op.get("requestHeaders", []): q.add_header(h["name"], h["value"])
            with urllib.request.urlopen(q, timeout=300) as resp: resp.read()
        api("PATCH", f"/v1/appScreenshots/{oid}", {"data": {"type": "appScreenshots", "id": oid, "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    print("✓ B görselleri", loc)
print("Deney taslak olarak hazır; başlatmak için incelemeye gönderilmesi gerekir (kullanıcı onayıyla).")
