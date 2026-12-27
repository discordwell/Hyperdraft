"""q.py game "question"…  what the wiki of the working tree says, the first three"""
import sys; sys.path.insert(0,'~/lab/ask15a'); import lib
g,*Q=sys.argv[1:]; e=lib.wiki('now',g); s=lib.said(e)
for q,f in zip(Q,lib.search([(e,Q)])[0]):
    print('##',q)
    for i,z in enumerate(f[:3]): a,b=s.get(z,(z,'')); print('  ',i+1,a,'--',b[:400 if i==0 else 80])
