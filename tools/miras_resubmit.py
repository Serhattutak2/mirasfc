#!/usr/bin/env python3
# Miras FC — bekleyen gönderimi geri çeker, ilk tüketilmeyen ürünü (Tam Sürüm) sürümle birlikte ekleyip yeniden gönderir.
import os, json, sys, time
src = open(os.path.join(os.path.dirname(__file__), "miras_iap.py")).read()
exec(src.split("st, r = api(\"GET\", f\"/v1/apps?filter")[0])
VER = os.environ.get("VER", "5.1.0")
st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1"); APP = r["data"][0]["id"]
IID = next(x for x in hepsi(f"/v1/apps/{APP}/inAppPurchasesV2?limit=200") if x["attributes"]["productId"] == URUN)["id"]
st, r = api("GET", f"/v1/apps/{APP}/appStoreVersions?filter[versionString]={VER}&filter[platform]=IOS&limit=5")
ver_id = r["data"][0]["id"]; print("Sürüm", VER, r["data"][0]["attributes"]["appStoreState"])

def iap_ekle(etiket):
    st, r = api("POST", "/v1/inAppPurchaseSubmissions", {"data": {"type": "inAppPurchaseSubmissions", "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IID}}}}})
    print(f"Tam Sürüm ekleme ({etiket}):", st, "" if st in (200, 201) else json.dumps(r, ensure_ascii=False)[:1500])
    return st in (200, 201)

# 1) bekleyen gönderimi geri çek
st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=20")
for s in r.get("data", []):
    if s["attributes"].get("state") in ("WAITING_FOR_REVIEW", "READY_FOR_REVIEW", "UNRESOLVED_ISSUES"):
        if s["attributes"]["state"] == "WAITING_FOR_REVIEW":
            st2, r2 = api("PATCH", f"/v1/reviewSubmissions/{s['id']}", {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}})
            print("Gönderim geri çekiliyor:", s["id"], st2, "" if st2 == 200 else err(r2))
for k in range(40):
    st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=20")
    if not any(x["attributes"].get("state") in ("CANCELING", "WAITING_FOR_REVIEW") for x in r.get("data", [])): break
    print("  geri çekme sürüyor…"); time.sleep(15)
st, r = api("GET", f"/v1/appStoreVersions/{ver_id}"); print("Sürüm durumu:", r["data"]["attributes"]["appStoreState"])

# 2) ürünü önce ekle; olmazsa sürüm gönderime girdikten sonra tekrar dene
ok1 = iap_ekle("önce")
sub = next((x for x in r.get("data", []) if False), None)
st, r = api("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=20")
sub = next((x for x in r.get("data", []) if x["attributes"].get("state") == "READY_FOR_REVIEW"), None)
if not sub:
    st, r = api("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    if st not in (200, 201): die("gönderim açılamadı", r)
    sub = r["data"]
sid = sub["id"]
st, r = api("GET", f"/v1/reviewSubmissions/{sid}/items?limit=50")
if not any((it.get("relationships", {}).get("appStoreVersion", {}).get("data") or {}).get("id") == ver_id for it in r.get("data", [])):
    st, r = api("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
        "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver_id}}}}})
    print("Sürüm gönderime eklendi:", st, "" if st in (200, 201) else err(r))
ok2 = ok1 or iap_ekle("sonra")
st, r = api("GET", f"/v2/inAppPurchases/{IID}"); print("Ürün durumu:", r["data"]["attributes"]["state"])
if not ok2:
    print("DURDU: Tam Sürüm eklenemedi; sürüm gönderilmedi (hazır bekliyor)."); sys.exit(2)
for k in range(20):
    st, r = api("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
    if st == 200: break
    print("  bekleniyor…", err(r)[:200]); time.sleep(30)
if st != 200: die("gönderilemedi", r)
print("GÖNDERİLDİ ✓", r["data"]["attributes"].get("state"))
st, r = api("GET", f"/v2/inAppPurchases/{IID}"); print("Ürün durumu:", r["data"]["attributes"]["state"])
