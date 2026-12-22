import json,sys
src=open('/tmp/live_keep.py').read().split("if sys.argv[1]")[0].replace('range(14)','range(4)').replace("'seed': 77","'seed': 78"); exec(src)
w=json.load(open(F))
for g in ('scp','cats','minecraft'):
    w[g]=one(g)[1]; print(g,{k:v for k,v in w[g].items() if k!='moves'},len(w[g].get('moves',[])))
json.dump(w,open(F,'w'))
