#!/usr/bin/env python3
"""check_pool.py POOL.json [--keywords=a,b,c] [--given=ink,..] [--all] : reads a pool of cards and says where it is flat.

POOL.json is a list of {key, name, animal, kind: creature|trick|source|keepsake, rarity: starter|common|uncommon|rare|boss,
colours: [..], cost: {generic, glow, drift, heat}, power, toughness, text, upgrade, job, enables: [keys or tags],
wants: [keys or tags], builds: [names], new_rule}. Optional: `starts: [builds]` on a card a player begins that build with
(without any, the tool guesses), `upgrade_cost`, `upgrade_power`, `upgrade_toughness` where the upgrade moves them, `upgrade_scales: true` where it
changes what the card grows with in words the tool does not see (it sees "for each", "as much as", "equal to").
`upgrade` is the whole upgraded text; a line that only says the change ("costs 1 less", "+1/+1") is read too.

--keywords: words of yours that stand alone on a card (a one-word sentence and "Word 2" count without being named).
--given: tags the game itself gives every turn, which no card has to supply (her ink; `ink` is given already).
A want may be a key, a tag, a kind (creature, trick, source, keepsake) or a colour.

It prints, it judges nothing: a line under a heading is a thing to look at, and the last block counts them.
Starters are checked for near-copies, and left out of every count by rarity.
"""
import json, re, sys
from collections import Counter, defaultdict
from itertools import combinations

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opts = dict((a[2:].split("=", 1) + [""])[:2] for a in sys.argv[1:] if a.startswith("--"))
if not args:
    sys.exit(__doc__)
SHOW = 10**6 if "all" in opts else 40
# Keywords of today's pool; a short capitalised clause such as "Lurk 2" counts as one as well.
KEYWORDS = {"shoal", "through", "gulp", "rich", "tend", "shell"} | {k.strip().lower() for k in opts.get("keywords", "").split(",") if k.strip()}
GIVEN = {"ink"} | {k.strip().lower() for k in opts.get("given", "").split(",") if k.strip()}
NUM = r"(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|x)"
COLOURS = ("glow", "drift", "heat")
# How many offers of each rarity a run shows by the end of Act 1 (yard/runs/pelagic/lab/pool-seen.md, today's rewards and shops).
ACT1 = {"common": 13.1, "uncommon": 9.2, "rare": 4.8}

raw = json.load(open(args[0]))
pool = raw if isinstance(raw, list) else raw.get("cards", raw.get("pool", []))
seen_keys = Counter(c.get("key") for c in pool)


def lst(c, f):
    v = c.get(f) or []
    return [v] if isinstance(v, str) else list(v)


def tag(s):
    s = re.sub(r"[\s_]+", "-", str(s).strip().lower())
    return s[:-1] if len(s) > 3 and s.endswith("s") and not s.endswith("ss") else s


def kind(c):
    k = str(c.get("kind", "")).lower()
    return {"follower": "creature", "spell": "trick", "relic": "keepsake"}.get(k, k)


def cost(c):
    v = c.get("cost") or {}
    return v if isinstance(v, (int, float)) else sum(int(v.get(k) or 0) for k in ("generic",) + COLOURS)


def cols(c):
    v = c.get("cost") if isinstance(c.get("cost"), dict) else {}
    return sorted({k for k in COLOURS if v.get(k)} | {str(x).lower() for x in lst(c, "colours") if str(x).lower() in COLOURS})


def bare(text):
    """Words with the numbers, the reminders in brackets and the plurals taken out."""
    t = re.sub(r"\([^)]*\)", " ", str(text or "").lower())
    t = re.sub(r"\ba \d+/\d+ (?:follower|creature)\b\.?", " ", t)
    t = re.sub(rf"[+-]?{NUM}/[+-]?{NUM}", " # ", t)
    t = re.sub(rf"[+-]?\b{NUM}\b", " # ", t)
    t = re.sub(r"\b(a|an) (?=card|food|fry|bite)", " # ", t)
    t = re.sub(r"\b(card|follower|creature|kin|bite)s\b", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()


def clauses(text):
    out = []
    for s in re.split(r"[.;\n]+", bare(text)):
        s = s.strip(" ,")
        if not s:
            continue
        parts = [p.strip() for p in s.split(",")]
        out += parts if all(is_kw(p) for p in parts) else [s]
    return frozenset(out)


def is_kw(clause):
    w = [x for x in clause.replace("#", " ").split() if x]
    return len(w) <= 1 or (len(w) == 2 and w[0] in KEYWORDS and w[1] in KEYWORDS)


COUNTS = r"for each|for every|as much as|as many|equal to|number of|\btwice\b|\bdouble|per\b|each time|the whole|\ball\b"
TEXTURE = {
    "does something at a moment (when, whenever, at)": r"\bwhen(?:ever)?\b|\bat the (?:start|end)\b|\bsurvive\b|^after|\bbefore\b",
    "counts something a deck can raise": r"for each|for every|as much as|as many|equal to|number of|\btwice\b|\bdouble|whole",
    "asks a condition (if, while, unless, or more)": r"\bif\b|\bwhile\b|\bunless\b|\bor more\b|\binstead\b",
    "touches another creature of yours": r"\byour (?:other|biggest|smallest|followers|creatures|shoal|gulp)|\banother (?:of )?your|\bone of yours|\bfollowers? (?:gain|get|have)",
    "lets her choose": r"\bchoose|\byou may\b|\bany of\b|\bpick\b|\btake one\b|\bone of\b",
    "gives, moves or turns back a status": r"dazzle|grabbed|\baway\b|sting|status|\btapped\b|\btap\b|untap|poison|stun|mark",
    "takes a creature back, copies or plays again": r"\bcopy|copies|back to (?:your )?hand|return (?!eaten)|again\b|from the (?:dead|discard)",
}
STOP = set("a an the of to in on at as it its by for and or that this with from your you her she is are be up one each every into when than then turn".split())


def words(s):
    return {re.sub(r"(ing|ed|es|s)$", "", w) for w in re.findall(r"[a-z]+", bare(s)) if w not in STOP}


def head(t):
    print("\n" + t + "\n" + "-" * len(t))


def show(rows, none="none"):
    for r in rows[:SHOW]:
        print("  " + r)
    if len(rows) > SHOW:
        print(f"  ... and {len(rows) - SHOW} more (--all)")
    if not rows:
        print("  " + none)


def say(c):
    if kind(c) == "keepsake":
        return f"{c['name']} ({c.get('rarity')} keepsake)"
    pips = "".join(k[0].upper() * int((c.get("cost") or {}).get(k) or 0) for k in COLOURS) if isinstance(c.get("cost"), dict) else ""
    gen = int((c.get("cost") or {}).get("generic") or 0) if isinstance(c.get("cost"), dict) else c.get("cost")
    body = f" {c.get('power')}/{c.get('toughness')}" if kind(c) == "creature" else ""
    return f"{c['name']} ({(str(gen) if gen or not pips else '') + pips}{body})"


tot = Counter()
by = {c["key"]: c for c in pool}
play = [c for c in pool if kind(c) in ("creature", "trick")]
drafted = [c for c in play if c.get("rarity") != "starter"]
keeps = [c for c in pool if kind(c) == "keepsake"]
srcs = [c for c in pool if kind(c) == "source"]
RAR = [r for r in ("common", "uncommon", "rare", "boss") if any(c.get("rarity") == r for c in pool)]

print(f"POOL {args[0]}")
print(f"{len(drafted)} creatures and tricks to draft ({sum(kind(c) == 'creature' for c in drafted)} creatures, {sum(kind(c) == 'trick' for c in drafted)} tricks), "
      f"{sum(c.get('rarity') != 'starter' for c in srcs)} sources, {len(keeps)} keepsakes, {sum(c.get('rarity') == 'starter' for c in pool)} starters")
bad = [k for k, n in seen_keys.items() if n > 1] + [c.get("key", "?") for c in pool if not (c.get("name") and c.get("kind") and c.get("text") is not None and c.get("job"))]
if bad:
    print("  !! a key twice, or a card without name, kind, text or job:", ", ".join(map(str, bad)))

# ---- 1. near-copies -----------------------------------------------------------------------------------------------------
head("1. NEAR-COPIES")
same, close, shade, jobs = [], [], [], []
paired = set()
for a, b in combinations([c for c in pool if c.get("rarity") != "starter" or kind(c) != "source"], 2):
    if kind(a) != kind(b):
        continue
    A, B = clauses(a.get("text")), clauses(b.get("text"))
    pair = frozenset((a["key"], b["key"]))
    if kind(a) == "source" and cols(a) != cols(b):
        A |= {"/".join(cols(a))}; B |= {"/".join(cols(b))}
        swap = lambda s: re.sub("glow|drift|heat", "colour", " ".join(sorted(s)))
        if swap(A) == swap(B) and len(cols(a)) == len(cols(b)):
            continue  # the same land in another colour is a cycle, not a copy
    if A == B:
        same.append(f"{say(a)}  =  {say(b)}   \"{a.get('text')}\"  /  \"{b.get('text')}\""); paired.add(pair)
        continue
    if kind(a) == "creature":
        dc, dp, dt = abs(cost(a) - cost(b)), abs((a.get("power") or 0) - (b.get("power") or 0)), abs((a.get("toughness") or 0) - (b.get("toughness") or 0))
        odd = A ^ B
        if "starter" not in (a.get("rarity"), b.get("rarity")) and dc <= 1 and dc + dp + dt <= 2 and all(is_kw(x) for x in odd) and len(odd) <= 1:
            close.append(f"{say(a)}  ~  {say(b)}   one has {', '.join(sorted(odd)) or 'nothing'} more"); paired.add(pair)
            continue
    # one effect told with another trigger: the clause without its "when it ...," is the same
    eff = lambda s: {re.sub(r"^(?:(?:when|whenever|at|after|if|each time|the first time)\b[^,]*,|[a-z]+(?: [a-z]+)?:)\s*", "", x) for x in s if not is_kw(x) or kind(a) == "trick"}
    ea, eb = eff(A), eff(B)
    if ea and eb and ea == eb:
        shade.append(f"{say(a)}  ~  {say(b)}   same effect, another moment or size: \"{sorted(ea)[0]}\""); paired.add(pair)
for a, b in combinations([c for c in pool if c.get("rarity") != "starter"], 2):
    if kind(a) == kind(b) == "source":
        continue
    wa, wb = words(a.get("job", "")), words(b.get("job", ""))
    if wa and wb and len(wa & wb) / len(wa | wb) >= 0.6:
        jobs.append(f"{say(a)}: \"{a['job']}\"  =  {say(b)}: \"{b['job']}\"")
print("Same kind, same text once numbers are out:"); show(same)
print("Bodies one mana or one point apart (two steps at most in all), one keyword between them:"); show(close)
print("The same effect at another moment or in another size:"); show(shade)
print("Jobs that say the same:"); show(jobs)
tot["pairs with the same text"], tot["pairs of near bodies"], tot["pairs with one effect"], tot["pairs with one job"] = len(same), len(close), len(shade), len(jobs)
inpair = {k for p in paired for k in p if by[k].get("rarity") != "starter" and kind(by[k]) != "keepsake"}
tot["cards (keepsakes and starters aside) in some such pair"] = len(inpair)
print(f"Cards in some such pair: {len(inpair)}: {', '.join(sorted(by[k]['name'] for k in inpair))}")

# ---- 2. numbers and keywords only ----------------------------------------------------------------------------------------
head("2. ONLY NUMBERS AND KEYWORDS")


def plain(c):
    cl = clauses(c.get("text"))
    if kind(c) == "creature":
        return all(is_kw(x) for x in cl)
    if kind(c) == "trick":
        t = str(c.get("text") or "").lower()
        return len(cl) <= 1 and not re.search(COUNTS + r"|\bif\b|\bwhen|\bchoose|\bor\b|\binstead|\bagain|\bcopy|\breturn", t)
    return False


for r in RAR:
    if r == "boss":
        continue
    for k, w in (("creature", "keywords or nothing"), ("trick", "one plain effect with a number")):
        cs = [c for c in drafted if c.get("rarity") == r and kind(c) == k]
        p = [c for c in cs if plain(c)]
        if cs:
            print(f"  {r:9} {k + 's':10} {len(p):3} of {len(cs):3} ({100 * len(p) // len(cs):3}%) {w}: {', '.join(c['name'] for c in p) or '-'}")
np = [c for c in drafted if plain(c)]
tot["cards with only numbers and keywords"] = len(np)
print("What the texts do, as a share of the creatures and tricks to draft:")
for label, rx in TEXTURE.items():
    print(f"  {label:58}" + "".join(f"{r} {100 * sum(bool(re.search(rx, str(c.get('text')).lower())) for c in cs) // max(1, len(cs)):3}%   " for r in RAR if r != "boss" for cs in [[c for c in drafted if c.get('rarity') == r]]))
ln = sorted(((len(str(c.get("text")).split()), c["name"]) for c in drafted), reverse=True)
if ln:
    print(f"  words on a card: middle {ln[len(ln) // 2][0]}, longest {ln[0][0]} ({ln[0][1]}); over 30: {', '.join(n for w, n in ln if w > 30) or 'none'}")

# ---- 3. wants ------------------------------------------------------------------------------------------------------------
head("3. WANTS THAT FEWER THAN THREE CARDS SUPPLY")
wants = defaultdict(list)
for c in pool:
    for w in lst(c, "wants"):
        wants[tag(w)].append(c)
supply = defaultdict(set)
for c in pool:
    for e in lst(c, "enables"):
        supply[tag(e)].add(c["key"])
    for t in [c["key"], kind(c)] + cols(c):
        supply[tag(t)].add(c["key"])
rows, table = [], []
for w, who in sorted(wants.items(), key=lambda x: -len(x[1])):
    sup = {k for k in supply.get(w, set()) if by[k].get("rarity") != "starter" and kind(by[k]) != "keepsake"}
    others = {k for k in sup if [k] != [c["key"] for c in who]}
    low = {k for k in others if by[k].get("rarity") in ("common", "uncommon")}
    if w in GIVEN:
        table.append(f"{w}: wanted by {len(who)} ({', '.join(c['name'] for c in who[:5])}{'...' if len(who) > 5 else ''}), given by the game")
        continue
    line = f"{w}: wanted by {len(who)} ({', '.join(c['name'] for c in who[:5])}{'...' if len(who) > 5 else ''}), supplied by {len(others)} ({len(low)} common or uncommon)"
    table.append(line)
    if len(others) < 3 and not (w in {tag(k) for k in by} and others):
        rows.append(line + (": " + ", ".join(by[k]["name"] for k in others) if others else ": nothing"))
show(rows)
tot["wants short of supply"] = len(rows)
print("Every want, by how many ask:"); show(table)
asked, keyset = set(wants), {tag(k) for k in by}
idle = Counter(tag(e) for c in pool for e in lst(c, "enables") if tag(e) not in asked and tag(e) not in {tag(k) for k in by})
print("Made but wanted by no card:"); show([f"{e} (made by {n})" for e, n in idle.most_common()])
lone = [c for c in drafted if not lst(c, "wants") and not any(tag(e) in asked or tag(e) in keyset for e in lst(c, "enables")) and tag(c["key"]) not in asked]
print("Cards that want nothing and that nothing wants:"); show([say(c) for c in lone])
tot["cards tied to nothing"] = len(lone)

# ---- 4. builds -----------------------------------------------------------------------------------------------------------
head("4. BUILDS")
build = defaultdict(list)
for c in pool:
    for b in lst(c, "builds"):
        build[str(b).strip().lower()].append(c)
told = any(c.get("starts") for c in pool)
if not told:
    print("  (no card says `starts`: a start is guessed as a card of the build that wants what two others of the build make)")
nof = Counter(c.get("rarity") for c in pool if kind(c) != "keepsake")
for b, cs in sorted(build.items(), key=lambda x: -len(x[1])):
    cards = [c for c in cs if kind(c) != "keepsake"]
    made = Counter(tag(e) for c in cards for e in set(lst(c, "enables")))
    if told:
        st = [c for c in pool if b in [str(x).lower() for x in lst(c, "starts")]]
    else:
        st = [c for c in cards if any(made[tag(w)] - (tag(w) in [tag(e) for e in lst(c, "enables")]) >= 2 for w in lst(c, "wants")) and re.search(COUNTS + r"|or more|other|\bget\b|\bgain", str(c.get("text")).lower())]
    low = [c for c in st if c.get("rarity") in ("common", "uncommon", "starter")]
    miss = 1.0
    for c in st:
        if kind(c) != "keepsake" and c.get("rarity") in ACT1:
            miss *= (1 - 1 / nof[c["rarity"]]) ** ACT1[c["rarity"]]
    bridges = defaultdict(list)
    for c in cards:
        for o in lst(c, "builds"):
            if str(o).lower() != b:
                bridges[str(o).lower()].append(c["name"])
    r = Counter(c.get("rarity") for c in cards)
    print(f"  {b}: {len(cards)} cards ({', '.join(f'{r[x]} {x}' for x in ('starter', 'common', 'uncommon', 'rare') if r[x])}), {len(cs) - len(cards)} keepsakes")
    print(f"     starts: {', '.join(c['name'] + ' (' + str(c.get('rarity')) + ')' for c in st) or 'NONE'}{'' if low else '   !! none at common or uncommon'}; one is offered by the end of Act 1 in {100 * (1 - miss):.0f}% of runs")
    print(f"     bridges: {'; '.join(f'{o}: ' + ', '.join(n) for o, n in bridges.items()) or 'NONE'}{'' if len(bridges) >= 2 else '   !! fewer than two other builds'}")
    tot["builds without a common or uncommon start"] += not low
    tot["builds bridged to fewer than two others"] += len(bridges) < 2
nob = [c for c in drafted if not lst(c, "builds")]
print(f"  in no build: {len(nob)} cards: {', '.join(c['name'] for c in nob[:30])}{'...' if len(nob) > 30 else ''}")

# ---- 5. the curve --------------------------------------------------------------------------------------------------------
head("5. THE CURVE (creatures+tricks to draft, by whole cost)")
top = max([4] + [cost(c) for c in drafted])
rowsof = [(k, [c for c in drafted if cols(c) == [k]]) for k in COLOURS] + [("two or more", [c for c in drafted if len(cols(c)) > 1]), ("no colour", [c for c in drafted if not cols(c)]), ("all", drafted)]
print("  " + " " * 12 + "".join(f"{i:>7}" for i in range(top + 1)) + "   mean")
for name, cs in rowsof:
    n = [(sum(cost(c) == i and kind(c) == "creature" for c in cs), sum(cost(c) == i and kind(c) == "trick" for c in cs)) for i in range(top + 1)]
    print(f"  {name:12}" + "".join(f"{(f'{a}+{t}' if a or t else '.'):>7}" for a, t in n) + (f"   {sum(cost(c) for c in cs) / len(cs):.1f}" if cs else ""))
print("  Can be paid on a turn (one source a turn, a mana stone more in Act 2 and in Act 3), colours aside:")
for act in (1, 2, 3):
    print(f"    Act {act}: " + ", ".join(f"turn {t} {100 * sum(cost(c) <= t + act - 1 for c in drafted) // max(1, len(drafted))}%" for t in (1, 2, 3, 4, 5)))
pt = defaultdict(list)
for c in drafted:
    if kind(c) == "creature":
        pt[cost(c)].append((c.get("power") or 0) + (c.get("toughness") or 0))
print("  power and toughness together, mean by cost: " + ", ".join(f"{k}: {sum(v) / len(v):.1f}" for k, v in sorted(pt.items())))

# ---- 6. upgrades ---------------------------------------------------------------------------------------------------------
head("6. UPGRADES")
flat = lambda s: re.sub(r"\s+", " ", str(s or "").strip().lower())
ups = [c for c in play if c.get("upgrade") is not None]
added = {}
for c in ups:
    added[c["key"]] = clauses(c["upgrade"]) - clauses(c.get("text"))
stock = Counter(x for v in added.values() for x in v)
kinds = defaultdict(list)
for c in ups:
    u, t = flat(c["upgrade"]), flat(c.get("text"))
    new = added[c["key"]]
    moved = any(c.get(f) not in (None, c.get(g)) for f, g in (("upgrade_power", "power"), ("upgrade_toughness", "toughness"), ("upgrade_cost", "cost")))
    delta = re.fullmatch(rf"(?:it )?(?:costs? {NUM} (?:less|more|instead of {NUM}))|\+?{NUM}/\+?{NUM}|\+{NUM} \w+(?: and \+{NUM} \w+)?", u.rstrip("."))
    counts = lambda s: set(re.findall(r"(?:for each|for every|as much as|as many|equal to|number of) [^,.]*", s))
    if u == t and not moved:
        kinds["nothing: the upgrade is the card"].append(c)
    elif delta or not new and clauses(c["upgrade"]) == clauses(c.get("text")):
        kinds["only a number"].append(c)
    elif c.get("upgrade_scales") or counts(u) - counts(t):
        kinds["changes what it counts or scales by"].append(c)
    elif all(is_kw(x) or stock[x] >= 3 for x in new):
        kinds["adds a keyword, or a stock line that three or more upgrades add"].append(c)
    else:
        kinds["does something else as well"].append(c)
for k in ("nothing: the upgrade is the card", "only a number", "adds a keyword, or a stock line that three or more upgrades add", "does something else as well", "changes what it counts or scales by"):
    print(f"  {k}: {len(kinds[k])} of {len(ups)}: {', '.join(c['name'] for c in kinds[k]) or '-'}")
print("  lines most often added: " + "; ".join(f"\"{x}\" {n}" for x, n in stock.most_common(8)))
tot["upgrades that are nothing or a number"] = len(kinds["only a number"]) + len(kinds["nothing: the upgrade is the card"])
tot["upgrades that are a stock line"] = len(kinds["adds a keyword, or a stock line that three or more upgrades add"])
tot["upgrades that change what a card scales by"] = len(kinds["changes what it counts or scales by"])

head("IN SHORT")
for k, n in tot.items():
    print(f"  {n:4}  {k}")
