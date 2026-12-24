"""label.py <game>   Writes tests/wiki/asked/<game>.json: what each question of both writers must find on top, by the answer's own question or name.
What stands on top now is taken for right but where ~/lab/ask14/labels/<game>.txt says otherwise: `12 = The right one ; or this one`; `12 -` leaves it out."""
import json,sys,pathlib
sys.path.insert(0,'~/lab/ask14')
import run
L=run.L
def names(e):
    n={a['id']:a['q'] for a in e['asks']}
    for k,part in (('c','cards'),('d','decks'),('t','words'),('u','pages')): n|={f"{k}:{x['id']}":x['name'] for x in e[part]}
    return n
def main(g):
    e=run.wiki('now',g); q=run.asks(g); [f]=run.search([(e,q)]); n=names(e); known=set(n.values())
    over={}
    p=L/'labels'/f'{g}.txt'
    for line in (p.read_text().splitlines() if p.exists() else []):
        if not line.strip(): continue
        if line.split()[1]=='-': over[int(line.split()[0])]=[]; continue
        i,_,to=line.partition(' = '); over[int(i)]=[x.strip() for x in to.split(' ; ')]
    out={}
    for i,(x,y) in enumerate(zip(q,f),1):
        want=over.get(i) if i in over else [n[y[0]]] if y else ['?']
        for w in want:
            if w not in known: print('no such answer:',g,i,x,'->',w)
            out.setdefault(w,[])
            if x not in out[w]: out[w].append(x)
    line=lambda k,v:f" {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}"
    d=pathlib.Path(run.W)/'tests/wiki/asked'; d.mkdir(exist_ok=True)
    (d/f'{g}.json').write_text('{\n'+',\n'.join(line(k,v) for k,v in sorted(out.items()))+'\n}\n')
if __name__=='__main__':
    for g in sys.argv[1:]: main(g)
