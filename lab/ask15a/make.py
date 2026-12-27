"""make.py <which> games…  writes the wiki of the working tree."""
import json,sys
sys.path.insert(0,'~/wt/wiki-frame'); sys.path.insert(1,'~/lab/ask15a')
import lib
from src.server.routes.wiki import entries_text
from src.wiki import entries
w,*G=sys.argv[1:]
for g in G or lib.MY:
    t=entries_text(g); (lib.L/w).mkdir(exist_ok=True); (lib.L/w/f'{g}.json').write_text(t); e=json.loads(t); f=entries.faults(e); print(g,len(e['asks']),'asks',len(t)//1024,'kB',f)
