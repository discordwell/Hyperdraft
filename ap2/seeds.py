import sys; sys.path.insert(0,"~/wt/printed-mtg-2")
import pytest
from tests.ai.mtg import test_driver as t
for s in (61,64,65,69):
    mp=pytest.MonkeyPatch()
    a,da=t.play_run_turn(s,"jeskai_control_netdeck","golgari_midrange_netdeck"); b,db=t.play_port(s,"jeskai_control_netdeck","golgari_midrange_netdeck",monkeypatch=mp); mp.undo()
    ult=[(o.zone.name) for o in b.state.objects.values() if o.name=="Ultima"]
    print(s, da==db, len(da), ult)
