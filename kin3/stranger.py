import sys; sys.path.insert(0,'~/wt/kin')
from src.ai.kindling.port import new_game, move_id, PORT, KindlingGame
from src.ai.kindling.bot import Bot,HARD
from src.engine import kindling_core as C
log="open:a32 open:b4 lay:a8 play:a34:a32:webmother feed:a27:a32 play:a15:a8 play:a21:a8 play:a4:a32 feed:a28:a32 end feed:b22:b4 lay:b34 lay:b39 lay:b38 play:b24:b34 feed:b15:b4 grow:b4:jack lay:b18 play:b29:a32 attack:b4:0 promote:a8 promote:b39 play:a24:a32 lay:a9 step:a8:a32 feed:a14:a32 play:a11:b38 attack:a32:0 promote:b18 feed:b30:b18 grow:b18:jack lay:b9 lay:b33 attack:b18:0 promote:b39 feed:b38:a32 grow:a32:carrion lay:a3 play:a33:b39:chainhound attack:a32:0 promote:b9 feed:b39:b9 grow:b9:jack attack:b9:0".split()
if __name__=='__main__':
    g=new_game(("fen","tent"),248889810)
    for id in log:
        a=next(a for a in PORT.legal(g,PORT.decision(g)) if a.id==id)
        print(a.id,'|',a.label)
        PORT.apply(g,a)
        if id in('play:b29:a32','attack:b4:0','play:b24:b34') or a.kind=='promote': print('   ',g.last)
        if id=='attack:b4:0': break
