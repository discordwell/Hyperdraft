"""gen.py TREE OUT FIRST STEP SECONDS: drafts FIRST, FIRST+STEP, ...: four Hard drafters, their decks play each other, every move is kept."""
import json, os, random, sys, time
tree, out, first, step, seconds = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
sys.path.insert(0, tree); os.chdir(tree); os.makedirs(out, exist_ok=True)
from src.ai.draft.drafter import Drafter, best_deck, whole
from src.ai.draft.player import Player
from src.cards.cube import CUBE, colour_of
from src.engine import draft_core as D, draft_run as R
def draft(seed):
    ds = [Drafter(f"{seed} {k}") for k in range(4)]
    pod = R.Pod(R.deal_packs(seed, CUBE, colour_of), ds[1:])
    while not pod.done:
        got = ds[0].choose(pod.pack, pod.take, pod.part, pod.number)
        for n in got: ds[0].take(n)
        pod.pick(got)
    return [best_deck(p) for p in [pod.pool] + [d.pool for d in ds[1:]]]
end, n = time.time() + seconds, 0
f = open(f"{out}/{first}.jsonl", "a")
seed = first
while time.time() < end:
    decks = draft(seed)
    for k, (a, b) in enumerate([(0,1),(2,3),(0,2),(3,1),(1,2),(3,0)]):
        if time.time() > end: break
        lists = [whole(decks[i][0], decks[i][1]) for i in (a, b)]
        t = time.time(); dice = random.Random(f"{seed} {k}")
        g = D.new_game(lists, dice.getrandbits(31)); s = g.seed
        ps = [Player(0, "hard", dice), Player(1, "hard", dice)]
        ms = []
        while g.over is None and g.turn < 60:
            g.log = []
            m = ps[g.ask.seat].move(g); ms.append(m); D.apply(g, m)
        f.write(json.dumps({"seed": s, "draft": seed, "k": k, "lists": lists, "pairs": ["".join(decks[i][1]) for i in (a,b)], "moves": ms, "over": g.over, "turn": g.turn, "cause": g.cause, "life": g.life, "secs": time.time()-t}) + "\n"); f.flush()
        n += 1; print(seed, k, g.over, g.turn, round(time.time()-t, 1), flush=True)
    seed += step
