"""What a seat sees of a drafted match (the shape is ``src/table/games/mtg.py``'s), and how a combat will end."""
from __future__ import annotations

import json
import random
from collections import Counter
from statistics import fmean as mean
from typing import Any, Callable, NamedTuple, Optional

from src.ai.draft import combat
from src.ai.draft.port import SEAT_INDEX, SEATS, DraftGame, on_table, still_placed, way_words, ways
from src.ai.draft.value import value
from src.ai.draft.words import Words, listed
from src.cards.cube import PRINTED
from src.engine import draft_core as D
from src.table.game import Happening
from src.table.games._as_cast import as_cast, bullets
from src.table.games._blows import blows

STEP = {"mulligan": "mulligan", "untap": "upkeep", "draw": "draw", "main1": "main1", "to combat": "main1", "combat": "begin",
        "attack": "attackers", "attacked": "attackers", "blocks": "blockers", "blocked": "blockers", "damage": "damage",
        "end of combat": "end_combat", "main2": "main2", "to end": "end", "end": "end", "cleanup": "cleanup"}
FIGHTING = ("attacked", "blocks", "blocked", "damage", "end of combat")
MARKS = frozenset({"must attack", "stays tapped", "evoked"})
BEGINS = ("They begin. You draw a card on your first turn.", "You begin, and draw no card on that turn.")
HIDDEN = {"too big for power 2": "can't be blocked by power 2 or less", "unblockable": "can't be blocked", "cannot block": "can't block"}
ENDINGS = 24        # as many ways the open choices can go are played out for a preview of a fight
DEALS = 4           # and where cards nobody has seen come into it, each in so many deals of them


#: Sets printed in the frame of before 2003: grey letters on black, and words the rules have not used for twenty years ("Summon Specter", "Ignore this effect if opponent has no cards left in hand").
_OLD_SETS = frozenset("lea leb 2ed arn atq 3ed leg drk fem 4ed ice hml all mir vis 5ed por wth tmp sth exo p02 usg ulg 6ed uds ptk mmq nem pcy inv pls 7ed apc ody tor jud ons lgn scg".split())
OLD = frozenset(c["name"] for c in json.loads(PRINTED.read_text(encoding="utf-8")) if c["set"] in _OLD_SETS)


def picture(card: D.Card, kind: str = "art") -> str:
    """Where a card's painting (``art``) or the whole printed card (``face``) is served."""
    return f"/api/pic/cube/{kind}/{card.picture}"


def board(game: DraftGame, seat: str) -> dict[str, Any]:
    fought = game
    if game.g.over is not None:
        game, _ = buried(game)      # who died of the last fight does not stand there on the last page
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
        "stack": [item(g, it, me, show, cards) for it in reversed(g.stack)],
        "combat": foreseen(fought, me, show) or fight(fought, me, show), "ask": ask(game, me, show),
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
        "pool": {c: g.pool[s].count(c) for c in "WUBRGC" if c in g.pool[s]}, "mana": mana,
        "land_drop": g.active == s and g.lands[s] < 1,
        **({"throws": n} if g.active == s and (n := len(g.hand[s]) - D.keeps(g, s)) > 0 else {}),  # so many are thrown away at the end of the turn
        "bodies": [show(i) for i in held if g.obj[i].card.creature and g.obj[i].card.evoke is None],  # the creatures in the hand that come to stay, for the tutorial
        "first_lands": [show(i) for i in _first_lands(g, s, held)],  # and the lands to play first
    }


def _first_lands(g: D.Game, s: int, held: list[str]) -> list[str]:
    """Of the lands in the hand those that make a colour the cheapest creature there still waits for; all of them when none does."""
    lands = [i for i in held if g.obj[i].card.land]
    made = {c for i in g.bf if g.obj[i].ctl == s and g.obj[i].card.land for c in g.obj[i].card.taps or ""}
    for body in sorted((g.obj[i].card for i in held if g.obj[i].card.creature), key=lambda card: card.mv):
        if right := [i for i in lands if body.colors.difference(made).intersection(g.obj[i].card.taps or "")]:
            return right
    return lands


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
        "art": picture(c), "face": picture(c, "face"), "artist": c.artist, "token": o.token, "old": c.name in OLD,
        "prize": o.zone == "hand" and o.id in g.prize,
    }
    if o.zone == "hand" and o.owner == me and not c.land:
        now = D.cost_of(g, me, o.id)
        if c.delve:
            now = now.less(len(g.grave[me]))
        own = [m for m in here if len(m) > 1 and m[1] == o.id]
        swaps = bool(own) and all(m[0] == "act" and c.acts[m[2]].swap for m in own)
        if swaps:     # in the middle of a fight only its Ninjutsu can be paid, and that is the price
            now = c.acts[own[0][2]].cost
        if swaps or now.value != c.cost.value:
            out.update(cost=words_of(now), printed=c.printed_cost)
    elif (how := "flashback" if o.zone == "grave" and c.flashback is not None else "free" if (o.id, me, g.turn) in g.free and not c.land else None):
        out.update(cost=words_of(D.cost_of(g, me, o.id, how)), printed=c.printed_cost)
    if (o.id, me, g.turn) in g.free:
        out["free"] = True      # until this turn ends
    if o.zone in ("hand", "grave", "exile"):
        found = ways(g, o.id, here)
        if len(found) > 1:
            out["modes"] = [way_words(c, w) for w in found]
    if v is not None:
        out.update(power=v.p, toughness=v.t, base=[c.p, c.t] if c.creature else [v.p, v.t], sick=D.sick(g, o),
                   keywords=sorted(HIDDEN.get(k, k) for k in v.kw | (o.marks & MARKS) | _passing(g, o)))
    elif c.creature or "Vehicle" in c.subs:
        p, t = c.pt(g, o) if c.pt is not None and o.zone in ("hand", "stack") else (c.p, c.t)    # one that counts something: as it would come now
        out.update(power=p, toughness=t, base=[c.p, c.t], keywords=sorted(HIDDEN.get(k, k) for k in c.kw), sick=o.zone == "bf" and D.sick(g, o))
    if o.zone == "exile":
        out.update(_awaits(g, o))
    if o.zone == "bf":
        out.update(damage=o.dmg, tapped=o.tapped, on=o.att, counters={"+1/+1": o.plus} if o.plus else {},
                   held=[i for i, stamp in o.link if g.obj[i].zone == "exile" and g.obj[i].stamp == stamp])
        if lent := next((until for i, _, until in reversed(g.steal) if i == o.id != until), None):     # until this turn ends, or as long as that card stands
            out["lent"] = "end" if lent == "end" else g.obj[lent].card.name
    uses = [{"label": a.label, "cost": words_of(a.cost) if a.cost.value or a.cost.x else "", "tap": a.tap} for a in c.acts]
    if c.evoke is not None and o.zone == "hand":
        uses.append({"id": "evoke", "label": "Evoke: it does its thing and dies", "cost": words_of(c.evoke), "tap": False})
    if uses:
        out["uses"] = uses
    return {k: x for k, x in out.items() if k in ("name", "types", "line", "text") or not (x is None or x is False or x == [] or x == {})}


def _awaits(g: D.Game, o: D.Obj) -> dict[str, str]:
    """What brings an exiled card back: ``held_by``, who holds it for as long as they stand, or ``returns``, the step it waits for."""
    held = (o.id, o.stamp)
    by = next((g.obj[i].card.name for i in g.bf if held in g.obj[i].link), None)
    if by is not None:
        return {"held_by": by}
    return next(({"returns": when} for when, _, _, data, _, _ in g.delayed if isinstance(data, tuple) and held in data), {})


def words_of(cost: D.Cost) -> str:
    pips = "".join("{" + "/".join(p) + "}" for p in cost.pips)
    return ("{X}" * cost.x) + (f"{{{cost.generic}}}" if cost.generic or not (pips or cost.x) else "") + pips


def item(g: D.Game, it: D.Item, me: int, show: Any, cards: dict[str, Any]) -> dict[str, Any]:
    spell, there, text = it.kind == "spell", it.src in g.obj, it.label or it.card.text
    if there:
        show(it.src)
    if spell:
        so = _cast_so(g, it)
        text = so["text"]
        if there:
            cards[it.src] = {**cards[it.src], **so}
    return {"id": it.src if spell else it.id, "card": it.src if there else None, "name": it.card.name, **({} if there else {"art": picture(it.card)}),
            "by": "you" if it.ctl == me else "foe", "kind": it.kind if it.kind in ("spell", "ability") else "trigger",
            "text": text, "targets": [on_table(g, t[0]) for t in it.tg if t is not None], "x": it.x if spell and it.card.cost.x else it.x or None}


def _cast_so(g: D.Game, it: D.Item) -> dict[str, Any]:
    """What the card of a spell says and cost with all that was chosen as it was cast: an answer hangs on it."""
    c, said = it.card, bullets(it.card.text)
    text = c.text if len(c.modes) < 2 else said[it.mode] if len(said) == len(c.modes) else c.modes[it.mode].label
    cost = {"flashback": c.flashback, "evoke": c.evoke}.get(it.how) or c.cost
    if it.kick:
        cost = cost.plus(c.kicker)
    x = it.x if cost.x else None
    out = {"text": as_cast(text, x, None if c.kicker is None else bool(it.kick))}
    if it.how != "free" and (paid := words_of(cost.with_x(x or 0))) != words_of(c.cost):
        out.update(cost=paid, printed=c.printed_cost)
    if x and c.creature and c.enters is not None:       # it comes with so many counters
        plus = c.enters(g, g.obj[it.src], x)
        out.update(power=c.p + plus, toughness=c.t + plus)
    return out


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
            "options": options, "picked": [t for t in waits.tg if t is not None] if waits else [] if a.again else list(a.got),
            "least": int(None not in a.options), "most": len(waits.specs) if waits else 1,
            **({"lay": {"of": a.of, "got": list(a.got), "again": a.again, "more": D.one_more(g, me)}} if a.of > 1 else {})}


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
    h, life, drawn = then.g, then.g.life, then.g.drawn
    h.life, h.drawn = [max(1, n) for n in life], [max(0, n) for n in drawn]  # whoever has lost, by either, would be said to have lost again and again
    while D.state_based(h):
        pass
    h.life, h.drawn = life, drawn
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
              "through": None} for a in attackers]
    out: dict[str, Any] = {"by": "you" if g.active == me else "foe", "stage": stage, "lanes": lanes, "result": None, "strikes": [], "could": []}
    if stage == "done" or g.over is not None or g.ask is not None and g.ask.seat != me and g.ask.kind not in ("main", "respond", "attack", "block"):
        return out      # what they are choosing from is theirs to know: how it ends is not told, and no number stands for it
    ends = endings(g, me, tuple(attackers), lambda _: tuple(blocks))
    after, strikes = next((e.g, e.strikes) for e in ends if e.meant)
    falls = [{i for i in g.bf if died(g, e.g, i)} for e in ends]
    dead, perhaps = set.intersection(*falls), set.union(*falls)
    out["result"] = {"you": after.life[me], "foe": after.life[1 - me], "dies": [i for i in g.bf if i in dead]}
    if perhaps - dead:
        out["result"]["maybe"] = [i for i in g.bf if i in perhaps - dead]
    out["strikes"] = strikes
    for lane in lanes:
        hits = [sum(s["amount"] for s in e.strikes if s["from"] == lane["attacker"] and s["to"] == lane["at"]) for e in ends]
        lane.update(dies=lane["attacker"] in dead, kills=[b for b in lane["blockers"] if b in dead], through=min(hits))
        if max(hits) > min(hits):
            lane["most"] = max(hits)
        if lane["attacker"] in g.fs and not max(hits):
            lane["struck"] = True       # with first strike: nothing more of it gets through
        if maybe := [i for i in (lane["attacker"], *lane["blockers"]) if i in perhaps - dead]:
            lane["maybe"] = maybe
    if comes := arrivals(g, me, [e.g for e in ends]):
        out["result"]["comes"] = comes
    coming = combat.units(g, D.can_attack(g, g.active) if placing else attackers)
    able = combat.ready_blockers(g, 1 - g.active)
    if g.active != me and able:     # who comes past all that could stand in its way: nobody is asked for a block then
        met = {a for _, a in D.block_pairs(g)}
        for lane in lanes:
            if not lane["blockers"] and lane["attacker"] not in met:
                lane["past"] = True
    if g.active == me and stage in ("placing", "attacked"):     # how they block is still theirs to say
        for lane in lanes:
            a = next(u for u in coming if u.id == lane["attacker"])
            lane["open"] = sum(combat.may_block(b, a) for b in able) > bool(a.f & combat.MENACE)
        if able:
            ends = ends + endings(g, me, tuple(attackers), _most_stopped) + endings(g, me, tuple(attackers), _best_blocks)
    asked = mine and g.ask.kind not in ("main", "respond", "attack", "block")     # what they are choosing now is still open: none of its answers is taken for theirs
    span = {who: sorted({e.g.life[s] for e in ends if e.meant or asked}) for who, s in (("you", me), ("foe", 1 - me))}
    if lives := sorted({e.g.life[me] for e in ends if (e.meant or asked) and e.g.over != me}):     # what my life is once I have won says nothing
        span["you"] = lives
        if after.over == me:
            out["result"]["you"] = lives[0]
    if spans := {who: [n[0], n[-1]] for who, n in span.items() if len(n) > 1}:
        out["result"]["between"] = spans
    if mine and (could := D.on_table_to_answer(g, 1 - me)):     # the number is what comes if they use none of it
        out["result"]["answers"] = [show(i) for i in could]
    if placing or (stage == "attacked" and g.active != me):
        for a in coming:
            for b in able:
                if combat.may_block(b, a) and not a.f & combat.MENACE:
                    _, falls_, dead_, _ = combat.fight(a, (b,))
                    out["could"].append({"blocker": b.id, "attacker": a.id, "blocker_dies": bool(dead_), "attacker_dies": falls_})
    return out


class Struck(NamedTuple):
    """The blows that fell in a look ahead: the table before anybody died of them, who came and who stood in the way, and
    who hit whom with how much."""
    stood: D.Game
    lanes: dict[str, tuple[str, ...]]
    strikes: tuple[tuple[str, str, int], ...]


def struck(game: DraftGame, strikes: tuple) -> Struck:
    """Told as the blows fall; after a first strike the rest is added to it."""
    g, was = game.g, game.struck
    lanes = {a: tuple(g.blk.get(a, ())) for a in g.att}
    return Struck(D.clone(g), lanes, tuple(strikes)) if was is None else Struck(was.stood, {**lanes, **was.lanes}, was.strikes + tuple(strikes))


def foreseen(game: DraftGame, me: int, show: Any) -> Optional[dict[str, Any]]:
    """After a move made in a fight that nothing more is asked in: the fight as that move had it, and how it ended. So a
    ninja held over the one he comes in for stands there with his own blow."""
    g, was = game.g, game.struck
    if was is None or g.att and g.step in FIGHTING and g.step != "end of combat":
        return None
    foe = SEATS[1 - was.stood.active]
    dead = {i for i in was.stood.bf if died(was.stood, g, i)}
    lanes = [{"attacker": show(a), "at": foe, "blockers": [show(b) for b in bs], "dies": a in dead, "kills": [b for b in bs if b in dead],
              "through": sum(n for by, to, n in was.strikes if by == a and to == foe)} for a, bs in was.lanes.items()]
    return {"by": "you" if was.stood.active == me else "foe", "stage": "blocked", "lanes": lanes, "strikes": [], "could": [],
            "result": {"you": g.life[me], "foe": g.life[1 - me], "dies": [i for i in was.stood.bf if i in dead]}}


class End(NamedTuple):
    """One way a fight can go, played to its end. ``meant``: every choice of the reader's on the way was the one that
    leaves them best off."""
    g: D.Game
    strikes: list[dict[str, Any]]
    meant: bool = True


Blocks = Callable[[D.Game], tuple]      # how the defender blocks, asked when it comes to that: somebody may have joined the attack


def _most_stopped(g: D.Game) -> tuple:
    return combat.most_stopped(combat.units(g, g.att), combat.ready_blockers(g, 1 - g.active))


def _best_blocks(g: D.Game) -> tuple:
    foe = 1 - g.active
    return combat.best_blocks(combat.units(g, g.att), combat.ready_blockers(g, foe), g.life[foe], g.life[g.active]).blocks


def endings(g: D.Game, me: int, attackers: tuple, blocks: Blocks) -> list[End]:
    """Copies taken to the end of this combat and of all that it sets off, with nobody casting or using anything more:
    one for every way the choices and the unseen cards on the way can go."""
    out: list[End] = []
    for deal in range(DEALS):
        first = D.clone(g)
        first.log, first.quiet = None, -1       # nobody answers
        D.redeal(first, me, random.Random(deal))
        before = _unseen(first)
        ends = _ways(first, me, attackers, blocks, [], g.turn, ENDINGS)
        out += ends
        if all(_unseen(e.g) == before for e in ends):
            break
    return out


def _unseen(g: D.Game) -> tuple:
    """What changes when chance or a card out of a library comes into it."""
    return g.rolls, *g.peeks, *map(len, g.lib)


def _hears(g: D.Game, strikes: list[dict[str, Any]]) -> None:
    """From here on the blows struck in ``g`` are written into ``strikes``. A copy has no witness of its own."""
    def struck(kind: str, _source: Optional[str], facts: dict) -> None:
        if kind == "damage":
            strikes.extend({"step": 1 if facts["first"] else 2, "from": a, "to": b, "amount": n} for a, b, n in facts["strikes"])
    g.witness = struck


def _ways(h: D.Game, me: int, attackers: tuple, blocks: Blocks, strikes: list[dict[str, Any]], turn: int, most: int) -> list[End]:
    """``h`` played on in place until its fight is over and nothing waits any more, and a copy for each other choice on
    the way, ``most`` of them in all."""
    _hears(h, strikes)
    if h.ask is None:
        D.advance(h)                    # it was told of in the middle of a move
    for _ in range(80):
        a = h.ask
        if a is None or h.turn != turn or a.kind == "mulligan" or a.kind == "main" and h.step == "main2":
            break
        if a.kind in ("main", "respond"):
            D.apply(h, D.PASS)
        elif a.kind == "attack":
            able = D.can_attack(h, h.active)
            D.apply(h, ("attack", tuple(dict.fromkeys([i for i in attackers if i in able] + D.must_attack(h)))))
        elif a.kind == "block":
            laid = blocks(h)
            D.apply(h, ("block", laid if D.check_blocks(h, laid) is None else ()))
        elif len(options := _meant(h, a)[:max(1, most)]) == 1:
            D.apply(h, ("pick", options[0]))
        else:
            found = []
            for option in options:
                other, so_far = D.clone(h), list(strikes)
                _hears(other, so_far)
                D.apply(other, ("pick", option))
                found.append(_ways(other, me, attackers, blocks, so_far, turn, most // len(options)))
            if a.seat != me:
                return [e for ends in found for e in ends]
            known = frozenset(h.hand[me])
            best = max(found, key=lambda ends: mean(value(e.g, me, known) for e in ends if e.meant))
            return [e if ends is best else e._replace(meant=False) for ends in found for e in ends]
    return [End(h, strikes)]


def _meant(g: D.Game, a: D.Ask) -> list[Any]:
    """The answers somebody could mean: no harm to their own and no help for the other side while there is anybody else,
    one card for all where a card in hand is thrown away, and of "any number" one and no more."""
    options = list(a.options)
    if all(o in g.obj and g.obj[o].zone == "hand" for o in options if o is not None):
        return options[:1] + [None] * (None in options)
    waits = D.being_aimed(g, a.seat) if a.window == "trigger" else None
    if waits is None:
        return options
    if waits.tg and None in options:
        return [None]
    spec = waits.specs[len(waits.tg)]
    fit = [o for o in options if isinstance(o, str) and spec.good == (a.seat == (D.seat_of(o) if D.is_player(o) else g.obj[o].ctl if o in g.obj else 1 - a.seat))]
    return fit + [o for o in options if not isinstance(o, str)] or options     # nobody at all, or what is done instead


def died(g: D.Game, h: D.Game, oid: str) -> bool:
    """Whether a permanent of ``g`` has gone to a graveyard in ``h``, though it may stand there again (undying). One that
    was sent out and came back has not, nor has a token that is sent away."""
    was, now = g.obj[oid], h.obj[oid]
    if h.over is not None and now.zone == "bf" and (v := D.view(h).get(oid)) is not None:       # it ended with the blow that kills this one too
        how = D.falls(now, v)
        return how == "gone" or how == "killed" and not now.regen
    return now.zone in ("grave", "gone") or now.zone == "bf" and now.stamp != was.stamp and now.plus > 0 and D.has(g, oid, "undying")


def arrivals(g: D.Game, me: int, ends: list[D.Game]) -> list[dict[str, Any]]:
    """What stands on the table after the fight that is not there now, however the choices in it go: whoever comes back
    from exile, tokens made on the way."""
    def new(h: D.Game) -> Counter:
        return Counter((o.ctl, o.card) for i in h.bf if (o := h.obj[i]).token and i not in g.obj or i in g.obj and g.obj[i].zone != "bf" and visible(g, i, me))
    always = new(ends[0])
    for h in ends[1:]:
        always &= new(h)
    return [{"name": card.name, "art": picture(card), "by": "you" if s == me else "foe", "n": n} for (s, card), n in always.items()]
