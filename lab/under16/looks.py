import sys,json,re,subprocess,copy
sys.path.insert(0,'~/wt/wiki-frame')
from src.server.routes.wiki import entries_text
from src.wiki.entries import LOOKS, meaning, QUESTIONS, slug
from pathlib import Path
F=Path('~/wt/wiki-frame/frontend')
ASKED={p.stem:json.loads(p.read_text()) for p in sorted(Path('~/wt/wiki-frame/tests/wiki/asked').glob('*.json'))}
any_number=lambda s: re.sub(r"\d+","3",s)
games=sys.argv[1:] or [*QUESTIONS['games']]
def run(e,asks):
    r=subprocess.run(['node',F/'ask-wiki.mjs'],input=json.dumps({'entries':e,'asks':asks})+'\n',capture_output=True,text=True); assert r.returncode==0,r.stderr[-1500:]
    return json.loads(r.stdout)
slugged=lambda i: re.sub(r'^-|-$','',re.sub(r'[^a-z0-9]+','-',i.lower()))
signat=lambda s: f"/words?sign={slugged(s['name']+' '+s['sign'])}"
for g in games:
    e=json.loads(entries_text(g)); e=copy.deepcopy(e)
    signs=e['signs']; to={}
    for i,s in enumerate(signs):
        for n in (any_number(s['sign']),any_number(f"{s['sign']} {s['under']}")): to.setdefault(n,i)
    has={}   # sign index -> looks
    want=[]  # (question, set of right)
    asks={a['q']:a['id'] for a in e['asks']}
    for key,(says,*looks) in LOOKS[g]['signs'].items():
        i=to.get(any_number(key))
        if i is None: continue
        has.setdefault(i,[]).extend(looks)
        right={asks.get(meaning(looks[0]))} if says else {signs[i].get('to')}
        for l in looks: want.append((meaning(l),i,right)); want.append((l,i,right))
    base=e
    B=copy.deepcopy(e)
    for i,l in has.items(): B['signs'][i]['looks']=', '.join(l)
    C=copy.deepcopy(B); C['asks']=[a for a in C['asks'] if not a['id'].startswith('sign-')]
    called={a['id']:a['q'] for a in e['asks']}|{f"{k}:{x['id']}":x['name'] for k,p in (('c','cards'),('d','decks'),('t','words'),('u','pages')) for x in e[p]}
    askq=[(q,ans) for ans,qs in ASKED[g].items() for q in qs]
    out={}
    for name,v in (('now',base),('both',B),('only',C)):
        r=run(v,[w[0] for w in want]+[q for q,_ in askq])
        ok=0; bad=[]
        for (q,i,right),f in zip(want,r):
            top=f[0] if f else None
            good = top in right or top == signat(v['signs'][i])
            ok+=good; bad.append((q,top)) if not good else None
        ok2=0; bad2=[]
        for (q,ans),f in zip(askq,r[len(want):]):
            top=f[0] if f else None
            good=called.get(top)==ans or (top or '').startswith('/words?sign=') and ans.startswith(('What does the','What do the'))
            ok2+=good; bad2.append((q,top,ans)) if not good else None
        out[name]=(ok,len(want),ok2,len(askq)); 
        if '-v' in sys.argv or len(games)==1: print(name,bad[:12],bad2[:12])
    print(g,out)
