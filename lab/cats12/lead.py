"""lead.py <first seed> <matches> <out.jsonl>: Hard plays both sides; at every lead the four leads Hard likes best are tried out against Hard's own answer.
For each: what each cat the other side may hold would make of it, what came, and what Hard thinks of the lead."""
import json, random, sys, time
sys.path.insert(0, '~/wt/cats')
from src.ai.cat_house import bets, bot
from src.ai.cats import registry
from src.engine import cat_house as E
from src.cards.cats.house import DECKS
first, many, out = int(sys.argv[1]), int(sys.argv[2]), open(sys.argv[3], 'w')
names = list(DECKS)

def table(h, me, cat, place):
    """By rival: does mine win, the ends (me points, me better, foe points, foe better) with the best choices, and all wanted ones."""
    was, rows = bets._worth(h, me), []
    for rival in bets.answers(h, me):
        first_, _, _ = E.compare(h, cat, rival, place)
        best, other = (cat, rival) if first_ else (rival, cat)
        winner, ends, open_ = me if first_ else 1 - me, [], []
        for friend in bets._brought(h, me, best, other, winner):
            w = h.copy(); w.phase, w.trick.lead, w.trick.place = E.ANSWER, cat, place
            w.hand[1 - h.leader] = [rival]; w.library = [[], []]
            if friend is not None: w.library[winner].append(friend)
            E.play(w, 4 * rival)
            b, o = bets.ends(w, me); ends.append(bets._since(b, was)); open_ += [bets._since(x, was) for x in o]
        ends.sort(); rows.append([h.cats[rival].key, rival in h.hand[1 - me], bool(first_), ends[len(ends) // 2], open_])
    return rows

def hard(h, rng):
    me = E.to_move(h); moves = E.legal(h)
    if len(moves) == 1: return moves[0], {}
    f = bot.search(h, me, 5000, rng); return max(f, key=lambda m: f[m][0]), f

for seed in range(first, first + many):
    rng = random.Random(seed); a, b = rng.choice(names), rng.choice(names)
    ids = random.Random(f'{seed} ids'); d = [(DECKS[x].head, tuple(ids.sample(DECKS[x].cats, len(DECKS[x].cats)))) for x in (a, b)]
    h = E.deal(tuple(d), seed)
    while h.phase is not E.OVER:
        if h.phase == E.LEAD:
            me, rnd = h.leader, h.round
            move, f = hard(h, rng)
            top = sorted(f, key=lambda m: -f[m][0])[:4] if f else [move]
            if move not in top: top = [move] + top[:3]
            says, nxt = [], None
            for m in top:
                cat, place = m >> 2, m & 3; t = table(h, me, cat, place); was = bets._worth(h, me); g = h.copy(); E.play(g, m); first_wins = None
                while g.phase not in (E.LEAD, E.OVER) and g.round == rnd:
                    mv, _ = hard(g, rng); E.play(g, mv)
                    if first_wins is None: first_wins = g.trick.winner == me if g.trick.winner is not None else None
                came = bets._since(bets._worth(g, me), was)
                says.append(dict(cat=h.cats[cat].key, place=place, n=f[m][0] if f else 0, worth=f[m][1] / f[m][0] if f else 0, table=t, came=came))
                if m == move: nxt = g
            out.write(json.dumps(dict(seed=seed, decks=[a, b], round=rnd, me=me, held=len(h.hand[1 - me]), leads=says)) + '\n'); out.flush()
            h = nxt
        else:
            raise SystemExit('?')
    print(seed, a, b, E.score(h, 0), E.score(h, 1), flush=True)
