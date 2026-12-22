import sys, os
sys.path.insert(0, os.environ.get("TREE", "~/wt/printed-mtg-2"))
import pytest
from tests.ai.mtg import test_driver as t
ga, da = t.play_run_turn(59, "jeskai_control_netdeck", "golgari_midrange_netdeck")
mp = pytest.MonkeyPatch()
gb, db = t.play_port(59, "jeskai_control_netdeck", "golgari_midrange_netdeck", monkeypatch=mp)
ea, eb = ga.state.event_log, gb.state.event_log
def nm(g,v):
    if isinstance(v,(list,tuple)): return [nm(g,x) for x in v]
    if isinstance(v,str) and v in g.state.objects: return g.state.objects[v].name
    if isinstance(v,str) and v in g.state.players: return 'P%d'%list(g.state.players).index(v)
    if isinstance(v,str) and re.search('[0-9a-f]{8}',v): return re.sub('[0-9a-f]{8}',lambda m: str(nm(g,m[0])) if m[0] in g.state.players or m[0] in g.state.objects else 'ID', v)
    return v
import re
def w(g, e):
    p = {k: nm(g,v) for k, v in e.payload.items() if not callable(v) and 'id' not in k or k=='object_id'}
    s = g.state.objects.get(e.source)
    return f"{e.type.name} {s.name if s else e.source} {str(p)[:200]}"
for i, (a, b) in enumerate(zip(ea, eb)):
    if a.type != b.type or w(ga, a) != w(gb, b):
        for j in range(max(0, i-12), i+6): print(j, "A", w(ga, ea[j]), "\n     B", w(gb, eb[j]))
        break
