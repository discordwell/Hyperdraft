"""top.py which game   each question and only what stands on top"""
import sys; sys.path.insert(0,'~/lab/ask14')
import run,label
w,g=sys.argv[1:3]; e=run.wiki(w,g); n=label.names(e); qs=run.asks(g)
for i,(q,f) in enumerate(zip(qs,run.search([(e,qs)])[0]),1): print(f"{i} {q} => {n[f[0]] if f else 'NOTHING'}")
