import sys,json,time,tracemalloc,collections
from pathlib import Path
D=Path('/tmp/door-probe/ask'); sys.path[:0]=[str(D),str(D/'tests')]
from fastapi import FastAPI; from starlette.testclient import TestClient
from roguelike_shelf import put
import src.server.ask as A
from src.server.roguelike import mount_roguelikes
import src.server.roguelike as R
raw={g:(D/f'dl/{g}.json').read_text() for g in('four-dollars','delve')}
for g in raw: put(D/'shelf',g,{'wiki/ask.json':raw[g]})
sent=[]; reads=collections.Counter()
async def fake(self,wiki,request,q,state): sent.append((wiki,request)); return A._body({'ok':True,'answer':'x','pages':[],'held':True,'from':'model'})
A.Asker._ask=fake
orig=A.read_wiki
def rw(p,act=0): reads[act]+=1; return orig(p,act)
A.read_wiki=rw
app=FastAPI(); held={}
om=R.mount_ask; R.mount_ask=lambda *a: held.setdefault('a',om(*a))
mount_roguelikes(app,D/'shelf',ask=A.AskSettings(key='k',per_visitor=100000,per_day=100000)); c=TestClient(app); asker=held['a']
def ask(g='four-dollars',ip='1.1.1.1',**b): return c.post(f'/roguelike/{g}/ask',json=b,headers={'x-forwarded-for':ip})
d=json.loads(raw['four-dollars']); later=d['later']; names=[p['title'] for p in later]; print('later',[(p['id'],p['act'],p['kind']) for p in later][:3],len(names))
acts=[None,0,1,2,3,9,10,-1,3.0,'3',True,[3],{'a':3},10**400,1e400 if False else 99]
for a in acts:
    n=len(sent); r=ask(q=f'what does {names[0]} do',act=a); w=sent[-1][0] if len(sent)>n else None
    print(repr(a)[:12],r.status_code,'pages',len(w.pages) if w else 'cached','act',w.act if w else '-','held-back page sent',(f'{names[0]} (' in sent[-1][1]['system'][0]['text']) if w else '-')
print('readings',dict(reads),'answers kept',len(asker.answers))
w0=orig(D/'dl/four-dollars.json',0); w3=orig(D/'dl/four-dollars.json',3)
openraw=[json.dumps(p) for p in d['pages']]
leak=[(n,p.id) for n in names for p in w0.pages if n in p.body or n in p.heading]
print('held-back names in open pages as read:',len(leak),leak[:6],'| in the file\'s open pages:',sum(n in x for n in names for x in openraw))
ids=[p['id'] for p in later]; print('held-back ids in w0 links/makes/reads',sum(i in p.links+p.makes+p.reads for i in ids for p in w0.pages))
sh=json.loads(raw['four-dollars']); sh['pages']=[{"id":"t:burn","kind":"term","title":"Burn","text":"Hurts.\nReads it: Night Mother","reads":["f:nm"]}]; sh['later']=[{"id":"f:nm","kind":"foe","title":"Night Mother","text":"x","act":2}]
Path(D/'dl/s.json').write_text(json.dumps(sh)); print('only reader held back, act 0 body:',orig(D/'dl/s.json',0).pages[0].body)
print('-- cost, no key and no visitor limit reached')
for g in raw:
    t=time.perf_counter(); orig(D/f'dl/{g}.json',9); print(g,'one reading ms',round((time.perf_counter()-t)*1000))
tracemalloc.start(); k=[orig(D/'dl/delve.json',a) for a in range(10)]; print('ten readings of delve MB',round(tracemalloc.get_traced_memory()[0]/1e6,1)); tracemalloc.stop()
a2=A.Asker(A.AskSettings(key='k',per_visitor=1,per_day=2)); 
app2=FastAPI(); R.mount_ask=om; mount_roguelikes(app2,D/'shelf',ask=A.AskSettings(key='k',per_visitor=2,per_day=100)); c2=TestClient(app2); reads.clear()
out=[]
for a in range(10):
    r=c2.post('/roguelike/delve/ask',json={'q':'hand','act':a},headers={'x-forwarded-for':'2.2.2.2'}); out.append(r.status_code)
print('delve act 0..9, two questions allowed:',out,'readings',dict(reads))
out=[c2.post('/roguelike/four-dollars/ask',json={'q':f'q{a} hand','act':a},headers={'x-forwarded-for':'3.3.3.3'}).status_code for a in range(10)]; print('four-dollars',out,'readings',sum(reads.values()))
r=[c2.post('/roguelike/delve/ask',json={'q':'hand','act':a}).status_code for a in range(10)]; print('again',r,'readings',sum(reads.values()))
