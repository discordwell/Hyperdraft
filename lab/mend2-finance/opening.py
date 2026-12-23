"""First turns of Finance: how many things there are to do that the bot's judge finds no worse than doing nothing.
opening.py <deals a deck and seat> <part> <parts> <out>. Both seats swap as the bot swaps; the other seat's first turn, where it comes before, is Regular's."""
import json, os, random, sys, time
sys.path.insert(0, os.getcwd())
from src.cards.finance.floor import DECKS, deck
from src.engine import finance_core as C
from src.ai.finance import search as S
from src.ai.finance.judge import JUDGE
from src.ai.finance.mind import LEVELS, Mind
N, PART, PARTS, OUT = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
WORLDS = 6
names = list(DECKS)

def opened(seed, mine, theirs, seat):
    """The table at the start of ``seat``'s first turn; ``seat`` 0 goes first."""
    decks = [deck(mine), deck(theirs)] if seat == 0 else [deck(theirs), deck(mine)]
    f = C.new_floor(seed, tuple(decks), 0)
    minds = [Mind(i, LEVELS["regular"], random.Random(seed * 2 + i)) for i in (0, 1)]
    for _ in range(400):
        who = C.to_move(f)
        if f.phase == "main" and f.active == seat and f.ask is None: return f
        if who is None: return None
        assert C.apply(f, minds[who].move(f)) is None
    raise AssertionError("no first turn")

def things(f, seat, rng):
    """(cards one can play at once, those among them no worse than nothing, cards of the hand in any line of the turn no worse than nothing, those played in its best line)"""
    hand = dict(f.seats[seat].hand)
    worlds = []
    for _ in range(WORLDS):
        w = f.copy(); S.redeal(w, seat, rng); worlds.append(w)
    idle = [S.ended(w, seat, JUDGE) for w in worlds]
    gain = {}
    for step in S.steps(f, seat):
        if step[0][0] != "play": continue
        d = []
        for w, base in zip(worlds, idle):
            g = w.copy()
            if S.take(g, step): d.append(S.ended(g, seat, JUDGE) - base)
        if d:
            n = hand[step[0][1]].name; gain[n] = max(gain.get(n, -99), sum(d) / len(d))
    lines = S.plan(worlds[0], seat, S.Level(width=6, nodes=160), JUDGE)
    best = sum(s[0][0] == "play" for s in lines[0].moves)
    worth = {line.moves: line.value + S.STEP * len(line.moves) for line in lines}
    reach = set()
    for moves, v in worth.items():
        if not moves or moves[-1][0][0] != "play" or moves[-1][0][1] not in hand: continue
        j = len(moves) - 1
        while j and moves[j - 1][0][0] == "borrow": j -= 1          # what was borrowed for it belongs to it
        if moves[:j] in worth and v >= worth[moves[:j]] and (j < len(moves) - 1 or j): reach.add(hand[moves[-1][0][1]].name)
    return gain, sorted(set(reach) | {n for n, v in gain.items() if v >= 0}), best

t = time.time(); done = 0
with open(OUT, "a") as out:
    for k in range(PART, N, PARTS):
        for d, mine in enumerate(names):
            for seat in (0, 1):
                seed = 9_000_000 + k * 12 + d * 2 + seat
                f = opened(seed, mine, names[(k + d) % len(names)], seat)
                if f is None: continue
                gain, reach, best = things(f, seat, random.Random(seed))
                out.write(json.dumps({"deck": mine, "foe": names[(k + d) % len(names)], "seat": seat, "hand": [c.name for _, c in f.seats[seat].hand], "gain": {n: round(v, 3) for n, v in gain.items()}, "reach": reach, "best": best}) + "\n"); done += 1
        out.flush()
        if k // PARTS % 50 == 0: print(k, done, round(time.time() - t, 1), flush=True)
