import json,sys
ms=[json.loads(l) for l in open(sys.argv[1])]
for a in sys.argv[2:]:
    i,at=map(int,a.split(":")); m=next(x for x in ms if x["i"]==i)
    print(a,{k:v for k,v in m.items() if not isinstance(v,(list,dict)) or len(str(v))<60})
