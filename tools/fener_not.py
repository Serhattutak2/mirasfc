#!/usr/bin/env python3
# Fener: İnceleme bilgisi (App Review Information) notunu günceller. Yükleme yapmaz, göndermez.
import os, sys, json
src = open(os.path.join(os.path.dirname(__file__), "fener_magaza.py"), encoding="utf-8").read().split("meta = json.load(")[0]
sys.argv = [sys.argv[0], "magaza"]; exec(src)
NOT = open("fener-app/magaza/inceleme_notu.txt", encoding="utf-8").read().strip()[:3990]
st, r = api("GET", f"/v1/apps?filter[bundleId]={BUNDLE}&limit=1"); app_id = r["data"][0]["id"]
st, r = api("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
ver = r["data"][0]; print("Sürüm:", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
st, r = api("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreReviewDetail")
rid = r["data"]["id"]
st, r = api("PATCH", f"/v1/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": {"notes": NOT}}})
ok(st, r, f"inceleme notu güncellendi ({len(NOT)} karakter)")
