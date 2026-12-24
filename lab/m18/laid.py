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

KEPT = {}
def reach(seed, decks, n):
    import os, json
    from src.ai.mtg import registry as R, port as P
    os.makedirs('~/lab/m18/logs', exist_ok=True); f = f'~/lab/m18/logs/{seed}.json'
    known = json.load(open(f)) if os.path.exists(f) else []
    m = R.build_match(seed, *decks, R.BOTS['regular'](1, decks[0]), R.BOTS['regular'](2, decks[1])); g = m.game
    P.PORT.start(g); made = []
    for i in range(n):
        d = P.PORT.decision(g)
        a = next((x for x in P.PORT.legal(g, d) if x.id == known[i]), None) if i < len(known) else None
        if a is None: known = known[:i]; a = m.bots[d.seat].decide(g, d, P.PORT)
        made.append(a.id); P.PORT.apply(g, a)
    if len(made) > len(known): json.dump(made, open(f, 'w'))
    return g

@app.post('/api/full')
async def full(body: dict):
    """The match of full.py `seed`, as it stands after `n` decisions; `flip`: from the other side."""
    import random
    from src.ai.mtg import registry as R, port as P
    decks = tuple(random.Random(body['seed']).sample(sorted(R._decks()), 2)); me = 1 if body.get('flip') else 0
    class Full(MagicTable):
        def deal(self, setup):
            from src.ai.core.fork import fork
            key = (body['seed'], body['n'])
            if key not in KEPT: KEPT[key] = reach(body['seed'], decks, body['n'])
            g = fork(KEPT[key]); seats = list(g.state.players)
            sit(g, seats[me])
            return Dealt(g, (seats[me], seats[1 - me]), {seats[1 - me]: MagicTable().bot(seats[1 - me], decks[1 - me], 'regular', 1)})
    try: m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup('mtg', (decks[me], decks[1 - me]), 0, 'regular', 1), Full()))
    except Exception as e: return {'error': repr(e)}
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id
r = app.router.routes; r.insert(0, r.pop())

@app.post('/api/at')
async def at_(body: dict):
    sys.path.insert(0, '~/lab/m18')
    from at import match
    m, log = await asyncio.to_thread(match, body['path'], body['n'])
    m.id = uuid.uuid4().hex[:16]
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return {'id': m.id, 'next': log[body['n']:body['n'] + 6]}
r = app.router.routes; r.insert(0, r.pop())


@app.post('/api/draft')
async def draft_(body: dict):
    from src.ai.draft.port import SEATS, DraftGame
    from src.table.games.draft import DraftTable
    from tests.draft.scene import Scene
    class Laid(DraftTable):
        def deal(self, setup):
            game = DraftGame(Scene(**body['scene']).g, (0,))
            return Dealt(game, SEATS, {SEATS[1]: self.bot(SEATS[1], setup.decks[1], 'regular', 1)})
    m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup('draft', tuple(body.get('decks', ('WG', 'UR'))), 0, 'regular', 1), Laid()))
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id
r = app.router.routes; r.insert(0, r.pop())
