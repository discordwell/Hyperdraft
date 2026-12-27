import sys
import lib
for g in sys.argv[1:]:
    e=lib.wiki('now',g); s=lib.said(e); q=lib.qs(g)
    print('##',g)
    for (i,x,w),f in zip(q,lib.search([(e,[x[1] for x in q])])[0]): print(x,'=>',s[f[0]][0] if f else None)
