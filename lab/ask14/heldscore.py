"""heldscore.py [file…]: the held-out questions against held/right.txt (a question not in it: what stood on top when they were judged, held/first.json)."""
import json,sys,pathlib,re
sys.path.insert(0,'~/lab/ask14')
import run; from label import names
L=run.L; G='hearthstone kindling minecraft scp mtg draft cats yugioh pokemon finance clankers depths'.split()
def main(which='now',loud=False,d='held'):
    right={}
    for l in (L/d/'right.txt').read_text().splitlines():
        m=re.match(r'(\w+) (\d+) (?:= (.*)|-)$',l); right[m[1],int(m[2])]=[x.strip() for x in m[3].split(' ; ')] if m[3] else None
    first=L/d/'first.json'; T=[0,0,0,0]
    es=[run.wiki(which,g) for g in G]; qs=[[x['q'] for x in json.load(open(L/d/f'{g}.json'))] for g in G]
    fs=run.search(list(zip(es,qs)))
    if not first.exists(): first.write_text(json.dumps({g:[names(e).get(y[0]) if y else None for y in f] for g,e,f in zip(G,es,fs)}))
    was=json.loads(first.read_text())
    for g,e,q,f in zip(G,es,qs,fs):
        n=names(e); t=[0,0,0,0]
        for i,(x,y) in enumerate(zip(q,f),1):
            w=right.get((g,i),[was[g][i-1]])
            if w is None: w=[]
            y=[z for z in y if z in n] or []
            k=0 if y and n[y[0]] in w else 1 if any(n[z] in w for z in y[1:3]) else 2 if y else 3
            t[k]+=1
            if loud and k: print(f"  {g} {i} {x} => {n[y[0]] if y else 'NOTHING'}   (want {w})"+('' if not w or set(w)&set(n.values()) else ' NO SUCH ANSWER'))
        print(f'{g:12} {t}'); T=[a+b for a,b in zip(T,t)]
    print(which,'of',sum(T),T)
if __name__=='__main__': main(sys.argv[1] if len(sys.argv)>1 else 'now', len(sys.argv)>2, sys.argv[3] if len(sys.argv)>3 else 'held')
