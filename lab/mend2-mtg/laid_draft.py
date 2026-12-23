"""The table's server with draft matches laid by hand: POST /api/lay {scene words of tests.draft.scene.Scene} -> id."""
import asyncio, sys, uuid
sys.path.insert(0, '.')
from src.server.main import app, socket_app  # noqa
from src.server.routes import table as T
from src.table.game import Dealt, Setup
from src.table.games import draft as G
from src.table.match import Match
from src.ai.draft.port import DraftGame
from tests.draft.scene import Scene

@app.post('/api/lay')
async def laid(body: dict):
    class Laid(G.DraftTable):
        def deal(self, setup):
            s = Scene(**body['scene'])
            people = tuple(x for x in (setup.you, setup.guest) if x is not None)
            bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(G.SEATS) if k not in people}
            return Dealt(DraftGame(s.g, people), G.SEATS, bots)
    decks = tuple(sorted(G.DECKS))[:2]
    m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup('draft', decks, 0, 'regular', 1), Laid()))
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id
