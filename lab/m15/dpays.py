"""A draft match in which casting something taps a creature of mine: kept for the server on 8995."""
import sys, uuid, random, json
from pathlib import Path
from src.table.game import Setup
from src.table.match import Match
from src.table import store
D = Path('/tmp/hd-table-8995')
W = {'land': 3, 'cast': 4, 'attack': .3, 'send_all': .2, 'pass': .1, 'end': .1, 'stop': 0, 'hold': 0, 'concede': 0}
for seed in range(1, 60):
    m = Match(uuid.uuid4().hex[:16], Setup('draft', ('WG', 'UB'), 0, 'regular', seed)); rng = random.Random(seed)
    for _ in range(90):
        while m.bot_to_move: m.foe_step()
        if m.ended: break
        moves = [a for a in m.legal() if not a.disabled_reason]; b = m.steps[-1].board
        if b['active'] == 'you' and b['step'] == 'main1':
            for a in moves:
                if a.kind != 'cast' or a.source not in b['you']['hand'] or a.targets or sum(x.source == a.source for x in moves) > 1: continue
                then = m.preview(a.id).get('board')
                if then and any(c in then['you']['creatures'] and then['cards'][c].get('tapped') and not b['cards'][c].get('tapped') for c in b['you']['creatures']):
                    store.save(m, D); print(json.dumps({'id': m.id, 'seed': seed, 'move': a.id, 'label': a.label, 'at': b['you']['hand'].index(a.source), 'hand': [b['cards'][h]['name'] for h in b['you']['hand']]})); sys.exit()
        a = rng.choices(moves, [W.get(x.kind, 1) for x in moves])[0]; m.act(a.id)
