"""times.py RECORD...: where a match's minutes went: calls answered by the server, the model, how often each took long."""
import json,sys
from datetime import datetime as D
for f in sys.argv[1:]:
    last=None; srv=[]; mod=[]; t=lambda l: D.fromisoformat(l["timestamp"].replace("Z","+00:00")).timestamp()
    for l in map(json.loads,open(f)):
        if "timestamp" not in l: continue
        now=t(l)
        if last: (srv if l["type"]=="user" else mod).append(now-last)
        last=now
    print(f.split("/")[-1][:14], f"calls {len(srv)} server {sum(srv)/60:.1f} min (mean {sum(srv)/max(1,len(srv)):.1f}, longest {max(srv):.0f}) model {sum(mod)/60:.1f} min, server >12s {sum(x>12 for x in srv)}")
