import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/worth.py',
('LIFE_SCALE, LIFE_DECAY, LIFE_LINEAR = 22.0, 7.0, 0.1','LIFE_SCALE, LIFE_DECAY, LIFE_LINEAR = 22.0, 7.0, 0.2'),
('a point of life 0.3 at 20 and 2 at 3.','a point of life 0.4 at 20 and 2 at 3.'),
('''        return 0.85 * in_hand(obj)
''','''        return WARPED * in_hand(obj)
'''),
('''            worth += 0.85 * in_hand(obj)
''','''            worth += WARPED * in_hand(obj)
'''),
('''OF_BODY = 0.5 ''','''WARPED = 0.92           # a card its warp has exiled or will, of what it is worth in hand
OF_BODY = 0.5 '''),
('''    worth = {"answer": 1.7 if armed else 0.0, "late": 1.1, "kill": 0.9}
''','''    worth = {"answer": 1.7 if armed else 0.0, "late": 1.1, "kill": 0.8}
'''),
('''    total = 0.0
    for each, size, cost, obj in sorted(ready, key=lambda r: (-r[0], r[1])):
        if size <= mana and game.mana_system.can_cast(seat, cost, for_card=obj):
            total += each
            mana -= size
    return total
''','''    total, share = 0.0, 1.0
    for each, size, cost, obj in sorted(ready, key=lambda r: (-r[0], r[1])):
        if size <= mana and game.mana_system.can_cast(seat, cost, for_card=obj):
            total += each * share
            mana -= size
            share *= 0.4        # a second answer in one turn is seldom wanted
    return total
'''))
