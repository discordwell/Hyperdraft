import sys; from lib import *
for g in sys.argv[1:]:
    e=wiki('now',g); s=said(e); Q=qs(g); print('==',g)
    for i,((k,x),f) in enumerate(zip(Q,search([(e,[x['q'] for _,x in Q])])[0]),1):
        q,a=s.get(f[0],(f[0],'')) if f else ('NOTHING','')
        print(f"{i}{k} {x['q'][:80]} => {q[:75]} -- {a[:110]}")
