"""duel.py SNAP OUT.jsonl A B [--n 432] [--procs 4] [--seed 1] [--secs 1500] [--decks x,y]
Bot A against bot B, each deal played twice with the bots' seats changed over, all ordered pairs of decks alike (or --cross: no mirrors).
A bot: new | was | regular, and any of its Effort: new:plans=0  new:parts=e  was:deals=40"""
import argparse, json, multiprocessing as mp, os, random, sys, time
q = argparse.ArgumentParser(); q.add_argument("snap"); q.add_argument("out"); q.add_argument("a"); q.add_argument("b")
for k, v in dict(n=432, procs=4, seed=1, secs=1500., decks="").items(): q.add_argument("--" + k, type=type(v), default=v)
o = q.parse_args()
sys.path.insert(0, os.path.expanduser("~/lab/pk-even/snap/") + o.snap)
from collections import Counter
from dataclasses import replace
from src.engine import pokemon_core as C
from src.cards.pokemon.printed import cards as K, decks as D
from src.ai.pokemon import bot as B, bot_was as W, port as P
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.value import Value
POLICY, VALUE = Policy(), Value()
assert C.__file__.endswith(".so"), "not compiled"
def mind(name, seat, seed):
    kind, _, rest = name.partition(":"); M = W if kind == "was" else B; e = M.EFFORTS["regular" if kind == "regular" else "hard"]
    for x in filter(None, rest.split(",")):
        k, v = x.split("="); e = replace(e, **{k: type(getattr(e, k))(v)})
    return M.Bot(P.SEATS[seat], "regular" if kind == "regular" else "hard", random.Random(seed), e, POLICY, VALUE)
def play(j):
    seed, a, b, swap = j
    try:
        cards, piles = K.dealt_cards((a, b), seed); g = C.new_game(cards, piles, seed)
        names = (o.b, o.a) if swap else (o.a, o.b); ms = [mind(names[i], i, seed * 2 + 1 + i) for i in (0, 1)]; t = time.process_time(); k = 0; cpu = [0., 0.]
        while (d := P.PORT.decision(g)) is not None and g.turn < 120 and k < 4000:
            i = P.SEATS.index(d.seat); k += 1; u = time.process_time(); act = ms[i].decide(g, d, P.PORT); cpu[i] += time.process_time() - u; P.PORT.apply(g, act)
        w = None if g.winner is None else int(g.winner); mine = 1 if swap else 0
        return dict(seed=seed, a=a, b=b, swap=swap, w=w, first=g.first, turn=g.turn, how=g.cause, A=.5 if w is None else float(w == mine), deck=(a, b)[mine], other=(a, b)[1 - mine], cpu=[round(cpu[mine], 2), round(cpu[1 - mine], 2)])
    except Exception:
        import traceback; return dict(seed=seed, a=a, b=b, err=traceback.format_exc()[-900:])
def jobs():
    names = [d for d in D.DECKS if not o.decks or d in o.decks.split(",")]; s = o.seed; made = 0
    while True:
        pairs = [(a, b) for a in names for b in names]; random.Random(s).shuffle(pairs)
        for a, b in pairs:
            for swap in (0, 1):
                if made >= o.n or time.time() > END: return
                made += 1; yield s, a, b, swap
            s += 1
if __name__ == "__main__":
    END = time.time() + o.secs; rows = []
    with mp.get_context("fork").Pool(o.procs, maxtasksperchild=40) as p, open(o.out, "a") as f:
        import threading; sem = threading.Semaphore(o.procs + 1)
        def feed():
            for j in jobs(): sem.acquire(); yield j
        for r in p.imap_unordered(play, feed()):
            sem.release(); f.write(json.dumps(r) + "\n"); f.flush()
            if "err" in r: print(r, flush=True)
    os.system(f"python3 {os.path.dirname(os.path.realpath(__file__))}/said.py {o.out}")
