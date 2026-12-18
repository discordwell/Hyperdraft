"""Scripted Magic play the search cannot see (PLAN §1.7, §1.8 item 4), and the port the bot plans through.

**The mulligan, a rule per deck** (``mtg.md`` §4: land count, colours, a play by turn 2-3;
``mtg-keeps-a-good-seven``). A seven is kept when its lands are within the deck's bounds (``MULLIGAN``), they
make every colour the deck needs by turn 3, and it holds a spell they cast by turn 3 (mana value at most 3 and
at most its lands plus one). After one mulligan the six kept (the seven less the card ``bottom`` picks) need
only lands within the bounds; after two, any hand is kept, so this rule never goes below five. ``bottom`` puts
back the cards the rule values least: lands past the deck's ideal count, else the costliest spells.

**Sunspine Lynx waits for the nonbasics** (``mtg.md`` §2, Mono-Red against Azorius: "Cast it late, after they
have played their nonbasics"; ``mtg-lynx-waits-for-nonbasics``). Its enter trigger deals each player one damage
per nonbasic land they control, so its worth grows with the lands the opponent has yet to play, which no search
of one turn sees. In the search, a Lynx cast is disabled while the opponent controls fewer than
``LYNX_NONBASICS`` nonbasic lands, unseen nonbasic lands are left in their list, and the trigger would not kill.

**A wrath waits for two creatures** (``mtg.md`` §2, Azorius: "Day of Judgment is worth casting only for two or
more creatures"; ``mtg-no-wrath-for-one``). One turn's search sees a wrath and a spot removal spell kill the one
creature alike, and not the second and third creature the wrath would meet later. In the search, a cast of
a wrath (``WRATHS``) is disabled while the opponent controls fewer than two creatures.

**The search port** (``SearchPort``). A planner line ends where the decision leaves the seat
(``planner.py``), and in Magic the other seat gets a decision after nearly every cast and at every attack, so
the bot plans through a wrapper. In a world the bot dealt (``redeal`` tags it), ``apply`` answers the other
seat's decisions until the seat's own decision, the game's end, or the end of the turn the world was dealt in:
the other seat's priority by passing, its blocks by ``combat.best_blocks`` with the bot's score, its choices and
targets by the first legal option. The seat's own priority is passed too while its own spell or ability is on
top of the stack in that turn, at an empty stack outside its main phases (an instant in hand would otherwise
make each step of combat and the end step a stop of every line; ``Bot.decide`` passes there too), and in any
later turn until the other seat has a decision, where the line then ends (a line is one turn). At the seat's own attack decision ``legal`` lists only ``combat.best_attack``'s
choice and no attack, and a priority decision lists the land plays, then Pass, then the rest, so that of two
lines that end alike the planner's tie-break (earlier in ``legal`` order) plays the land first and casts a
creature after combat (``mtg.md`` §2: "Play the land first. Cast creatures before combat only if they have
haste or change the combat"). On a game it did not deal (the true game) every call is the port's own.
"""
from __future__ import annotations

import dataclasses
import json
import re
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, Result
from src.ai.mtg import combat

SEARCH_TAG = "_mtg_search"
OTHER_SEAT_ANSWERS = 400   # decisions the search port answers for the other seat after one action at most

# deck: (fewest lands, most lands, ideal lands in a kept hand, the colours it needs by turn 3, each set one land
# must make). Bounds from each deck's land count: 26-27 lands (control, landfall) keep 2 to 5, 21-24 keep 2 to 4.
MULLIGAN = {
    "azorius_simulacrum_netdeck": (2, 5, 3, ({"W"}, {"U"})),
    "mono_red_netdeck": (2, 4, 2, ({"R"},)),
    "sc32_2026_02_03_1st_mono_green_landfall_netdeck": (2, 5, 3, ({"G"},)),
    "golgari_midrange_netdeck": (2, 4, 3, ({"B"}, {"G"})),
    "sc64_2026_02_02_7th_ub_netdeck": (2, 5, 3, ({"U"}, {"B"})),
    "sc32_2026_02_03_4th_izzet_lessons_netdeck": (2, 4, 3, ({"U"}, {"R"})),
    "jeskai_control_netdeck": (2, 5, 3, ({"U"}, {"W", "R"})),
    "simic_ouroboroid_netdeck": (2, 4, 3, ({"G"}, {"U"})),
}
DEFAULT_MULLIGAN = (2, 5, 3, ())
_BASIC_COLOUR = {"Plains": "W", "Island": "U", "Swamp": "B", "Mountain": "R", "Forest": "G"}
_FETCHES = frozenset({"Fabled Passage", "Escape Tunnel", "Promising Vein", "Multiversal Passage"})

LYNX = "Sunspine Lynx"
LYNX_NONBASICS = 3
LYNX_WAITS = "Sunspine Lynx waits until they have played their nonbasic lands"
WRATHS = frozenset({"Day of Judgment", "Ultima", "Deadly Cover-Up"})
WRATH_WAITS = "A wrath waits for two of their creatures"


# ---------------------------------------------------------------------------
# The mulligan
# ---------------------------------------------------------------------------

def _is_land(obj: Any) -> bool:
    from src.engine.types import CardType

    return CardType.LAND in obj.characteristics.types


def land_colours(obj: Any) -> set[str]:
    """The colours a land makes: its basic land types, the ``{X}`` it adds, any for a fetch land."""
    if obj.name in _FETCHES:
        return set("WUBRG")
    colours = {_BASIC_COLOUR[t] for t in obj.characteristics.subtypes if t in _BASIC_COLOUR}
    for clause in re.findall(r"Add ([^.|]*)", obj.card_def.text or "" if obj.card_def else ""):
        colours |= set(re.findall(r"\{([WUBRG])\}", clause))
    return colours


def _spell_colours(obj: Any) -> list[set[str]]:
    """Each coloured symbol of a spell's cost, as the colours that pay it (a hybrid symbol is paid by either)."""
    return [set(sym.split("/")) & set("WUBRG") for sym in re.findall(r"\{([^}]*)\}", obj.characteristics.mana_cost or "")
            if set(sym.split("/")) & set("WUBRG")]


def _mana_value(obj: Any) -> int:
    from src.engine.mana import ManaCost

    return ManaCost.parse(obj.characteristics.mana_cost or "").mana_value


def keeps(hand: list[Any], deck: Optional[str], taken: int) -> bool:
    """Whether the mulligan rule keeps ``hand`` (the cards it keeps, after ``taken`` mulligans' bottoms)."""
    fewest, most, _ideal, needs = MULLIGAN.get(deck or "", DEFAULT_MULLIGAN)
    if taken >= 2:
        return True
    lands = [c for c in hand if _is_land(c)]
    if not fewest <= len(lands) <= most:
        return False
    if taken:
        return True
    made = set().union(*(land_colours(c) for c in lands)) if lands else set()
    if not all(need & made for need in needs):
        return False
    return any(not _is_land(c) and _mana_value(c) <= min(3, len(lands) + 1)
               and all(symbol & made for symbol in _spell_colours(c)) for c in hand)


def bottom(hand: list[Any], deck: Optional[str], n: int) -> list[Any]:
    """The ``n`` cards of ``hand`` the rule values least: lands past the ideal count, then the costliest spells."""
    _fewest, _most, ideal, _needs = MULLIGAN.get(deck or "", DEFAULT_MULLIGAN)
    order = {id(c): i for i, c in enumerate(hand)}
    lands = [c for c in hand if _is_land(c)]
    spells = sorted((c for c in hand if not _is_land(c)), key=lambda c: (-_mana_value(c), order[id(c)]))
    out: list[Any] = []
    while len(out) < n:
        spare = [c for c in lands if c not in out]
        if spare and len(lands) - sum(1 for c in out if _is_land(c)) > ideal:
            out.append(spare[-1])
        elif any(c not in out for c in spells):
            out.append(next(c for c in spells if c not in out))
        else:
            out.append(next(c for c in hand if c not in out))
    return out


def _hand(game: Any, seat: str) -> list[Any]:
    return [game.state.objects[o] for o in game.state.zones[f"hand_{seat}"].objects]


def mulligan_action(game: Any, decision: Decision, port: Any, deck: Optional[str]) -> Action:
    """Keep or mulligan by ``keeps``, judged on the cards kept after this mulligan's bottoms."""
    taken = ((getattr(game.state, "_mtg_port", None) or {}).get("mull") or {}).get("taken", 0)
    hand = _hand(game, decision.seat)
    kept = [c for c in hand if c not in bottom(hand, deck, min(taken, len(hand)))]
    want = "keep" if keeps(kept, deck, taken) else "mulligan"
    return next(a for a in port.legal(game, decision) if a.id == want)


def bottom_action(game: Any, decision: Decision, port: Any, deck: Optional[str]) -> Action:
    """The kept hand's bottom cards (the port's ``choice`` while a mulligan's bottom is open)."""
    n = game.state._mtg_port["mull"]["bottom"]
    hand = _hand(game, decision.seat)
    picked = {c.id for c in bottom(hand, deck, n)}
    ids = [c.id for c in hand if c.id in picked]
    want = "choose:" + json.dumps(ids, separators=(",", ":"))
    return next((a for a in port.legal(game, decision) if a.id == want), Action(want, "bottom", "choose"))


def in_bottom(game: Any, decision: Decision) -> bool:
    mull = (getattr(game.state, "_mtg_port", None) or {}).get("mull")
    return decision.kind == "choice" and bool(mull and mull["bottom"])


# ---------------------------------------------------------------------------
# Sunspine Lynx
# ---------------------------------------------------------------------------

def lynx_waits(game: Any, seat: str) -> bool:
    """Whether a Lynx cast should wait (module docstring): the opponent controls fewer than ``LYNX_NONBASICS``
    nonbasic lands, unseen nonbasic lands are left in their list, and the trigger would not take them to 0."""
    from src.ai.mtg.port import PORT

    state = game.state
    opp = next(p for p in state.players if p != seat)
    theirs = [state.objects[o] for o in state.zones["battlefield"].objects if state.objects[o].controller == opp
              and _is_land(state.objects[o])]
    nonbasic = sum("Basic" not in o.characteristics.supertypes for o in theirs)
    if nonbasic >= LYNX_NONBASICS or nonbasic >= state.players[opp].life:
        return False
    from src.cards import ALL_CARDS

    listed = [n for n in PORT.known_lists(game)[opp] if n in ALL_CARDS and _is_land_def(ALL_CARDS[n])
              and "Basic" not in ALL_CARDS[n].characteristics.supertypes]
    seen = sum(1 for key in ("battlefield", f"graveyard_{opp}", "exile") for o in state.zones[key].objects
               if state.objects[o].owner == opp and _is_land(state.objects[o])
               and "Basic" not in state.objects[o].characteristics.supertypes)
    return len(listed) > seen


def _is_land_def(card_def: Any) -> bool:
    from src.engine.types import CardType

    return CardType.LAND in card_def.characteristics.types


# ---------------------------------------------------------------------------
# The search port
# ---------------------------------------------------------------------------

Score = Callable[[Any, str], float]


def searching(game: Any, seat: str) -> bool:
    tag = getattr(game.state, SEARCH_TAG, None)
    return tag is not None and tag[0] == seat


def attack_action(game: Any, seat: str, attacks: combat.Attack) -> Action:
    """``attacks`` as the port lists it: the attackers in ``_get_legal_attackers`` order."""
    from src.ai.mtg.port import _name

    order = {a: i for i, a in enumerate(game.combat_manager._get_legal_attackers(seat))}
    pairs = sorted(attacks, key=lambda p: order.get(p[0], len(order)))
    label = ", ".join(f"{_name(game, a)} → {_name(game, t)}" for a, t in pairs) or "No attack"
    return Action("attack:" + ",".join(f"{a}>{t}" for a, t in pairs), label, "attack",
                  attackers=tuple(a for a, _ in pairs), targets=tuple(t for _, t in pairs))


def block_action(game: Any, blocks: combat.Blocks) -> Action:
    """``blocks`` in the solver's declaration order (each attacker's blockers in the order they take damage)."""
    from src.ai.mtg.port import _name

    label = ", ".join(f"{_name(game, b)} blocks {_name(game, a)}" for b, a in blocks) or "No blocks"
    return Action("block:" + ",".join(f"{b}>{a}" for b, a in blocks), label, "block", blocks=tuple(blocks))


def best_attack_action(game: Any, seat: str, score: Score) -> Action:
    return attack_action(game, seat, combat.best_attack(combat.snapshot_of(game, seat), score))


def best_blocks_action(game: Any, seat: str, score: Score) -> Action:
    cm = game.combat_manager
    attacker = next(p for p in game.state.players if p != seat)
    attacks = tuple((a.attacker_id, a.defending_player_id) for a in cm.combat_state.attackers)
    return block_action(game, combat.best_blocks(combat.snapshot_of(game, attacker), attacks, score))


class SearchPort:
    """The port the bot plans through (module docstring, "The search port")."""

    def __init__(self, port: Any, seat: str, score: Score):
        self.port, self.seat, self.score = port, seat, score

    def __getattr__(self, name: str) -> Any:
        return getattr(self.port, name)

    def redeal(self, fork: Any, seat: str, rng: Any) -> None:
        self.port.redeal(fork, seat, rng)
        setattr(fork.state, SEARCH_TAG, [self.seat, fork.state.turn_number])

    def legal(self, game: Any, d: Decision) -> list[Action]:
        if not searching(game, self.seat) or d.seat != self.seat:
            return self.port.legal(game, d)
        if d.kind == "attack":
            best = best_attack_action(game, self.seat, self.score)
            none = Action("attack:", "No attack", "attack")
            return [best] if best.id == none.id else [best, none]
        actions = self.port.legal(game, d)
        if d.kind not in ("main", "respond"):
            return actions
        if any(a.kind == "cast" and _named(game, a.source, LYNX) for a in actions) and lynx_waits(game, self.seat):
            actions = [dataclasses.replace(a, disabled_reason=LYNX_WAITS)
                       if a.kind == "cast" and _named(game, a.source, LYNX) else a for a in actions]
        if any(a.kind == "cast" and _name_of(game, a.source) in WRATHS for a in actions) and _their_creatures(
                game, self.seat) < 2:
            actions = [dataclasses.replace(a, disabled_reason=WRATH_WAITS)
                       if a.kind == "cast" and _name_of(game, a.source) in WRATHS else a for a in actions]
        return ([a for a in actions if a.kind == "land"] + [a for a in actions if a.id == "pass"]
                + [a for a in actions if a.kind != "land" and a.id != "pass"])

    def apply(self, game: Any, a: Action) -> Result:
        result = self.port.apply(game, a)
        if result.ok and searching(game, self.seat):
            self.settle(game)
        return result

    def settle(self, game: Any) -> None:
        """Answer the other seat until the seat's own decision in the turn the world was dealt in, the game's
        end, or the other seat's first decision of a later turn (module docstring)."""
        seat, port = self.seat, self.port
        dealt = getattr(game.state, SEARCH_TAG)[1]
        for _ in range(OTHER_SEAT_ANSWERS):
            d = port.decision(game)
            if d is None:
                return
            later = game.state.turn_number != dealt
            if d.seat == seat:
                if later and game.turn_manager.active_player == seat:
                    return      # the seat's next turn: the other seat had no decision on its own
                if not (later and d.kind in ("main", "respond")) and not (
                        d.kind == "respond" and (_own_on_top(game, seat) or own_empty_stop(game, seat))):
                    return
                answer = Action("pass", "Pass", "pass")
            elif later:
                return
            elif d.kind in ("main", "respond"):
                answer = Action("pass", "Pass", "pass")
            elif d.kind == "block":
                answer = best_blocks_action(game, d.seat, self.score)
            else:
                legal = [x for x in port.legal(game, d) if x.disabled_reason is None]
                if not legal:
                    return
                answer = legal[0]
            if not port.apply(game, answer).ok:
                return


def _named(game: Any, oid: Optional[str], name: str) -> bool:
    return _name_of(game, oid) == name


def _name_of(game: Any, oid: Optional[str]) -> Optional[str]:
    obj = game.state.objects.get(oid or "")
    return obj.name if obj is not None else None


def _their_creatures(game: Any, seat: str) -> int:
    from src.engine.queries import is_creature

    state = game.state
    return sum(1 for o in state.zones["battlefield"].objects
               if state.objects[o].controller != seat and is_creature(state.objects[o], state))


def own_empty_stop(game: Any, seat: str) -> bool:
    """The seat's priority in its own turn, outside its main phases, with the stack empty."""
    return game.turn_manager.active_player == seat and game.stack.is_empty()


def _own_on_top(game: Any, seat: str) -> bool:
    """The seat's own turn, with its own spell or ability on top of the stack."""
    if game.turn_manager.active_player != seat or game.stack.is_empty():
        return False
    top = game.stack.top()
    return (getattr(top, "controller_id", None) or getattr(top, "controller", None)) == seat
