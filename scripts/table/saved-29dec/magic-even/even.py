#!/usr/bin/env python3
"""even.py OUT.jsonl [--pairs all|a:b,c:d] [--levels hard,regular] [--first 0] [--deals 50] [--minutes 5] [--cores 6] [--with CHANGES.json] [--as NAME]

Whole matches of Magic between two decks, our own bots on both seats, written down as they end. A deal is played twice: once each deck begins.
Goes on from what OUT holds. CHANGES.json: {deck id: {card name: copies}}, laid over the served list; the new cards take the places of the old ones in the
library, so that a deal stays the same deal but for them.
"""
import argparse, contextlib, gc, io, json, multiprocessing as mp, os, random, sys, time, traceback
from collections import Counter, defaultdict
from pathlib import Path
sys.path[:0] = [os.environ.get('LAB') or str(Path(__file__).resolve().parents[2])]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, combat
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import seed_for
    from src.ai.core.uncollected import uncollected
    from src.cards import ALL_CARDS
    from src.engine.faults import raising
    from src.engine.queries import get_power, is_creature
    from src.engine.types import CardType, EventType, ZoneType
    from src.table.ids import Counter as Ids, counted

SHORT = {'azorius': 'azorius_simulacrum_netdeck', 'red': 'mono_red_netdeck', 'landfall': 'sc32_2026_02_03_1st_mono_green_landfall_netdeck', 'golgari': 'golgari_midrange_netdeck',
         'dimir': 'sc64_2026_02_02_7th_ub_netdeck', 'izzet': 'sc32_2026_02_03_4th_izzet_lessons_netdeck', 'jeskai': 'jeskai_control_netdeck', 'simic': 'simic_ouroboroid_netdeck'}
LISTS = {}


def lists(changes):
    """Each deck as 60 names; a changed one has its new cards where the old ones stood."""
    for short, deck in SHORT.items():
        names = R.deck_list(deck)
        want, have = Counter(names), Counter(names)
        for card, n in changes.get(short, {}).items():
            assert card in ALL_CARDS, card
            want[card] = n
        new = list((want - have).elements()); out = have - want
        assert len(new) == sum(out.values()), (short, new, out)
        for i in range(len(names) - 1, -1, -1):
            if out[names[i]] > 0:
                out[names[i]] -= 1; names[i] = new.pop()
        assert not new and len(names) == 60
        LISTS[short] = names


def redraw(names, delta):
    """The list with ``delta`` ({card: copies more or fewer}) in it, the new cards where the old ones stood."""
    names, out, new = list(names), {c: -n for c, n in delta.items() if n < 0}, [c for c, n in sorted(delta.items()) for _ in range(max(0, n))]
    for i in range(len(names) - 1, -1, -1):
        if out.get(names[i], 0) > 0:
            out[names[i]] -= 1; names[i] = new.pop()
    assert not new and not any(out.values()) and len(names) == 60, delta
    return names


def drawn(plan, n):
    """The change that deal ``n`` tries: plan = {deck, swaps: most, out: {card: most}, in: {card: most}, pairs: [[out, in, most]..]}"""
    dice, delta = random.Random(f'draw {n}'), Counter()
    out = [c for c, k in plan['out'].items() for _ in range(k)]; into = [c for c, k in plan['in'].items() for _ in range(k)]
    m = dice.randint(0, plan['swaps'])
    for c in dice.sample(out, m): delta[c] -= 1
    for c in dice.sample(into, m): delta[c] += 1
    for a, b, most in plan.get('pairs', []):
        k = dice.randint(0, most); delta[a] -= k; delta[b] += k
    return {c: k for c, k in delta.items() if k}


PLAN = {}


def deal(seed, a, b, delta=None):
    game = R.Game(); seats = [game.add_player('P1'), game.add_player('P2')]
    for p, deck in zip(seats, (a, b)):
        for name in (redraw(LISTS[deck], delta) if delta and deck == PLAN['deck'] else LISTS[deck]):
            game.add_card_to_library(p.id, ALL_CARDS[name])
    game.state.rng_seed = seed
    for p in seats:
        game.shuffle_library(p.id)
    return game


def stand(game, seats):
    """Life, lands, power on the table, creatures and cards in hand, of both."""
    s = game.state; out = []
    field = [s.objects[i] for i in s.zones['battlefield'].objects]
    for p in seats:
        mine = [o for o in field if o.controller == p]; c = [o for o in mine if is_creature(o, s)]
        out.append([s.players[p].life, sum(CardType.LAND in o.characteristics.types for o in mine), sum(max(0, get_power(o, s)) for o in c), len(c), len(s.zones['hand_' + p].objects), len(s.zones['library_' + p].objects)])
    return out


def play(job):
    n, a, b, level, begins, seed = job
    t0 = time.process_time(); row = dict(n=n, a=a, b=b, level=level, begins=begins)
    try:
        with raising(), counted(Ids()), contextlib.redirect_stdout(io.StringIO()):
            if PLAN: row['delta'] = drawn(PLAN, n)
            game = deal(seed_for(seed, f'{a}|{b}', n), a, b, row.get('delta')); seats = list(game.state.players); bots = {}
            for k, s in enumerate(seats):
                bots[s] = R.BOTS[level](seed_for(seed, f'{a}|{b}|{k}', n), SHORT[(a, b)[k]])(s)
            game.mode_adapter.shuffle_turn_order = lambda order: [seats[begins], seats[1 - begins]]
            PORT.start(game); turns, last, calls, slow, kept, opening = [], None, 0, 0., [7, 7], None
            while (d := PORT.decision(game)) is not None:
                calls += 1; t = game.state.turn_number
                if t > 78 or calls > 2500:
                    break
                k = seats.index(d.seat)
                if d.kind == 'main' and t != last:
                    if last is None:
                        opening = [[game.state.objects[i].name for i in game.state.zones['hand_' + s].objects] for s in seats]
                    last = t; turns.append([t, k, *stand(game, seats)])
                begun = time.process_time(); act = bots[d.seat].decide(game, d, PORT); slow = max(slow, time.process_time() - begun)
                if act.kind == 'mulligan': kept[k] -= 1
                done = PORT.apply(game, act)
                if not done.ok:
                    raise RuntimeError(f'refused {act.id} {act.label}: {done.reason}')
            o = PORT.outcome(game); st = game.state
            row.update(w=None if o is None or o.winner is None else seats.index(o.winner), by=o and str(o.cause), turn=st.turn_number, calls=calls, slow=round(slow, 2), kept=kept, turns=turns, opening=opening, end=stand(game, seats))
            row['hand'] = [[st.objects[i].name for i in st.zones['hand_' + s].objects] for s in seats]
            cast, hurt, now = [], [defaultdict(int), defaultdict(int)], 0
            for e in st.event_log:
                if e.type == EventType.TURN_START: now += 1
                elif e.type in (EventType.CAST, EventType.SPELL_CAST):
                    obj = st.objects.get(e.payload.get('spell_id') or e.payload.get('card_id') or e.payload.get('object_id') or e.source or '')
                    who = e.controller or (obj and obj.controller)
                    if obj and who in seats: cast.append([now, seats.index(who), obj.name])
                elif e.type == EventType.DAMAGE and e.payload.get('target') in seats:
                    src = st.objects.get(e.source or e.payload.get('source') or '')
                    hurt[seats.index(e.payload['target'])][src.name if src else '?'] += e.payload.get('amount', 0)
            row.update(cast=cast, hurt=[dict(h) for h in hurt])
    except Exception:
        row['err'] = traceback.format_exc()[-1500:]
    row['s'] = round(time.process_time() - t0, 1)
    return row


def worker(todo, turn, until, out):
    os.nice(10)
    while True:
        with turn.get_lock():
            i = turn.value; turn.value += 1
        if i >= len(todo) or time.time() > until: break
        with uncollected(): out.put(play(todo[i]))
        gc.collect()
    out.put(None)


def main():
    q = argparse.ArgumentParser(); q.add_argument('out'); q.add_argument('--pairs', default='all'); q.add_argument('--levels', default='hard,regular'); q.add_argument('--first', type=int, default=0)
    q.add_argument('--deals', type=int, default=50); q.add_argument('--minutes', type=float, default=5); q.add_argument('--cores', type=int, default=6); q.add_argument('--with', dest='changes', default=''); q.add_argument('--seed', type=int, default=29); q.add_argument('--draw', default='')
    o = q.parse_args(); print('combat', 'compiled' if combat.__file__.endswith('.so') else 'PLAIN')
    if o.draw: PLAN.update(json.loads(Path(o.draw).read_text()))
    lists(json.loads(Path(o.changes).read_text()) if o.changes else {}); D = list(SHORT)
    pairs = [(a, b) for i, a in enumerate(D) for b in D[i + 1:]] if o.pairs == 'all' else [tuple(p.split(':')) for p in o.pairs.split(',')]
    pairs = [(a, b) if D.index(a) < D.index(b) else (b, a) for a, b in pairs]
    file = Path(o.out); file.parent.mkdir(parents=True, exist_ok=True)
    done = {(r['n'], r['a'], r['b'], r['level'], r['begins']) for r in map(json.loads, file.read_text().splitlines())} if file.exists() else set()
    todo = [(n, a, b, level, begins, o.seed) for n in range(o.first, o.first + o.deals) for a, b in pairs for level in o.levels.split(',') for begins in (0, 1)]
    todo = [j for j in todo if j[:5] not in done]; left = len(todo)
    ctx = mp.get_context('fork'); turn, out, until = ctx.Value('i', 0), ctx.Queue(), time.time() + 60 * o.minutes
    ws = [ctx.Process(target=worker, args=(todo, turn, until, out), daemon=True) for _ in range(o.cores)]
    for w in ws: w.start()
    ended = got = bad = 0
    with file.open('a') as f:
        while ended < len(ws):
            r = out.get()
            if r is None: ended += 1; continue
            f.write(json.dumps(r, separators=(',', ':')) + '\n'); f.flush(); got += 1; bad += 'err' in r
    print(f'{got} played, {left - got} left, {bad} broke')


if __name__ == '__main__':
    main()
