import sys,time,random; sys.path.insert(0,'.')
from tests.table.test_hearthstone import *
game,mine,held=before_a_trap("jaws")
for k in ("pack_mother","beast_friend","trapper"): stand(game,0,k); stand(game,1,k)
m=seated(game)
for id in (f"attack:{mine}:{game.core.sides[1].hero_id}",f"play:{held}"):
    t=time.perf_counter()
    for _ in range(5): p=m.preview(id)
    print(id,(time.perf_counter()-t)/5)
t=time.perf_counter(); m.act(f"attack:{mine}:{game.core.sides[1].hero_id}"); print("act",time.perf_counter()-t)
import json
print(json.dumps(m.steps[-1].beats)[:3000])
print(GAME.tell(GAME.board(game,"p1")))
