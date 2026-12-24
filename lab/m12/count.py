"""count.py <from> <to> : Hard paying the new way against Hard paying the old way, each deal played from both seats"""
import sys, time; sys.path.insert(0, '.')
from src.ai.mtg import registry as R
from src.ai.mtg.port import PORT
from src.engine.mana import ManaSystem
NEW = set(); K = ManaSystem._kindest_payment
def pays(self, player_id, pool, sources, cost, x_value, *, for_card=None):
    if player_id in NEW: return K(self, player_id, pool, sources, cost, x_value, for_card=for_card)
    w = self._wanted_after(player_id, sources, for_card)
    w = {id(s): w[id(s)] + 0.5 * bool(self.state.objects[s.land_id].state.activated_abilities) for s in sources}
    return self._plan_payment(player_id, pool, sources, cost, x_value, for_card=for_card, wanted=w)
ManaSystem._kindest_payment = pays
decks = sorted(R._decks()); won = lost = drawn = 0
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    a, b = decks[seed % 8], decks[(seed // 8 * 3 + seed + 1) % 8]
    for new in (0, 1):
        s = time.time(); m = R.build_match(seed, a, b, R.BOTS['hard'](seed, a), R.BOTS['hard'](seed + 1, b)); g = m.game; seats = list(g.state.players)
        NEW.clear(); NEW.add(seats[new]); PORT.start(g); n = 0
        while (d := PORT.decision(g)) is not None and g.state.turn_number < 78 and n < 1800: PORT.apply(g, m.bots[d.seat].decide(g, d, PORT)); n += 1
        over = [p for p in seats if g.state.players[p].has_lost]
        r = 'drawn' if len(over) != 1 else 'lost' if over[0] == seats[new] else 'won'
        won += r == 'won'; lost += r == 'lost'; drawn += r == 'drawn'
        print(seed, a[:18], b[:18], 'new in seat', new, r, 'turn', g.state.turn_number, round(time.time() - s), 's', flush=True)
print('NEW won', won, 'lost', lost, 'drawn', drawn, flush=True)
