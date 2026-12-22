import sys; from pathlib import Path; D=Path('/tmp/door-probe/ask'); sys.path.insert(0,str(D))
import src.server.ask as A; from types import SimpleNamespace as N
for g in('delve','four-dollars'):
    f=D/f'dl/{g}.json'; a=A.Asker(A.AskSettings()); G=N(id=g,live=N(file=lambda n:f)); w=[a.wiki(G,i) for i in range(10)]; print(g,'kept',len({id(x) for x in w}),[len(x.pages) for x in w])
