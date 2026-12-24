"""Prints, per game, every sentence with which a move is refused (strings raised, or returned by a function that says why)."""
import ast, sys, re
files={"hearthstone":["src/engine/hearthstone_core.py"],"kindling":["src/engine/kindling_core.py"],"minecraft":["src/engine/minecraft_core.py"],"scp":["src/engine/scp_core.py"],"cats":["src/engine/cat_house.py"],"finance":["src/engine/finance_core.py"],"clankers":["src/engine/clankers_core.py"],"depths":["src/engine/depths_core.py"],"yugioh":["src/engine/yugioh_core.py"],"pokemon":["src/engine/pokemon_core.py"],"draft":["src/engine/draft_core.py"],"mtg":[]}
def text(n):
    if isinstance(n,ast.Constant) and isinstance(n.value,str): return n.value
    if isinstance(n,ast.JoinedStr): return "".join(v.value if isinstance(v,ast.Constant) else "…" for v in n.values)
for g,fs in files.items():
    fs=fs+[f"src/table/games/{g}.py"]
    out=[]
    for f in fs:
        t=ast.parse(open(f).read())
        for n in ast.walk(t):
            if isinstance(n,ast.Raise) and n.exc is not None:
                for x in ast.walk(n.exc):
                    s=text(x)
                    if s and len(s)>6: out.append(s)
            if isinstance(n,ast.FunctionDef) and re.search(r"why|refus|cannot|reason|unable|legal|can_",n.name):
                for x in ast.walk(n):
                    if isinstance(x,ast.Return) and x.value is not None:
                        for y in ast.walk(x.value):
                            s=text(y)
                            if s and len(s)>9 and " " in s: out.append(s)
            if isinstance(n,ast.Call) and getattr(n.func,"attr",getattr(n.func,"id","")) in ("no","refuse","Illegal","need"):
                for x in n.args:
                    s=text(x)
                    if s and len(s)>6: out.append(s)
    print("==",g); print(" | ".join(dict.fromkeys(out)))
