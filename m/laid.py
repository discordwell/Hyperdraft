"""The table's server, and matches laid by hand: POST /api/lay {you, foe, active, at, wants, decks} -> id (scratch, for looking)."""
import asyncio, sys, uuid
sys.path.insert(0, '.')
from src.server.main import app, socket_app  # noqa
from src.server.routes import table as T
from src.table.game import Dealt, Setup
from src.table.games.mtg import MagicTable
from src.table.match import Match
from src.ai.mtg.hand import sit
from tests.table.mtg_table import Passer, lay

class Does(Passer):
    """Attacks and blocks with everything it can."""
    def decide(self, game, d, port):
        if d.kind == 'block': return max(port.legal(game, d), key=lambda a: len(a.blocks))
        if d.kind == 'attack': return max(port.legal(game, d), key=lambda a: len(a.attackers))
        return super().decide(game, d, port)

def cards(side):
    for k in ('board', 'hand', 'graveyard', 'library'):
        if k in side: side[k] = [tuple(c) if isinstance(c, list) else c for c in side[k]]
    return side

@app.post('/api/lay')
async def laid(body: dict):
    class Laid(MagicTable):
        def deal(self, setup):
            game, me, other = lay(cards(body['you']), cards(body['foe']), active=body.get('active', 'you'), at=body.get('at', 'main1'))
            sit(game, me)
            return Dealt(game, (me, other), {other: MagicTable().bot(other, body.get('decks', ['', 'mono_red_netdeck'])[1], body['bot'], 1) if body.get('bot') else (Does if body.get('all') else Passer)(body.get('wants', []))})
    decks = tuple(body.get('decks', ('golgari_midrange_netdeck', 'mono_red_netdeck')))
    m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup('mtg', decks, 0, 'hard', 1), Laid()))
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): pass
    s.save = nothing
    s.drive()
    return m.id
r = app.router.routes; r.insert(0, r.pop())
