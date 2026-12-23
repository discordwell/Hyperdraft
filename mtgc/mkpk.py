"""mkpk.py SNAP NAME : the bot of a snapshot as the package NAME (its port is the running tree's)"""
import sys,re,os,shutil
snap,name=sys.argv[1:]; src=f"/tmp/mtgc-snap/{snap}/src/ai/mtg"; d=f"/tmp/mtgc/pk/{name}"; os.makedirs(d,exist_ok=True); own="bot worth combat opening win quick".split()
def line(m):
    ind,what=m[1],[w.strip() for w in m[2].split(",")]; out=[]
    for w in what: out.append(f"{ind}from {name if w.split()[0] in own else 'src.ai.mtg'} import {w}")
    return "\n".join(out)
for f in own:
    t=open(f"{src}/{f}.py").read(); t=re.sub(r"^( *)from src\.ai\.mtg import (.+)$",line,t,flags=re.M); t=re.sub(r"src\.ai\.mtg\.("+"|".join(own)+r")\b",name+r".\1",t); open(f"{d}/{f}.py","w").write(t)
open(d+"/__init__.py","w").close(); os.system(f"grep -n 'src.ai.mtg' {d}/*.py")
