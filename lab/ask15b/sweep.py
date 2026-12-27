"""sweep.py game: templates over every card; who stands on top, per template, and the kinds of question on top"""
import sys, collections; from lib import *
g=sys.argv[1]; e=wiki('now',g); s=said(e)
T=["what does {} do","when do i play {}","how do i beat {}","is {} good","how do i use {}","why cant i play {}","{} does nothing","how do i get rid of {}"]
C=[c for c in e['cards']]
def nm(c): return c.get('name') or c['title']
Q=[(t,nm(c)) for t in T for c in C]
R=search([(e,[t.format(n.lower()) for t,n in Q])])[0]
by=collections.defaultdict(list)
for (t,n),f in zip(Q,R):
    a=s.get(f[0],(f[0],''))if f else ('NOTHING','')
    by[t].append((n,a[0]))
for t,x in by.items():
    k=collections.Counter(q.replace(n,'X') for n,q in x)
    bad=[(n,q) for n,q in x if n.split(',')[0].lower() not in (q.lower())]
    print(f"\n## {t}: {len(x)} cards; top kinds {k.most_common(6)}")
    for n,q in bad[:12]: print('   -',n,'=>',q[:110])
    print('   without the name on top:',len(bad))
