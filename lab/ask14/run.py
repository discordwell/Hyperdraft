"""run.py before|now games…   every question of both writers through the page's own search; prints the first three found, with their questions."""
import json,subprocess,sys,pathlib
L=pathlib.Path('~/lab/ask14'); W='~/wt/wiki-frame'
def wiki(which,g):
    return json.load(open(L/which/f'{g}.json'))
def asks(g):
    c=L/'critics'/f'{g}.txt'
    return [q for q in (L/'mine'/f'{g}.txt').read_text().splitlines() if q]+[x['q'] for x in json.load(open(L/'theirs'/f'{g}.json'))]+[q for q in (c.read_text().splitlines() if c.exists() else []) if q]
def search(pairs):
    s=''.join(json.dumps({'entries':e,'asks':a})+'\n' for e,a in pairs)
    r=subprocess.run(['node',f'{W}/frontend/ask-wiki.mjs'],input=s,capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[-1500:])
    return [json.loads(x) for x in r.stdout.splitlines()]
if __name__=='__main__':
    which,*games=sys.argv[1:]
    es=[wiki(which,g) for g in games]; qs=[asks(g) for g in games]
    for g,e,q,f in zip(games,es,qs,search(zip(es,qs))):
        name={a['id']:a['q'] for a in e['asks']}
        print('=====',g)
        for i,(x,y) in enumerate(zip(q,f)):
            print(f"{i+1:2} {x}\n     "+" | ".join(f"{name[k]} <{k}>" if k in name else k for k in y[:3]) if y else f"{i+1:2} {x}\n     NOTHING")
