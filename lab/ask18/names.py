"""names.py mode: e/*.json with the cards' names given to the general questions, into e1/"""
import json,re,sys,unicodedata,os
from lab import ALL
L=os.path.expanduser('~/lab/ask18')
def toks(s): return re.findall(r"[a-z]+|\d+", re.sub(r"[\u0300-\u036f'’]","",unicodedata.normalize('NFD',s.lower())))
STOP=set("a an the and or of to in on at is are was be been am i im me my we you your it its this that these those do does did how what whats why when where which who whom with without for from by as if then than so can could will would should shall may might must have has had get got gets there their they them he she his her about into out up down any some all just only please tell show mean means meaning meant sign icon symbol here make makes give gives gain gains".split())
def make(g, mode):
    e=json.load(open(f'{L}/e/{g}.json'))
    gen=[a for a in e['asks'] if a['on'][0]=='u']
    used={t for a in gen for s in (a['q'],*a.get('also',[])) for t in toks(s)}|{t for w in e['words'] for s in (w['name'],*w.get('asks',[])) for t in toks(s)}
    names=[]
    for c in e['cards']:
        for t in toks(c['name']):
            if t not in used and t not in STOP and len(t)>2 and t not in names: names.append(t)
    if mode.startswith('p'):
        names=[t for t in names if not any(t.startswith(u) and len(u)>1 for u in used)]
        names=[t+'x' for t in names]; mode=mode[1:]
    line=' '.join(names)
    n=0
    for a in gen:
        if mode=='q': a.setdefault('also',[]).append(a['q']+' '+line)
        elif mode=='all': a.setdefault('also',[]).append(' '.join(dict.fromkeys(t for s in (a['q'],*a.get('also',[])) for t in toks(s)))+' '+line)
        n+=1
    json.dump(e,open(f'{L}/e1/{g}.json','w'))
    return len(names),n
if __name__=='__main__':
    for g in ALL: print(g,make(g,sys.argv[1]),end=' ')
    print()
