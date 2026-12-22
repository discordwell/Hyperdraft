"""The site with one addition for shooting pages: a draft match of seed 990000+n is dealt as scene n of /tmp/d/scenes.json."""
import json, sys
sys.path.insert(0, '~/wt/draft')
import uvicorn
from src.table.games import draft as T
from src.engine import draft_core as D
from src.ai.draft.port import DraftGame
from src.table.game import Dealt
from tests.draft.scene import Scene
deal = T.DraftTable.deal
def scene(self, setup):
    if not 990000 <= setup.seed < 990200:
        return deal(self, setup)
    spec = json.load(open('/tmp/d/scenes.json'))[str((setup.seed - 990000) // 2)]
    theirs_turn = spec.pop('their_turn', False)
    spec.pop('note', None)
    script = spec.pop('script', [])
    s = Scene(**spec); g = s.g
    for name, at in script:
        s.cast(name); s._unblocked(); s.do(('pick', s.id(at))) if g.ask.kind not in ('main',) else None
        while g.stack or g.ask.kind != 'main': D.apply(g, D.PASS)
    if theirs_turn:
        g.active, g.step, g.ask, g.passed = 1, 'main1', None, 0
        D.advance(g)
    people = tuple(x for x in (setup.you, setup.guest) if x is not None)
    game = DraftGame(g, people)
    bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(T.SEATS) if k not in people}
    return Dealt(game, T.SEATS, bots)
T.DraftTable.deal = scene
sys.path.insert(0, '/tmp/d')
import advice
from src.server.main import app, socket_app
@app.get('/api/advice/{mid}')
def _advice(mid: str):
    return advice.advice(mid)
app.router.routes.insert(0, app.router.routes.pop())
uvicorn.run(socket_app, host='127.0.0.1', port=8271, log_level='warning')
