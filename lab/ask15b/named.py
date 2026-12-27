"""named.py: a whole sentence that names a card finds that card among the first three, in all my games"""
import random; from lib import *
T=["i had {} on the table and then something happened that i dont understand","what on earth was that thing with {} just now","they played {} and now everything is different","hm {} again, annoying","does it matter that i still have {}","{} vs {}"]
R=random.Random(4)
for g in G:
    e=wiki('now',g); s=said(e); N=[c['name'] for c in e['cards']]; Q=[]
    for t in T:
        for _ in range(12):
            n=R.sample(N,2); Q.append((t.replace('{}',n[0].lower(),1).replace('{}',n[1].lower(),1),n[:t.count('{}')]))
    F=search([(e,[q for q,_ in Q])])[0]; none=bad=0
    on={a['id']:a for a in e['asks']}
    for (q,n),f in zip(Q,F):
        if not f: none+=1; print('  NOTHING',g,q); continue
        txt=[s.get(z,(z,''))[0]+' '+s.get(z,(z,''))[1] for z in f[:3]]
        miss=[x for x in n if not any(x.split(',')[0].lower() in t.lower() for t in txt)]
        if miss: bad+=1; print('  ',g,q,'| misses',miss,'|',[t[:50] for t in txt])
    print(g,len(Q),'nothing',none,'a named card missing among three',bad)
