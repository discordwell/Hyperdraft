import json,sys
d=json.load(open(sys.argv[1]))
ev=[(m['ms'],0,m['say'][:90]) for m in d['marks']]+[(s['ms'],1,f"      {s['name']} {s['gain']} {s['state'] if s['state']!='running' else ''}") for s in d['sounds']]
for t,k,w in sorted(ev): print(t,w)
