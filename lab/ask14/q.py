"""q.py game "question" …   what is found now"""
import sys; sys.path.insert(0,'~/lab/ask14')
import run,label
g,*qs=sys.argv[1:]; e=run.wiki('now',g); n=label.names(e); a={x['id']:x['a'] for x in e['asks']}
for q,f in zip(qs,run.search([(e,qs)])[0]): print(f"{q}\n    "+" | ".join(f"{n[k]} [{a.get(k,k)[:90]}]" for k in f[:3]))
