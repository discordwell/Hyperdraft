import json,sys,re
w=json.load(open('/tmp/wiki-%s.json'%sys.argv[1]))
want=[a.lower() for a in sys.argv[2:]]
def walk(x):
    if isinstance(x,dict):
        n=x.get('name') or x.get('title')
        if isinstance(n,str) and any(q in n.lower() for q in want):
            print('-',json.dumps({k:v for k,v in x.items() if k not in('art','picture','image','decks','id')},ensure_ascii=False)[:700])
        else:
            for v in x.values(): walk(v)
    elif isinstance(x,list):
        for v in x: walk(v)
walk(w)
