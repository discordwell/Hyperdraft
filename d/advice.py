"""What the hard bot would do in the person's place, as an id of the hand's moves: for playing whole matches through the page."""
import json, random
from src.table import match as M
from src.ai.draft.player import Player
from src.ai.draft.port import HAND
from src.engine import draft_core as D
ALL, MIND = {}, {}
_init = M.Match.__init__
def init(self, match_id, *a, **k):
    _init(self, match_id, *a, **k); ALL[match_id] = self
M.Match.__init__ = init
def advice(mid):
    m = ALL.get(mid)
    if m is None: return {'no': 'match'}
    with m._hand_on:
        game = m._game; g = game.g
        me = (game.people or (0,))[0]
        if g.ask is None or g.ask.seat != me or m.setup.game != 'draft': return {'no': 'turn'}
        legal = {a.id: a for a in HAND.legal(game, HAND.decision(game)) if a.disabled_reason is None}
        want = MIND.get(mid)
        if want is None or want[0] != (g.turn, g.step, g.ask.kind, len(g.stack)):
            w = D.clone(g); w.log = None
            p = MIND.setdefault((mid, 'p'), Player(me, 'hard', random.Random(1)))
            mv = p.move(w); 
        else: mv = want[1]
        at = [a for a, _ in game.placed]
        def give(i):
            return {'move': i, 'label': legal[i].label} if i in legal else {'no': f'{i} not legal', 'legal': list(legal)[:30], 'mv': repr(mv)}
        if mv[0] == 'attack':
            MIND[mid] = ((g.turn, g.step, g.ask.kind, len(g.stack)), mv)
            for i in mv[1]:
                if i not in at: return give(f'send:{i}')
            for i in at:
                if i not in mv[1] and f'home:{i}' in legal: return give(f'home:{i}')
            return give('go:attack' if at or 'go:end' not in legal else 'go:end')
        if mv[0] == 'block':
            MIND[mid] = ((g.turn, g.step, g.ask.kind, len(g.stack)), mv)
            laid = [tuple(p) for p in game.placed]
            for b, a in mv[1]:
                if (b, a) not in laid: return give(f'guard:{b}>{a}')
            return give('go:block')
        if mv == D.PASS and g.ask.kind == 'main':
            return give('go:combat' if g.step == 'main1' and D.can_attack(g, me) and 'go:combat' in legal else 'go:end')
        i = json.dumps([*mv], separators=(',', ':'))
        i = next((k for k in legal if k.startswith('[') and json.loads(k) == json.loads(i)), i)
        return give(i)
