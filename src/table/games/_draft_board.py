"""What a seat sees of a drafted match (the shape is ``src/table/games/mtg.py``'s), and how a combat will end."""
from __future__ import annotations

import random
from collections import Counter
from typing import Any, Optional

from src.ai.draft import combat
from src.ai.draft.port import SEAT_INDEX, SEATS, DraftGame, on_table, still_placed, way_words, ways
from src.ai.draft.words import Words, listed
from src.engine import draft_core as D
from src.table.game import Happening
from src.table.games._blows import blows

STEP = {"mulligan": "mulligan", "untap": "upkeep", "draw": "draw", "main1": "main1", "to combat": "main1", "combat": "begin",
        "attack": "attackers", "attacked": "attackers", "blocks": "blockers", "blocked": "blockers", "damage": "damage",
        "end of combat": "end_combat", "main2": "main2", "to end": "end", "end": "end", "cleanup": "cleanup"}
FIGHTING = ("attacked", "blocks", "blocked", "damage", "end of combat")
MARKS = frozenset({"must attack", "stays tapped", "evoked"})
BEGINS = ("They begin. You draw a card on your first turn.", "You begin, and draw no card on that turn.")
HIDDEN = {"too big for power 2": "can't be blocked by power 2 or less", "unblockable": "can't be blocked", "cannot block": "can't block"}
ENDINGS = 24        # as many ways an open choice can go are played out for a preview of a fight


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


def _passing(g: D.Game, o: D.Obj) -> set[str]:
    """What is on a creature for a while and stands on no card: it will be saved once, it is only borrowed."""
    return ({"regenerate"} if o.regen else set()) | ({"goes back"} if any(i == o.id != until for i, _, until in g.steal) else set())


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
                   keywords=sorted(HIDDEN.get(k, k) for k in v.kw | (o.marks & MARKS) | _passing(g, o)))
    elif c.creature or "Vehicle" in c.subs:
        p, t = c.pt(g, o) if c.pt is not None and o.zone in ("hand", "stack") else (c.p, c.t)    # one that counts something: as it would come now
        out.update(power=p, toughness=t, base=[c.p, c.t], keywords=sorted(HIDDEN.get(k, k) for k in c.kw))
    if o.zone == "bf":
        out.update(damage=o.dmg, tapped=o.tapped, on=o.att, counters={"+1/+1": o.plus} if o.plus else {},
                   held=[g.obj[i].card.name for i, _ in o.link if g.obj[i].zone == "exile"])
    uses = [{"label": a.label, "cost": words_of(a.cost) if a.cost.value or a.cost.x else "", "tap": a.tap} for a in c.acts]
    if c.evoke is not None and o.zone == "hand":
        uses.append({"id": "evoke", "label": "Evoke: it does its thing and dies", "cost": words_of(c.evoke), "tap": False})
    if uses:
        out["uses"] = uses
    return {k: x for k, x in out.items() if k in ("name", "types", "line", "text") or not (x is None or x is False or x == [] or x == {})}


def words_of(cost: D.Cost) -> str:
    pips = "".join("{" + "/".join(p) + "}" for p in cost.pips)
    return ("{X}" * cost.x) + (f"{{{cost.generic}}}" if cost.generic or not (pips or cost.x) else "") + pips


def item(g: D.Game, it: D.Item, me: int, show: Any) -> dict[str, Any]:
    spell = it.kind == "spell"
    text = it.label or ("" if not spell else it.card.modes[it.mode].label if len(it.card.modes) > 1 else "")
    return {"id": it.src if spell else it.id, "card": show(it.src) if it.src in g.obj else None, "name": it.card.name,
            "by": "you" if it.ctl == me else "foe", "kind": it.kind if it.kind in ("spell", "ability") else "trigger",
            "text": text or it.card.text, "targets": [on_table(g, t[0]) for t in it.tg if t is not None], "x": it.x or None}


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
    waits = D.being_aimed(g, a.seat) if a.window == "trigger" else None        # its targets are asked for one after another
    prompt = a.prompt if a.kind != "mulligan" else BEGINS[g.active == me]
    return {"kind": "divide" if a.window == "order" else kind, "prompt": prompt, "source": show(source) if source else None,
            "options": options, "picked": [t for t in waits.tg if t is not None] if waits else [], "least": int(None not in a.options),
            "most": len(waits.specs) if waits else 1}


def came_of(was: dict[str, Any], now: dict[str, Any], thrown: Any) -> str:
    """What a spell or an ability did that the board does not show by itself, in the words Magic has for it."""
    said = []
    for side, they in (("you", "you"), ("foe", "they")):
        before, after = was[side], now[side]
        life, lost = after["life"] - before["life"], len(thrown[side])
        drew = min(before["library"] - after["library"], after["hand_size"] - before["hand_size"] + lost)
        made = Counter(now["cards"][i]["name"] for i in after["creatures"] + after["others"] if i not in was["cards"] and now["cards"][i].get("token"))
        said += [f"{they} {'gain' if life > 0 else 'lose'} {abs(life)} life"] if life else []
        said += [f"{they} draw {drew if drew > 1 else 'a card'}"] if drew > 0 else []
        said += [f"{they} discard {listed(thrown[side])}"] if thrown[side] else []
        said += [f"{they} make {listed(name if n == 1 else f'{name} ×{n}' for name, n in made.items())}"] if made else []
    return ", ".join(said)


def happening(game: DraftGame, me: int, kind: str, source: Optional[str], facts: dict[str, Any], was: dict[str, Any]) -> Happening:
    """One thing that happened inside a move (``core.tell``), as a step of its own. ``was``: the board before it."""
    g, words, stands = game.g, Words(game.g, me), game
    active, name = "you" if g.active == me else "foe", facts.get("name") or words.name(source)
    by, targets, beats, now = active, (), (), None
    if "by" in facts:
        by = "you" if facts["by"] == me else "foe"
    if kind in ("cast", "act", "trigger"):
        at = tuple(t[0] for t in g.stack[-1].tg if t is not None)
        targets = tuple(on_table(g, t) for t in at)
        label = {"cast": f"Cast {name}", "act": f"{name}: use its ability", "trigger": f"{name}'s ability goes off"}[kind] + words.aimed(at)
    elif kind == "resolve":
        thrown = {side: [g.obj[i].card.name for who, i in facts["thrown"] if who == s] for side, s in (("you", me), ("foe", 1 - me))}
        now = board(game, SEATS[me])
        what, stays = came_of(was, now, thrown), facts["spell"] and g.obj[source].zone == "bf"
        label = name + ("" if facts["spell"] else "'s ability") + (" comes into play" if stays else "" if what else " happens") + (f": {what}" if what else "")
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
        stands, dead = buried(game)
        beats = blows(facts["strikes"], g.blk, {SEATS[s]: g.life[s] for s in (me, 1 - me)}, dead)
    else:
        label = ""
    return Happening(kind, label, now or board(stands, SEATS[me]), by, source, targets, beats)


def buried(game: DraftGame) -> tuple[DraftGame, set[str]]:
    """The table once the blows have fallen, without those who died of them, and who they are. The core tells of the
    blows before it takes the dead away, and a match that is over takes nobody away any more."""
    then = game.copied()
    h, life = then.g, then.g.life
    h.life = [max(1, n) for n in life]
    while D.state_based(h):
        pass
    h.life = life
    return then, {i for i in game.g.bf if h.obj[i].zone != "bf" or h.obj[i].stamp != game.g.obj[i].stamp}


def visible(g: D.Game, oid: str, me: int) -> bool:
    o = g.obj[oid]
    return o.zone not in ("hand", "lib") or (o.zone == "hand" and o.owner == me) or oid in g.known[me]


# ---------------------------------------------------------------- combat
def fight(game: DraftGame, me: int, show: Any) -> Optional[dict[str, Any]]:
    """The combat on the table or being placed, with how it will end."""
    g = game.g
    mine = me in game.people and g.ask is not None and g.ask.seat == me
    placing = mine and g.active == me and (g.ask.kind == "attack" or bool(game.placed) and g.step in ("main1", "attack"))
    if not placing and not (g.step in FIGHTING and g.att):
        return None
    if placing:
        stage, attackers, blocks = "placing", [a for a, _ in still_placed(game)], []
    else:
        attackers = list(g.att)
        stage = "done" if g.step == "end of combat" else "blocked" if any(g.blk.values()) or g.step not in ("attacked", "blocks") else "attacked"
        blocks = [(b, a) for a, bs in g.blk.items() for b in bs] if stage != "attacked" else still_placed(game) if mine and g.active != me else []
    foe = SEATS[1 - g.active]
    lanes = [{"attacker": show(a), "at": foe, "blockers": [show(b) for b, x in blocks if x == a], "dies": False, "kills": [],
              "through": 0} for a in attackers]
    out: dict[str, Any] = {"by": "you" if g.active == me else "foe", "stage": stage, "lanes": lanes, "result": None, "strikes": [], "could": []}
    if stage == "done" or g.over is not None or g.ask is not None and g.ask.seat != me and g.ask.kind not in ("main", "respond", "attack", "block"):
        return out      # what they are choosing from is theirs to know
    ends = endings(g, me, tuple(attackers), tuple(blocks))
    after, strikes = ends[0]
    falls = [{i for i in g.bf if g.obj[i].stamp != h.obj[i].stamp or h.obj[i].zone != "bf"} for h, _ in ends]
    dead, perhaps = set.intersection(*falls), set.union(*falls)
    out["result"] = {"you": after.life[me], "foe": after.life[1 - me], "dies": [i for i in g.bf if i in dead]}
    out["strikes"] = strikes
    for lane in lanes:
        hits = [sum(s["amount"] for s in struck if s["from"] == lane["attacker"] and s["to"] == lane["at"]) for _, struck in ends]
        lane.update(dies=lane["attacker"] in dead, kills=[b for b in lane["blockers"] if b in dead], through=min(hits))
        if max(hits) > min(hits):
            lane["most"] = max(hits)
        if maybe := [i for i in (lane["attacker"], *lane["blockers"]) if i in perhaps - dead]:
            lane["maybe"] = maybe
    if comes := arrivals(g, me, [h for h, _ in ends]):
        out["result"]["comes"] = comes
    coming = combat.units(g, D.can_attack(g, g.active) if placing else attackers)
    able = combat.ready_blockers(g, 1 - g.active)
    if g.active == me and stage in ("placing", "attacked"):     # how they block is still theirs to say
        for lane in lanes:
            a = next(u for u in coming if u.id == lane["attacker"])
            lane["open"] = sum(combat.may_block(b, a) for b in able) > bool(a.f & combat.MENACE)
        stops = combat.most_stopped([u for u in coming if u.id in attackers], able)
        ends = ends + (endings(g, me, tuple(attackers), stops) if stops else [])
    span = {who: sorted({h.life[s] for h, _ in ends}) for who, s in (("you", me), ("foe", 1 - me))}
    if spans := {who: [n[0], n[-1]] for who, n in span.items() if len(n) > 1}:
        out["result"]["between"] = spans
    if placing or (stage == "attacked" and g.active != me):
        for a in coming:
            for b in able:
                if combat.may_block(b, a) and not a.f & combat.MENACE:
                    _, falls_, dead_, _ = combat.fight(a, (b,))
                    out["could"].append({"blocker": b.id, "attacker": a.id, "blocker_dies": bool(dead_), "attacker_dies": falls_})
    return out


def endings(g: D.Game, me: int, attackers: tuple, blocks: tuple) -> list[tuple[D.Game, list[dict[str, Any]]]]:
    """Copies taken to the end of this combat with nobody doing anything more, and the blows struck in each: one for
    every way the choices on the way can go (who is hit first, who gets the counter)."""
    first = D.clone(g)
    first.log, first.quiet = None, -1       # nobody answers
    D.redeal(first, me, random.Random(0))
    open_, done, turn = [(first, [])], [], g.turn
    while open_:
        h, strikes = open_.pop(0)

        def struck(kind: str, _source: Optional[str], facts: dict, strikes: list = strikes) -> None:
            if kind == "damage":
                strikes.extend({"step": 1 if facts["first"] else 2, "from": a, "to": b, "amount": n} for a, b, n in facts["strikes"])

        h.witness = struck
        if h.ask is None:
            D.advance(h)                    # it was told of in the middle of a move
        for _ in range(60):
            a = h.ask
            if a is None or h.turn != turn or h.step in ("main2", "end of combat", "to end", "end") or a.kind == "mulligan":
                break
            if a.kind in ("main", "respond"):
                D.apply(h, D.PASS)
            elif a.kind == "attack":
                able = D.can_attack(h, h.active)
                D.apply(h, ("attack", tuple(dict.fromkeys([i for i in attackers if i in able] + D.must_attack(h)))))
            elif a.kind == "block":
                D.apply(h, ("block", blocks if D.check_blocks(h, blocks) is None else ()))
            else:
                for option in a.options[1:]:
                    if len(open_) + len(done) + 1 >= ENDINGS:
                        break
                    other = D.clone(h)
                    D.apply(other, ("pick", option))
                    open_.append((other, list(strikes)))
                D.apply(h, ("pick", a.options[0]))
        done.append((h, strikes))
    return done


def arrivals(g: D.Game, me: int, ends: list[D.Game]) -> list[dict[str, Any]]:
    """What stands on the table after the fight that is not there now, however the choices in it go: whoever comes back
    from exile, tokens made on the way."""
    def new(h: D.Game) -> Counter:
        return Counter((o.ctl, o.card) for i in h.bf if (o := h.obj[i]).token and i not in g.obj or i in g.obj and g.obj[i].zone != "bf" and visible(g, i, me))
    always = new(ends[0])
    for h in ends[1:]:
        always &= new(h)
    return [{"name": card.name, "art": picture(card), "by": "you" if s == me else "foe", "n": n} for (s, card), n in always.items()]
