import sys,os; sys.path.insert(0, os.getcwd())
from src.ai.depths.judge import JUDGE, NAMES
for f in ("Flagship Fenris","Flagship Umbra","Flagship Aurora","Flagship Leviathan"): JUDGE._rows(f)
for who in ("me","foe"):
    rows=getattr(JUDGE,who); print(who, *[f.split()[1] for f in rows])
    for i,n in enumerate(NAMES): print(f"  {n:16}", *[f"{rows[f][i]:7.3f}" for f in rows])
