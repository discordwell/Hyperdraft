"""How long the live site takes for a Magic preview, beside its quickest answer: `python live.py`"""
import json, time, urllib.request, http.client
H='hyperdraft.discordwell.com'; c=http.client.HTTPSConnection(H, timeout=20)
def ask(way, path, body=None):
    t=time.perf_counter(); c.request(way, path, json.dumps(body) if body is not None else None, {'Content-Type':'application/json'}); r=c.getresponse(); d=r.read()
    return (time.perf_counter()-t)*1000, r.status, d
for _ in range(6): q=ask('GET','/api/table/quiet')
print('quiet', [round(ask('GET','/api/table/quiet')[0]) for _ in range(8)], q[1])
