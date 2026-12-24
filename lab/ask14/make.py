import json,sys,os
sys.path.insert(0,'~/wt/wiki-frame')
from src.server.routes.wiki import entries_text
from src.wiki import entries
os.makedirs('~/lab/ask14/now',exist_ok=True)
for g in sys.argv[1:]:
    t=entries_text(g); open(f"~/lab/ask14/now/{g}.json","w").write(t); f=entries.faults(json.loads(t)); print(g,len(json.loads(t)['asks']),'asks',f)
