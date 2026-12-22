import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
code,run=new(against="regular"); tool("sit",code=code,name="N"); draftall(code)
t=tool("play",code=code,moves=["begin"]); print(t[-500:])
for mv in (["keep"],["Keep this hand"]): print("=====",mv,tool("play",code=code,moves=mv)[:500])
t=tool("new_match",game="draft",against="regular"); c=re.search(r"code: (\S+)",t)[1]; t=tool("sit",code=c,name="N"); print(t[-300:]); print("== new_match keep:",tool("play",code=c,moves=["keep"])[:300])
