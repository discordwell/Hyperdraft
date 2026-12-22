"""One thread lists the moves (what GET /api/table/{id} does, without the lock), another moves/previews/undoes (POST, under the lock)."""
import os, sys, threading, random, time, json, collections, logging, traceback
sys.path.insert(0, os.getcwd())
logging.disable(logging.CRITICAL)
from src.table.match import Match, Stale
from tests.table.test_match import begin, enabled
DECKS=[('golgari_midrange_netdeck','simic_ouroboroid_netdeck'),('simic_ouroboroid_netdeck','mono_red_netdeck'),('sc32_2026_02_03_1st_mono_green_landfall_netdeck','jeskai_control_netdeck'),('azorius_simulacrum_netdeck','golgari_midrange_netdeck')]
game, seeds, moves, readers = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
import src.table.match as TM
_f, _fs = TM.fork, TM.fork_for_seat
def fork(g):
    c=_f(g); out["forks"]+=1
    if getattr(getattr(c,'state',None),'known',None) is not None: out["forks with kept answers"]+=1
    return c
def ffs(*a):
    c=_fs(*a); out["deals"]+=1
    if getattr(getattr(c,'state',None),'known',None) is not None: out["deals with kept answers"]+=1
    return c
TM.fork, TM.fork_for_seat = fork, ffs
out = collections.Counter(); samples = {}
def note(k, v):
    out[k]+=1; samples.setdefault(k, v)
for seed in range(seeds):
    m = Match('0'*16, __import__('src.table.game',fromlist=['x']).Setup(game, DECKS[seed%len(DECKS)], 0, 'regular', seed)); m.bots={p: __import__('tests.table.test_match',fromlist=['x'])._Random(seed) for p in m.bots}; rng = random.Random(seed); stop = threading.Event()
    def read():
        while not stop.is_set():
            try: m.legal()
            except Exception as e: note("reader raised "+type(e).__name__, traceback.format_exc()[-600:])
            time.sleep(0.002)
    ts=[threading.Thread(target=read, daemon=True) for _ in range(readers)]
    [t.start() for t in ts]
    n=0
    try:
        for _ in range(moves):
            while m.foe_step(): pass
            if m.ended is not None: break
            e = enabled(m)
            mv = rng.choice(e)
            try:
                p = m.preview(mv.id)
                if not p["ok"]: note("preview refused", f"seed {seed} after {n}: {mv.label}: {p}")
                r = m.act(mv.id)
                if r: note("move refused", f"seed {seed} after {n}: {mv.label}: {r}")
                elif p.get("sure") and m.steps[-1].board != p["board"]: note("sure preview wrong", f"seed {seed} after {n}: {mv.label}")
                n+=1
                if m.undo_refusal is None and rng.random()<.3: m.undo(); out["undone"]+=1
                k = getattr(getattr(m.game,'state',None),'known',None)
                if k is not None:
                    time.sleep(0.05)
                    k2 = m.game.state.known
                    if k2 is k: note("stuck known", f"seed {seed} after {n}: {len(k)} answers kept")
            except Stale as e: note("Stale", f"seed {seed} after {n}: {e}")
    except Exception as e: note("mover raised "+type(e).__name__, f"seed {seed} after {n}: "+traceback.format_exc()[-1200:])
    stop.set(); [t.join() for t in ts]
    out["moves"]+=n; out["faults"]+=len(m.faults)
    if m.faults: samples.setdefault("fault", m.faults[0])
    try:
        again = Match.replay(m.id, m.setup, m.log)
        a, b = m.board(), again.board()
        if a != b: note("replay differs", f"seed {seed}: " + str([k for k in a if a[k]!=b.get(k)]))
    except Exception as e: note("replay failed "+type(e).__name__, f"seed {seed}: {e}")
print(game, dict(out)); [print("  *", k, "->", v) for k,v in samples.items()]
