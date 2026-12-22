import sys; sys.path.insert(0,'~/wt/evening')
sys.dont_write_bytecode=True
from src.ai.kindling.port import new_game, move_id
from src.ai.kindling.bot import Bot,HARD
from src.engine import kindling_core as C
import random,time
log="open:a32 open:b4 lay:a8 play:a34:a32:webmother feed:a27:a32 play:a15:a8 play:a21:a8 play:a4:a32 feed:a28:a32 end feed:b22:b4 lay:b34 lay:b39 lay:b38 play:b24:b34 feed:b15:b4 grow:b4:jack lay:b18 play:b29:a32 attack:b4:0 promote:a8 promote:b39 play:a24:a32 lay:a9 step:a8:a32 feed:a14:a32 play:a11:b38 attack:a32:0 promote:b18 feed:b30:b18 grow:b18:jack lay:b9 lay:b33 attack:b18:0 promote:b39 feed:b38:a32 grow:a32:carrion lay:a3 play:a33:b39:chainhound attack:a32:0 promote:b9 feed:b39:b9 grow:b9:jack attack:b9:0".split()
g=new_game(("fen","tent"),248889810); st=g.st
names=lambda s:[c.name for _,c in s.hand]
for i,m in enumerate(log):
    who,kind=C.to_move(st)
    able={move_id(x):x for x in C.moves(st)}
    if m in("attack:b4:0",): print('turn1 before Jack: front', [(b.form.name,b.hurt if hasattr(b,'hurt') else '') for b in st.sides[0].beings()], names(st.sides[1]))
    if m in("feed:b39:b9","feed:b30:b18","attack:b9:0","attack:b18:0"): print(i,m,'hand',names(st.sides[1]),'bench',[b.form.name for b in st.sides[1].bench])
    if m=="attack:b9:0":
        keep=st.copy()
    C.do(st,able[m])
if 1:
    who=1; st=keep
    able=C.moves(st); atk=next(x for x in able if move_id(x)=="attack:b9:0")
    lays=[x for x in able if x.kind=="lay"]; print([move_id(x) for x in able])
    bot=Bot("b",HARD,random.Random(5))
    from itertools import combinations
    lines=[(atk,)]+[(*c,atk) for n in (1,2) for c in combinations(lays,n)]
    seeds=[random.Random(9).getrandbits(32)+k for k in range(300)]
    for l in lines: print([move_id(x) for x in l], round(sum(bot._fares(st,who,l,s) for s in seeds)/len(seeds),4))
