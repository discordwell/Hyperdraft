"""check.py [games]: the asked questions of the test, those wrong and who stands there; fixes titles that only lost or gained their second half"""
import sys; from lib import *
KINDS=(("c","cards"),("d","decks"),("t","words"),("u","pages"))
for g in sys.argv[1:] or G:
    p=W/f'tests/wiki/asked/{g}.json'; d=json.loads(p.read_text()); e=wiki('now',g)
    called={a['id']:a['q'] for a in e['asks']}|{f"{k}:{x['id']}":x['name'] for k,part in KINDS for x in e[part]}
    names=set(called.values()); new={}
    for k,v in d.items():
        t=k
        if k not in names:
            m=re.match(r'What does (.+?) do(\b.*)',k); c=[n for n in names if m and n.startswith(f'What does {m[1]} do')]
            print(g,'missing',k,'->',c); t=c[0] if len(c)==1 else k
        new.setdefault(t,[]).extend(v)
    if new!=d: p.write_text('{\n'+',\n'.join(f' {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}' for k,v in sorted(new.items()))+'\n}\n')
    right={}
    for a,v in new.items():
        for q in v: right.setdefault(q,set()).add(a)
    F=search([(e,list(right))])[0]; bad=0
    for q,f in zip(right,F):
        top=called.get(f[0],f[0]) if f else 'nothing'
        if top not in right[q]: bad+=1; print(f'  {g}: {q} => {top} | want {sorted(right[q])} at {[i for i,z in enumerate(f) if called.get(z) in right[q]]}')
    print(g,len(right),'wrong',bad)
