import json,re,sys
from collections import Counter
Q=re.compile(r"\b(only|every|each|all|always|never|no|none|nobody|nothing|any|everyone|everybody|cannot|no one|both)\b",re.I)
bare=lambda s:re.sub(r"\[\[[^|]*\|([^\]]*)\]\]",r"\1",s)
for g in sys.argv[2:]:
    e=json.load(open(f'e/{g}.json')); n=[0,0]
    rows=[(a['on'],a['id'],a['q'],a['a']) for a in e['asks']]+[('t',w['id'],w['name'],w['short']) for w in e['words']]+[('u',p['id'],p['name'],x) for p in e['pages'] for x in p['text']]
    for on,id,q,a in rows:
        s=[x for x in re.split(r"(?<=[.!?])\s+",bare(a)) if Q.search(x)]
        card=on.startswith('c:'); n[card]+=len(s)
        if s and sys.argv[1]==('card' if card else 'gen'): print(f"{id}|{q}|{' '.join(s)}")
    print(g,n,file=sys.stderr)
