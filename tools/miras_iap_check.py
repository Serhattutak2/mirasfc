#!/usr/bin/env python3
# Miras FC — Tam Sürüm ürününün durumunu ayrıntılı yazar; ADIM=gonder ise incelemeye eklemeyi dener.
import os, json, sys
sys.argv = [sys.argv[0]]
src = open(os.path.join(os.path.dirname(__file__), "miras_iap.py")).read()
exec(src.split("st, r = api(\"GET\", f\"/v1/apps?filter")[0])  # yardımcılar
st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1"); APP = r["data"][0]["id"]
for it in hepsi(f"/v1/apps/{APP}/inAppPurchasesV2?limit=200"):
    a = it["attributes"]; print("ÜRÜN", a.get("productId"), a.get("inAppPurchaseType"), a.get("state"))
iap = next(x for x in hepsi(f"/v1/apps/{APP}/inAppPurchasesV2?limit=200") if x["attributes"]["productId"] == URUN)
IID = iap["id"]; print(json.dumps(iap["attributes"], ensure_ascii=False))
for x in hepsi(f"/v2/inAppPurchases/{IID}/inAppPurchaseLocalizations?limit=50"): print(" yerel", x["attributes"])
st, r = api("GET", f"/v2/inAppPurchases/{IID}/appStoreReviewScreenshot"); print(" görsel", st, json.dumps((r.get("data") or {}).get("attributes", {}).get("assetDeliveryState"), ensure_ascii=False))
st, r = api("GET", f"/v2/inAppPurchases/{IID}/iapPriceSchedule"); print(" fiyat planı", st, err(r) if st != 200 else "var")
st, r = api("GET", f"/v2/inAppPurchases/{IID}/inAppPurchaseAvailability"); print(" satış", st, (r.get("data") or {}).get("attributes"))
st, r = api("GET", f"/v2/inAppPurchases/{IID}/content"); print(" içerik", st)
st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=5"); [print(" gönderim", s["id"], s["attributes"].get("state")) for s in r.get("data", [])]
st, r = api("POST", "/v1/inAppPurchaseSubmissions", {"data": {"type": "inAppPurchaseSubmissions", "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IID}}}}})
print("GÖNDERME DENEMESİ", st, json.dumps(r, ensure_ascii=False)[:3000])
