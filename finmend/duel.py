"""duel.py seconds tries : the bot that knows a single card (new) against the one that does not (old), the same deals from both seats."""
import sys, os, random, time, collections, math
sys.path.insert(0, '/tmp/finmend/snap/' + os.environ['SNAP'])
from concurrent.futures import ProcessPoolExecutor
from dataclasses import replace
from src.engine import finance_core as C
from src.ai.finance.mind import LEVELS, Mind
from src.cards.finance.floor import DECKS, deck
LEVEL = replace(LEVELS['hard'], tries=int(sys.argv[2]), nodes=160, worlds=1, ahead=3, lines=6)
MINE = os.environ.get('MINE', 'Bull Run')
EARLY = os.environ.get('EARLY', '')
SINGLE = [c for c in C.CARDS.values() if c.single]
def play(seed, decks, new):
    f = C.new_floor(seed, (deck(decks[0]), deck(decks[1])))
    for i in (0, 1):
        if EARLY and EARLY in DECKS[decks[i]]:             # both copies come early: one in the opening hand, one by the third draw
            s = f.seats[i]; every = s.hand + s.library[::-1]; ids = [c for c, _ in every]; cards = [c for _, c in every]
            two = [n for n, c in enumerate(cards) if c.name == EARLY]
            for to, n in zip((0, len(s.hand) + 2), sorted(two)):
                n = next(k for k in range(len(cards)) if cards[k].name == EARLY and k not in (0,) or (to == 0 and cards[k].name == EARLY))
                cards[to], cards[n] = cards[n], cards[to]
            every = list(zip(ids, cards)); k = len(s.hand); s.hand, s.library = every[:k], every[k:][::-1]
    minds = [Mind(i, LEVEL, random.Random(seed * 2 + i)) for i in (0, 1)]
    twice = [0, 0]
    while f.winner is None and f.turn < 100:
        me = C.to_move(f)
        for c in SINGLE: c.single = me in new and (not EARLY or c.name == EARLY)
        move = minds[me].move(f)
        if move[0] == 'play':
            card = next(c for i, c in f.seats[me].hand if i == move[1])
            twice[me] += card in SINGLE and any(p.card is card for p in f.seats[me].fixtures)
        assert C.apply(f, move) is None
    return f.winner, twice
def one(job):
    seed, foe = job
    got = []
    for seat in (0, 1):
        decks = (MINE, foe) if seat == 0 else (foe, MINE)
        if foe == MINE:
            w, t = play(seed, decks, (seat,)); got.append((w == seat, None, t[seat], t[1 - seat]))
        else:
            a, ta = play(seed, decks, (seat,)); b, tb = play(seed, decks, ()); got.append((a == seat, b == seat, ta[seat], tb[seat]))
    return foe, got
if __name__ == '__main__':
    t0 = time.time(); names = [MINE, *DECKS]; jobs = [(int(os.environ.get("SEED", 9000)) + s, names[s % len(names)]) for s in range(5000)]
    mirror, new, old, tn, to = [], [], [], 0, 0
    with ProcessPoolExecutor(int(os.environ.get('PROCS', 6))) as ex:
        for foe, got in ex.map(one, jobs):
            for a, b, x, y in got:
                tn += x; to += y
                if b is None: mirror.append(a)
                else: new.append(a); old.append(b)
            if time.time() - t0 > float(sys.argv[1]): break
        ex.shutdown(wait=False, cancel_futures=True)
    m = lambda v: f"{sum(v)/max(1,len(v)):.3f} +-{1.96*math.sqrt(.25/max(1,len(v))):.3f} of {len(v)}"
    print('mirror, new v old:', m(mirror)); print('against the other decks: new', m(new), ' old', m(old), ' differ', sum(a != b for a, b in zip(new, old)), 'new better', sum(a and not b for a, b in zip(new, old)))
    print('second copies laid: new', tn, ' old', to, round(time.time() - t0), 's')
