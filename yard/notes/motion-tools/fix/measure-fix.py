# The fix stage's numbers from capture.ts's records (probe per frame, 30 a second), one column a build. Usage, from yard/:
# python3 notes/motion-tools/fix/measure-fix.py <capture root with before/ light/ lively/>
import json, math, os, sys

root = sys.argv[1]
BUILDS = [b for b in ("before", "light", "lively") if os.path.isdir(f"{root}/{b}")]
DEG = 180 / math.pi


def load(b, scene):
    p = f"{root}/{b}/{scene}.jsonl"
    return [json.loads(l) for l in open(p)] if os.path.exists(p) else []


def fig(r, who):
    return next((f for f in r["figures"] if f["who"] == who), None)


def pressed(rows):
    return next((i for i, r in enumerate(rows) if r["label"] != "before"), 0)


def blows_on(rows, who="augie"):
    """Frames where `who` cuts into its hurt painting (a blow landing)."""
    out = []
    for i in range(1, len(rows)):
        a, b = fig(rows[i - 1], who), fig(rows[i], who)
        if a and b and b["pose"] in ("hurt", "hit") and a["pose"] not in ("hurt", "hit"):
            out.append(i)
    return out


def victim(rows, who, i, rest_x):
    """Knock (px from rest) and lean (degrees) at the most over the 6 frames from i."""
    k = max(abs(fig(rows[j], who)["x"] - rest_x) for j in range(i, min(len(rows), i + 6)) if fig(rows[j], who))
    l = max(abs(fig(rows[j], who)["skew"]) for j in range(i, min(len(rows), i + 6)) if fig(rows[j], who)) * DEG
    return k, l


def reach(rows, who, i0, i1):
    f0 = fig(rows[i0], who)
    xs = [fig(rows[j], who)["x"] for j in range(i0, i1) if fig(rows[j], who)]
    return abs(min(xs) - f0["x"]) if who != "augie" else max(xs) - f0["x"]


def still_frames(rows, who, i0, i1):
    """Frames in which a figure neither moves 0.5 px, nor leans a tenth of a degree, nor changes painting."""
    n = 0
    for j in range(i0 + 1, i1):
        a, b = fig(rows[j - 1], who), fig(rows[j], who)
        if a and b and abs(a["x"] - b["x"]) < 0.5 and abs(a["y"] - b["y"]) < 0.5 and abs(a["skew"] - b["skew"]) * DEG < 0.1 and a["pose"] == b["pose"]:
            n += 1
    return n


def row(name, fn):
    vals = []
    for b in BUILDS:
        try:
            vals.append(fn(b))
        except Exception as e:  # noqa
            vals.append(f"n/a ({e.__class__.__name__})")
    print(f"| {name} | " + " | ".join(str(v) for v in vals) + " |")


print("| | " + " | ".join(BUILDS) + " |")
print("|---|" + "---|" * len(BUILDS))


def punch_on_augie(b):
    rows = load(b, "sal-hit")
    i = blows_on(rows)[0]
    rest = fig(rows[pressed(rows)], "augie")["x"]
    k, l = victim(rows, "augie", i, rest)
    return f"{k:.0f} px, {l:.1f} deg"


row("The Goon's punch on Augie (7): knock, lean", punch_on_augie)


def goon_reach(b):
    rows = load(b, "sal-hit")
    i = blows_on(rows)[0]
    goon = next(f["who"] for f in rows[i]["figures"] if f["id"] == "goon" and f["pose"] == "attack")
    return f"{reach(rows, goon, pressed(rows), i + 3):.0f} px"


row("The Goon's reach", goon_reach)


def jab(b):
    rows = load(b, "sal-jab")
    p = pressed(rows)
    pop = next(i for i in range(p, len(rows)) if rows[i]["pops"])
    return f"{still_frames(rows, 'augie', p + 1, pop)} still frames of {pop - p - 1} before the blow"


row("Augie's Jab: standing before the punch", jab)


def jab_knock(b):
    rows = load(b, "sal-jab")
    p = pressed(rows)
    pop = next(i for i in range(p, len(rows)) if rows[i]["pops"])
    goon = next(f["who"] for f in rows[pop]["figures"] if f["pose"] == "hit")
    k, l = victim(rows, goon, pop, fig(rows[p], goon)["x"])
    return f"{k:.0f} px, {l:.1f} deg"


row("Jab on the Goon (6): knock, lean", jab_knock)


def peacoat(b):
    rows = load(b, "elite-turn")
    who = next(f["who"] for f in rows[0]["figures"] if f["id"] == "peacoat")
    i = next(j for j in range(len(rows)) if fig(rows[j], who) and fig(rows[j], who)["pose"].startswith("attack"))
    start = next(j for j in range(pressed(rows), i) if abs(fig(rows[j], who)["x"] - fig(rows[0], who)["x"]) > 1)
    return f"reach {reach(rows, who, 0, i + 2):.0f} px; wind-up {i - start} frames, {still_frames(rows, who, start, i)} still"


row("The Peacoat's swing", peacoat)


def boss(b):
    rows = load(b, "boss-blow")
    who = next(f["who"] for f in rows[0]["figures"] if f["id"] in ("ragman", "dunne", "hale"))
    i = next(j for j in range(pressed(rows), len(rows)) if fig(rows[j], who) and fig(rows[j], who)["pose"].startswith("attack") and any(f["pose"] == "hurt" for f in rows[j]["figures"]))
    f0 = fig(rows[0], who)
    start = next(j for j in range(pressed(rows), i) if abs(fig(rows[j], who)["x"] - f0["x"]) > 1 or abs(fig(rows[j], who)["y"] - f0["y"]) > 1)
    rise = max(f0["y"] - fig(rows[j], who)["y"] for j in range(start, i))
    pull = max(fig(rows[j], who)["x"] - f0["x"] for j in range(start, i))
    lean = max(abs(fig(rows[j], who)["skew"]) for j in range(start, i)) * DEG
    return f"rise {rise:.0f}, pull {pull:.0f} px, lean {lean:.1f} deg over {i - start} frames, {still_frames(rows, who, start, i)} still; reach {reach(rows, who, 0, i + 2):.0f} px; punch {max(abs(r['punch']) for r in rows[i:i + 3]):.1f} px"


row("The boss's blow (recorded fight)", boss)


def hale(b):
    rows = load(b, "hale")
    who = next(f["who"] for f in rows[0]["figures"] if f["id"] == "hale")
    d = next(j for j in range(pressed(rows), len(rows)) if "drip" in rows[j]["fx"])
    flinch = any(fig(rows[j], who)["pose"] == "hit" for j in range(d, d + 4))
    raise_frames = sum(1 for j in range(d, len(rows)) if fig(rows[j], who) and fig(rows[j], who)["pose"].startswith("attack") and not any(f["pose"] == "hurt" for f in rows[j]["figures"]))
    return f"flinch at the tick: {'yes' if flinch else 'no'}; raised {raise_frames} frames before the blow"


row("Hale: a Bleeding tick, then his blow", hale)


def cellar(b):
    rows = load(b, "cellar")
    p = next((i for i, r in enumerate(rows) if r["label"] == "end turn"), 0)
    cuts = 0
    for j in range(p + 1, len(rows)):
        a, c = fig(rows[j - 1], "augie"), fig(rows[j], "augie")
        if a and c and a["pose"] == "hurt" and c["pose"] != "hurt":
            cuts += 1
    bites = []
    for f in rows[p]["figures"]:
        if f["id"] != "sewer_rat" or f["kind"] != "fighter":
            continue
        i = next((j for j in range(p, len(rows)) if fig(rows[j], f["who"]) and fig(rows[j], f["who"])["pose"] == "attack"), None)
        if i is None:
            continue
        x0 = fig(rows[i - 6], f["who"])["x"]
        xs = [fig(rows[j], f["who"])["x"] for j in range(i, i + 3) if fig(rows[j], f["who"])]
        ys = [fig(rows[j], f["who"])["y"] for j in range(i - 3, i + 3) if fig(rows[j], f["who"])]
        bites.append(f"{x0 - min(xs):.0f}/{max(ys) - min(ys):.0f}")
    return f"Augie out of hurt {cuts} times; each rat's lunge/hop {', '.join(bites)} px"


row("The cellar's rats' turn", cellar)


def gun(b):
    rows = load(b, "gun")
    who = next(f["who"] for f in rows[0]["figures"] if f["id"] in ("torpedo", "coyle"))
    xs = [fig(r, who)["x"] for r in rows if fig(r, who)]
    return f"forward {xs[0] - min(xs):.0f} px, kick back {max(xs) - xs[0]:.0f} px"


row("The gunman's burst", gun)


def wave(b):
    rows = load(b, "wave")
    man = None
    small = 0
    last = None
    for i, r in enumerate(rows):
        a = fig(r, "augie")
        if a and a["box"]:
            man = a["box"]["h"]
        hs = [f["box"]["h"] for f in r["figures"] if f["kind"] == "fighter" and f["who"] != "augie" and f["box"] and not f["leaving"]]
        if man and hs and min(hs) < 0.6 * man:
            small += 1
        if i > 0:
            pa = {f["who"]: f["x"] for f in rows[i - 1]["figures"] if f["kind"] == "fighter"}
            pb = {f["who"]: f["x"] for f in r["figures"] if f["kind"] == "fighter"}
            if set(pa) != set(pb) or any(abs(pa[k] - pb[k]) > 0.5 for k in pa):
                last = i
    p = pressed(rows)
    return f"{small} frames under 60%; the row last moves {(rows[last]['t'] - rows[p]['t']) / 1000:.1f} s after the press, input at {(rows[-1]['t'] - rows[p]['t']) / 1000:.1f} s"


row("A wave of three walking in (the hallway)", wave)


def idle(b, scene="rest-crowd5"):
    rows = load(b, scene)
    out = []
    for f in rows[0]["figures"]:
        if f["kind"] not in ("fighter", "person") or f["box"] is None:
            continue
        tops = [fig(r, f["who"])["box"]["y"] for r in rows if fig(r, f["who"]) and fig(r, f["who"])["box"]]
        sk = [fig(r, f["who"])["skew"] for r in rows if fig(r, f["who"])]
        h = f["box"]["h"]
        out.append(f"{f['id']} {max(tops) - min(tops):.1f}/{h * (math.tan(max(sk)) - math.tan(min(sk))):.1f}")
    return "; ".join(out)


row("Idle over 6 s: head up-down / sideways px (five-enemy room)", idle)
row("Idle over 6 s (the crowd with Old Tuesday)", lambda b: idle(b, "rest-crowd"))


def in_step(b, scene):
    rows = load(b, scene)
    figs = [f["who"] for f in rows[0]["figures"] if f["kind"] in ("fighter", "person") and f["box"] is not None]
    series = {w: [fig(r, w)["box"]["y"] for r in rows if fig(r, w) and fig(r, w)["box"]] for w in figs}
    n = min(len(v) for v in series.values())
    best = (-2, None)
    for i, a in enumerate(figs):
        for c in figs[i + 1:]:
            x, y = series[a][:n], series[c][:n]
            mx, my = sum(x) / n, sum(y) / n
            sxy = sum((p - mx) * (q - my) for p, q in zip(x, y))
            sxx = sum((p - mx) ** 2 for p in x)
            syy = sum((q - my) ** 2 for q in y)
            if sxx > 0 and syy > 0 and sxy / math.sqrt(sxx * syy) > best[0]:
                best = (sxy / math.sqrt(sxx * syy), f"{a}-{c}")
    return f"{best[0]:.2f} ({best[1]})"


row("Most alike two heads over the 6 s (the five-enemy room)", lambda b: in_step(b, "rest-crowd5"))
row("Most alike two heads over the 6 s (the crowd)", lambda b: in_step(b, "rest-crowd"))
