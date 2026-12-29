"""cloud.py GAME.py OUT.jsonl [options]: matches in which every deck, and the numbers on the cards, are drawn anew.

GAME.py is one file about one game (finance.py here is the pattern):
  DECKS    {deck: {card: copies}}              the lists as they are served
  OUT, IN  {deck: {card: copies}}              what may leave a deck and what may come, so many copies at most
  NUMBERS  {name: (card, served, other, ..)}   numbers on cards; a change counts for whoever holds the card
  play(seed, lists, numbers, first, level) -> {'w': seat that won or None, ..}     lists: ((deck, {card: copies}), (deck, ..))
A deck gets 0 to 8 cards changed, any of OUT for any of IN, so its size stays; a number is another one in a third of the matches.

  --secs 600 --procs 4 --n 0 (no end) --seed 1     --level TEXT  handed to play (how hard the bots think); kept in the row
  --pairs A+B:3,C+D    only these, the first three times as often (a deck by any word of its name); C+D+E: every pair of the three
  --plain              no draws: the served lists, or the pick (a plain table)
  --centre PICK.json   the draws are changes of this pick instead of the served lists
  --swaps 2:1,4:3,6:2  how many cards change, and how often  --flip 0.33  how often a number is another one
  --hold NAME,NAME     numbers, cards or whole decks that stay as they are (at the centre)
The order that worked for Finance (three hours, 2026-12-22):
  1. GAME.py with some 5 cards out and 4 in for each deck, both copies where a deck holds two (two copies tell four times as much a match as one), and
     about 10 numbers. A level that plays 100 to 200 matches a minute on four processes; 1,000 --plain matches of it beside the known table.
  2. The quickest level there is (Regular: 60 matches a second), 14,000 matches in 4 minutes. Its table may be another game's, but six tenths of what a
     change is worth there held for Hard as well: fit.py --like regular. Cheapest knowledge of all.
  3. The cloud at the fast level, 2,000 matches; fit.py --hold --worth; what points the wrong way for its deck leaves GAME.py; 2,500 more.
  4. fit.py --pick. Then the pick alone at Hard on fresh seeds (--plain --centre PICK.json), and fit.py --test on those rows: does what was foretold come true?
Rows of older trials count too, once written in this form: they gave the table at Hard.
A row: seed, a, b (the decks of seat 0 and 1), first, w, level, da, db (card: copies more or less than served), num (those changed)."""
import argparse, importlib.util, itertools, json, multiprocessing as mp, os, random, sys, threading, time


def game(path):
    spec = importlib.util.spec_from_file_location('game_' + os.path.basename(path)[:-3], path); m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m); return m


def named(G, word):
    hit = [d for d in G.DECKS if d == word] or [d for d in G.DECKS if word.lower() in d.lower().split()] or [d for d in G.DECKS if word.lower() in d.lower()]
    assert len(hit) == 1, f'{word}: {hit or list(G.DECKS)}'; return hit[0]


def pairs(G, text=''):
    if not text: return [(p, 1) for p in itertools.combinations(G.DECKS, 2)]
    out = {}
    for part in text.split(','):
        names, _, n = part.partition(':')
        for a, b in itertools.combinations(sorted((named(G, x) for x in names.split('+')), key=list(G.DECKS).index), 2): out[a, b] = out.get((a, b), 0) + int(n or 1)
    return list(out.items())


def reach(G, deck):                       # card -> (least, most) copies more than served
    return {c: (-G.OUT.get(deck, {}).get(c, 0), G.IN.get(deck, {}).get(c, 0)) for c in [*G.OUT.get(deck, {}), *G.IN.get(deck, {})]}


def drawn(G, deck, base, k, rng, hold=()):
    """``base`` (card: copies more or less) with k cards changed for others, a card with all the copies it may move: two copies
    of one card tell four times as much of what it is worth as one copy does."""
    d = dict(base); R = {c: r for c, r in reach(G, deck).items() if c not in hold and deck not in hold}
    outs = {c: d.get(c, 0) - lo for c, (lo, hi) in R.items() if d.get(c, 0) > lo}; ins = {c: hi - d.get(c, 0) for c, (lo, hi) in R.items() if hi > d.get(c, 0)}
    k = min(k, sum(outs.values()), sum(ins.values()))
    for slots, way in ((outs, -1), (ins, 1)):
        left = k
        for c in rng.sample(list(slots), len(slots)):
            n = min(left, slots[c]); left -= n; d[c] = d.get(c, 0) + way * n
    return {c: n for c, n in d.items() if n}


def listed(G, deck, delta):
    d = dict(G.DECKS[deck])
    for c, n in delta.items(): d[c] = d.get(c, 0) + n
    assert min(d.values()) >= 0 and sum(d.values()) == sum(G.DECKS[deck].values()), (deck, delta); return {c: n for c, n in d.items() if n}


def jobs(G, o, P, centre):
    order = [p for p, n in P for _ in range(n)]; hold = set(filter(None, o.hold.split(','))); w = {int(k): float(x) for k, _, x in (y.partition(':') for y in o.swaps.split(','))}
    for g in itertools.count():
        if g % len(order) == 0: random.Random(o.seed + g).shuffle(order)
        rng = random.Random((o.seed + g) * 7919); (a, b), way = order[g % len(order)], rng.randrange(4)
        if way & 1: a, b = b, a
        da, db = (centre['decks'].get(d, {}) for d in (a, b)); num = dict(centre['numbers'])
        if not o.plain:
            da, db = (drawn(G, d, x, rng.choices(list(w), list(w.values()))[0], rng, hold) for d, x in ((a, da), (b, db)))
            for k, (card, *vals) in G.NUMBERS.items():
                if k not in hold and rng.random() < o.flip: num[k] = rng.choice([v for v in vals if v != num.get(k, vals[0])])
        num = {k: v for k, v in num.items() if v != G.NUMBERS[k][1]}
        yield dict(seed=o.seed + g, a=a, b=b, first=way >> 1, level=o.level, da=da, db=db, num=num)


def one(r):
    try: return {**r, **G.play(r['seed'], ((r['a'], listed(G, r['a'], r['da'])), (r['b'], listed(G, r['b'], r['db']))), r['num'], r['first'], r['level'])}
    except Exception:
        import traceback; return {**r, 'err': traceback.format_exc()[-600:]}


if __name__ == '__main__':
    q = argparse.ArgumentParser(); q.add_argument('game'); q.add_argument('out')
    for k, v in dict(seed=1, secs=600., procs=4, n=0, level='', pairs='', centre='', swaps='0:1,2:2,4:3,6:2', flip=.33, hold='').items(): q.add_argument('--' + k, type=type(v), default=v)
    q.add_argument('--plain', action='store_true'); o = q.parse_args(); G = game(o.game)
    centre = json.load(open(o.centre)) if o.centre else dict(decks={}, numbers={})
    done = {json.loads(l)['seed'] for l in open(o.out)} if os.path.exists(o.out) else set()      # the same command again goes on: what is missing is played
    end, sem = time.time() + o.secs, threading.Semaphore(o.procs + 1); n = bad = 0; t0 = time.time()
    def feed():
        for k, j in enumerate(jobs(G, o, pairs(G, o.pairs), centre)):
            if j['seed'] in done and not (o.n and k >= o.n): continue
            sem.acquire()
            if time.time() > end or o.n and k >= o.n: return
            yield j
    with mp.get_context('fork').Pool(o.procs, maxtasksperchild=50) as p, open(o.out, 'a') as fo:
        for r in p.imap_unordered(one, feed()):
            sem.release(); n += 1; fo.write(json.dumps(r) + '\n'); fo.flush()
            if 'err' in r:
                bad += 1
                if bad < 4: print(r['a'], r['b'], r['da'], r['db'], r['num'], r['err'], flush=True)
    print(f'{n} matches in {time.time() - t0:.0f} s, {bad} broke')
