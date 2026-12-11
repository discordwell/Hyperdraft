"""Readings of beast's simulation (sim.py, beside this file) in a pool: the fights of grown things beside a plain deck of
each route deck's own size, each rule tried the other way, the single finds, the cards that draw, and the held room.

    YARD_SLOTS=<n> python3 -B beside.py <the folder that holds sim.py> specs/<name>.json <scratch>/<name>.json

A spec names rule sets ("cfgs": the simulation's rule names set another way, card numbers changed, things resized), the
sizes ("labels": an act of sim.GROWN, or [nerve and strain times, hits times]), decks, players and fights ("ACT": an act
in order with health carried; "queue": the gate's queue of six). Deck names: "starter"; "plain" (the plain deck of
seventeen); a route of sim.ROUTES (its deck of seventeen); "plain24" and "<route>24" (the decks of twenty-four: the
plain finds twice, and the same with five finds swapped for the route's five); "+A|B|C" (the starter and those cards).
It starts YARD_SLOTS processes and no more: run it under a lease of the yard's worker lock. Seeds are the yard's dev
and confirm pools. It writes one JSON file and prints one line a deck. YARD_TARGETS as for sim.py.
"""
import sys, json, math, os, statistics, time
sys.dont_write_bytecode = True
sys.path.insert(0, sys.argv[1])
import sim
from multiprocessing import Pool

KEYS = ("DRAW_RULE", "PANIC", "HEARD", "DAYS_HELD", "POT_SPENT", "POT_PUSH", "POT_ROOM", "COUNT_STOPS", "DIN_FREE", "DIN_RATE", "TURN_CAP", "BEAST_HP",
        "HUNDRED", "VARIANT", "CALM", "MEGA_ANY", "SAFE_FREE", "ECHO_COUNT", "SQUEEZE", "BARRIER", "UNBOX", "D100", "HOLD_PRICE", "DRAW_PRICE")
DEFAULTS = {k: getattr(sim, k) for k in KEYS}
BASE_FOES = dict(sim.FOES)
BASE_CARDS = {k: dict(v) for k, v in sim.CARDS.items()}
SWAPPED = ["Surprise!", "Put Up Bars", "Duck", "Lean on It", "Found You!"]  # the five plain finds a route's five take the place of


def apply(cfg, label):
    """Set the simulation's rules for one rule set and one size."""
    for k, v in DEFAULTS.items():
        setattr(sim, k, cfg.get(k, v))
    sim.CARDS.clear()
    sim.CARDS.update({k: dict(v) for k, v in BASE_CARDS.items()})
    for name, ch in cfg.get("cards", {}).items():
        sim.CARDS[name].update(ch)
    sim.DRAWS = {n for n, c in sim.CARDS.items() if c.get("draw")} | {"Head Count"}
    sim.QUIET_BLOCK = {n for n, c in sim.CARDS.items() if c.get("block") and c["noise"] == 0}
    k, hk = sim.GROWN[label] if isinstance(label, str) else label
    sim.GROW = (k, hk)
    foes = dict(BASE_FOES)
    for n, ch in cfg.get("foes", {}).items():
        d = foes[n]
        foes[n] = sim.FoeDef(d.kind, ch.get("nerve", d.nerve), ch.get("strain", d.strain), d.cls, d.intents)
    sr = cfg.get("strain_ratio", 1.0)
    for n, d in foes.items():
        sim.FOES[n] = sim.FoeDef(d.kind, round(d.nerve * k), round(d.strain * k * sr), d.cls, tuple((math.ceil(h * hk), t) for h, t in d.intents))


def deckOf(name):
    st = sim.STARTER
    if name == "starter":
        return list(st)
    if name == "plain":
        return st + sim.PLAIN7
    if name == "plain24":
        return st + sim.PLAIN7 * 2
    if name in sim.ROUTES:
        r = sim.ROUTES[name]
        return st + r["scalers"] + r["partners"]
    if name.endswith("24") and name[:-2] in sim.ROUTES:
        r = sim.ROUTES[name[:-2]]
        left = sim.PLAIN7 * 2
        for c in SWAPPED:
            left.remove(c)
        return st + r["scalers"] + r["partners"][:2] + left
    if name.startswith("+"):
        return st + name[1:].split("|")
    raise SystemExit(f"no deck {name}")


FIELDS = ("won", "hp_lost", "turns", "bursts", "turns_held_back", "turns_played", "holds", "shuts", "hundred_locks", "locks_past_bars", "haul", "hand_max", "played", "rattle_days", "stalled")


def job(t):
    cfgName, cfg, label, deckName, player, fname, seeds = t
    apply(cfg, label)
    deck = deckOf(deckName)
    rows = []
    for s in seeds:
        if fname == "ACT":
            r = sim.act(deck, player, s)
            rows.append({"won": r["won"], "cleared": r["cleared"], "hp": r["hp"]})
        else:
            r = sim.fight(deck, sim.FIGHTS[fname] if fname in sim.FIGHTS else sim.QUEUE, player, s)
            rows.append({k: r.get(k, 0) for k in FIELDS})
    return (cfgName, label if isinstance(label, str) else json.dumps(label), deckName, player, fname, rows)


def reading(fs):
    allr = [r for rows in fs.values() for r in rows]
    won = [r for r in allr if r["won"]]
    tp = sum(r["turns_played"] for r in allr)
    count = lambda names: (sum(1 for f in names for r in fs.get(f, []) if r["won"]), sum(len(fs.get(f, [])) for f in names))
    return {"fights": len(allr), "won": len(won), "win_rate": round(len(won) / len(allr), 3), "boss": count(["boss"]), "hard": count(["eyes", "monitor"]),
            "hp_lost_won": round(statistics.mean(r["hp_lost"] for r in won), 1) if won else None,
            "turns_won": round(statistics.mean(r["turns"] for r in won), 1) if won else None, "turns_most": max(r["turns"] for r in allr),
            "bursts": sum(r["bursts"] for r in allr), "held_back_share": round(sum(r["turns_held_back"] for r in allr) / tp, 2) if tp else None,
            "hold_share": round(sum(r["holds"] for r in allr) / max(1, sum(r["holds"] + r["shuts"] for r in allr)), 2),
            "fights_locked": sum(1 for r in allr if r["hundred_locks"]), "locks_past_bars": sum(1 for r in allr if r["locks_past_bars"]),
            "haul": round(statistics.mean(r["haul"] for r in allr), 2), "stalled": sum(r["stalled"] for r in allr),
            "hand_most": max(r["hand_max"] for r in allr), "plays_a_turn": round(sum(r["played"] for r in allr) / tp, 1) if tp else None}


def main():
    spec = json.load(open(sys.argv[2]))
    pool = os.environ.get("BESIDE_POOL", spec.get("pool", "dev"))
    seeds = sim.seedsOf(pool, spec["seeds"])
    tasks = []
    for cn, cfg in spec["cfgs"].items():
        for label in cfg.get("labels", spec.get("labels", ["act 1"])):
            for dn in cfg.get("decks", spec.get("decks", [])):
                for p in cfg.get("players", spec.get("players", ["search"])):
                    for f in cfg.get("fights", spec.get("fights", list(sim.FIGHTS))):
                        tasks.append((cn, cfg, label, dn, p, f, seeds[:spec.get("acts", 20)] if f == "ACT" else seeds))
    tasks.sort(key=lambda t: (t[4] != "search", t[5] != "ACT", t[5] != "boss"))
    n = int(os.environ.get("YARD_SLOTS", "1"))
    t0 = time.time()
    agg = {}
    with Pool(n) as workers:
        for i, (cn, label, dn, p, f, rows) in enumerate(workers.imap_unordered(job, tasks)):
            agg.setdefault(cn, {}).setdefault(label, {}).setdefault(dn, {}).setdefault(p, {})[f] = rows
            if i % 50 == 0:
                print(f"  {i + 1}/{len(tasks)} {time.time() - t0:.0f}s", file=sys.stderr, flush=True)
    out = {"pool": pool, "seeds": spec["seeds"], "spec": spec, "rows": {}}
    for cn, a in agg.items():
        for label, b in a.items():
            for dn, c in b.items():
                for p, byF in c.items():
                    o = {}
                    if "ACT" in byF:
                        runs = byF["ACT"]
                        o["act"] = {"cleared": sum(1 for r in runs if r["won"]), "of": len(runs), "fights_cleared": round(statistics.mean(r["cleared"] for r in runs), 2),
                                    "hp_left": round(statistics.mean(r["hp"] for r in runs), 1)}
                    fs = {f: rows for f, rows in byF.items() if f not in ("ACT", "queue")}
                    if fs:
                        o.update(reading(fs))
                        if len(fs) <= 5:
                            o["by_fight"] = {f: reading({f: rows}) for f, rows in fs.items()}
                    if "queue" in byF:
                        o["queue"] = (sum(1 for r in byF["queue"] if r["won"]), len(byF["queue"]))
                    out["rows"].setdefault(cn, {}).setdefault(label, {}).setdefault(dn, {})[p] = o
    with open(sys.argv[3], "w") as fh:
        json.dump(out, fh, indent=1)
    for cn, a in out["rows"].items():
        for label, b in a.items():
            for dn, c in b.items():
                for p, o in c.items():
                    bits = []
                    if "act" in o:
                        bits.append(f"acts {o['act']['cleared']}/{o['act']['of']}, fights {o['act']['fights_cleared']}, health left {o['act']['hp_left']}")
                    if "won" in o:
                        bits.append(f"won {o['won']}/{o['fights']} ({o['win_rate'] * 100:.1f}%), bosses {o['boss'][0]}/{o['boss'][1]}, hard {o['hard'][0]}/{o['hard'][1]}, health lost {o['hp_lost_won']}, "
                                    f"turns {o['turns_won']} (most {o['turns_most']}), bursts {o['bursts']}, kept back {o['held_back_share']}, held {o['hold_share']}, locked {o['fights_locked']} "
                                    f"(past the bars {o['locks_past_bars']}), haul {o['haul']}, plays a turn {o['plays_a_turn']}, hand at most {o['hand_most']}")
                    if "queue" in o:
                        bits.append(f"queue {o['queue'][0]}/{o['queue'][1]}")
                    print(f"{cn} | {label} | {dn} | {p} | " + "; ".join(bits))
    print(f"done in {time.time() - t0:.0f}s", file=sys.stderr)


if __name__ == "__main__":
    main()
