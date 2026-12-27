import sys; sys.path.insert(0,'~/wt/printed-mtg-1')
import tests.ai.mtg.test_driver as T
from src.ai.core import fork
from _pytest.monkeypatch import MonkeyPatch
s=(29,"sc64_2026_02_02_7th_ub_netdeck","jeskai_control_netdeck")
for turns in (30,):
    ga,da=T.play_run_turn(*s,turns=turns)
    mp=MonkeyPatch(); gb,db=T.play_port(*s,turns=turns,monkeypatch=mp); mp.undo()
    print([i+1 for i,(a,b) in enumerate(zip(da,db)) if a!=b])
    la=[(e.type.name,str(e.payload)[:160]) for e in ga.state.event_log]; lb=[(e.type.name,str(e.payload)[:160]) for e in gb.state.event_log]
    print(len(la),len(lb))
    ta=[a for a,_ in la]; tb=[b for b,_ in lb]
    k=next((i for i,(a,b) in enumerate(zip(ta,tb)) if a!=b),min(len(ta),len(tb)))
    print(k); print(*la[k-8:k+6],sep="\n"); print('---'); print(*lb[k-8:k+6],sep="\n")
    for g,l in ((ga,la),(gb,lb)):
        print(g.is_game_over(), [(p.life) for p in g.state.players.values()], g.state.pending_choice)
        ids={o.id:o.name for o in g.state.objects.values()}
        import re
        for a,b in l[k-60:k+5]: print('  ',a, re.sub(r"'([0-9a-f]{8})'",lambda m:"'"+ids.get(m[1],m[1])+"'",b)[:150])
