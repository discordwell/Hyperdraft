"""What a seat sees of a Magic match (the shape is in ``mtg.py``), and how a combat will end."""
from __future__ import annotations

import random
import re
import urllib.parse
from dataclasses import replace
from typing import Any, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.mtg import port as P
from src.ai.mtg.combat import may_block, resolve, snapshot_of
from src.ai.mtg.hand import open_choice, person
from src.ai.mtg.stops import controller_of, step_name
from src.ai.mtg.words import Words, item_text, mode_texts
from src.engine.casting_costs import add_mana_costs
from src.engine.cost_query import get_effective_mana_cost
from src.engine.mana import ManaCost, mana_value, summoning_sick
from src.engine.priority import parse_optional_cost
from src.engine.queries import (accepts, get_colors, get_power, get_subtypes, get_supertypes, get_toughness, get_types, has_ability,
                                interceptor_is_live, is_creature)
from src.engine.rooms import called, cast_as, second_door
from src.engine.spree import get_chosen_spree_modes, get_spree_modes
from src.engine.stack import StackItemType
from src.engine.types import CardType, Event, EventType, ZoneType
from src.engine.warp import is_warp_pending, parse_warp_cost
from src.table.game import Happening
from src.table.games._as_cast import as_cast
from src.table.games._blows import blows
from src.table.games._mtg_outcome import came_of
from src.table.ids import Counter, counted

_TYPES = ("Kindred", "Enchantment", "Artifact", "Land", "Planeswalker", "Creature", "Instant", "Sorcery")  # as printed
# The engine's words for what a creature is, each with what the page and the log call it (the page draws signs for these).
SAID = {k: k.replace("_", " ") for k in (*P._KEYWORDS, "prowess")} | {"cant_be_blocked": "can't be blocked", "cant_block": "can't block"}
_COMBAT = ("attackers", "blockers", "damage", "end_combat")
_KIND = {StackItemType.SPELL: "spell", StackItemType.ACTIVATED_ABILITY: "ability", StackItemType.TRIGGERED_ABILITY: "trigger"}


def picture(kind: str, name: str) -> str:
    return f"/api/pic/mtg/{kind}/{urllib.parse.quote(name)}"


# ---------------------------------------------------------------------------
# The board
# ---------------------------------------------------------------------------

def board(game: Any, seat: str) -> dict[str, Any]:
    with counted(Counter(1 << 25)):  # looking takes no id from the match
        return _board(game, seat)


def _board(game: Any, seat: str) -> dict[str, Any]:
    state = game.state
    foe = P._other(game, seat)
    cards: dict[str, Any] = {}

    def show(ident: str) -> str:
        if ident in state.objects and ident not in cards:
            cards[ident] = card(game, state.objects[ident], seat)
        return ident

    def shown(idents: Any) -> list[str]:
        return [show(i) for i in idents]

    who = {seat: "you", foe: "foe"}
    seen = P.known(game, seat)
    mull = P._cursor(game)["mull"]
    out = {
        "turn": state.turn_number,
        "active": who.get(state.active_player if mull is None else game.turn_manager.turn_order[0], "you"),
        "step": "mulligan" if mull is not None else step_name(game),
        "you": _side(game, seat, seat, seen, shown),
        "foe": _side(game, foe, seat, seen, shown),
        "stack": [_item(game, item, who, show, cards) for item in reversed(game.stack.items)],
        "combat": _combat(game, seat, who, show),
        "ask": _ask(game, seat, show),
        "stops": _stops(game, seat),
    }
    out["cards"] = cards
    return out


def _side(game: Any, pid: str, seat: str, seen: list, shown: Any) -> dict[str, Any]:
    state, zones = game.state, game.state.zones
    mine = [state.objects[o] for o in zones["battlefield"].objects if state.objects[o].controller == pid]
    creatures = [o.id for o in mine if is_creature(o, state)]
    lands = [o.id for o in mine if CardType.LAND in get_types(o, state) and o.id not in creatures]
    library = zones[f"library_{pid}"].objects
    known = {i for i, zone, _ in seen if zone == f"library_{pid}"}
    top = []
    for ident in library:
        if ident not in known:
            break
        top.append(ident)
    hand = zones[f"hand_{pid}"].objects
    exile = [i for i in zones["exile"].objects if state.objects[i].owner == pid]
    return {
        "id": pid, "life": state.players[pid].life, "speed": getattr(state.players[pid], "speed", None) or 0,
        "hand": shown(hand if pid == seat else [i for i, zone, _ in seen if zone == f"hand_{pid}"]),
        "hand_size": len(hand), "library": len(library), "top": shown(top),
        "creatures": shown(creatures), "lands": shown(lands),
        "others": shown(o.id for o in mine if o.id not in creatures and o.id not in lands),
        "graveyard": shown(zones[f"graveyard_{pid}"].objects),
        "exile": shown(i for i in exile if not state.objects[i].state.face_down),
        "exile_face_down": sum(state.objects[i].state.face_down for i in exile),
        "pool": {unit: n for unit in "WUBRGC" if (n := P._pool(game, pid).count(unit))},
        "mana": mana(game, pid),
        **({"throws": n} if state.active_player == pid and (n := len(hand) - state.max_hand_size) > 0 else {}),
        "land_drop": state.active_player == pid and state.lands_played_this_turn < state.lands_allowed_this_turn,
    }


def mana(game: Any, pid: str) -> dict[str, int]:
    """What the untapped sources can make: the most of each colour, and in total."""
    sources = game.mana_system.get_untapped_mana_sources(pid)
    out = {"total": sum(s.most for s in sources)}
    for kind, n in game.mana_system.get_available_mana(pid).items():
        if n:
            out[kind.value] = n
    return out


def in_sight(game: Any, seat: str) -> set[str]:
    """Every card whose face this seat can see."""
    state = game.state
    words = Words(game, seat)
    out = {i for i, zone in _choice_zones(game, seat)} | {e[0] for e in P.known(game, seat)}
    for key, zone in state.zones.items():
        if not key.startswith(("library_", "hand_")) or key == f"hand_{seat}":
            out |= {i for i in zone.objects if i in state.objects and words.sees(i)}
    return out


def _choice_zones(game: Any, seat: str) -> list[tuple[str, Any]]:
    choice = game.state.pending_choice
    if choice is None or choice.player != seat:
        return []
    ids = [P.option_id(o) for o in choice.options or []]
    return [(i, game.state.objects[i].zone) for i in ids if isinstance(i, str) and i in game.state.objects]


def card(game: Any, obj: Any, seat: str) -> dict[str, Any]:
    """One card as it is now. What is none or no is left out."""
    state, name = game.state, obj.name
    if obj.state.face_down and (obj.controller != seat or obj.zone == ZoneType.EXILE):
        return {"name": "Face-down card", "types": ["Creature"] if is_creature(obj, state) else [], "face_down": True}
    printed = obj.characteristics
    definition = getattr(obj, "card_def", None)
    text = getattr(definition, "text", "") or ""
    kinds = [t for t in _TYPES if t.upper() in {k.name for k in get_types(obj, state)}]
    line = " ".join([*sorted(s.title() for s in get_supertypes(obj, state)), *kinds])
    subtypes = sorted(get_subtypes(obj, state))
    token = bool(obj.state.is_token)
    half = definition.adventure if obj.state.cast_half else None    # the spell the card is on the stack
    text, look = half.text if half else text, definition.name if half else name.removesuffix(" Token") if token else name
    drawn = "token-" if token and not printed.mana_cost else ""  # a copy of a card looks like the card
    out: dict[str, Any] = {
        "name": called(obj), "types": kinds, "line": f"{line} — {_kinds(subtypes)}" if subtypes else line, "text": text,
        "cost": printed.mana_cost or None, "value": mana_value(obj, state) if printed.mana_cost else 0,
        "colors": sorted(c.value for c in get_colors(obj, state)),
        "art": picture(f"{drawn}art", look), "face": picture(f"{drawn}face", look),
        "token": token, "room": name if called(obj) != name else None,
    }
    if obj.zone == ZoneType.HAND and printed.mana_cost and obj.owner == seat:
        now = get_effective_mana_cost(obj, seat, state).to_string()
        if now != ManaCost.parse(printed.mana_cost).to_string():   # which says the colours in an order of its own
            out.update(cost=now, printed=printed.mana_cost)
        costs = [m.resolved_extra_cost() for m in get_spree_modes(obj)]
        out.update(also=_also(obj, text), modes=[said if cost.is_free() else f"{cost.to_string()}: {said}"
                                                 for cost, said in zip(costs, mode_texts(game, obj.id))])
    elif obj.zone == ZoneType.GRAVEYARD and (again := game.priority_system._get_harmonize_cost(obj)) is not None:
        out.update(cost=again.to_string(), printed=printed.mana_cost)
    if is_creature(obj, state) or CardType.CREATURE in printed.types:
        # Off the battlefield the engine keeps the counters a creature died with, for what still asks how large it was; the card has none.
        size = [get_power(obj, state), get_toughness(obj, state)]
        base = None if printed.power is None else [printed.power, printed.toughness]
        if base is not None and obj.zone not in (ZoneType.BATTLEFIELD, ZoneType.STACK):
            size = base
        out.update(power=size[0], toughness=size[1], base=base)
    if obj.zone == ZoneType.EXILE:
        out["held_by"] = _held_by(state, obj)
    if obj.zone in (ZoneType.STACK, ZoneType.BATTLEFIELD) and is_warp_pending(obj):
        out.update(warped=parse_warp_cost(text).to_string())
    if obj.zone == ZoneType.BATTLEFIELD:
        out.update(
            damage=obj.state.damage, tapped=bool(obj.state.tapped), on=obj.state.attached_to, held=_held(state, obj),
            keywords=[said for k, said in SAID.items() if has_ability(obj, k, state)],
            counters={str(k): v for k, v in sorted(obj.state.counters.items(), key=lambda kv: str(kv[0])) if v and k != "loyalty"},
            level=_level(obj), ward=_ward(game, obj),
            loyalty=obj.state.counters.get("loyalty") if "Planeswalker" in kinds else None,
            sick="Creature" in kinds and not game.combat_manager._can_attack(obj.id, obj.controller)
            and summoning_sick(obj, state))
    elif "Creature" in kinds:
        out["keywords"] = [said for k, said in SAID.items() if has_ability(obj, k, state)]
        out["ward"] = (said := _WARD.search(text)) and said[1]
    if obj.zone == ZoneType.HAND and obj.owner == seat and "Land" not in kinds and state.turn_data.get(f"mistrise_village_next_spell:{seat}"):
        out["keywords"] = [*out.get("keywords", ()), "can't be countered"]     # whichever is cast next (a new player, 2026-12-29: two lands went dark, and nothing said what for)
    return {k: v for k, v in out.items() if k in ("name", "types", "line", "text") or not (v is None or v is False or v == [] or v == {})}


_HOLDS = re.compile(r"until this \w+ leaves the battlefield")
_WITH = re.compile(r"exiled with this \w+")


def _held_by(state: Any, obj: Any) -> Optional[str]:
    """Who keeps this card in exile for as long as they stand."""
    there = (state.objects[i] for i in state.zones["battlefield"].objects)
    return next((o.name for o in there if obj.id in o.state.exiled_with_source and _HOLDS.search(getattr(o.card_def, "text", "") or "")), None)


def _held(state: Any, obj: Any) -> list[str]:
    """The cards it keeps in exile, or that it counts there."""
    text = getattr(obj.card_def, "text", "") or ""
    if not (_HOLDS.search(text) or _WITH.search(text)):
        return []
    return [i for i in state.zones["exile"].objects if i in obj.state.exiled_with_source and not state.objects[i].state.face_down]


_WARD = re.compile(r"^Ward[ —]+(?:Pay |Waterbend )?(.+?)\.?(?: \(|$)", re.M)      # its price, as printed
_BESIDE = re.compile(r"— (.+?) ((?:\{\w+\})+) \(")      # an Adventure's name and cost


def _also(obj: Any, text: str) -> list[dict[str, str]]:
    """What else a card in the hand can be cast for than its cost: {how, cost, name (of an Adventure or a door)}. A Spree card's
    modes each cost something on top."""
    out = []
    if (warp := parse_warp_cost(text)) is not None:
        out.append({"how": "warp", "cost": warp.to_string()})
    if (beside := _BESIDE.search(text.partition("// Adventure")[2])) is not None:
        out.append({"how": "adventure", "name": beside[1], "cost": beside[2]})
    if (door := second_door(obj)) is not None:
        out.append({"how": "door", "name": door.name, "cost": door.cost})
    if get_spree_modes(obj):
        out.append({"how": "spree", "cost": ""})
    return out


def _ward(game: Any, obj: Any) -> Optional[str]:
    """What aiming at it costs its controller's opponent besides."""
    aimed = Event(type=EventType.TARGET_CHOSEN, payload={"target_id": obj.id, "controller": P._other(game, obj.controller)})
    prices = [i.description.removeprefix("Ward").strip("— ") for i in game.state.interceptors.values()
              if (i.description or "").startswith("Ward") and interceptor_is_live(i, game.state, obj.id) and accepts(i, aimed, game.state)]
    return " and ".join(p.removeprefix("Pay ").removeprefix("Waterbend ") for p in prices) or None


def _level(obj: Any) -> Optional[int]:
    """How far a Class has come, or how many doors of a room are open, once it is more than one."""
    level = max(getattr(obj.state, "class_level", 1), len(getattr(obj.state, "unlocked_doors", None) or ()))
    return level if level > 1 else None


def _kinds(subtypes: list[str]) -> str:
    return "every creature type" if len(subtypes) > 30 else " ".join(subtypes)


def _item(game: Any, item: Any, who: dict, show: Any, cards: dict) -> dict[str, Any]:
    source = P._source_of(item)
    obj = game.state.objects.get(source)
    spell = item.type == StackItemType.SPELL and getattr(item, "card_id", None)
    text, x = item_text(game, item), getattr(item, "x_value", 0) or None
    if obj is not None:
        show(source)
    if spell and obj is not None and not obj.state.cast_half:
        x, so = _cast_so(game, item, obj, text)
        text = so["text"]
        cards[source] = {**cards[source], **so}
    return {"id": source if spell else item.id, "card": source if obj is not None else None,
            "name": called(obj) if obj is not None else getattr(item, "source_card_name", ""),
            "by": who.get(controller_of(item), "foe"), "kind": _KIND[item.type], "text": text,
            "targets": P._target_ids(item), "x": x}


def _cast_so(game: Any, item: Any, obj: Any, text: str) -> tuple[Optional[int], dict[str, Any]]:
    """(its X, what its card says and cost) of a spell with all that was chosen as it was cast: an answer hangs on it."""
    door, also = cast_as(obj), parse_optional_cost(getattr(obj.card_def, "text", None))
    printed = door.cost if door is not None else obj.characteristics.mana_cost or ""
    cost = ManaCost.parse(printed)
    if item.additional_data.get("harmonize"):
        cost = game.priority_system._get_harmonize_cost(obj) or cost
    x, paid = (item.x_value or 0) if cost.x_count else None, None if also is None else bool(getattr(obj.state, also.mark, False))
    modes = get_spree_modes(obj)
    more = [modes[i].resolved_extra_cost() for i in get_chosen_spree_modes(game.state, obj.id) or ()] if modes else []
    for extra in [*more, *([also.mana] if paid and also.mana is not None else [])]:
        cost = add_mana_costs(cost, extra)
    said = replace(cost, x_count=0, generic=cost.generic + cost.x_count * (x or 0)).to_string()
    if x == 0 and not cost.generic:
        said = "{0}" + said
    if modes:
        text = "\n".join(line if line.endswith(".") else f"{line}." for line in text.split("\n"))
    return x, {"text": as_cast(text, x, paid), "cost": said, **({"printed": printed} if said != ManaCost.parse(printed).to_string() else {})}


def _stops(game: Any, seat: str) -> Optional[dict[str, Any]]:
    me = person(game, seat)
    return None if me is None else {"hold": me["hold"], "you": list(me["stops"]["you"]), "foe": list(me["stops"]["foe"])}


# ---------------------------------------------------------------------------
# What is asked
# ---------------------------------------------------------------------------

_COST = re.compile(r"^Additional cost: (\w+) (\d+) (\w+)\(s\)")


# What the cards of the engine ask in the words of the rules (a filmer, 2026-12-29: "Bristly Bill: put a +1/+1 counter on target creature").
_PLAINLY = [(re.compile(asked), plain) for asked, plain in (
    (r"^Look at opponent's hand\. Choose a nonland card to exile \(or none\):$", "Their hand: which card do you take?"),
    (r"^Duress: their hand is revealed\. .*$", "Their hand: which card do they discard?"),
    (r"^.+?: put a \+1/\+1 counter on target creature$", "Who gets a +1/+1 counter?"),
    (r"^.+?: double the power of target creature you control until end of turn$", "Whose power is doubled this turn?"),
    (r"^Earthbend (\d+): choose a land you control$", r"Earthbend \1: which land of yours?"),
    (r"^Deadly Cover-Up: exile a card from an opponent's graveyard$", "Which card of their graveyard is exiled?"),
    (r"^.+?: choose what to tap$", "What do you tap for it?"),
)]


def _asks(prompt: str) -> str:
    """The engine's question in plain words."""
    prompt = next((asked.sub(plain, prompt) for asked, plain in _PLAINLY if asked.match(prompt)), prompt)
    said = _COST.sub(lambda m: f"{m[1]} a {m[3]}" if m[2] == "1" else f"{m[1]} {m[2]} {m[3]}s", prompt)
    return said[:1].upper() + said[1:]


def _ask(game: Any, seat: str, show: Any) -> Optional[dict[str, Any]]:
    from src.ai.mtg.hand import HAND

    me = person(game, seat)
    d = HAND.decision(game) if me is not None else P.PORT.decision(game)
    if d is None or d.seat != seat:
        return None
    ask: dict[str, Any] = {"kind": d.kind, "prompt": "", "source": None, "options": [], "picked": [], "least": 1, "most": 1}
    if d.kind == "mulligan":
        return {**ask, "prompt": "You begin, and draw no card on that turn." if game.turn_manager.turn_order[0] == seat
                else "They begin. You draw a card on your first turn."}
    if d.kind not in ("choice", "target"):
        return ask
    words = Words(game, seat)
    if me is not None and me["divide"]:
        attacker = me["divide"]["attacker"]
        blockers = P.standing_blockers(game, attacker)
        turn = "next" if me["divide"]["order"] else "first"
        return {**ask, "kind": "divide", "prompt": f"Whom does {words.card(attacker)} strike {turn}?", "source": attacker,
                "options": [{"id": b, "label": words.card(b), "card": b} for b in blockers], "picked": list(me["divide"]["order"]),
                "most": len(blockers)}
    options, least, most, choice = open_choice(game, seat)
    listed = []
    for option in options:
        ident = P.option_id(option)
        on = ident if isinstance(ident, str) and ident in game.state.objects else None
        if on:
            show(on)
        listed.append({"id": ident, "label": words.option(option), "card": on})
    source = choice.source_id if choice is not None and choice.source_id in game.state.objects else None
    if source and words.sees(source):
        show(source)
    about = (choice.callback_data or {}).get("about") if choice is not None else None     # a card it has just turned up
    if about in game.state.objects:
        show(about)
    seen = [i for i in ((choice.callback_data or {}).get("seen") or () if choice is not None else ()) if i not in {o["card"] for o in listed}]    # looked at with them, and not to be had
    for ident in seen:
        show(ident)
    prompt = _asks(choice.prompt) if choice is not None else f"Put {most} card{'s' * (most > 1)} on the bottom of your library"
    return {**ask, "prompt": prompt, "source": source, **({"about": about} if about else {}), **({"seen": seen} if seen else {}), "options": listed, "picked": list(me["picked"]) if me else [],
            "least": least, "most": most}


# ---------------------------------------------------------------------------
# Combat
# ---------------------------------------------------------------------------

def _combat(game: Any, seat: str, who: dict, show: Any) -> Optional[dict[str, Any]]:
    """The combat on the table or being placed, with how it will end."""
    me, d = person(game, seat), P.PORT.decision(game)
    declared = game.combat_manager.combat_state
    step, active = step_name(game), game.turn_manager.active_player
    mine = me is not None and d is not None and d.seat == seat
    placing = active == seat and (mine and (d.kind == "attack" or step == "main1")
                                  or me is not None and me["going"] == "attack" and not declared.attackers)     # sent, not yet declared
    sent = P.placed(game, seat) if placing else []
    if placing and not sent:    # nobody is sent yet: what each could meet is known all the same
        could = _could(game, active, None)
        return {"by": "you", "stage": "placing", "result": None, "strikes": [], "could": could, "lanes": []} if could else None
    if not placing and not (step in _COMBAT and declared.attackers):
        return None
    if placing:
        attacks, blocks, stage = [list(p) for p in sent], [], "placing"
    else:
        attacks = [[a.attacker_id, a.defending_player_id] for a in declared.attackers]
        blocks = [[b.blocker_id, b.blocking_attacker_id] for b in declared.blockers]
        stage = "blocked"
        if step == "attackers" or (d is not None and d.kind == "block"):
            stage, blocks = "attacked", [list(p) for p in P.placed(game, seat)] if active != seat and me is not None and (mine or me["going"] == "block") else []
        if declared.combat_damage_dealt:
            stage = "done"
        else:  # who left the battlefield is out of the fight
            there = game.state.zones["battlefield"].objects
            attacks, blocks = [p for p in attacks if p[0] in there], [p for p in blocks if p[0] in there]
    out: dict[str, Any] = {"by": who.get(active, "foe"), "stage": stage, "result": None, "strikes": [], "could": [],
                           "lanes": [{"attacker": show(a), "at": t, "blockers": [show(b) for b, x in blocks if x == a],
                                      "dies": False, "kills": [], "through": None} for a, t in attacks]}
    if stage == "done":
        return out
    after, strikes = _played_out(game, seat, attacks, blocks)
    stayed, now, then = after.state.zones["battlefield"].objects, game.state.objects, after.state.objects
    dead = [i for i in game.state.zones["battlefield"].objects    # one that has come back since then died as well
            if i not in stayed or then[i].entered_zone_at != now[i].entered_zone_at]
    foe = P._other(game, seat)
    out["result"] = {"you": after.state.players[seat].life, "foe": after.state.players[foe].life, "dies": dead}
    out["strikes"] = strikes
    for lane in out["lanes"]:
        lane.update(dies=lane["attacker"] in dead, kills=[b for b in lane["blockers"] if b in dead],
                    through=sum(s["amount"] for s in strikes if s["from"] == lane["attacker"] and s["to"] == lane["at"]))
    if active != seat and any(not lane["blockers"] for lane in out["lanes"]):     # who comes past all that could stand in its way
        shot = snapshot_of(game, active)
        ready = [u for u in shot.units if u.seat == shot.defender and u.can_block]
        for lane in out["lanes"]:
            if ready and not lane["blockers"] and (a := shot.by_id.get(lane["attacker"])) and sum(may_block(shot, b, a) for b in ready) < (2 if "menace" in a.keywords else 1):
                lane["past"] = True
    if placing or (stage == "attacked" and active != seat):
        out["could"] = _could(game, active, [a for a, _ in attacks] if not placing else None)
    return out


def _played_out(game: Any, seat: str, attacks: list, blocks: list) -> tuple[Any, list]:
    """A copy taken to the end of this combat with nobody doing anything more, and the blows struck in it."""
    strikes: list[dict[str, Any]] = []

    def struck(_game: Any, kind: str, _source: Optional[str], **facts: Any) -> None:
        if kind == "damage":
            strikes.extend({"step": 1 if facts["first"] else 2, "from": a, "to": b, "amount": n} for a, b, n in facts["strikes"])

    with P.watching(struck):
        world = fork_for_seat(game, seat, P.PORT, random.Random(0))
        P.play_out(world, attacks, blocks)
    return world, strikes


def _could(game: Any, active: str, attacking: Optional[list[str]]) -> list[dict[str, Any]]:
    """Each block one creature could make alone against each attacker, and who would die of it."""
    shot = snapshot_of(game, active)
    attackers = [u for u in shot.units if u.seat == active and (u.can_attack if attacking is None else u.id in attacking)]
    out = []
    for a in attackers:
        for b in shot.units:
            if may_block(shot, b, a):
                dead = resolve(shot, ((a.id, shot.defender),), ((b.id, a.id),)).dead
                out.append({"blocker": b.id, "attacker": a.id, "blocker_dies": b.id in dead, "attacker_dies": a.id in dead})
    return out


# ---------------------------------------------------------------------------
# What happened inside a move
# ---------------------------------------------------------------------------

def happening(game: Any, seat: str, kind: str, source: Optional[str], facts: dict[str, Any]) -> Happening:
    """One thing the driver told of (``port.watching``), as a step of its own."""
    words, state = Words(game, seat), game.state
    foe = P._other(game, seat)
    active = "you" if state.active_player == seat else "foe"
    name = words.name(source).removesuffix(" Token") if source else ""
    by, targets, beats = active, (), ()
    if kind == "stack":
        item = next((i for i in game.stack.items if i.id == facts["item"]), None)
        by = "you" if item is not None and controller_of(item) == seat else "foe"
        targets = tuple(P._target_ids(item)) if item is not None else ()
        what = _KIND[item.type] if item is not None else "spell"
        kind, label = {"spell": ("cast", f"Cast {name}"), "ability": ("act", f"{name}: use its ability"),
                       "trigger": ("trigger", f"{name}'s ability goes off")}[what]
    elif kind == "resolve":
        by = "you" if facts["by"] == seat else "foe"
        card_id = getattr(facts["item"], "card_id", None)
        name = facts["item"].additional_data.get("half", name)
        what = came_of(words, state.event_log[facts["since"]:], card_id)
        stays = card_id is not None and state.objects[card_id].zone == ZoneType.BATTLEFIELD
        label = (name if card_id else f"{name}'s ability") + (" comes into play" if stays else "" if what else " happens") + (f": {what}" if what else "")
    elif kind == "turn":
        source, label = None, "Your turn" if active == "you" else "Their turn"
    elif kind == "attack":
        targets = tuple(a for a, _ in facts["sent"])
        label = words.attack(facts["sent"])
    elif kind == "block":
        by = "foe" if active == "you" else "you"
        targets = tuple(b for b, _ in facts["blocks"])
        label = words.blocks(facts["blocks"])
    else:
        hit = {pid: sum(n for _, to, n in facts["strikes"] if to == pid) for pid in (seat, foe)}
        took = [f"{'you take' if pid == seat else 'they take'} {n}" for pid, n in hit.items() if n]
        targets = tuple(dict.fromkeys(to for _, to, _ in facts["strikes"]))
        label = ("First strike" if facts["first"] else "Combat damage") + (": " + ", ".join(took) if took else "")
        beats = blows(facts["strikes"], facts["sent"], {pid: state.players[pid].life for pid in (seat, foe)})
    return Happening(kind, label, board(game, seat), by, source, targets, beats)
