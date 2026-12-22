import sys; sys.path.insert(0, sys.argv[1])
from tests.table.test_yugioh_guest import at_the_table
from tests.yugioh_scene import Scene
for backs, mine_backs in ((["Mirror Force", "Dust Tornado"], ["Pot of Greed"]), (["Mirror Force", "Ring of Destruction"], []), (["Mirror Force", "Compulsory Evacuation Device"], []), (["Dimension Wall", "Waboku"], [])):
    for nn in ("backs", "my_backs"):
        try: s = Scene(mine=["Luster Dragon"], hand=["Marauding Captain"], their_backs=backs, their_deck=["Pot of Greed"], **({nn: mine_backs} if mine_backs else {})); break
        except TypeError as e: print(e)
    m, c = at_the_table(s); c.make(["attack:Luster Dragon:", "end::"])
    while m.mover != c.seat and m.ended is None:
        l = [x for x in m.legal(m.mover)]; a = next((x for x in l if backs[0] in x.label), None) or next(x for x in l if x.id == "pass::"); m.act(a.id, m.mover)
    print(backs, [(x.by, x.kind, x.label) for x in m.seen[c.seat]][-4:], c.rest, c.answered())
