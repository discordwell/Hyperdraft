"""gen2.py TREE OUT FIRST STEP SECONDS [LEVELS]: decks of two colours that hold every card of cube and bench about equally often, Hard with itself."""
import json, os, random, sys, time, collections
tree, out, first, step, seconds = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
sys.path.insert(0, tree); os.chdir(tree); os.makedirs(out, exist_ok=True)
from src.ai.draft.drafter import PAIRS, lands_for, whole
from src.ai.draft.player import Player
from src.cards.cube import CUBE, BENCH, colour_of
from src.engine import draft_core as D
met = collections.Counter(); end = time.time() + seconds; f = open(f"{out}/{first}.jsonl", "a"); seed = first
def deck(pair, dice, taken):
    able = [n for n in [*CUBE, *BENCH] if set(colour_of(n)) <= set(pair) and n not in taken]
    got = sorted(able, key=lambda n: met[n] * (0.4 if len(colour_of(n)) == 2 else 1) + 1.5*dice.random() + (0.5 if not D.CARDS[n].creature and not D.CARDS[n].stat else 0))[:23]
    for n in got: met[n] += 1
    return got
while time.time() < end:
    dice = random.Random(f"deck {seed}")
    pa, pb = dice.choice(PAIRS), dice.choice(PAIRS)
    A = deck(pa, dice, ()); B = deck(pb, dice, A)
    lists = [whole(d, lands_for(d, p)) for d, p in ((A, pa), (B, pb))]
    t = time.time(); g = D.new_game(lists, dice.getrandbits(31)); s = g.seed
    ps = [Player(0, "hard", dice), Player(1, "hard", dice)]; ms = []
    try:
        while g.over is None and g.turn < 60:
            g.log = []; m = ps[g.ask.seat].move(g); ms.append(m); D.apply(g, m)
        err = None
    except Exception as e:
        import traceback; err = traceback.format_exc(); print(err, flush=True)
    f.write(json.dumps({"seed": s, "draft": seed, "k": 0, "lists": lists, "pairs": [pa, pb], "moves": ms, "over": g.over, "turn": g.turn, "cause": g.cause, "life": g.life, "secs": time.time()-t, "err": err}) + "\n"); f.flush()
    seed += step
