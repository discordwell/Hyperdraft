import json,glob,collections,sys
sys.path.insert(0,"/tmp/look-keep")
tags=collections.Counter(); named=collections.Counter(); kinds=collections.Counter()
def walk(w):
    st=[w]
    while st:
        w=st.pop()
        if type(w) is not list or not w: continue
        if isinstance(w[0],str) and len(w[0])==1:
            tags[w[0]]+=1
            if w[0] in "gi": named[tuple(w[:3])]+=1
        st+=w
for f in glob.glob("/tmp/look-keep-data/*.json"):
    r=json.load(open(f))
    if "position" not in r: continue
    k,b=json.loads(r["position"]); 
    for x in k: kinds[x[0]]+=1
    walk(b)
print(tags); print(list(named)[:20]); print(sorted(kinds))
