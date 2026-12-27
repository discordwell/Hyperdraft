import json,subprocess,sys,pathlib,re
L=pathlib.Path('~/lab/ask15a'); W='~/wt/wiki-frame'
MY='depths cats yugioh kindling mtg draft'.split()
bare=lambda s: re.sub(r'\[\[[^|]*\|([^\]]*)\]\]',r'\1',str(s))
def wiki(which,g): return json.load(open(L/which/f'{g}.json'))
def qs(g):
    d=json.load(open(f'~/lab/ask15/open/{g}.json')); return [(p[0]+str(i+1),x['q'],x['want']) for p in d for i,x in enumerate(d[p])]
def search(pairs):
    s=''.join(json.dumps({'entries':e,'asks':a})+'\n' for e,a in pairs)
    r=subprocess.run(['node',f'{W}/frontend/ask-wiki.mjs'],input=s,capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[-1500:])
    return [json.loads(x) for x in r.stdout.splitlines()]
def said(e):
    a={x['id']:(x['q'],bare(x['a'])) for x in e['asks']}
    for k,part in (('c','cards'),('d','decks'),('t','words'),('u','pages')):
        for x in e[part]:
            t=[s['text'] for t in x.get('tiers',[]) for s in t['text']] or [x.get('line',''),x.get('plain',''),x.get('short','')] if k!='u' else x['text']
            a[f"{k}:{x['id']}"]=(x['name'],' '.join(bare(y) for y in t if y))
    for i,h in enumerate(e.get('plans',[])): a[f"hints/plan-{i}"]=(h['name'],' '.join(map(bare,h['text'])))
    return a
