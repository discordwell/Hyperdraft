"""duel.py SEA A [B] [--seconds 60] [--procs 4] [--seed 1] [--same] [--decks a,b] [--out F]
SEA: snapshot whose core and cards are used. A, B: SNAP:effort fields, e.g. base:beam=8,ends=12,worlds=3,steps=10 ; base:hard ; base:regular ; base:hard,worlds=6
With one bot it plays itself over all pairings (a table). Two bots: each deal from both seats."""
import sys, os, time, json, random, collections, importlib.util, argparse, multiprocessing as mp
from math import sqrt
ap = argparse.ArgumentParser(); ap.add_argument("sea"); ap.add_argument("a"); ap.add_argument("b", nargs="?")
ap.add_argument("--seconds", type=float, default=60); ap.add_argument("--procs", type=int, default=4); ap.add_argument("--seed", type=int, default=1)
ap.add_argument("--same", action="store_true"); ap.add_argument("--decks", default=""); ap.add_argument("--out"); ap.add_argument("--cards", action="store_true"); ap.add_argument("--pair", default="")
ask = ap.parse_args()
TREE = ask.sea.startswith("t/")
sys.path.insert(0, f"/tmp/depthsbal/{ask.sea}" if TREE else f"/tmp/depthsbal/s/{ask.sea}")
import importlib
import src.engine.depths_core as C
from src.cards.depths.fleets import FLEETS
HARD = dict(beam=8, ends=12, worlds=3, steps=10); REG = dict(beam=2, ends=2, worlds=1, steps=6)
def load(spec):
    snap, _, rest = spec.partition(":")
    if TREE:
        snap, _, file = snap.partition("@"); m = importlib.import_module(f"src.ai.d_{snap}.think")
        if file: m.JUDGE = importlib.import_module(f"src.ai.d_{snap}.judge").Judge(json.load(open("/tmp/depthsbal/" + file)))
        return m, effort(m, rest)
    name = "think_" + snap.replace("-", "_").replace("/", "_")
    if name not in sys.modules:
        jf = f"/tmp/depthsbal/s/{snap}/src/ai/depths/judge.py"
        if os.path.exists(jf):
            js = importlib.util.spec_from_file_location("judge_" + name, jf); jm = importlib.util.module_from_spec(js); sys.modules["src.ai.depths.judge"] = jm; sys.modules["judge_" + name] = jm; js.loader.exec_module(jm)
        s = importlib.util.spec_from_file_location(name, f"/tmp/depthsbal/s/{snap}/src/ai/depths/think.py"); m = importlib.util.module_from_spec(s); sys.modules[name] = m; s.loader.exec_module(m)
    m = sys.modules[name]; return m, effort(m, rest)
def effort(m, rest):
    e = {}
    for x in filter(None, rest.split(",")):
        if x in ("hard", "regular"): e.update(vars(m).get("LEVEL_FIELDS", {}).get(x) or (HARD if x == "hard" else REG))
        else: k, v = x.split("="); e[k] = type(getattr(m.Effort(1, 1, 1, 1), k))(float(v))
    return m.Effort(**e)
def play(decks, seed, bots):
    s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed); ts = [m.Thinker(i, e, random.Random(seed * 2 + i)) for i, (m, e) in enumerate(bots)]
    queue = []; spent = [0.0, 0.0]; asked = [0, 0]; worst = [0.0, 0.0]; used = [collections.Counter(), collections.Counter()]; drawn = [set(), set()]
    while s.winner is None and s.turn <= 80:
        w = C.to_move(s)
        for i in (0, 1):
            for h in s.sides[i].hand: drawn[i].add(h.card.name)
        t = time.time()
        if s.shot is not None: m = ts[w].answer(s); queue = []
        else:
            if not queue or queue[0] not in C.moves(s): queue = ts[w].turn(s); asked[w] += 1
            m = queue.pop(0)
            if m.kind in ("look", "fire", "play"): queue = []
        t = time.time() - t; spent[w] += t; worst[w] = max(worst[w], t)
        if m.kind in ("launch", "play"): used[w][next(h.card.name for h in s.sides[w].hand if h.id == m.source)] += 1
        C.do(s, m)
    return dict(decks=decks, seed=seed, winner=s.winner, turn=s.turn, spent=spent, asked=asked, worst=worst, used=[dict(u) for u in used], drawn=[sorted(d) for d in drawn], cause=s.cause)
def work(k):
    A = load(ask.a); B = load(ask.b) if ask.b else A; rng = random.Random(ask.seed * 1000 + k); names = ask.decks.split(",") if ask.decks else list(FLEETS); end = time.time() + ask.seconds; out = []
    pairs = [(a, b) for a in names for b in FLEETS if a == b or not ask.same] if ask.b else [(a, b) for a in names for b in names if a != b]
    if ask.pair: pairs = [tuple(ask.pair.split(",")), tuple(ask.pair.split(",")[::-1])]
    n = 0; rng.shuffle(pairs)
    while time.time() < end:
        a, b = pairs[n % len(pairs)]; n += 1; seed = rng.getrandbits(30)
        if ask.b:
            for me in (0, 1):
                r = play((a, b) if me == 0 else (b, a), seed, (A, B) if me == 0 else (B, A)); r["me"] = me; out.append(r)
        else: out.append(play((a, b), seed, (A, A)))
    return out
def share(w, n): return f"{100*w/max(1,n):.0f}% of {n} (+-{196*sqrt(max(w/max(1,n)*(1-w/max(1,n)),.05)/max(1,n)):.0f})"
if ask.out: os.makedirs(os.path.dirname(ask.out), exist_ok=True)
if __name__ == "__main__":
    with mp.get_context("fork").Pool(ask.procs) as pool: res = [r for part in pool.imap_unordered(work, range(ask.procs)) for r in part]
    if ask.out:
        with open(ask.out, "a") as f:
            for r in res: f.write(json.dumps({**r, "a": ask.a, "b": ask.b, "sea": ask.sea}) + "\n")
    done = [r for r in res if r["winner"] is not None]; turns = sorted(r["turn"] for r in res)
    head = f"{len(res)} matches, undecided {len(res)-len(done)}, first {share(sum(r['winner']==0 for r in done), len(done))}, rounds median {turns[len(turns)//2]/2:.0f} p90 {turns[int(.9*len(turns))]/2:.0f}"
    if ask.b:
        w = [r["winner"] == r["me"] for r in done]; by = collections.defaultdict(list)
        for r, x in zip(done, w): by[r["decks"][r["me"]]].append(x)
        ms = lambda i: 1000 * sum(r["spent"][r["me"] ^ i] for r in res) / max(1, sum(r["asked"][r["me"] ^ i] for r in res))
        print(f"{ask.a} v {ask.b}: {share(sum(w), len(w))} | " + " ".join(f"{k} {100*sum(v)/len(v):.0f}" for k, v in sorted(by.items())) + f" | plan {ms(0):.0f} v {ms(1):.0f} ms, worst {max(r['worst'][r['me']] for r in res):.1f} s | {head}")
    else:
        won = collections.Counter(); of = collections.Counter(); pair = collections.defaultdict(lambda: [0, 0])
        for r in done:
            x = r["decks"][r["winner"]]
            for d in r["decks"]: of[d] += 1
            won[x] += 1; k = tuple(sorted(r["decks"])); pair[k][0] += x == k[0]; pair[k][1] += 1
        print(f"{ask.sea} {ask.a}: {head}\n  " + "; ".join(f"{d} {share(won[d], of[d])}" for d in FLEETS) + "\n  " + "; ".join(f"{a}-{b} {share(*v)}" for (a, b), v in sorted(pair.items())))
        if ask.cards:
            for d in FLEETS:
                seen = collections.Counter(); use = collections.Counter(); win = collections.Counter(); g = 0
                for r in done:
                    for i in (0, 1):
                        if r["decks"][i] == d:
                            g += 1; seen.update(r["drawn"][i]); use.update(r["used"][i].keys()); win.update(c for c in r["used"][i] if r["winner"] == i)
                print("  ", d, "; ".join(f"{c.name}{'' if n > 1 else '(1)'} seen {100*seen[c.name]/g:.0f} played {100*use[c.name]/max(1,seen[c.name]):.0f} won {100*win[c.name]/max(1,use[c.name]):.0f}" for c, n in sorted(FLEETS[d].list, key=lambda x: use[x[0].name] / max(1, seen[x[0].name]))))
