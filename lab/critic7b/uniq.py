import re,sys
seen=set()
for l in open(sys.argv[1]):
    if '->' not in l: continue
    k=re.sub(r'\d+ms','',l.split('->')[-1]).strip()
    if k!='NOTHING' and k in seen: continue
    seen.add(k); print(l.strip()[:int(sys.argv[2])])
