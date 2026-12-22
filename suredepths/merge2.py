p='src/ai/depths/think.py'; s=open(p).read()
i=s.index("def may_be(card"); j=s.index("def shapes_of(sea"); k=s.index("def _assigned("); l=s.index("def is_now("); m=s.index("def redeal(")
may,shapes,now=s[i:j],s[j:k],s[l:m]
s=s[:i]+s[k:l]+s[m:]
s=s.replace("from src.engine.depths_core import Card, Boat, Held, Move, Sea, do, moves, to_move","from src.engine.depths_core import Boat, Card, Held, Move, Sea, do, moves, to_move")
open(p,'w').write(s)
p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
i=s.index("def _fits(card"); j=s.index("def _can_guard(card")
s=s[:i]+s[j:]
s=s.replace("_fits(","may_be(")
r('''        shapes = [b for b in seen.boats.values() if b.side != self.me and not b.known]
''','''        shapes = shapes_of(seen, 1 - self.me)
''')
r('''            boat = world.boats[id_]
            boat.card = card
            boat.extra = (sea.turn - boat.since + 1) // 2 if "secret" in card.keys and card.kind == BOAT else 0
''','''            is_now(world.boats[id_], card, sea.turn)
''')
r('''def _likeness(sea''',may+shapes+now+'''def _likeness(sea''')
open(p,'w').write(s)
