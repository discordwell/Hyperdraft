"""The site; a draft match of seed 990000 is a hand with a won card on their turn, 990002 a hit that ends it."""
import sys
sys.path.insert(0, '~/wt/draft')
import uvicorn
from src.table.games import draft as T
from src.engine import draft_core as D
from src.ai.draft.port import DraftGame
from src.table.game import Dealt
from tests.draft.scene import Scene
deal = T.DraftTable.deal
def scene(self, setup):
    if setup.seed not in (990000, 990002): return deal(self, setup)
    if setup.seed == 990000:
        s = Scene(hand=["Doom Blade", "Ravenous Chupacabra", "Whirler Rogue", "Looter il-Kor", "Gatekeeper of Malakir", "Swamp"], theirs=["Kor Skyfisher", "Attended Knight"], their_hand=["Whirler Rogue"], their_lands=4, colours="UB", lands=5)
        g = s.g; g.prize = (s.id("Ravenous Chupacabra"),); g.active, g.step, g.ask, g.passed = 1, "main1", None, 0; D.advance(g)
    else:
        s = Scene(mine=["Vorstclaw", "Looter il-Kor"], theirs=["Attended Knight"], their_life=1, colours="UB"); g = s.g
    people = tuple(x for x in (setup.you, setup.guest) if x is not None)
    bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(T.SEATS) if k not in people}
    return Dealt(DraftGame(g, people), T.SEATS, bots)
T.DraftTable.deal = scene
from src.server.main import socket_app
uvicorn.run(socket_app, host='127.0.0.1', port=8271, log_level='warning')
