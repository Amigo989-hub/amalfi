import json
import urllib.request
import urllib.error
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
import os

site = "https://amalfi-dg10.onrender.com"
api = "https://wzjrufxsgpbpglieanfk.supabase.co/functions/v1/amalfi-api"
def request(url, method="GET", body=None, expected=200):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, method=method, headers={"Origin":site,"Content-Type":"application/json","User-Agent":"Amalfi-Smoke-Test"})
    try:
        with urllib.request.urlopen(req,timeout=20) as res:
            status, data = res.status, res.read()
    except urllib.error.HTTPError as ex:
        status, data = ex.code, ex.read()
    assert status == expected, f"{method} {url}: {status}, expected {expected}"
    print(f"PASS {method} {url} ({status})")
    return data

for path in ["/","/speisekarte","/form","/galerie","/admin"]:
    data=request(site+path)
    assert b'id="root"' in data or b"id='root'" in data, f"Missing React mount: {path}"
health=json.loads(request(api+"/health"))
assert health.get("ok") is True
print("Resend secret configured:",bool(health.get("mailConfigured")))
request(api+"/admin/orders",expected=401)
request(api+"/admin/reservations",expected=401)
request(api+"/orders",method="POST",body={},expected=400)
request(api+"/reservations",method="POST",body={},expected=400)
run=os.environ.get("GITHUB_RUN_ID","manual")
common={"customerName":"TEST – automatischer Systemtest "+run,"phone":"+490000000000","email":"smoke-"+run+"@example.invalid","comment":"Automatischer TEST – nicht bearbeiten."}
order={**common,"requestedTime":"18:00","items":[{"catalogId":"[\"Pizza (Ø 30 cm)\",\"\",\"Margherita⁷\",\"\",\"Tomatensoße, Käse und Basiliko\"]","quantity":2,"price":"0,01 €"}]}
result=json.loads(request(api+"/orders",method="POST",body=order,expected=201))
assert result.get("isTest") is True and result.get("emailSent") is False
assert "TEST" in result["orderNumber"]
print("Test order:",result["orderNumber"])
date=(datetime.now(ZoneInfo("Europe/Berlin"))+timedelta(days=2)).date().isoformat()
res=json.loads(request(api+"/reservations",method="POST",body={**common,"date":date,"time":"18:00","guests":2},expected=201))
assert res.get("isTest") is True and res.get("emailSent") is False
print("Test reservation created")
