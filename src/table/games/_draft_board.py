"""What a seat sees of a drafted match (the shape is ``src/table/games/mtg.py``'s), and how a combat will end."""
from __future__ import annotations

import random
import urllib.parse
from typing import Any, Optional

from src.ai.draft import combat
from src.ai.draft.port import SEAT_INDEX, SEATS, DraftGame, way_words, ways
from src.ai.draft.words import Words
from src.engine import draft_core as D
from src.table.game import Happening

STEP = {"mulligan": "mulligan", "untap": "upkeep", "draw": "draw", "main1": "main1", "to combat": "main1", "combat": "begin",
        "attack": "attackers", "attacked": "attackers", "blocks": "blockers", "blocked": "blockers", "damage": "damage",
        "end of combat": "end_combat", "main2": "main2", "to end": "end", "end": "end", "cleanup": "cleanup"}
FIGHTING = ("attacked", "blocks", "blocked", "damage", "end of combat")
HIDDEN = {"too big for power 2": "can't be blocked by power 2 or less", "unblockable": "can't be blocked", "cannot block": "can't block"}


def picture(card: D.Card, kind: str = "art") -> str:
    """Where a card's painting (``art``) or the whole printed card (``face``) is served."""
    return f"/api/pic/cube/{kind}/{card.picture}"


def board(game: DraftGame, seat: str) -> dict[str, Any]:
    g, me = game.g, SEAT_INDEX[seat]
    cards: dict[str, Any] = {}
    here = D.moves(g) if g.ask is not None and g.ask.seat == me and g.ask.kind in ("main", "respond") else []

    def show(oid: str) -> str:
        if oid in g.obj and oid not in cards:
            cards[oid] = card(g, g.obj[oid], me, here)
        return oid

    out = {
        "turn": max(1, g.turn), "active": "you" if g.active == me else "foe", "step": STEP[g.step],
        "you": side(game, me, me, show), "foe": side(game, 1 - me, me, show),
        "stack": [item(g, it, me, show) for it in reversed(g.stack)],
        "combat": fight(game, me, show), "ask": ask(game, me, show),
        "stops": None if me not in game.people else {"hold": bool(g.wary >> me & 1), "you": [], "foe": []},
    }
    out["cards"] = cards
    return out


def side(game: DraftGame, s: int, me: int, show: Any) -> dict[str, Any]:
    g = game.g
    table = [g.obj[i] for i in g.bf if g.obj[i].ctl == s]
    creatures = [o.id for o in table if D.is_creature(o)]
    lands = [o.id for o in table if o.card.land]
    held = g.hand[s] if s == me else [i for i in g.hand[s] if i in g.known[me]]
    top = []
    for i in g.lib[s]:
        if i not in g.known[me]:
            break
        top.append(i)
    sources = D.sources(g, s)
    mana = {"total": len(sources)}
    for c in D.COLORS:
        n = sum(1 for _, makes, _ in sources if c in makes)
        if n:
            mana[c] = n
    return {
        "id": SEATS[s], "life": g.life[s], "hand": [show(i) for i in held], "hand_size": len(g.hand[s]), "library": len(g.lib[s]),
        "top": [show(i) for i in top], "creatures": [show(i) for i in creatures], "lands": [show(i) for i in lands],
        "others": [show(o.id) for o in table if o.id not in creatures and not o.card.land],
        "graveyard": [show(i) for i in g.grave[s]], "exile": [show(i) for i in g.exile if g.obj[i].owner == s],
        "pool": {c: g.pool[s].count(c) for c in D.COLORS if c in g.pool[s]}, "mana": mana,
        "land_drop": g.active == s and g.lands[s] < 1,
    }


def card(g: D.Game, o: D.Obj, me: int, here: list[tuple]) -> dict[str, Any]:
    """One card as it is now. What is none or no is left out."""
    c = o.card
    v = D.view(g).get(o.id) if o.zone == "bf" else None
    order = ("Legendary", "Basic", "Token", "Kindred", "Enchantment", "Artifact", "Land", "Creature", "Instant", "Sorcery")
    out: dict[str, Any] = {
        "name": c.name, "types": [t for t in order if t in c.types], "line": c.type_line, "text": c.text,
        "cost": c.printed_cost or None, "value": c.mv, "colors": sorted(c.colors, key=D.COLORS.index), "rarity": c.rarity,
        "art": picture(c), "face": picture(c, "face"), "artist": c.artist, "token": o.token,
        "prize": o.zone == "hand" and o.id in g.prize,
    }
    if o.zone == "hand" and o.owner == me and not c.land:
        now = D.cost_of(g, me, o.id)
        if c.delve:
            now = now.less(len(g.grave[me]))
        if now.value != c.cost.value:
            out.update(cost=words_of(now), printed=c.printed_cost)
    if o.zone in ("hand", "grave", "exile"):
        found = ways(g, o.id, here)
        if len(found) > 1:
            out["modes"] = [way_words(c, w) for w in found]
    if v is not None:
        out.update(power=v.p, toughness=v.t, base=[c.p, c.t] if c.creature else [v.p, v.t], sick=D.sick(g, o),
                   keywords=sorted(HIDDEN.get(k, k) for k in v.kw))
    elif c.creature or "Vehicle" in c.subs:
        out.update(power=c.p, toughness=c.t, base=[c.p, c.t], keywords=sorted(HIDDEN.get(k, k) for k in c.kw))
    if o.zone == "bf":
        out.update(damage=o.dmg, tapped=o.tapped, on=o.att, counters={"+1/+1": o.plus} if o.plus else {},
                   held=[g.obj[i].card.name for i, _ in o.link if g.obj[i].zone == "exile"])
    if c.acts:
        out["uses"] = [{"label": a.label, "cost": words_of(a.cost) if a.cost.value or a.cost.x else "", "tap": a.tap} for a in c.acts]
    return {k: x for k, x in out.items() if k in ("name", "types", "line", "text") or not (x is None or x is False or x == [] or x == {})}


def words_of(cost: D.Cost) -> str:
    pips = "".join("{" + "/".join(p) + "}" for p in cost.pips)
    return ("{X}" * cost.x) + (f"{{{cost.generic}}}" if cost.generic or not (pips or cost.x) else "") + pips


def item(g: D.Game, it: D.Item, me: int, show: Any) -> dict[str, Any]:
    spell = it.kind == "spell"
    text = it.label or ("" if not spell else it.card.modes[it.mode].label if len(it.card.modes) > 1 else "")
    return {"id": it.src if spell else it.id, "card": show(it.src) if it.src in g.obj else None, "name": it.card.name,
            "by": "you" if it.ctl == me else "foe", "kind": it.kind if it.kind in ("spell", "ability") else "trigger",
            "text": text or it.card.text, "targets": [t[0] for t in it.tg if t is not None], "x": it.x or None}


def ask(game: DraftGame, me: int, show: Any) -> Optional[dict[str, Any]]:
    from src.ai.draft.port import HAND
    g = game.g
    a = g.ask
    if a is None or a.seat != me or g.over is not None:
        return None
    kind = HAND.decision(game).kind if me in game.people else a.kind
    words = Words(g, me)
    options = []
    for option in a.options:
        on = option if isinstance(option, str) else option[1] if isinstance(option, tuple) and option[0] in ("top", "bottom", "cast") else None
        options.append({"id": option if isinstance(option, str) else str(option), "label": words.pick(option),
                        "card": show(on) if on in g.obj else None})
    source = a.source if a.source in g.obj and visible(g, a.source, me) else None
    return {"kind": "divide" if a.window == "order" else kind, "prompt": a.prompt, "source": show(source) if source else None,
            "options": options, "picked": [], "least": 1, "most": 1}


def happening(game: DraftGame, me: int, kind: str, source: Optional[str], facts: dict[str, Any]) -> Happening:
    """One thing that happened inside a move (``core.tell``), as a step of its own."""
    g, words = game.g, Words(game.g, me)
    active, name = "you" if g.active == me else "foe", words.name(source)
    by, targets, beats = active, (), ()
    if "by" in facts:
        by = "you" if facts["by"] == me else "foe"
    if kind in ("cast", "act", "trigger"):
        targets = tuple(t[0] for t in g.stack[-1].tg if t is not None)
        label = {"cast": f"Cast {name}", "act": f"{name}: use its ability", "trigger": f"{name}'s ability goes off"}[kind]
    elif kind == "resolve":
        label = f"{name} enters" if facts["spell"] and g.obj[source].zone == "bf" else f"{name}{'' if facts['spell'] else "'s ability"} happens"
        beats = ({"kind": "falls", "source": source, "targets": list(facts["at"])},) if facts["at"] else ()  # on what still stands
    elif kind == "turn":
        label = "Your turn" if g.active == me else "Their turn"
    elif kind == "attack":
        targets, label = (SEATS[1 - g.active],), words.move(("attack", facts["sent"]))
    elif kind == "block":
        by = "foe" if g.active == me else "you"
        targets, label = tuple(b for b, _ in facts["blocks"]), words.move(("block", facts["blocks"]))
    elif kind == "damage":
        hit = {s: sum(n for _, to, n in facts["strikes"] if to == SEATS[s]) for s in (me, 1 - me)}
        took = [f"{'you take' if s == me else 'they take'} {n}" for s, n in hit.items() if n]
        targets = tuple(dict.fromkeys(to for _, to, _ in facts["strikes"]))
        label = ("First strike" if facts["first"] else "Combat damage") + (": " + ", ".join(took) if took else "")
        beats = blows(facts["strikes"], g.blk)
    else:
        label = ""
    return Happening(kind, label, board(game, SEATS[me]), by, source, targets, beats)


def blows(strikes: tuple, blocked: dict[str, list[str]]) -> tuple[dict[str, Any], ...]:
    """The blows of a fight, one lane after another: what the attacker does, and what those before it strike back."""
    lane = {b: a for a, bs in blocked.items() for b in bs}
    lanes: dict[str, list] = {}
    for source, target, amount in strikes:
        lanes.setdefault(lane.get(source, source), []).append([source, target, amount])
    return tuple({"kind": "blow", "source": hits[0][0], "targets": list(dict.fromkeys(to for _, to, _ in hits)), "blows": hits}
                 for hits in lanes.values())


def visible(g: D.Game, oid: str, me: int) -> bool:
    o = g.obj[oid]
    return o.zone not in ("hand", "lib") or (o.zone == "hand" and o.owner == me) or oid in g.known[me]


# ---------------------------------------------------------------- combat
def fight(game: DraftGame, me: int, show: Any) -> Optional[dict[str, Any]]:
    """The combat on the table or being placed, with how it will end."""
    g = game.g
    mine = me in game.people and g.ask is not None and g.ask.seat == me
    placing = mine and g.active == me and (g.ask.kind == "attack" or (g.step == "main1" and bool(game.placed)))
    if not placing and not (g.step in FIGHTING and g.att):
        return None
    if placing:
        stage, attackers, blocks = "placing", [a for a, _ in game.placed], []
    else:
        attackers = list(g.att)
        stage = "done" if g.step == "end of combat" else "blocked" if any(g.blk.values()) or g.step not in ("attacked", "blocks") else "attacked"
        blocks = [(b, a) for a, bs in g.blk.items() for b in bs] if stage != "attacked" else list(game.placed) if mine and g.active != me else []
    foe = SEATS[1 - g.active]
    lanes = [{"attacker": show(a), "at": foe, "blockers": [show(b) for b, x in blocks if x == a], "dies": False, "kills": [],
              "through": 0} for a in attackers]
    out: dict[str, Any] = {"by": "you" if g.active == me else "foe", "stage": stage, "lanes": lanes, "result": None, "strikes": [], "could": []}
    if stage == "done" or g.ask is not None and g.ask.kind not in ("main", "respond", "attack", "block"):
        return out  # a question lies open: what is chosen (a creature to sacrifice) may change the fight
    after, strikes = played_out(g, me, tuple(attackers), tuple(blocks), stage)
    dead = [i for i in g.bf if g.obj[i].stamp != after.obj[i].stamp or after.obj[i].zone != "bf"]
    out["result"] = {"you": after.life[me], "foe": after.life[1 - me], "dies": dead}
    out["strikes"] = strikes
    for lane in lanes:
        lane.update(dies=lane["attacker"] in dead, kills=[b for b in lane["blockers"] if b in dead],
                    through=sum(s["amount"] for s in strikes if s["from"] == lane["attacker"] and s["to"] == lane["at"]))
    if placing or (stage == "attacked" and g.active != me):
        coming = D.can_attack(g, g.active) if placing else attackers
        able = combat.ready_blockers(g, 1 - g.active)
        for a in combat.units(g, coming):
            for b in able:
                if combat.may_block(b, a) and not a.f & combat.MENACE:
                    _, falls, dead_, _ = combat.fight(a, (b,))
                    out["could"].append({"blocker": b.id, "attacker": a.id, "blocker_dies": bool(dead_), "attacker_dies": falls})
    return out


def played_out(g: D.Game, me: int, attackers: tuple, blocks: tuple, stage: str) -> tuple[D.Game, list[dict[str, Any]]]:
    """A copy taken to the end of this combat with nobody doing anything more, and the blows struck in it."""
    strikes: list[dict[str, Any]] = []

    def struck(kind: str, _source: Optional[str], facts: dict) -> None:
        if kind == "damage":
            strikes.extend({"step": 1 if facts["first"] else 2, "from": a, "to": b, "amount": n} for a, b, n in facts["strikes"])

    h = D.clone(g)
    h.log, h.quiet = None, -1       # nobody answers
    D.redeal(h, me, random.Random(0))
    h.witness = struck
    turn = h.turn
    for _ in range(60):
        a = h.ask
        if a is None or h.turn != turn or h.step in ("main2", "end of combat", "to end", "end"):
            break
        if a.kind in ("main", "respond"):
            D.apply(h, D.PASS)
        elif a.kind == "attack":
            able = D.can_attack(h, h.active)
            D.apply(h, ("attack", tuple(dict.fromkeys([i for i in attackers if i in able] + D.must_attack(h)))))
        elif a.kind == "block":
            D.apply(h, ("block", blocks if D.check_blocks(h, blocks) is None else ()))
        elif a.kind == "mulligan":
            break
        else:
            D.apply(h, ("pick", a.options[0]))
    return h, strikes
