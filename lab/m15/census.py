"""What is still laid on a card after it has left the battlefield, over played matches: census.py <bot> <rounds> <procs> <out>"""
import os, sys, json, multiprocessing as mp, time
sys.path.insert(0, os.getcwd())
from collections import Counter
def look(game, seen, first, where):
    from src.engine.types import ZoneType, ObjectState
    from src.engine.queries import get_power, get_toughness, get_types, get_colors, get_subtypes, get_supertypes
    st = game.state
    blank = ObjectState().__dict__
    byid = {}
    for i in st.interceptors.values(): byid.setdefault(i.source, []).append(i)
    for o in st.objects.values():
        if o.zone in (ZoneType.BATTLEFIELD, ZoneType.STACK) or o.card_def is None or o.state.is_token: 
            if o.zone == ZoneType.BATTLEFIELD and o.id in first and first[o.id] != 'bf':
                # comes in anew: what stands on it at once
                zone, first[o.id] = first[o.id], 'bf'
                for k, v in o.state.__dict__.items():
                    if v and v != blank.get(k) and k not in ('summoning_sickness', 'tapped', 'activated_abilities', 'foil', '_controlled_since'): seen[('again', zone, o.name, 'state.' + k, str(v)[:50])] += 1
                mine = [i for i in byid.get(o.id, ()) if i.id not in o.interceptor_ids]
                for i in mine: seen[('again', zone, o.name, 'laid', f"{i.duration} {getattr(i.filter, '__qualname__', '')}")] += 1
            continue
        if first.get(o.id) != 'bf' and not getattr(o, '_was', None) and o.id not in where: continue
        c, d = o.characteristics, o.card_def.characteristics
        z = o.zone.name
        first[o.id] = z
        def bad(what, v): 
            key = (o.id, o.entered_zone_at, what)
            if key not in where.setdefault('done', set()): where['done'].add(key); seen[(z, o.name, what, str(v)[:60])] += 1
        for k, v in o.state.__dict__.items():
            if v and v != blank.get(k) and k not in ('foil', 'summoning_sickness', '_controlled_since'): bad('state.' + k, '' if k in ('activated_abilities',) else v)
        if get_types(o, st) != set(d.types): bad('types', get_types(o, st))
        if get_subtypes(o, st) != set(d.subtypes): bad('subtypes', '')
        if get_colors(o, st) != set(d.colors): bad('colors', get_colors(o, st))
        if d.power is not None and (get_power(o, st), get_toughness(o, st)) != (d.power, d.toughness): bad('size', (get_power(o, st), get_toughness(o, st)))
        if d.power is None and get_power(o, st): bad('size', get_power(o, st))
        if [a.get('keyword') for a in c.abilities] != [a.get('keyword') for a in d.abilities]: bad('abilities', [a.get('keyword') for a in c.abilities])
        if c.power != d.power or c.toughness != d.toughness or c.mana_cost != d.mana_cost or set(c.types) != set(d.types) or set(c.subtypes) != set(d.subtypes): bad('printed', (c.power, c.toughness, c.mana_cost))
        if o.controller != o.owner: bad('controller', '')
        if o.name != o.card_def.name: bad('name', o.name)
        for i in byid.get(o.id, ()):
            if i.id not in o.interceptor_ids: bad('laid', f"{i.duration} {getattr(i.filter, '__qualname__', '')}")
def one(j):
    from src.ai.mtg import registry
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import seed_for
    from src.engine.types import ZoneType
    x, y, index, bot = j
    seed = seed_for(77, x + y, index)
    match = registry.build_match(seed, x, y, *[registry.BOTS[bot](seed + k, d) for k, d in enumerate((x, y))])
    game = match.game; PORT.start(game)
    seen, first, where = Counter(), {}, {}
    n = 0
    try:
        while (d := PORT.decision(game)) is not None and game.state.turn_number < 40 and n < 3000:
            n += 1
            for i in game.state.zones['battlefield'].objects:
                if first.get(i) != 'bf': 
                    if i not in first: first[i] = 'bf'
                where[i] = 1
            a = match.bots[d.seat].decide(game, d, PORT)
            if not PORT.apply(game, a).ok: break
            look(game, seen, first, where)
    except Exception as e:
        seen[('ERROR', repr(e)[:200])] += 1
    return [[list(k), v] for k, v in seen.items()], n
if __name__ == '__main__':
    bot, rounds, procs, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    from src.ai.mtg import registry
    jobs = [(x, y, i, bot) for i in range(rounds) for x, y in registry.pairings()]
    total, moves, t = Counter(), 0, time.time()
    with mp.Pool(procs) as pool:
        for rows, n in pool.imap_unordered(one, jobs):
            moves += n
            for k, v in rows: total[tuple(k)] += v
    with open(out, 'w') as f:
        for k, v in sorted(total.items(), key=lambda kv: -kv[1]): f.write(f"{v:5} {' | '.join(map(str, k))}\n")
    print(len(jobs), 'matches', moves, 'decisions', round(time.time() - t), 's', len(total), 'kinds')
