import sys,json,copy,subprocess
sys.path.insert(0,'~/wt/wiki-frame')
from src.server.routes.wiki import entries_text
from src.wiki.entries import meaning
from pathlib import Path
F=Path('~/wt/wiki-frame/frontend'); g=sys.argv[1]
A=json.loads(Path(f'~/wt/wiki-frame/tests/wiki/asked/{g}.json').read_text())
e=json.loads(entries_text(g)); f=copy.deepcopy(e)
for a in f['asks']:
    if a['id'].startswith('sign-'): a['also']=[x for x in a['also'] if not x.startswith('What do')]
called={a['id']:a['q'] for a in e['asks']}|{f"{k}:{x['id']}":x['name'] for k,p in (('c','cards'),('d','decks'),('t','words'),('u','pages')) for x in e[p]}
qs=[(q,ans) for ans,l in A.items() for q in l]
def run(e): 
    r=subprocess.run(['node',F/'ask-wiki.mjs'],input=json.dumps({'entries':e,'asks':[q for q,_ in qs]})+'\n',capture_output=True,text=True); return json.loads(r.stdout)
for (q,ans),x,y in zip(qs,run(e),run(f)):
    tx,ty=(called.get(t[0],t[0]) if t else None for t in (x,y))
    if tx!=ty or tx!=ans: print('DIFF' if tx!=ty else '    ',repr(q),'| want',ans,'| now',tx,'| without',ty)
