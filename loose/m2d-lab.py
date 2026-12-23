import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import lay, Passer
from src.ai.mtg.hand import sit
from src.table.game import Dealt, Setup
from src.table.games.mtg import MagicTable
from src.table.match import Match
import json
b = json.load(open(sys.argv[1]))
class L(MagicTable):
    def deal(self, setup):
        g, me, o = lay(b['you'], b['foe'], active='foe'); sit(g, me); return Dealt(g, (me, o), {o: Passer(b['wants'])})
m = Match('a'*16, Setup('mtg', ('golgari_midrange_netdeck','mono_red_netdeck'), 0, 'hard', 1), L())
for _ in range(9):
    if m.turn_of != 'foe': break
    m.foe_step()
print([(s.kind, s.label) for s in m.steps], [x.label for x in m.legal()][:9], m.board()['stack'] if callable(getattr(m,'board',None)) else m.steps[-1].board['stack'])
class V(Passer):
    def decide(self, game, d, port):
        print([a.label for a in port.legal(game, d)][:8]); return super().decide(game, d, port)
class L2(L):
    def deal(self, setup):
        x = L.deal(self, setup); return Dealt(x.game, x.seats, {x.seats[1]: V(b['wants'])})
m = Match('a'*16, Setup('mtg', ('golgari_midrange_netdeck','mono_red_netdeck'), 0, 'hard', 1), L2()); m.foe_step()
