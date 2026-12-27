"""sw.py SNAP LEVEL N DECK VARIANT..: DECK with single cards changed against the five others, N matches each, the same seeds for every variant.
VARIANT: "" (as served) or "-Arven,+Iono" (one of each; "-Goldeen*2,+Grookey,+Thwackey"). FOE=x,y: only these. SEED=..  PROCS=4  OUT=file.jsonl
LEVEL: p (the policy alone), t (10 deals, a turn ahead), or any of cloud.py's (hard)"""
import os, sys, re, json, math, time, multiprocessing as mp
os.environ["SNAP"] = "../../pk-even/snap/" + sys.argv[1]; sys.path.insert(0, os.path.expanduser("$LEAD/reports/even"))
import pokemon as G
LEVELS = {"p": "hard:deals=0,win=0,safe=0,plans=0", "t": "hard:deals=10,ahead=1,win=300,safe=0,plans=0,last=0"}
def changed(name, text):
    d = dict(G.DECKS[name])
    for sign, card, n in re.findall(r"([-+])([^,*]+)(?:\*(\d))?", text): d[card.strip()] = d.get(card.strip(), 0) + (1 if sign == "+" else -1) * int(n or 1)
    assert sum(d.values()) == 60 and min(d.values()) >= 0 and all(n <= 4 or c.endswith("Energy") for c, n in d.items()), (text, sum(d.values()), d)
    return {c: n for c, n in d.items() if n}
def one(j):
    v, foe, k = j; v0, _, his = v.partition("@"); mine = changed(deck, v0); theirs = changed(foe, his); at = k % 2; s = seed0 + k * 5 + foes.index(foe)
    pair = ((deck, mine), (foe, theirs)) if at == 0 else ((foe, theirs), (deck, mine))
    r = G.play(s, pair, {}, 0, LEVEL); return v, foe, .5 if r["w"] is None else float(r["w"] == at), r["t"]
def run(level, n, name, fo, seed, v, p):
    """One line of the table. The pool's processes are forked anew for each, so that they see what is set here."""
    global LEVEL, N, deck, foes, seed0
    LEVEL = LEVELS.get(level, level); N, deck, seed0 = int(n), name, int(seed or 1000000); foes = [d for d in G.DECKS if d != deck and (not fo or d in fo.split(","))]
    changed(deck, v.partition("@")[0]); t = time.time(); got = {f: [] for f in foes}; cpu = 0
    with mp.get_context("fork").Pool(p) as pool:
        for _, f, w, c in pool.imap_unordered(one, [(v, f, k) for k in range(N) for f in foes], chunksize=20 if level == "p" else 1): got[f].append(w); cpu += c
    m = {f: sum(x) / len(x) for f, x in got.items()}; a = sum(m.values()) / len(m); k = N * len(foes)
    print(f"{level} {deck} {100*a:5.1f} +-{98/math.sqrt(k):.1f}  " + "  ".join(f"{f[:9]} {100*m[f]:4.1f}" for f in foes) + f"   {v or 'as served'}   ({k}, {time.time()-t:.0f} s, {cpu/k:.2f} CPU)", flush=True)
if __name__ == "__main__":
    import fcntl
    p = int(os.environ.get("PROCS", 4)); todo = os.path.expanduser("~/lab/pk-even/todo"); end = time.time() + 2400
    while time.time() < end:                       # todo: LEVEL|N|DECK|FOES|SEED|VARIANT a line, taken from the top while it has any
        with open(todo, "a+") as f:
            fcntl.flock(f, fcntl.LOCK_EX); f.seek(0); L = [x for x in f.read().split("\n") if x.strip()]
            if not L: break
            f.seek(0); f.truncate(); f.write("\n".join(L[1:]) + "\n")
        try: run(*L[0].split("|"), p)
        except Exception as e: print("ERR", L[0], repr(e), flush=True)
