#!/usr/bin/env python3
# Fener: Son Bekçi — "App Store "Kış Fırtınası" etkinlik kartını (In-App Event) taslak olarak kurar.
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
D = "fener-app/magaza/etkinlik"
REF = "Fener 2.1 Kis Firtinasi"
LOK = {"tr": ("Kış Fırtınası", "Kar, yılbaşı hediyeleri ve Günün Denemesi", "Kumcuk'a kar yağıyor! Her gün kış hediyesi, yılbaşı çamı ve herkesin aynı adada yarıştığı Günün Denemesi.", "tr"),
       "en-US": ("Winter Storm", "Snow, New Year gifts and a Daily Challenge", "Snow falls on Kumcuk! A winter gift every day, a New Year pine and a Daily Challenge on the same island for everyone.", "en"),
       "es-ES": ("Tormenta de invierno", "Nieve, regalos y un reto diario", "¡Nieva en Kumcuk! Un regalo de invierno cada día, un pino de Año Nuevo y un reto diario en la misma isla para todos.", "es")}
for k, v in LOK.items(): assert len(v[0]) <= 30 and len(v[1]) <= 50 and len(v[2]) <= 120, (k, len(v[0]), len(v[1]), len(v[2]))
st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1"); APP = r["data"][0]["id"]
ev = next((e for e in hepsi(f"/v1/apps/{APP}/appEvents?limit=50") if e["attributes"].get("referenceName") == REF), None)
ulke = [t["id"] for t in hepsi("/v1/territories?limit=200") if t["id"] != "CHN"]
plan = [{"territories": ulke, "publishStart": os.environ.get("YAYIN", "2026-12-28T08:00:00Z"), "eventStart": os.environ.get("BASLA", "2026-12-30T08:00:00Z"), "eventEnd": os.environ.get("BITIS", "2027-01-15T20:00:00Z")}]
at = {"referenceName": REF, "badge": "SPECIAL_EVENT", "purchaseRequirement": "NO_COST_ASSOCIATED", "primaryLocale": "tr", "priority": "NORMAL", "purpose": "APPROPRIATE_FOR_ALL_USERS", "territorySchedules": plan}
if ev:
    st, r = api("PATCH", f"/v1/appEvents/{ev['id']}", {"data": {"type": "appEvents", "id": ev["id"], "attributes": {k: v for k, v in at.items() if k != "referenceName"}}})
    print("etkinlik güncellendi" if st == 200 else "✗ " + err(r)); EID = ev["id"]
else:
    st, r = api("POST", "/v1/appEvents", {"data": {"type": "appEvents", "attributes": at, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    if st not in (200, 201): die("etkinlik oluşturulamadı", r)
    EID = r["data"]["id"]; print("✓ etkinlik oluşturuldu", EID)
var = {x["attributes"]["locale"]: x for x in hepsi(f"/v1/appEvents/{EID}/localizations?limit=20")}
for loc, (ad, kisa, uzun, tag) in LOK.items():
    if loc in var:
        st, r = api("PATCH", f"/v1/appEventLocalizations/{var[loc]['id']}", {"data": {"type": "appEventLocalizations", "id": var[loc]["id"], "attributes": {"name": ad, "shortDescription": kisa, "longDescription": uzun}}}); lid = var[loc]["id"]
    else:
        st, r = api("POST", "/v1/appEventLocalizations", {"data": {"type": "appEventLocalizations", "attributes": {"locale": loc, "name": ad, "shortDescription": kisa, "longDescription": uzun}, "relationships": {"appEvent": {"data": {"type": "appEvents", "id": EID}}}}})
        lid = r.get("data", {}).get("id")
    print(("✓" if st in (200, 201) else "✗"), "metin", loc, "" if st in (200, 201) else err(r))
    if not lid: continue
    st, r = api("GET", f"/v1/appEventLocalizations/{lid}/appEventScreenshots?limit=10")
    for x in r.get("data", []): api("DELETE", f"/v1/appEventScreenshots/{x['id']}")
    for tip, dosya in (("EVENT_CARD", f"kart_{tag}.png"), ("EVENT_DETAILS_PAGE", f"detay_{tag}.png")):
        data = open(os.path.join(D, dosya), "rb").read()
        st, r = api("POST", "/v1/appEventScreenshots", {"data": {"type": "appEventScreenshots", "attributes": {"fileName": dosya, "fileSize": len(data), "appEventAssetType": tip}, "relationships": {"appEventLocalization": {"data": {"type": "appEventLocalizations", "id": lid}}}}})
        if st not in (200, 201): print("✗ görsel", loc, tip, err(r)); continue
        oid = r["data"]["id"]
        for op in r["data"]["attributes"]["uploadOperations"]:
            q = urllib.request.Request(op["url"], data=data[op["offset"]:op["offset"] + op["length"]], method=op["method"])
            for h in op.get("requestHeaders", []): q.add_header(h["name"], h["value"])
            with urllib.request.urlopen(q, timeout=300) as resp: resp.read()
        st, r = api("PATCH", f"/v1/appEventScreenshots/{oid}", {"data": {"type": "appEventScreenshots", "id": oid, "attributes": {"uploaded": True}}})
        print(("✓" if st == 200 else "✗"), "görsel", loc, tip, "" if st == 200 else err(r))
st, r = api("GET", f"/v1/appEvents/{EID}")
print("Etkinlik durumu:", r.get("data", {}).get("attributes", {}).get("eventState"), "— incelemeye GÖNDERİLMEDİ (sürümle birlikte gönderilecek)")
