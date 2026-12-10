#!/usr/bin/env python3
# Başkanlık Divanı — uygulama içi satın alma ürünlerini App Store Connect'te kurar.
# Ürünler: tamsurum (NON_CONSUMABLE 3,99 $) + servet1/2/3 (CONSUMABLE 0,99 / 2,99 / 6,99 $).
# Yalnızca ürün bilgilerini hazırlar (ad, açıklama, fiyat, ülkeler, inceleme görseli ve notu).
# İncelemeye GÖNDERMEZ — ürün, uygulama sürümüyle birlikte "gonder" adımında gönderilir.
# Ortam: KID, ISS, P8
import os, sys, time, json, hashlib, urllib.request, urllib.error
import jwt

BUNDLE = "com.serhattutak.baskanlikdivani"
KID = "".join(c for c in os.environ.get("KID", "") if c.isalnum())
ISS = "".join(c for c in os.environ.get("ISS", "") if c.isalnum() or c == "-")
P8 = "\n".join(l.strip() for l in os.environ.get("P8", "").replace("\r", "").split("\n") if l.strip()) + "\n"
BASE = "https://api.appstoreconnect.apple.com"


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



P = "com.serhattutak.baskanlikdivani."
NOT_TAM = ("Non-consumable purchase that permanently unlocks the game after the free first season. "
           "To reach it quickly: start a new career, then open Kulüp (Club) tab > Mağaza (Store) segment and tap \"Tam Sürümü al\". "
           "It is also offered automatically when the first season ends. \"Satın alımları geri yükle\" (Restore purchases) is on the same screen.")
NOT_SRV = ("Consumable purchase that adds in-game personal wealth to the club president in the current save. "
           "Location: Kulüp (Club) tab > Mağaza (Store) segment > Servet paketleri.")
URUNLER = [
    (P + "tamsurum", "Tam Surum", "NON_CONSUMABLE", "3.99", NOT_TAM, "magaza/iap_inceleme.png",
     {"tr": ("Tam Sürüm", "İlk sezondan sonra sınırsız kariyeri açar."), "en-US": ("Full Version", "Unlocks the unlimited career after season one.")}),
    (P + "servet1", "Yatirim Fonu", "CONSUMABLE", "0.99", NOT_SRV, "magaza/iap_servet.png",
     {"tr": ("Yatırım Fonu", "Başkanın servetine küçük bir takviye."), "en-US": ("Investment Fund", "A small boost to the chairman's wealth.")}),
    (P + "servet2", "Holding Destegi", "CONSUMABLE", "2.99", NOT_SRV, "magaza/iap_servet.png",
     {"tr": ("Holding Desteği", "Transfer ya da tribün için sermaye."), "en-US": ("Holding Support", "Capital for a transfer or a new stand.")}),
    (P + "servet3", "Buyuk Sermaye", "CONSUMABLE", "6.99", NOT_SRV, "magaza/iap_servet.png",
     {"tr": ("Büyük Sermaye", "Kulübü dönüştürecek kişisel kaynak."), "en-US": ("Major Capital", "Personal funds to transform the club.")}),
]

st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1")
if st != 200 or not r.get("data"): die("uygulama bulunamadı", r)
APP = r["data"][0]["id"]; print("Uygulama:", r["data"][0]["attributes"]["name"], APP)
mevcut = {x["attributes"].get("productId"): x for x in hepsi(f"/v1/apps/{APP}/inAppPurchasesV2?limit=200")}
ulke = [t["id"] for t in hepsi("/v1/territories?limit=200") if t["id"] != "CHN"]
ozet = []
for URUN, AD, TIP, FIYAT, NOT, GORSEL, LOK in URUNLER:
    print("\n==", URUN, TIP, FIYAT, "$")
    iap = mevcut.get(URUN)
    if not iap:
        st, r = api("POST", "/v2/inAppPurchases", {"data": {"type": "inAppPurchases",
            "attributes": {"name": AD, "productId": URUN, "inAppPurchaseType": TIP, "reviewNote": NOT, "familySharable": False},
            "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
        if st not in (200, 201):
            if "agreement" in json.dumps(r).lower(): die("Ücretli Uygulamalar Sözleşmesi etkin değil.", r)
            print("✗ ürün oluşturulamadı", err(r)); ozet.append((URUN, "HATA")); continue
        iap = r["data"]; print("✓ ürün oluşturuldu")
    else:
        api("PATCH", f"/v2/inAppPurchases/{iap['id']}", {"data": {"type": "inAppPurchases", "id": iap["id"], "attributes": {"reviewNote": NOT}}})
        print("✓ ürün zaten var, durum:", iap["attributes"].get("state"))
    IID = iap["id"]
    var = {x["attributes"]["locale"]: x for x in hepsi(f"/v2/inAppPurchases/{IID}/inAppPurchaseLocalizations?limit=50")}
    for loc, (ad, acik) in LOK.items():
        if loc in var:
            st, r = api("PATCH", f"/v1/inAppPurchaseLocalizations/{var[loc]['id']}", {"data": {"type": "inAppPurchaseLocalizations", "id": var[loc]["id"], "attributes": {"name": ad, "description": acik}}})
        else:
            st, r = api("POST", "/v1/inAppPurchaseLocalizations", {"data": {"type": "inAppPurchaseLocalizations", "attributes": {"locale": loc, "name": ad, "description": acik},
                        "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IID}}}}})
        print(("✓" if st in (200, 201) else "✗"), "metin", loc, "" if st in (200, 201) else err(r))
    pp = hepsi(f"/v2/inAppPurchases/{IID}/pricePoints?filter[territory]=USA&limit=200")
    nokta = next((p for p in pp if p["attributes"].get("customerPrice") == FIYAT), None)
    if not nokta: print("✗ fiyat noktası yok", FIYAT)
    else:
        st, r = api("POST", "/v1/inAppPurchasePriceSchedules", {
            "data": {"type": "inAppPurchasePriceSchedules", "relationships": {
                "inAppPurchase": {"data": {"type": "inAppPurchases", "id": IID}},
                "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
                "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": "${fiyat1}"}]}}},
            "included": [{"type": "inAppPurchasePrices", "id": "${fiyat1}", "attributes": {"startDate": None},
                          "relationships": {"inAppPurchasePricePoint": {"data": {"type": "inAppPurchasePricePoints", "id": nokta["id"]}}}}]})
        print(("✓" if st in (200, 201) else "✗"), f"fiyat ABD {FIYAT} $", "" if st in (200, 201) else err(r))
        try:
            st, r = api("GET", f"/v1/inAppPurchasePricePoints/{nokta['id']}/equalizations?filter[territory]=TUR&limit=5")
            for x in r.get("data", []): print("   Türkiye fiyatı:", x["attributes"].get("customerPrice"), "TL")
        except Exception: pass
    st, r = api("POST", "/v1/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities", "attributes": {"availableInNewTerritories": True},
        "relationships": {"inAppPurchase": {"data": {"type": "inAppPurchases", "id": IID}},
                          "availableTerritories": {"data": [{"type": "territories", "id": t} for t in ulke]}}}})
    print(("✓" if st in (200, 201) else "✗"), f"satış ülkeleri {len(ulke)}", "" if st in (200, 201) else err(r))
    yol = "divan-app/" + GORSEL
    if os.path.exists(yol):
        st, r = api("GET", f"/v2/inAppPurchases/{IID}/appStoreReviewScreenshot")
        eski = (r.get("data") or {}).get("id") if st == 200 else None
        if eski: api("DELETE", f"/v1/inAppPurchaseAppStoreReviewScreenshots/{eski}")
        data = open(yol, "rb").read(); md5 = hashlib.md5(data).hexdigest()
        st, r = api("POST", "/v1/inAppPurchaseAppStoreReviewScreenshots", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots",
            "attributes": {"fileName": os.path.basename(yol), "fileSize": len(data)},
            "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IID}}}}})
        if st in (200, 201):
            oid = r["data"]["id"]
            for op in r["data"]["attributes"]["uploadOperations"]:
                q = urllib.request.Request(op["url"], data=data[op["offset"]:op["offset"] + op["length"]], method=op["method"])
                for h in op.get("requestHeaders", []): q.add_header(h["name"], h["value"])
                with urllib.request.urlopen(q, timeout=300) as resp: resp.read()
            st, r = api("PATCH", f"/v1/inAppPurchaseAppStoreReviewScreenshots/{oid}", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots", "id": oid, "attributes": {"uploaded": True, "sourceFileChecksum": md5}}})
            print(("✓" if st == 200 else "✗"), "inceleme görseli", "" if st == 200 else err(r))
        else: print("✗ inceleme görseli", err(r))
    time.sleep(3)
    st, r = api("GET", f"/v2/inAppPurchases/{IID}")
    durum = r.get("data", {}).get("attributes", {}).get("state"); ozet.append((URUN, durum)); print("durum:", durum)

print("\nÖZET")
for u, d in ozet: print(" ", u, "→", d)
print("İncelemeye gönderilmedi (ürünler sürümle birlikte gönderilir). TestFlight'ta sandbox ile denenebilir.")
