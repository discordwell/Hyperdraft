exec(open('/tmp/mtgc/pos.py').read().split("which=sys")[0])
from src.ai.mtg import bot as BB
o=Bot._played_on
def po(self,game,ways):
    log=[]; oc=BB.ahead.chance_after
    def ca(*a,**k): v=oc(*a,**k); log.append(round(v,2)); return v
    BB.ahead.chance_after=ca
    try: i=o(self,game,ways)
    finally: BB.ahead.chance_after=oc
    n=len(ways)
    for j,(v,w) in enumerate(ways): print("   ","*" if i==j else " ",round(v,1),log[j::n],"+".join(a.label[:36] for _,a in w["line"]) if "line" in w else w["answer"].label)
    return i
Bot._played_on=po
def see(you,foe,seeds=(1,),**how):
    for s in seeds: print("seed",s); print(first(you,foe,True,s,**how))
