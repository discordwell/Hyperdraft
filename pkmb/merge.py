import sys; sys.path.insert(0,'.')
from pathlib import Path
from src.ai.pokemon import policy as P
from src.ai.pokemon.facts import FACTS
A=[P.kept(Path(p)) for p in sys.argv[2:]]; nought=[0.0]*FACTS
rows={m:[sum(x)/len(A) for x in zip(*(a.get(m,nought) for a in A))] for m in sorted(set().union(*A),key=str)}
Path(sys.argv[1]).write_bytes(P.pack(rows))
