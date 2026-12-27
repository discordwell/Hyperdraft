import json,sys,lib
Q=json.load(open('~/lab/ask15a/third.json'))
for g in sys.argv[1:] or Q:
    e=lib.wiki('now',g); s=lib.said(e); print('##',g)
    for q,f in zip(Q[g],lib.search([(e,Q[g])])[0]): print(q,'=>',*( (s[f[0]][0],'--',s[f[0]][1][:230]) if f else ('NOTHING',)))
