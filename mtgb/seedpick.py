import sys; sys.path[:0]=['~/wt/mtg-balance','~/wt/mtg-balance/tests/ai/mtg']
import pytest, tests.ai.mtg.test_driver as T
mp=pytest.MonkeyPatch()
for seed in [69]+list(range(70,84)):
    ga,da=T.play_run_turn(seed,"jeskai_control_netdeck","golgari_midrange_netdeck"); gb,db=T.play_port(seed,"jeskai_control_netdeck","golgari_midrange_netdeck",monkeypatch=mp); mp.undo()
    ult=[g for g in (ga,gb) if any(o.name=="Ultima" and o.zone.name in("GRAVEYARD","EXILE","STACK") for o in g.state.objects.values())]
    print(seed,'same' if da==db else 'differs after turn %d'%next((i+1 for i,(a,b) in enumerate(zip(da,db)) if a!=b),0),'turns',len(da),'Ultima cast' if ult else '', flush=True)
