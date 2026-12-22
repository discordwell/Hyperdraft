import json,sys
for f in sys.argv[1:]:
    ok=[]
    for l in open(f):
        try: json.loads(l); ok.append(l.strip())
        except Exception: pass
    open(f,'w').write('\n'.join(ok)+'\n'); print(f,len(ok))
