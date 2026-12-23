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

class Wants(Passer):
    """Does what is named ("Shock>Hired Claw": aimed at it) as soon as it can, in this order; answers no more than it must."""
    def decide(self, game, d, port):
        actions = [a for a in port.legal(game, d) if not a.disabled_reason]
        for want in self.wants[:1]:
            name, _, at = want.partition('>')
            if d.kind in ('main', 'respond'): print(want, d.kind, [a.label for a in actions if name in a.label], flush=True)
            hits = [a for a in actions if name in a.label and (a.label.endswith(at[:-1]) if at.endswith('$') else at in a.label) and d.kind in ('main', 'respond')]
            if hits:
                self.wants.remove(want)
                return hits[0]
        if d.kind not in ('main', 'respond', 'attack', 'block', 'mulligan') and len(actions) > 1:
            print(d.kind, [a.label for a in actions][:8], flush=True)
            return next((a for a in actions if not a.id.startswith(('done', 'pass', 'choose:done')) and 'othing' not in a.label), actions[0])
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
            return Dealt(game, (me, other), {other: MagicTable().bot(other, body.get('decks', ['', 'mono_red_netdeck'])[1], body['bot'], 1) if body.get('bot') else (Does if body.get('all') else Wants)(body.get('wants', []))})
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


from src.table.games import draft as G
from src.ai.draft.port import DraftGame
from tests.draft.scene import Scene

@app.post('/api/layd')
async def laidd(body: dict):
    class LaidD(G.DraftTable):
        def deal(self, setup):
            s = Scene(**body['scene'])
            people = tuple(x for x in (setup.you, setup.guest) if x is not None)
            bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(G.SEATS) if k not in people}
            if body.get('all'):
                for bot in bots.values():
                    old = bot.decide
                    def decide(game, d, port, old=old):
                        if d.kind == 'attack': return max(port.legal(game, d), key=lambda a: len(a.attackers))
                        if d.kind == 'block' and body.get('blocks'): return max(port.legal(game, d), key=lambda a: len(a.blocks))
                        return old(game, d, port)
                    bot.decide = decide
            return Dealt(DraftGame(s.g, people), G.SEATS, bots)
    decks = tuple(body.get('decks') or sorted(G.DECKS)[:2])
    m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup('draft', decks, 0, 'regular', 1), LaidD()))
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id
r = app.router.routes
for _ in range(3): r.insert(0, r.pop())

import policy
_st = {}
@app.post('/api/whole')
async def whole(body: dict):
    m = await asyncio.to_thread(lambda: Match(uuid.uuid4().hex[:16], Setup(body['game'], tuple(body['decks']), 0, body.get('level', 'regular'), body['seed'])))
    s = T._seated[m.id] = T.Seated(m, None)
    async def nothing(): s.now = s.match.now
    s.save = nothing
    s.drive()
    return m.id

@app.post('/api/advice/{mid}')
async def advice(mid: str):
    m = T._seated[mid].match
    policy.WAIT = 20 if m.setup.seed % 2 else 26
    x = await asyncio.to_thread(lambda: policy.choose(m, _st.setdefault(mid, {})))
    return {'id': x.id, 'label': x.label}

_bots = {}
@app.post('/api/bot/{mid}')
async def botsays(mid: str):
    m = T._seated[mid].match; r = m.rules
    if mid not in _bots: _bots[mid] = r.bot(m.you, m.setup.decks[m.seats.index(m.you)], 'hard', 5)
    def go():
        g = m.game.copied(); d = r.port.decision(g); a = _bots[mid].decide(g, d, r.port)
        return {'kind': d.kind, 'id': a.id, 'does': a.kind, 'label': a.label, 'attackers': list(a.attackers or ()), 'blocks': [list(b) for b in (a.blocks or ())]}
    return await asyncio.to_thread(go)

# A slow line for the pictures alone: /tmp/m7-line holds "<ms before the first byte> <kilobytes a second>"; empty or absent, as fast as it is.
import os
class Line:
    def __init__(self, app): self.app = app
    async def __call__(self, scope, receive, send):
        if scope['type'] != 'http' or not scope['path'].startswith('/api/pic/'): return await self.app(scope, receive, send)
        try: wait, rate = map(float, open('/tmp/m7-line').read().split())
        except (OSError, ValueError): return await self.app(scope, receive, send)
        await asyncio.sleep(wait / 1000)
        async def slow(m):
            if m['type'] == 'http.response.body':
                b = m.get('body', b'')
                for i in range(0, len(b), 4096):
                    await asyncio.sleep(min(4096, len(b) - i) / 1000 / rate); await send({'type': 'http.response.body', 'body': b[i:i + 4096], 'more_body': True})
                return await send({**m, 'body': b''})
            await send(m)
        await self.app(scope, receive, slow)
import socketio
socket_app = Line(socket_app)
