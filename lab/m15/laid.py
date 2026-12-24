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
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id

@app.post('/api/mid')
async def mid(body: dict):
    import random
    from src.ai.mtg import registry as R, port as P
    from src.ai.mtg.stops import step_name
    decks = tuple(body.get('decks') or random.Random(body['seed']).sample(sorted(R._decks()), 2))
    class Mid(MagicTable):
        def deal(self, setup):
            m = R.build_match(body['seed'], decks[0], decks[1], R.BOTS['regular'](1, decks[0]), R.BOTS['regular'](2, decks[1])); g = m.game
            P.PORT.start(g); seats = list(g.state.players)
            while (d := P.PORT.decision(g)) is not None:
                if g.state.turn_number >= body['turn'] and d.seat == seats[0] and d.kind == 'main' and step_name(g) == 'main1' and g.state.active_player == seats[0]: break
                P.PORT.apply(g, m.bots[d.seat].decide(g, d, P.PORT))
            else: raise RuntimeError('over at turn %s' % g.state.turn_number)
            sit(g, seats[0])
            return Dealt(g, (seats[0], seats[1]), {seats[1]: MagicTable().bot(seats[1], decks[1], 'regular', 1)})
    try: m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup('mtg', decks, 0, 'regular', 1), Mid()))
    except RuntimeError as e: return str(e)
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id
r = app.router.routes; r.insert(0, r.pop()); r.insert(0, r.pop())

@app.post('/api/at')
async def at_(body: dict):
    sys.path.insert(0, '~/lab/m15')
    from at import match
    m, log = await asyncio.to_thread(match, body['path'], body['n'])
    m.id = uuid.uuid4().hex[:16]
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return {'id': m.id, 'next': log[body['n']:body['n'] + 6]}
r = app.router.routes; r.insert(0, r.pop())
