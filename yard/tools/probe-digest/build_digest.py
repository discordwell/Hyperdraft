"""Probe tool (probe/beast-balance): the digest of the people's runs of Everybody Back In.

Reads the step dumps tools/probe-digest/dump.ts wrote (each run replayed on a build of the content that wrote it, every
recorded state hash checked) and the raw run logs, and writes digest.md (for a person) and digest.json (for programs):
each run, its fights, each turn's hand, the cards played in order with what each did to the things and the cage, the
end of each turn, and between fights every offer, pick, shop, rest and the deck.

    python3 -I build_digest.py <scratch folder>

The scratch folder holds hosted-runs/runlogs/*.jsonl, replay/<build>/*.json and receives digest.md and digest.json.
Nothing is guessed: a field the replay does not give is left out or null and said so.
"""

import json
import os
import re
import statistics
import sys
from collections import Counter

SCR = sys.argv[1]
LOGS = os.path.join(SCR, "hosted-runs", "runlogs")
REPLAY = os.path.join(SCR, "replay")

OWNER_PLAYER = "p-837b79bc-c4ea-425c-a14f-e8544c3beb02"
DRIVER_PLAYER = "p-05feb79d-19e6-4cbe-9d5b-ec6046e134ca"
CURRENT_CONTENT = "d70b9a739a223127"


# ---- card texts: what draws and what calms, from the card's own words on the build that ran it -------------------

def load_cards():
    out = {}
    for build in os.listdir(REPLAY):
        p = os.path.join(REPLAY, build, "cards.json")
        if os.path.exists(p):
            out[build] = json.load(open(p))["texts"]
    return out


CARDS = load_cards()
DRAW_RE = re.compile(r"\b[Dd]raw (a card|\d+ cards?|1 more card)")


def text_of(build, card, tier):
    t = CARDS.get(build, {}).get(card, {})
    x = t.get(str(tier)) or t.get("0")
    return None if x is None else x["text"]


def flags_of(build, card, tier):
    tx = text_of(build, card, tier)
    if tx is None:
        return {"draws": None, "calms": None, "text": None}
    return {"draws": bool(DRAW_RE.search(tx)), "calms": "alm the cage" in tx, "text": tx}


NAMES = {b: sorted({x["name"] for tiers in t.values() for x in tiers.values()}, key=len, reverse=True) for b, t in CARDS.items()}
TROPHY_DRAW = re.compile(r"^(?!You )(.+?): .*\byou draw (a card|\d+ (?:more )?cards?)")


def split_names(build, text):
    """'Hello, Everybody!, Duck+' as the cards it names, read against the build's card names (a name may hold a comma)."""
    out, rest = [], text
    names = NAMES.get(build, [])
    while rest:
        for n in names:
            m = re.match(re.escape(n) + r"(\+*)(?:, |; |$)", rest)
            if m:
                out.append(n + m.group(1))
                rest = rest[m.end():]
                break
        else:
            out.append(rest)
            break
    return out


def draw_sources(build, lines):
    """Each 'You draw' line of a step, by what drew it: the card itself, or the trophy or power whose line came just before."""
    src, pending = [], None
    for l in lines:
        m = TROPHY_DRAW.match(l)
        if m:
            pending = m.group(1)
            continue
        if l.startswith("There is no card left to draw") or l.startswith("Too few") or l.startswith("Too little"):
            pending = None
            continue
        if l.startswith("You draw "):
            got = split_names(build, l[len("You draw "):].rstrip("."))
            src.append({"by": pending or "the card", "cards": got})
            pending = None
    return src


def nm(name, tier):
    return name + ("+" * tier if tier else "")


# ---- things and the cage, as the replay's observation gives them ----------------------------------------------------

def things_of(s):
    """The things on the board in a fight snapshot: the cage view's (current design) or the pen's lines (old design)."""
    if s is None or s.get("view") != "encounter":
        return None
    cage = s.get("cage")
    if cage is not None:
        return {t["uid"]: t for t in cage["things"]}
    out = {}
    for ln in s.get("mechLines", []):
        m = re.match(r"^\s+(.+?) \((\w+), rattles (\d+)\): Fright (\d+) of nerve (\d+)(.*)$", ln)
        if m:
            rest = m.group(6)
            place = "loose" if "; loose" in rest else ("in the pen" if "in the pen" in rest else ("runs in at the press" if "runs in at the press" in rest else rest.strip("; .")))
            push = re.search(r"pushing (\d+)", rest)
            short = f"{m.group(1)} {m.group(4)}/{m.group(5)} {place}" + (f" push {push.group(1)}" if push and place != "loose" else "")
            out[m.group(1)] = {"name": m.group(1), "cls": m.group(2), "fright": int(m.group(4)), "nerve": int(m.group(5)), "line": short}
    return out


def thing_str(t):
    if "line" in t:
        return t["line"]
    s = f"{t['name']} {t['fright']}/{t['nerve']}"
    if t.get("panic"):
        s += f" (panic {t['panic']})"
    if t.get("inCage"):
        s += f" IN CAGE push {t['push']}"
    if t.get("out"):
        s += f" got-out x{t['out']}"
    if t.get("marks"):
        s += " [" + ", ".join(str(m) for m in t["marks"]) + "]"
    return s


def cage_of(s):
    if s is None or s.get("view") != "encounter":
        return None
    c = s.get("cage")
    if c is None:
        head = next((ln for ln in s.get("mechLines", []) if ln.startswith("Pen:")), None)
        return {"pen": head}
    return {"bars": c["bars"], "push": c["push"], "hype": c["hype"], "inCage": [t["name"] for t in c["things"] if t["inCage"]], "door": c.get("door"), "fight": c.get("fight"), "turn": c.get("turn")}


def things_diff(b, a, lines):
    """What a step did to the things: Fright, panic, running in, being shut in, arriving."""
    tb, ta = things_of(b) or {}, things_of(a) or {}
    out = []
    joined = " ".join(lines)
    for k in list(tb.keys()) + [k for k in ta.keys() if k not in tb]:
        x, y = tb.get(k), ta.get(k)
        if x is not None and y is None:
            out.append(f"{x['name']} shut in" if f"{x['name']} is shut in" in joined or f"{x['name']} are shut in" in joined else f"{x['name']} gone from the board")
        elif x is None and y is not None:
            out.append(f"{y['name']} arrived ({y['fright']}/{y['nerve']})")
        elif x is not None and y is not None:
            if "line" in x:
                if x["line"] != y["line"]:
                    out.append(f"{y['name']} {x['fright']}->{y['fright']}/{y['nerve']}")
                continue
            parts = []
            if x["fright"] != y["fright"]:
                parts.append(f"{x['fright']}->{y['fright']}/{y['nerve']}")
            if x.get("panic", 0) != y.get("panic", 0):
                parts.append(f"panic {x.get('panic', 0)}->{y.get('panic', 0)}")
            if not x.get("inCage") and y.get("inCage"):
                parts.append(f"RAN IN (push {y['push']})")
            if x.get("inCage") and not y.get("inCage"):
                parts.append("got out of the cage")
            if x.get("inCage") and y.get("inCage") and x.get("push") != y.get("push"):
                parts.append(f"push {x['push']}->{y['push']}")
            if parts:
                out.append(f"{y['name']} " + ", ".join(parts))
    return out


def cage_diff(b, a):
    cb, ca = cage_of(b), cage_of(a)
    if cb is None or ca is None or "pen" in cb or "pen" in ca:
        return []
    out = []
    for k in ("bars", "push", "hype"):
        if cb.get(k) != ca.get(k) and not (cb.get(k) is None and ca.get(k) is None):
            out.append(f"{k} {cb.get(k)}->{ca.get(k)}")
    return out


def hand_names(s):
    return [nm(h["name"], h["tier"]) for h in s.get("hand", [])]


def hand_uids(s):
    return {h["uid"]: h for h in s.get("hand", [])} if s and s.get("view") == "encounter" else {}


def took(lines):
    return sum(int(m) for m in re.findall(r"you take (\d+)", " ".join(lines)))


def held_cost(lines):
    m = re.search(r"You lose (\d+) health", " ".join(lines))
    return int(m.group(1)) if m else 0


# ---- one run --------------------------------------------------------------------------------------------------------

def own_ms(step):
    if step.get("ms") is None:
        return None
    return max(0, step["ms"] - (step.get("wait") or 0))


def classify(h, raw_actions):
    who = h.get("playerId")
    cl = h.get("client", {})
    ends = [a for a in raw_actions if a["key"].startswith("endTurn")]
    kinds = Counter(a["key"] for a in ends)
    quick = [a for a in ends if a.get("ms") is not None and 1200 <= a["ms"] <= 1230]
    looked = sum(1 for a in raw_actions if a["key"].startswith("play") and a.get("look"))
    plays = sum(1 for a in raw_actions if a["key"].startswith("play"))
    seen = (f"ends of turn: {', '.join(f'{k} {v}' for k, v in sorted(kinds.items()))}; {len(quick)} of {len(ends)} came 1.20 to 1.23 s after the action before; "
            f"{looked} of {plays} plays had a tooltip hovered before them")
    if who == OWNER_PLAYER:
        return "owner", f"player id {who[:10]} (the id on every long Beast run in these logs, 2026-12-13 and 2026-12-20), window {cl.get('width')}x{cl.get('height')} at pixel ratio {cl.get('dpr')}, header names a build the site served; {seen}"
    if who == DRIVER_PLAYER:
        return "driver (probable)", f"player id {who[:10]}, window {cl.get('width')}x{cl.get('height')} at pixel ratio {cl.get('dpr')}, header names no commit (content ac0979fe, the build the site served then was d6710594); {seen}"
    return "unknown", f"player id {who}; {seen}"


def build_run(rec, build_dir):
    h = rec["header"]
    raw = [json.loads(l) for l in open(os.path.join(LOGS, rec["file"]))]
    raw_actions = [x for x in raw if x["t"] == "act"]
    who, why = classify(h, raw_actions)
    out = {
        "id": h["runId"],
        "file": rec["file"],
        "who": who,
        "whyWho": why,
        "playerId": h.get("playerId"),
        "startedAt": h.get("startedAt"),
        "endedAt": (rec.get("footer") or {}).get("endedAt"),
        "build": h["build"],
        "readOn": build_dir,
        "difficulty": h["setup"].get("difficulty"),
        "tuning": h["setup"].get("tuning"),
        "seed": h["setup"].get("seed"),
        "profileRunsPlayed": (h["setup"].get("profile") or {}).get("runsPlayed"),
        "client": h.get("client"),
        "actions": len(raw_actions),
        "hashesChecked": {"start": True, "actions": sum(1 for x in raw_actions if "hash" in x), "footer": any(x["t"] == "end" for x in raw)},
    }
    if "refused" in rec:
        out["refused"] = rec["refused"]
        return out
    steps = rec["steps"]
    out["result"] = rec["result"]
    ms = [own_ms(s) for s in steps if own_ms(s) is not None]
    out["ownSeconds"] = round(sum(ms) / 1000) if ms else None
    out["undos"] = sum(1 for s in steps if s.get("undo"))

    fights, between = [], []
    cur_f, cur_t = None, None
    prev = rec["start"]
    pending_stop = None

    def open_fight(s, how):
        f = {
            "index": len(fights) + 1,
            "id": s["fight"]["id"],
            "name": s["fight"]["name"],
            "act": s["act"],
            "stop": s.get("stop"),
            "openedBy": how,
            "hpStart": s["hp"],
            "maxHp": s["maxHp"],
            "goldStart": s["gold"],
            "trophies": s["relics"],
            "deckStart": s.get("deck"),
            "thingsStart": [thing_str(t) for t in (things_of(s) or {}).values()],
            "enemiesStart": [e["name"] for e in s.get("enemies", [])],
            "turns": [],
            "result": None,
        }
        fights.append(f)
        return f

    def open_turn(s):
        return {
            "turn": s["turn"],
            "hpStart": s["hp"],
            "blockStart": s["block"],
            "handStart": hand_names(s),
            "drawPileStart": s.get("drawPile"),
            "discardStart": s.get("discard"),
            "thingsStart": [thing_str(t) for t in (things_of(s) or {}).values()],
            "cageStart": cage_of(s),
            "intents": [f"{e['name']}: {e['intent']['text']}" + (" (loses it)" if e["intent"].get("hesitate") else "") for e in s.get("enemies", []) if e.get("intent")],
            "incoming": s.get("incoming"),
            "plays": [],
            "end": None,
        }

    def close_turn(f, t):
        if t is None:
            return
        drawn_mid = sum(len(p["drawn"]) for p in t["plays"])
        t["cardsSeen"] = len(t["handStart"]) + drawn_mid
        t["drawnMidTurn"] = drawn_mid
        t["drawPlays"] = sum(1 for p in t["plays"] if p["draws"])
        t["calmPlays"] = sum(1 for p in t["plays"] if p["calms"])
        f["turns"].append(t)

    if prev.get("view") == "encounter":
        cur_f = open_fight(prev, "the run's opening fight")

    for st in steps:
        b, a = prev, st["after"]
        key = st["key"]
        kind = key.split(":")[0]
        if b.get("view") == "encounter":
            if cur_f is None:
                cur_f = open_fight(b, "(fight already open)")
            if cur_t is None:
                cur_t = open_turn(b)
            if kind == "play":
                m = re.match(r"play:(\d+)(?::e(\d+))?", key)
                uid = int(m.group(1))
                card = hand_uids(b).get(uid)
                target = None
                if m.group(2) is not None:
                    tt = (things_of(b) or {}).get(int(m.group(2)))
                    en = next((e for e in b.get("enemies", []) if e.get("uid") == int(m.group(2))), None)
                    named = re.search(r" on (.+)$", st["name"])
                    target = named.group(1) if named else (tt["name"] if tt and "name" in tt else (en["name"] if en else f"thing {m.group(2)}"))
                fl = flags_of(build_dir, card["card"], card["tier"]) if card else {"draws": None, "calms": None, "text": None}
                after_hand = hand_uids(a)
                drawn = [nm(h["name"], h["tier"]) for u, h in after_hand.items() if u not in hand_uids(b)]
                cb, ca = cage_of(b), cage_of(a)
                calm_effect = None
                if fl["calms"] and cb is not None and "pen" not in cb:
                    panic_before = sum(t.get("panic", 0) for t in (things_of(b) or {}).values() if t.get("inCage"))
                    calm_effect = {"panicInCageBefore": panic_before, "pushBefore": cb["push"], "pushAfter": ca["push"] if ca and "push" in ca else None}
                p = {
                    "order": len(cur_t["plays"]) + 1,
                    "n": st["n"],
                    "key": key,
                    "card": nm(card["name"], card["tier"]) if card else None,
                    "cardId": card["card"] if card else None,
                    "tier": card["tier"] if card else None,
                    "target": target,
                    "draws": bool(fl["draws"]),
                    "calms": bool(fl["calms"]),
                    "text": fl["text"],
                    "drawn": drawn,
                    "drawnBy": draw_sources(build_dir, st["lines"]),
                    "calm": calm_effect,
                    "things": things_diff(b, a, st["lines"]),
                    "cage": cage_diff(b, a),
                    "thingsBefore": [thing_str(t) for t in (things_of(b) or {}).values()],
                    "thingsAfter": [thing_str(t) for t in (things_of(a) or {}).values()],
                    "cageBefore": cb,
                    "cageAfter": ca,
                    "hp": [b["hp"], a["hp"]],
                    "block": [b.get("block"), a.get("block")],
                    "lines": st["lines"],
                    "choices": [],
                    "ms": own_ms(st),
                    "undo": st.get("undo"),
                }
                cur_t["plays"].append(p)
            elif kind == "endTurn":
                left = hand_names(b)
                cur_t["end"] = {
                    "n": st["n"],
                    "key": key,
                    "name": st["name"],
                    "options": [o["name"] for o in st["options"]],
                    "leftInHand": left,
                    "cageBefore": cage_of(b),
                    "thingsBefore": [thing_str(t) for t in (things_of(b) or {}).values()],
                    "hpBefore": b["hp"],
                    "blockBefore": b["block"],
                    "hpAfter": a["hp"],
                    "taken": took(st["lines"]),
                    "heldCost": held_cost(st["lines"]),
                    "doorShut": bool(re.search(r"The door shuts on", " ".join(st["lines"]))),
                    "burst": bool(re.search(r"The (cage|pen) bursts", " ".join(st["lines"]))),
                    "lines": st["lines"],
                    "things": things_diff(b, a, st["lines"]) if a.get("view") == "encounter" else [],
                    "ms": own_ms(st),
                }
                if a.get("view") == "encounter":
                    close_turn(cur_f, cur_t)
                    cur_t = None
            else:
                ch = {"n": st["n"], "key": key, "name": st["name"], "lines": st["lines"], "drawn": [nm(h["name"], h["tier"]) for u, h in hand_uids(a).items() if u not in hand_uids(b)], "drawnBy": draw_sources(build_dir, st["lines"])}
                if cur_t["plays"]:
                    cur_t["plays"][-1]["choices"].append(ch)
                    cur_t["plays"][-1]["drawn"] += ch["drawn"]
                    cur_t["plays"][-1]["drawnBy"] += ch["drawnBy"]
                else:
                    cur_t.setdefault("other", []).append(ch)
            if a.get("view") != "encounter":
                if cur_t is not None and cur_t["end"] is None and cur_t["plays"]:
                    cur_t["end"] = {"wonMidTurn": True, "by": cur_t["plays"][-1]["card"], "lines": st["lines"]}
                close_turn(cur_f, cur_t)
                cur_t = None
                cur_f["result"] = "won" if a.get("view") == "reward" or "Fight won." in st["lines"] else ("lost" if a.get("view") == "over" else a.get("view"))
                cur_f["hpEnd"] = a["hp"]
                cur_f["goldEnd"] = a["gold"]
                cur_f["endLines"] = [l for l in st["lines"] if "prize money" in l or "Fight won" in l or "Dare" in l]
                cur_f["turnCount"] = len(cur_f["turns"])
                cur_f = None
        else:
            ev = {"n": st["n"], "key": key, "kind": kind, "name": st["name"], "screen": b.get("view"), "act": b.get("act"), "hp": [b.get("hp"), a.get("hp")], "gold": [b.get("gold"), a.get("gold")], "lines": [l for l in st["lines"] if l != "\u2014"][:12]}
            if b.get("view") == "reward":
                ch = b.get("choice") or {}
                ev["choice"] = ch.get("choice")
                ev["offered"] = [nm(o["name"], o.get("tier") or 0) if isinstance(o, dict) else o for o in ch.get("options", [])]
                ev["optionNames"] = [o["name"] for o in st["options"]]
            if b.get("view") == "fence":
                ev["optionNames"] = [o["name"] for o in st["options"]]
            if b.get("view") == "study":
                ev["optionNames"] = [o["name"] for o in st["options"]]
            if kind == "travel":
                ev["optionNames"] = [o["name"] for o in st["options"]]
                ev["to"] = a.get("stop")
            if kind in ("takeCard", "takeRelic"):
                ev["picked"] = re.sub(r"^Take ", "", st["name"])
            elif kind == "skipCard" or (kind == "takeRelic" and st["name"].startswith("Leave")):
                ev["picked"] = None
            elif kind in ("buyCard", "buyRelic", "removeCard", "upgrade", "offDuty", "mech", "travel"):
                ev["picked"] = st["name"]
            ev["deckAfter"] = a.get("deck")
            between.append({"afterFight": len(fights), **ev})
            if a.get("view") == "encounter":
                cur_f = open_fight(a, st["name"])
        prev = a

    if cur_t is not None and cur_f is not None:
        close_turn(cur_f, cur_t)
    if cur_f is not None and cur_f["result"] is None:
        cur_f["result"] = rec["result"]
        cur_f["hpEnd"] = prev.get("hp")
        cur_f["turnCount"] = len(cur_f["turns"])
    out["fights"] = fights
    out["between"] = between
    last = prev
    out["deckEnd"] = last.get("deck")
    out["trophiesEnd"] = last.get("relics")
    out["hpEnd"] = last.get("hp")
    out["maxHpEnd"] = last.get("maxHp")
    out["goldEnd"] = last.get("gold")
    lf = fights[-1] if fights else None
    out["endedWhere"] = None if lf is None else {"act": lf["act"], "fight": lf["name"], "fightId": lf["id"], "fightNo": lf["index"], "turn": lf["turns"][-1]["turn"] if lf["turns"] else None, "result": lf["result"], "stop": lf.get("stop")}
    out["actReached"] = max([f["act"] for f in fights] + [last.get("act") or 0])
    return out


# ---- counts across runs (facts, each with its count) ------------------------------------------------------------------

def counts(runs):
    rows = []
    for r in runs:
        if r.get("refused"):
            continue
        for f in r["fights"]:
            for t in f["turns"]:
                plays = t["plays"]
                calm_idx = [p["order"] for p in plays if p["calms"]]
                rows.append({
                    "run": r["id"],
                    "content": r["build"]["contentHash"],
                    "fight": f["index"],
                    "act": f["act"],
                    "turn": t["turn"],
                    "plays": len(plays),
                    "drawPlays": t["drawPlays"],
                    "drawnMid": t["drawnMidTurn"],
                    "drawnByCards": sum(len(x["cards"]) for p in plays for x in p["drawnBy"] if x["by"] == "the card"),
                    "drawnByOthers": sum(len(x["cards"]) for p in plays for x in p["drawnBy"] if x["by"] != "the card"),
                    "seen": t["cardsSeen"],
                    "calmPlays": len(calm_idx),
                    "calmLast": bool(calm_idx) and calm_idx[-1] == len(plays),
                    "calmWithPanic": sum(1 for p in plays if p["calms"] and p.get("calm") and p["calm"]["panicInCageBefore"] > 0),
                    "calmPanicBefore": sum(p["calm"]["panicInCageBefore"] for p in plays if p["calms"] and p.get("calm")),
                    "calmsLeftInHand": sum(1 for c in (t["end"] or {}).get("leftInHand", []) if c.split("+")[0] in CALM_NAMES),
                    "doorShut": bool((t["end"] or {}).get("doorShut")),
                    "burst": bool((t["end"] or {}).get("burst")),
                    "held": bool((t["end"] or {}).get("heldCost")),
                    "taken": (t["end"] or {}).get("taken", 0),
                })
    return rows


CALM_NAMES = set()
for build, texts in CARDS.items():
    for cid, tiers in texts.items():
        for tier, x in tiers.items():
            if "alm the cage" in x["text"]:
                CALM_NAMES.add(x["name"])


# ---- the person's page ------------------------------------------------------------------------------------------------

def fmt_deck(deck):
    if not deck:
        return "(not read)"
    c = Counter(deck)
    return ", ".join(f"{k} x{v}" if v > 1 else k for k, v in sorted(c.items(), key=lambda kv: (-kv[1], kv[0])))


def md_run(r, n):
    L = []
    if r.get("refused"):
        L.append(f"## {n}. {r['id']} (not replayed)\n\n{r['file']}: {r['refused']}\n")
        return L
    ew = r["endedWhere"] or {}
    L.append(f"## {n}. {r['id']} · {r['who']} · {r['result']} · {r['difficulty']}")
    L.append("")
    L.append(f"- File `{r['file']}`; started {r['startedAt']}, ended {r['endedAt'] or '(no end recorded)'}; build {r['build']['commit'] or '(none named)'} (content {r['build']['contentHash']}, schema {r['build']['schema']}); replayed on {r['readOn']}: every action legal where it was taken, and the start state, the {r['hashesChecked']['actions']} action state hashes the log carries{' and the final state' if r['hashesChecked']['footer'] else ' (no end was recorded, so the final state could not be checked)'} all matched.")
    L.append(f"- Seed {r['seed']}, tuning {r['tuning']}, runs played before it on this browser {r['profileRunsPlayed']}; {r['actions']} actions, {r['ownSeconds']} s of his own time, {r['undos']} undo(s).")
    L.append(f"- Who: {r['who']}: {r['whyWho']}.")
    L.append(f"- Ended: {r['result']} in act {ew.get('act')}, fight {ew.get('fightNo')} ({ew.get('fight')}), turn {ew.get('turn')}; health {r['hpEnd']}/{r['maxHpEnd']}, prize money {r['goldEnd']}.")
    L.append(f"- Deck at the end ({len(r['deckEnd'] or [])}): {fmt_deck(r['deckEnd'])}.")
    L.append(f"- Trophies at the end: {', '.join(r['trophiesEnd'] or []) or 'none'}.")
    L.append("")
    L.append("| # | act | fight | stop | turns | health | result | draw plays | calm plays | cards seen a turn (mean) |")
    L.append("|---|---|---|---|---|---|---|---|---|---|")
    for f in r["fights"]:
        st = f.get("stop") or {}
        dp = sum(t["drawPlays"] for t in f["turns"])
        cp = sum(t["calmPlays"] for t in f["turns"])
        seen = [t["cardsSeen"] for t in f["turns"]]
        L.append(f"| {f['index']} | {f['act']} | {f['name']} | {st.get('id','?')} {st.get('kindName') or st.get('kind') or ''} | {len(f['turns'])} | {f['hpStart']}->{f.get('hpEnd')} | {f['result']} | {dp} | {cp} | {round(statistics.mean(seen),1) if seen else '-'} |")
    L.append("")
    ev_by = {}
    for e in r["between"]:
        ev_by.setdefault(e["afterFight"], []).append(e)
    for e in ev_by.get(0, []):
        L.append(f"- Before the first fight: {e['name']}")
    for f in r["fights"]:
        st = f.get("stop") or {}
        L.append(f"### {n}.{f['index']} {f['name']} (`{f['id']}`), act {f['act']}, stop {st.get('id','?')} {st.get('kindName') or ''}{' ' + '; '.join(st.get('marks') or []) if st.get('marks') else ''}: {f['result']}, {len(f['turns'])} turns, health {f['hpStart']}->{f.get('hpEnd')}")
        L.append("")
        L.append(f"Deck ({len(f['deckStart'] or [])}): {fmt_deck(f['deckStart'])}. Trophies: {', '.join(f['trophies']) or 'none'}. Prize money {f['goldStart']}.")
        L.append(f"Things at the start: {'; '.join(f['thingsStart']) or '(none listed)'}.")
        L.append("")
        for t in f["turns"]:
            cs = t["cageStart"] or {}
            cage_s = cs.get("pen") if "pen" in cs else f"bars {cs.get('bars')}, push {cs.get('push')}, Hype {'-' if cs.get('hype') is None else cs.get('hype')}"
            L.append(f"**Turn {t['turn']}** · health {t['hpStart']}, Block {t['blockStart']} · hand: {', '.join(t['handStart'])} · draw pile {t['drawPileStart']} · {cage_s}")
            L.append(f"  - Things: {'; '.join(t['thingsStart'])}")
            if t["intents"]:
                L.append(f"  - Intents: {'; '.join(t['intents'])}" + (f" (incoming {t['incoming']['total']}, {t['incoming']['afterBlock']} after Block)" if t.get("incoming") else ""))
            for o in t.get("other", []):
                L.append(f"  - ({o['name']}) {' / '.join(o['lines'])}")
            for p in t["plays"]:
                tag = ("[DRAW] " if p["draws"] else "") + ("[CALM] " if p["calms"] else "")
                bits = []
                if p["target"]:
                    bits.append(f"on {p['target']}")
                if p["drawnBy"]:
                    bits.append("drew " + "; ".join(f"{', '.join(x['cards'])}" + ("" if x["by"] == "the card" else f" ({x['by']})") for x in p["drawnBy"]))
                elif p["drawn"]:
                    bits.append("drew " + ", ".join(p["drawn"]))
                if p["calm"] is not None:
                    c = p["calm"]
                    bits.append(f"calm: panic in cage {c['panicInCageBefore']}, push {c['pushBefore']}->{c['pushAfter']}")
                bits += [c for c in p["cage"] if not (p["calm"] is not None and c.startswith("push "))]
                bits += p["things"]
                if p["block"][0] != p["block"][1]:
                    bits.append(f"Block {p['block'][0]}->{p['block'][1]}")
                if p["hp"][0] != p["hp"][1]:
                    bits.append(f"health {p['hp'][0]}->{p['hp'][1]}")
                if p.get("undo"):
                    bits.append(f"(took back {', '.join(p['undo'])} first)")
                for ch in p["choices"]:
                    bits.append(f"then {ch['name']}")
                L.append(f"  {p['order']}. {tag}{p['card']}" + (" · " + "; ".join(bits) if bits else ""))
            e = t["end"]
            if e is None:
                L.append("  - (turn not ended: the run stops here)")
            elif e.get("wonMidTurn"):
                L.append(f"  - Fight won mid-turn by {e['by']}.")
            else:
                outcome = []
                if e["doorShut"]:
                    shut = [l for l in e["lines"] if l.startswith("The door shuts") or l.startswith("The cell takes")]
                    outcome.append(" ".join(shut))
                if not e["doorShut"] and not e["burst"]:
                    pen = [l for l in e["lines"] if "runs into the pen" in l or "rattles" in l or "The door has" in l]
                    if pen:
                        outcome.append(" ".join(pen))
                if e["burst"]:
                    outcome.append(next(l for l in e["lines"] if re.search(r"The (cage|pen) bursts", l)))
                if e["heldCost"]:
                    outcome.append(f"held the door for {e['heldCost']} health")
                if not outcome:
                    outcome.append("no door")
                ends = [o for o in e.get("options", []) if o.startswith("End turn") and o != e["name"]]
                L.append(f"  - End ({e['name']}{'; the other end offered: ' + ' | '.join(ends) if ends else ''}): {'; '.join(outcome)}; took {e['taken']} from hits with Block {e['blockBefore']}; health {e['hpBefore']}->{e['hpAfter']}. Left in hand: {', '.join(e['leftInHand']) or 'nothing'}.")
        if f.get("endLines"):
            L.append(f"  - {' / '.join(f['endLines'])}")
        L.append("")
        evs = ev_by.get(f["index"], [])
        if evs:
            L.append("Between fights:")
            for e in evs:
                if e["screen"] == "reward":
                    if e["kind"] in ("takeCard", "skipCard") and e.get("choice") == "card":
                        L.append(f"  - Card offer: {', '.join(e['offered'])} -> {e['name']}")
                    elif e.get("choice") in ("eliteRelic", "bossRelic", "prizeRelic"):
                        L.append(f"  - Trophy offer ({e['choice']}): {', '.join(e['offered'])} -> {e['name']}")
                    elif e["kind"] == "mech":
                        L.append(f"  - Bonus: {e['name']}: {' / '.join(e['lines'][:3])}")
                    else:
                        L.append(f"  - {e['name']} (offered: {', '.join(e.get('offered') or [])}) {' / '.join(e['lines'][:3])}")
                elif e["screen"] == "fence":
                    first = e is next((x for x in evs if x["screen"] == "fence"), None)
                    if first:
                        buys = [o[4:] for o in e["optionNames"] if o.startswith("Buy ")]
                        rem = sorted({re.sub(r"^Remove .* for ", "", o) for o in e["optionNames"] if o.startswith("Remove ")})
                        L.append(f"  - Shop, on offer: {'; '.join(buys)}" + (f"; removing a card costs {', '.join(rem)}" if rem else "; no removal offered"))
                    L.append(f"  - Shop: {e['name']} (prize money {e['gold'][0]}->{e['gold'][1]})")
                elif e["screen"] == "study":
                    L.append(f"  - Reading: {e['name']}")
                elif e["kind"] == "travel":
                    to = e.get("to") or {}
                    L.append(f"  - {e['name']} ({to.get('id')}{', ' + to['name'] if to.get('name') else ''}); choices were: {', '.join(e['optionNames'])}")
                elif e["kind"] == "offDuty":
                    L.append(f"  - {e['name']}" + (f": {' / '.join(e['lines'][:2])}" if e["lines"] else ""))
                else:
                    L.append(f"  - {e['name']}" + (f": {' / '.join(e['lines'][:2])}" if e["lines"] else ""))
            L.append(f"  - Deck after ({len(evs[-1].get('deckAfter') or [])}): {fmt_deck(evs[-1].get('deckAfter'))}")
            L.append("")
    return L


def group_of(r):
    if r["who"] == "owner" and r["build"]["contentHash"] == CURRENT_CONTENT:
        return 0
    if r["who"] == "owner":
        return 1
    return 2


GROUP_NAMES = {
    0: "The owner's runs on the content he played on 2026-12-20 (d70b9a73, build 2fed09d5)",
    1: "The owner's earlier runs, 2026-12-13, on an older design (content ac0979fe: the pen)",
    2: "Runs kept apart: a probable automated driver, 2026-12-20, older design (content ac0979fe)",
}


def main():
    recs = []
    for build in sorted(os.listdir(REPLAY)):
        d = os.path.join(REPLAY, build)
        for f in sorted(os.listdir(d)):
            if f.startswith("r-") and f.endswith(".json"):
                recs.append((json.load(open(os.path.join(d, f))), build))
    runs = [build_run(rec, b) for rec, b in recs]
    runs.sort(key=lambda r: (group_of(r), r["startedAt"]))
    rows = counts(runs)
    for r in runs:
        r["group"] = GROUP_NAMES[group_of(r)]
        r["turnCounts"] = [x for x in rows if x["run"] == r["id"]]
    json.dump(runs, open(os.path.join(SCR, "digest.json"), "w"), indent=1)
    md = os.path.join(SCR, "digest.md")
    L = render(runs, rows)
    open(md, "w").write("\n".join(L) + "\n")
    print(f"wrote {md} ({len(L)} lines) and digest.json, {len(runs)} runs")


def render(runs, rows):
    L = ["# Everybody Back In: the people's runs, replayed", ""]
    L.append(PREAMBLE)
    L.append("")
    L.append("| # | run | who | started (UTC) | build (content) | difficulty | actions | result | where it ended |")
    L.append("|---|---|---|---|---|---|---|---|---|")
    for i, r in enumerate(runs, 1):
        ew = r.get("endedWhere") or {}
        where = f"act {ew.get('act')}, fight {ew.get('fightNo')} {ew.get('fight')}, turn {ew.get('turn')}" if ew else "-"
        L.append(f"| {i} | {r['id'][:10]} | {r['who']} | {r['startedAt'][:16].replace('T', ' ')} | {r['build']['commit'] or 'none named'} ({r['build']['contentHash'][:8]}) | {r['difficulty']} | {r['actions']} | {r.get('result', 'not replayed')} | {where} |")
    L.append("")
    L += who_md(runs)
    L.append("")
    L.append(COUNTS_HEAD)
    L += counts_md(rows)
    L.append("")
    L += card_tables(runs)
    L.append("")
    L.append(NOT_READ)
    L.append("")
    g = None
    for i, r in enumerate(runs, 1):
        if group_of(r) != g:
            g = group_of(r)
            L.append(f"# {GROUP_NAMES[g]}")
            L.append("")
        L += md_run(r, i)
    return L


def who_md(runs):
    L = ["## Whose run is whose", "", WHO_TEXT, "", "| run | who | evidence |", "|---|---|---|"]
    for r in runs:
        L.append(f"| {r['id'][:10]} | {r['who']} | {r['whyWho']} |")
    return L


def card_tables(runs):
    """Every play of a calm card and of a draw card in the owner's runs on the current content, by card."""
    calm, draw, tro = {}, {}, {}
    for r in runs:
        if group_of(r) != 0:
            continue
        for f in r["fights"]:
            for t in f["turns"]:
                n = len(t["plays"])
                for p in t["plays"]:
                    base = (p["card"] or "?").rstrip("+")
                    if p["calms"]:
                        c = calm.setdefault(base, {"plays": 0, "panic": 0, "withPanic": 0, "last": 0, "door": 0, "pushBefore": 0, "pushAfter": 0})
                        c["plays"] += 1
                        if p["calm"]:
                            c["panic"] += p["calm"]["panicInCageBefore"]
                            c["withPanic"] += p["calm"]["panicInCageBefore"] > 0
                            c["pushBefore"] += p["calm"]["pushBefore"]
                            c["pushAfter"] += p["calm"]["pushAfter"] or 0
                        c["last"] += p["order"] == n
                        c["door"] += bool((t["end"] or {}).get("doorShut") or (t["end"] or {}).get("wonMidTurn"))
                    own = sum(len(x["cards"]) for x in p["drawnBy"] if x["by"] == "the card")
                    for x in p["drawnBy"]:
                        if x["by"] != "the card":
                            tro[x["by"]] = tro.get(x["by"], 0) + len(x["cards"])
                    if p["draws"]:
                        d = draw.setdefault(base, {"plays": 0, "drawn": 0, "own": 0, "zero": 0})
                        d["plays"] += 1
                        d["drawn"] += len(p["drawn"])
                        d["own"] += own
                        d["zero"] += own == 0
    L = ["## Calm cards and draw cards, by card (owner, content d70b9a73, all seven runs)", ""]
    L.append("Calm: a play's 'panic in the cage' is the panic on the things already in the cage as the card was played. A card whose calm comes before any noise of its own (Duck, Quiet on Set!, Reaction Shot) takes exactly that panic off; noise that lands after the calm (a trophy that makes the card loud, a card's own Loud) can put panic back, which the push after shows. Bump in the Night frightens first, so it also calms what its own Fright added, which the column does not hold. 'Door that turn' counts plays in a turn whose end shut a door (or that won the fight mid-turn).")
    L.append("")
    L.append("| calm card | plays | plays with panic in the cage | panic in the cage, summed | push before, summed | push after, summed | played last in its turn | door that turn |")
    L.append("|---|---|---|---|---|---|---|---|")
    for k, c in sorted(calm.items(), key=lambda kv: -kv[1]["plays"]):
        L.append(f"| {k} | {c['plays']} | {c['withPanic']} | {c['panic']} | {c['pushBefore']} | {c['pushAfter']} | {c['last']} | {c['door']} |")
    L.append("")
    L.append("Draw: 'by its words' counts the cards the card's own draw brought; 'in all' adds what trophies drew as it was played (The Prize Wheel, Running Commentary, Party Popper and others). 'Drew nothing' counts plays whose own draw brought no card (an empty pile, too few bars or Hype). Night Shift's draw comes at the start of each later turn, so it is in those turns' hands, not here; only Night Shift+ draws as it is played.")
    L.append("")
    L.append("| draw card | plays | cards drawn by its words | cards drawn in all during its plays | plays whose own draw brought nothing |")
    L.append("|---|---|---|---|---|")
    for k, d in sorted(draw.items(), key=lambda kv: -kv[1]["plays"]):
        L.append(f"| {k} | {d['plays']} | {d['own']} | {d['drawn']} | {d['zero']} |")
    L.append("")
    L.append("Cards drawn mid-turn by trophies and powers, by name (all seven runs):")
    L.append("")
    L.append("| drawn by | cards |")
    L.append("|---|---|")
    for k, v in sorted(tro.items(), key=lambda kv: -kv[1]):
        L.append(f"| {k} | {v} |")
    return L


def counts_md(rows):
    L = []
    cur = [x for x in rows if x["content"] == CURRENT_CONTENT]
    if not cur:
        return ["(no turns)"]
    by_run = {}
    for x in cur:
        by_run.setdefault(x["run"], []).append(x)
    L.append("| run | turns | draw plays | cards drawn mid-turn (by cards' words / by trophies and powers) | cards seen a turn (mean) | turns with a calm play | calm played last | calm plays with panic in the cage | calm cards left in hand at the end | doors shut | bursts | doors held | health lost to hits |")
    L.append("|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for run, xs in by_run.items():
        tc = [x for x in xs if x["calmPlays"] > 0]
        L.append(f"| {run[:10]} | {len(xs)} | {sum(x['drawPlays'] for x in xs)} | {sum(x['drawnMid'] for x in xs)} ({sum(x['drawnByCards'] for x in xs)} / {sum(x['drawnByOthers'] for x in xs)}) | {round(statistics.mean(x['seen'] for x in xs), 2)} | {len(tc)} | {sum(1 for x in tc if x['calmLast'])} of {len(tc)} | {sum(x['calmWithPanic'] for x in xs)} of {sum(x['calmPlays'] for x in xs)} | {sum(x['calmsLeftInHand'] for x in xs)} | {sum(x['doorShut'] for x in xs)} | {sum(x['burst'] for x in xs)} | {sum(x['held'] for x in xs)} | {sum(x['taken'] for x in xs)} |")
    return L


PREAMBLE = """Every Beast run in the site's logs (`hosted-runs/runlogs`, fetched 2026-12-21), replayed action by action through the
beast engine of a build whose content hash and schema match the run's header; every action was legal where it was taken,
and the state hashes each log carries (its start, the ends of fights, its end) matched. Seven of the owner's runs are on content `d70b9a73` (build 2fed09d5, the content he played; builds
340fb6b1 and f8060347 share it but no run header names them). Three earlier owner runs (2026-12-13) and four runs of a
probable automated driver are on content `ac0979fe`, an older design (a pen with days chalked, things run in at the
press): their state lines are the pen's own words and they are not the content being tuned.

How to read a turn: the hand is the hand as the turn starts; plays are numbered in the order played. `[DRAW]` marks a
card whose words draw, `[CALM]` a card whose words calm the cage. After each play: the cards it drew (by the card or a
trophy), what calm did (the panic in the cage before it and the push before and after), the cage's bars, push and Hype
where they changed, and each thing whose Fright (shown as Fright/nerve), panic or place changed. "RAN IN" is the rules'
run-in (Fright reached nerve); panic is Fright past nerve, which pushes the bars one harder each point in the cage.
The end of a turn says how the door went, the health lost to hits (Block shown as it stood), and the cards left in hand.
The owner's words are read here as the rules': his "break" as a thing whose Fright reaches its nerve, so it runs in, and
his "terrified" as panic, Fright past its nerve. Below, only the rules' words are used. On content d70b9a73 Hard puts one Buffering (a card
that does nothing and takes a place in the hand) in every deck."""

WHO_TEXT = """Fourteen of the 27 logs are the Beast's (the rest are noir, delve, mothlight and last-train). Two browsers
played them, told apart by the header and by timing, not by any field that names a person.

- Player id p-837b79bc, a 1728-pixel window at pixel ratio 2 (the screen of the owner's runs of the other games, under
  their own ids): ten runs, three on 2026-12-13 and seven on 2026-12-20 from 18:26 to 23:58 UTC, all on Hard, each header
  naming a build the site served, 66 to 893 actions, 5 to 94 minutes of action time; its ends of turn come at any time
  after the play before (2 of 383 fell in the 1.20 to 1.23 s band), and every run has plays made in about a second
  (each run's fastest play took 0.8 to 1.0 s). These are the owner's.
- Player id p-05feb79d, a 1440x900 window at pixel ratio 1 (the size of the noir run four minutes before it, from another
  id): four runs on 2026-12-20 from 16:36 to about 17:12 UTC (the last has no end; its actions sum to 16 minutes), three
  on Regular, each a single fight of 22 to 43 actions. No header names a commit, where the site's own client then named
  d6710594. Its ends of turn came 1.20 to 1.23 s after the play before in 19 of 29, as a script that waits a fixed time
  would, while its plays took 3.0 s to 96 s (never one in under 3 s). These are kept apart as a probable automated driver.

Neither the length of a play nor a hovered tooltip tells them apart: both hovered a card's tooltip before most plays.
I am not certain of the driver: nothing in a log says who drove the browser, and the brief's "17:40 to 18:15 UTC" matches
no Beast run here (none starts in that window). Builds 340fb6b1 and f8060347 (content d70b9a73) appear in no run header:
the owner's last run, r-9ad8ad8a, began on 2fed09d5 at 22:24 and ran to 23:58, across both deploys, so they may have
served its page after a reload, but the log records only the build that started it. Their content is the same, so the
replay is the same."""

NOT_READ = """## What could not be read, and how each gap was handled

- No run was left unread. Each was replayed through the beast engine of a build whose content hash and schema match its
  header (`tools/probe-digest/dump.ts` on a kept scratch copy of the build, made by `tools/probe-digest/copy-build.ts`,
  both in the probe worktree): the seven owner runs of 2026-12-20 on 2fed09d5, the three owner runs of 2026-12-13 and the
  four driver runs on d6710594 (content ac0979fe). A replay checks that every action is legal where it was taken and
  that the start state, the state hashes the log carries (one to seventeen a run, at the ends of fights) and the final
  state match; all did. Run r-3394d5a0 has no end and no action hashes, so only its start and the legality of each action
  were checked.
- The four driver runs name no commit. `pnpm yard runs` refuses them for that ("it names no build"). They were read on
  d6710594 because their content hash and schema are that build's; the commit that drew them is unknown.
- `pnpm yard owner-runs` on the probe tree (6d3fa854, content 2fb57695) refused all fourteen: for a game the shell draws
  it names the build to use but does not copy it (`reports/owner-runs.out.txt`). Run on 2fed09d5's own copy, it read the
  seven current-content runs (`reports/owner-runs-on-2fed09d5.txt`); it reports how each ended and how many actions, no
  more, for a shell game.
- `pnpm yard runs` read the ten owner runs on their own builds (`reports/runs/runs.txt`), but its beast table pools the
  three old-design runs with the seven current ones (one tuning, one difficulty), leaves the act column empty, and has
  no rows for cards offered and taken or the biggest turns for this game. This digest's own tables count the seven
  current runs only.
- Hype is shown only once a card in the deck names it (the screen's rule); a turn where the screen hid it says "Hype -".
- The time of each action is the client's own measure (`ms` less the replay it waited for); a run's wall-clock end is
  its footer's time, which r-3394d5a0 lacks.
- Builds 340fb6b1 and f8060347 are in no run header (see above); the replay of content d70b9a73 is the same whichever of
  the three served it.
- `trace.ts` and `digest.ts` in the sim's tools play the sim's own fixed seeds; they read no person's run and were not
  used. `runlog.ts` was run on each build copy (`reports/runlog-2fed09d5/`, `reports/runlog-ac0979fe-on-d6710594/`): its
  `<run>.turns.md` is the engine's own narration, action by action, and agrees with this digest, which is built from the
  same replay.
- The fights met and won, and the three cards played most in every fight, were checked against `yard runs`' table for
  the owner's ten runs: all 44 fights agree."""

COUNTS_HEAD = """## Counts per run (owner, content d70b9a73)

Each is a plain count over every turn of the run as replayed; no rate is a measure across runs (seven runs). "Calm
played last" counts the turns whose last card played was a calm card, of the turns with a calm play.
"""

if __name__ == "__main__":
    main()
