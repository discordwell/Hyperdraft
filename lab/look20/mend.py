import re
s=open("~/lab/look20/crash2.py").read()
s=s.replace('for tool,args in (','for tool,args in (("try_moves",{"moves":["end"]}),("look",{}),) if MEND else (')
s=s.replace("async def main():","""MEND=True
from src.table.games import depths as D
src=open(D.__file__).read(); a=src.index("def changes(before"); b=src.index("def _depth(")
new=src[a:b].replace("return zone if isinstance(zone, list) else []","return [i for i in zone if isinstance(i, str)] if isinstance(zone, list) else []")
new=new.replace('            said.append(f"{name}: gone")','            zone = after["you" if i in _listed(before["you"].get("boats")) else "foe"].get("boats")\\n            said.append(f"{name}: " + ("gone" if isinstance(zone, list) and len(_listed(zone)) == len(zone) else "?"))')
import sys as _s
exec(new,D.__dict__)
async def main():""",1)
exec(s)
