import json,sys,time
from src.server.routes.wiki import get_wiki,get_loader,WIKI_GAMES
from src.wiki.entries import entries,faults
for g in sorted(WIKI_GAMES):
    w=get_wiki(g,get_loader()); t=time.time(); e=entries(w); s=json.dumps(e,ensure_ascii=False,separators=(',',':'))
    open(f'/tmp/entries-{g}.json','w').write(s); print(g,len(s)//1000,'kB',round(time.time()-t,2),faults(e)[:5],len(e['signs']),'signs')
