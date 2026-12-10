#!/usr/bin/env python3
# Fener: Son Bekçi — "Tam Sürüm" uygulama içi satın alma ürününü App Store Connect'te kurar.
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


st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1")
if st != 200 or not r.get("data"): die("uygulama bulunamadı", r)
APP = r["data"][0]["id"]; print("Uygulama:", r["data"][0]["attributes"]["name"], APP)

# 1) ürün
iap = next((x for x in hepsi(f"/v1/apps/{APP}/inAppPurchasesV2?limit=200") if x["attributes"].get("productId") == URUN), None)
if not iap:
    st, r = api("POST", "/v2/inAppPurchases", {"data": {"type": "inAppPurchases",
        "attributes": {"name": "Tam Surum", "productId": URUN, "inAppPurchaseType": "NON_CONSUMABLE", "reviewNote": NOT, "familySharable": False},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    if st not in (200, 201):
        if "agreement" in json.dumps(r).lower(): die("Ücretli Uygulamalar Sözleşmesi (Paid Apps Agreement) etkin değil. App Store Connect > İş (Business) bölümünden sözleşme, vergi ve banka bilgisi tamamlanmalı.", r)
        die("ürün oluşturulamadı", r)
    iap = r["data"]; print("✓ ürün oluşturuldu", URUN)
else:
    api("PATCH", f"/v2/inAppPurchases/{iap['id']}", {"data": {"type": "inAppPurchases", "id": iap["id"], "attributes": {"reviewNote": NOT, "familySharable": False}}})
    print("✓ ürün zaten var", URUN, "durum:", iap["attributes"].get("state"))
IID = iap["id"]

# 2) dil metinleri
var = {x["attributes"]["locale"]: x for x in hepsi(f"/v2/inAppPurchases/{IID}/inAppPurchaseLocalizations?limit=50")}
for loc, (ad, acik) in LOK.items():
    if loc in var:
        st, r = api("PATCH", f"/v1/inAppPurchaseLocalizations/{var[loc]['id']}", {"data": {"type": "inAppPurchaseLocalizations", "id": var[loc]["id"], "attributes": {"name": ad, "description": acik}}})
    else:
        st, r = api("POST", "/v1/inAppPurchaseLocalizations", {"data": {"type": "inAppPurchaseLocalizations", "attributes": {"locale": loc, "name": ad, "description": acik},
                    "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IID}}}}})
    print(("✓" if st in (200, 201) else "✗"), "metin", loc, "" if st in (200, 201) else err(r))

# 3) fiyat (taban ülke ABD, diğer ülkeler Apple'ın eşdeğer fiyatıyla)
pp = hepsi(f"/v2/inAppPurchases/{IID}/pricePoints?filter[territory]=USA&limit=200")
nokta = next((p for p in pp if p["attributes"].get("customerPrice") == FIYAT_USD), None)
if not nokta: die(f"ABD için {FIYAT_USD} $ fiyat noktası bulunamadı")
tr_pp = hepsi(f"/v2/inAppPurchases/{IID}/pricePoints?filter[territory]=TUR&limit=400")
tr_nokta = next((p for p in tr_pp if p["attributes"].get("customerPrice") in (FIYAT_TR, FIYAT_TR.rstrip("0").rstrip("."))), None)
if not tr_nokta: print("✗ Türkiye için", FIYAT_TR, "TL fiyat noktası yok; yakın olanlar:", sorted({p["attributes"]["customerPrice"] for p in tr_pp}, key=float)[:40])
fiyatlar = [("${fiyat1}", nokta["id"])] + ([("${fiyat2}", tr_nokta["id"])] if tr_nokta else [])
st, r = api("POST", "/v1/inAppPurchasePriceSchedules", {
    "data": {"type": "inAppPurchasePriceSchedules", "relationships": {
        "inAppPurchase": {"data": {"type": "inAppPurchases", "id": IID}},
        "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
        "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": k} for k, _ in fiyatlar]}}},
    "included": [{"type": "inAppPurchasePrices", "id": k, "attributes": {"startDate": None},
                  "relationships": {"inAppPurchasePricePoint": {"data": {"type": "inAppPurchasePricePoints", "id": v}}}} for k, v in fiyatlar]})
print(("✓" if st in (200, 201) else "✗"), f"fiyat: ABD {FIYAT_USD} $" + (f", Türkiye {FIYAT_TR} TL" if tr_nokta else ""), "" if st in (200, 201) else err(r))
try:
    st, r = api("GET", f"/v1/inAppPurchasePricePoints/{nokta['id']}/equalizations?filter[territory]=TUR,DEU,GBR&limit=10")
    for x in r.get("data", []):
        print("   eşdeğer:", x["relationships"]["territory"]["data"]["id"] if x.get("relationships", {}).get("territory", {}).get("data") else "?", x["attributes"].get("customerPrice"))
except Exception as e:
    print("   eşdeğer fiyatlar okunamadı", e)

# 4) satış ülkeleri (Çin anakarası hariç — uygulamayla aynı)
ulke = [t["id"] for t in hepsi("/v1/territories?limit=200") if t["id"] != "CHN"]
st, r = api("POST", "/v1/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities", "attributes": {"availableInNewTerritories": True},
    "relationships": {"inAppPurchase": {"data": {"type": "inAppPurchases", "id": IID}},
                      "availableTerritories": {"data": [{"type": "territories", "id": t} for t in ulke]}}}})
print(("✓" if st in (200, 201) else "✗"), f"satış ülkeleri: {len(ulke)} (Çin hariç)", "" if st in (200, 201) else err(r))

# 5) inceleme görseli (satın alma ekranı)
if os.path.exists(GORSEL):
    st, r = api("GET", f"/v2/inAppPurchases/{IID}/appStoreReviewScreenshot")
    eski = (r.get("data") or {}).get("id") if st == 200 else None
    if eski: api("DELETE", f"/v1/inAppPurchaseAppStoreReviewScreenshots/{eski}")
    data = open(GORSEL, "rb").read(); md5 = hashlib.md5(data).hexdigest()
    st, r = api("POST", "/v1/inAppPurchaseAppStoreReviewScreenshots", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots",
        "attributes": {"fileName": os.path.basename(GORSEL), "fileSize": len(data)},
        "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IID}}}}})
    if st in (200, 201):
        oid = r["data"]["id"]
        for op in r["data"]["attributes"]["uploadOperations"]:
            q = urllib.request.Request(op["url"], data=data[op["offset"]:op["offset"] + op["length"]], method=op["method"])
            for h in op.get("requestHeaders", []): q.add_header(h["name"], h["value"])
            with urllib.request.urlopen(q, timeout=300) as resp: resp.read()
        st, r = api("PATCH", f"/v1/inAppPurchaseAppStoreReviewScreenshots/{oid}", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots", "id": oid, "attributes": {"uploaded": True, "sourceFileChecksum": md5}}})
        print(("✓" if st == 200 else "✗"), "inceleme görseli yüklendi", "" if st == 200 else err(r))
    else:
        print("✗ inceleme görseli", err(r))

time.sleep(5)
st, r = api("GET", f"/v1/inAppPurchasePriceSchedules/{IID}/manualPrices?include=inAppPurchasePricePoint,territory&limit=50")
for inc in r.get("included", []):
    if inc["type"] == "inAppPurchasePricePoints": print("   elle fiyat noktası:", inc["attributes"].get("customerPrice"))
st, r = api("GET", f"/v2/inAppPurchases/{IID}")
print("\nÜrün durumu:", r.get("data", {}).get("attributes", {}).get("state"), "(READY_TO_SUBMIT = hazır; sürümle birlikte gönderilecek)")
print("Gönderim yapılmadı.")
