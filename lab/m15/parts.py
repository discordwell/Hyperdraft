"""How many parts a spell or an ability has as it happens, over played matches: parts.py <bot> <rounds> <procs>"""
import os, sys, multiprocessing as mp
sys.path.insert(0, os.getcwd())
from collections import Counter
def parts(state, events, item):
    from src.ai.mtg import port as P
    aimed = set(P._target_ids(item))
    out = []
    for e in events:
        p = e.payload
        if p.get('object_id') == getattr(item, 'card_id', None) and e.type.name == 'ZONE_CHANGE': continue
        it = p.get('target') or p.get('object_id') or p.get('player')
        key = 'aimed' if it in aimed or (it in state.players and it in aimed) else (e.type.name, p.get('player') or p.get('controller'), p.get('name') if e.type.name=='CREATE_TOKEN' else None)
        if not out or out[-1] != key: out.append(key)
    return out
def one(j):
    from src.ai.mtg import registry
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import seed_for
    from src.engine import stack as S
    x, y, index, bot = j
    seed = seed_for(78, x + y, index); seen = Counter()
    match = registry.build_match(seed, x, y, *[registry.BOTS[bot](seed + k, d) for k, d in enumerate((x, y))])
    game = match.game; PORT.start(game)
    real = game.stack.resolve_top
    def top():
        item = game.stack.items[-1]; name = game.state.objects[getattr(item, 'card_id', None) or item.source_id].name
        out = real(); ps = parts(game.state, out, item)
        seen[(name, item.type.name, len(ps), tuple(k if isinstance(k, str) else k[0] for k in ps))] += 1
        return out
    game.stack.resolve_top = top
    n = 0
    try:
        while (d := PORT.decision(game)) is not None and game.state.turn_number < 40 and n < 2500:
            n += 1
            PORT.apply(game, match.bots[d.seat].decide(game, d, PORT))
    except Exception as e: seen[('ERR', repr(e)[:200], 0, ())] += 1
    return seen
if __name__ == '__main__':
    from src.ai.mtg import registry
    bot, rounds, procs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    print(list(registry.BOTS))
    jobs = [(x, y, i, bot) for i in range(rounds) for x, y in registry.pairings()]
    all = Counter()
    with mp.Pool(procs) as pool:
        for c in pool.imap_unordered(one, jobs): all += c
    for k, v in sorted(all.items(), key=lambda kv: (-kv[0][2], kv[0])):
        if k[2] > 1 or k[0] == 'ERR': print(v, k)
