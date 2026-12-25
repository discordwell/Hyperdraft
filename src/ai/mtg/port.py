"""Magic's ``GamePort`` (PLAN §1.3), over a synchronous driver that keeps its place on the game.

A Magic turn runs inside ``TurnManager.run_turn``, whose priority loops wait on the seats'
handlers. A fork is a pickled ``Game`` and cannot carry that suspended coroutine, so this driver
takes the turn's steps itself, a step at a time, and keeps its place in a JSON cursor on the
game's state (``state._mtg_port``) that every fork carries. It copies only the ORDER of
``run_turn``, ``CombatManager.run_combat`` / ``_combat_damage_step`` and the body of
``PrioritySystem.run_priority_loop``; every rule runs in the engine's own functions
(``_set_step``, ``_do_draw_step``, ``_declare_attackers_step``, ``_deal_combat_damage``,
``_check_state_based_actions``, ``_execute_action``, ``resolve_top``, the cleanup halves ...).
``tests/ai/mtg/test_driver.py`` plays one game both ways and holds them equal turn by turn.

The cursor (``state._mtg_port``), JSON values only:

    seg       the segment of the turn being run (``SEGMENTS``), or "mulligan" before turn 1
    window    None, or the open priority window: {"log": [[action type, card name], ...] as
              run_priority_loop's action_log, "n": the loop's iteration count}
    decision  None, or the open decision: {"seat": player id, "kind": a DecisionKind}
    extra     the main phase being run comes before an extra combat
    first, regular   this combat's first strikers and regular-damage creatures
    mull      the mulligan: {"order": seats, "i": whose, "taken": mulligans, "dealt": bool,
              "bottom": how many of the kept hand's cards are being chosen for the bottom, or 0}
    seen      per seat, the cards a choice showed it: [[object id, zone key, place]]; redeal pins them
    people    the seats people play, each with when it is asked (``stops.py``); their port is ``hand.py``
    script    None, or (``play_out``, on a copy) this combat's declarations: nobody is asked, and play stops after it

Decisions (``Decision.kind``):

    mulligan  keep or mulligan; every seat, before turn 1
    choice    the cards a kept hand puts on the bottom; or a pending choice of a seat outside
              ``ai_players`` (a pending choice of a seat in it is answered by the engine, as in
              the server's loop: ``_auto_choice_fallback``)
    target    such a pending choice whose type is "target" or "target_with_callback"
    attack    the active seat, when it has a legal attacker
    block     the defending seat, when one of its creatures may block an attacker
    main      priority of the active seat, in a main phase, with an empty stack
    respond   any other priority

A seat gets a priority decision only when it has an action other than Pass and the mana
abilities auto-pay taps (``ManaSystem.taps_when_paying``); otherwise the driver passes for it,
and a person's seat is asked where ``stops.asks`` says. A seat in ``ai_players`` gets its mulligan, priority, attack and
block decisions through the port too. Once the game is over the driver runs the turn to its end
with no decision (no attack, no block, no choice answered) and stops.

``Action.id`` is the action's whole encoding, and ``apply`` decodes it:

    pass                                  keep | mulligan
    land:<card>[|ab:<ability>]            cast:<card>[|s:<source>][|ab:<ability>][|x:<n>][|m:<i>,..][|t:<ids>;<ids>]
    act:<source>[|c:<card>][|ab:<ability>][|x:<n>][|t:<ids>;<ids>]   (and special:, adventure:, left:, ...)
    attack:<attacker>><defender>,...      block:<blocker>><attacker>,...
    choose:<JSON list of the options chosen, as their ids>

``t:`` holds one group of target ids per target requirement (per chosen mode for Spree), groups
split by ";" and ids by ",". Ids are the engine's, stable within a game and its forks. A cast is listed
once per legal choice of its targets, X (whenever the offer's cost holds X) and Spree modes; so is a
registered activated ability (``activated:N``) with target requirements, whose targets the engine then
takes as given. Any other activation's targets are asked after it, as a ``target`` decision.
"""
from __future__ import annotations

import collections
import itertools
import json
import logging
import random
import threading
from collections.abc import Callable, Iterable, Iterator
from contextlib import contextmanager
from typing import Any, Iterable, Optional

from src.ai.core.fork import redeal_pools
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.mtg import stops
from src.engine.abilities import enter_hand
from src.engine.combat import AttackDeclaration, BlockDeclaration
from src.engine.mana import ManaCost
from src.engine.priority import ActionType, PlayerAction
from src.engine.stack import StackItemType
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.spree import castable_spree_modes, get_spree_minmax, is_spree_card, spree_mode_targets
from src.engine.spree import total_with_modes
from src.engine.targeting import Target, TargetingSystem, TargetRequirement
from src.engine.turn import Phase, Step
from src.engine.types import Event, EventType, ZoneType

CURSOR = "_mtg_port"
MAX_LISTED = 4096  # the most actions one decision lists (the puzzle loader's _MAX_LISTED)
MAX_TRIED = 2 * MAX_LISTED  # the most blocks or selections looked at for that list, those the rules refuse included
# How often a listing met MAX_LISTED, by what was listed: a measure for the ladder's runs (the
# process's own count, not game state).
CAPPED: collections.Counter = collections.Counter()
WINDOW_CAP = 5000  # run_priority_loop's iteration_cap
LOG_KEPT = 100     # run_priority_loop keeps its last 100 actions
SAME_IN_A_ROW = 8  # run_priority_loop passes for a seat that takes one action 8 times running

SEGMENTS = (
    "mulligan", "turn_begin", "untap", "draw", "main1", "after_main1", "begin_combat",
    "declare_attackers", "after_attackers", "declare_blockers", "divide", "first_strike", "combat_damage",
    "end_combat", "after_combat", "main2", "end_step", "cleanup", "cleanup_end", "turn_end",
)

# The served cards whose cast, land play or activation, played out, draws, searches, scries,
# surveils, mills, moves a card out of a library, shows a hidden card in a choice or calls the
# game's RNG. tests/ai/mtg/test_port.py finds the set from behaviour (the chance census) and fails
# when it differs. A trigger of another permanent (a landfall draw) is not counted.
CHANCE_CARDS: frozenset[str] = frozenset({
    "Aang's Iceberg", "Accumulate Wisdom", "Agna Qel'a", "Analyze the Pollen", "Boomerang Basics", "Consult the Star Charts",
    "Deep-Cavern Bat", "Doomsday Excruciator", "Duress", "Earthbender Ascension", "Elegant Parlor",
    "Escape Tunnel", "Fabled Passage", "Fecund Greenshell", "Insatiable Avarice", "Jeskai Revelation",
    "Meticulous Archive", "Nature's Rhythm", "Promising Vein", "Quantum Riddler", "Stock Up", "The End",
    "Thundering Falls", "Ugin, Eye of the Storms", "Undercity Sewers", "Vivien Reid", "Winternight Stories",
})

_PREFIX = {
    ActionType.PLAY_LAND: "land", ActionType.CAST_SPELL: "cast", ActionType.ACTIVATE_ABILITY: "act",
    ActionType.SPECIAL_ACTION: "special", ActionType.CAST_ADVENTURE: "adventure",
    ActionType.CAST_SPLIT_LEFT: "left", ActionType.CAST_SPLIT_RIGHT: "right",
    ActionType.CREW: "crew", ActionType.CYCLE_CARD: "cycle",
}
_TYPE_OF = {prefix: kind for kind, prefix in _PREFIX.items()}
_BY_SOURCE = frozenset({"act", "crew"})  # the prefixes whose main id is the source, not the card
_TARGET_CHOICES = frozenset({"target", "target_with_callback"})

log = logging.getLogger(__name__)


class PortError(RuntimeError):
    pass


def run_sync(coroutine: Any) -> Any:
    """Run an engine coroutine that never suspends to its end; raise if it suspends."""
    try:
        coroutine.send(None)
    except StopIteration as stop:
        return stop.value
    coroutine.close()
    raise PortError("an engine step suspended: the driver runs only steps that wait on nobody")


# ---------------------------------------------------------------------------
# The cursor
# ---------------------------------------------------------------------------

def _cursor(game: Any) -> dict[str, Any]:
    cur = getattr(game.state, CURSOR, None)
    if cur is None:
        raise PortError("this game has no port cursor: call PORT.start or PORT.adopt first")
    return cur


def _new_cursor(game: Any, seg: str) -> dict[str, Any]:
    cur = {"seg": seg, "window": None, "decision": None, "extra": False, "first": [], "regular": [],
           "mull": None, "seen": {pid: [] for pid in game.state.players}, "people": {}, "script": None, "rush": None}
    setattr(game.state, CURSOR, cur)
    return cur


def _decide(cur: dict, seat: str, kind: str) -> None:
    cur["decision"] = {"seat": seat, "kind": kind}


# ---------------------------------------------------------------------------
# What happens inside one move, for whoever watches (the table's beats)
# ---------------------------------------------------------------------------

_watch = threading.local()


@contextmanager
def watching(told: Callable[..., None]) -> Iterator[None]:
    """Inside, ``told(game, kind, source, **facts)`` is called in this thread after each thing that happens: an action
    taken, before anything it sets off ("did"), a spell or ability put on the stack ("stack") or resolved ("resolve", and before it
    "part" after each of its parts but the last, where it has several), a turn begun ("turn"), attackers and blockers
    declared ("attack", "block"), combat damage dealt ("damage"). What it kills is dead by then."""
    before = getattr(_watch, "told", None), getattr(_watch, "due", None)
    _watch.told, _watch.due = told, []
    try:
        yield
    finally:
        _watch.told, _watch.due = before


def _happened(kind: str, source: Optional[str] = None, **facts: Any) -> None:
    if getattr(_watch, "told", None) is not None:
        _watch.due.append((kind, source, facts))


def _did(game: Any, source: Optional[str] = None) -> None:
    if getattr(_watch, "told", None) is not None:
        _watch.told(game, "did", source)


_GIVES = (EventType.CREATE_TOKEN, EventType.DRAW, EventType.LIFE_CHANGE)


def _part_ends(top: Any, events: list) -> list[int]:
    """Where somebody watches: after which events a part of a spell is over and the next begins. What it does where it is
    aimed is one, and so is each kind of thing it gives. Nowhere for a spell of no more than two parts."""
    if getattr(_watch, "told", None) is None or top.type is not StackItemType.SPELL:
        return []
    kinds = [e.type if e.type in _GIVES else None for e in events]
    for i, kind in enumerate(kinds):    # what comes with a part, or after the last, belongs to it
        if kind is None and i:
            kinds[i] = kinds[i - 1]
    ends = [i for i in range(len(kinds) - 1) if kinds[i] is not kinds[i + 1]]
    return ends if len(ends) > 1 else []


def _tell(game: Any) -> None:
    """Pass on what has happened, once the state-based actions after it are done."""
    if getattr(_watch, "told", None) is None:
        return
    due, _watch.due = _watch.due, []
    for kind, source, facts in due:
        _watch.told(game, kind, source, **facts)


def _go(cur: dict, seg: str) -> None:
    cur["seg"] = seg


def _other(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


# ---------------------------------------------------------------------------
# The driver: run_turn's segments
# ---------------------------------------------------------------------------

def _advance(game: Any) -> None:
    """Run segments and window steps until a decision is open, somebody has lost, or play stops at a turn's end."""
    cur = _cursor(game)
    while cur["decision"] is None:
        if cur["window"] is not None:
            _window_step(game)
        elif game.is_game_over() or not _segment_step(game):    # the blow that kills is the last one (reported 2026-12-24)
            return


def play_out(world: Any, attacks: list, blocks: list) -> None:
    """Take a copy to the end of its next or present combat with these declarations ([attacker, target] and [blocker,
    attacker] pairs) and nobody doing anything else. Declarations already made stand, and so does as much of an order of
    damage as has been said."""
    cur = _cursor(world)
    _order_said(world)
    cur.update(people={}, decision=None, script={"attacks": attacks, "blocks": blocks})
    _advance(world)


def rush(world: Any, seat: str) -> None:
    """From here on, and in every copy of this copy, play stops only at ``seat``'s own choices, at attacks and blocks, and
    whenever nothing waits on the stack: what waits there resolves with nobody asked, and the other seat's choices are
    made for it."""
    cur = _cursor(world)
    asked = _order_said(world)
    cur.update(people={}, rush=seat)
    if asked:
        _decided(world)
        _advance(world)


def _order_said(world: Any) -> bool:
    """Whether somebody was being asked whom their attacker strikes first; what they had said is its order now, and nobody
    is left to say the rest."""
    asked = [p["divide"] for p in _cursor(world)["people"].values() if p["divide"]]
    for divide in asked:
        world.combat_manager.combat_state.damage_order[divide["attacker"]] = divide["order"]
    return bool(asked)


def let_it_happen(world: Any) -> None:
    """In a rush: what waits on the stack resolves."""
    cur = _cursor(world)
    if cur["decision"] is not None and cur["decision"]["kind"] in ("main", "respond") and not world.stack.is_empty():
        cur["decision"] = None
        _advance(world)


def _their_choice(game: Any, choice: Any) -> list:
    """What the other seat answers in a rush: it pays when it can, and otherwise takes the first it may."""
    ids = [option_id(o) for o in choice.options or []]
    if choice.choice_type == "counter_unless_paid":
        paying = [i for i in ids if str(i).lower() in ("pay", "yes", "true")]
        if paying and choice.validate_selection(paying[:1])[0]:
            return paying[:1]
    meant = (choice.callback_data or {}).get("heuristic_pick")
    if meant and choice.validate_selection(list(meant))[0]:
        return list(meant)
    return game.priority_system._auto_choice_fallback(choice)


def _open_window(game: Any, then: str) -> None:
    """``run_priority_loop``'s opening: state-based actions, triggers, passes cleared,
    priority to the active player. ``then`` is the segment after the window closes."""
    cur, ps = _cursor(game), game.priority_system
    _settle_state(game)
    ps.passed_players.clear()
    ps.priority_player = game.turn_manager.active_player
    _go(cur, then)
    if ps.priority_player:
        cur["window"] = {"log": [], "n": 0}
    _tell(game)


def _settle_state(game: Any) -> None:
    """State-based actions, then the triggers waiting go on the stack."""
    ps, stack = game.priority_system, game.stack
    run_sync(ps._check_state_based_actions())
    held = len(stack.items)
    run_sync(ps._put_triggers_on_stack())
    for item in stack.items[held:]:
        _happened("stack", item.source_id, item=item.id)


def _answer(game: Any, choice: Any, selected: list) -> tuple[bool, str]:
    """``choice`` answered; an ability that has its targets now goes on the stack."""
    held = len(game.stack.items)
    ok, reason, _events = game.submit_choice(choice.id, choice.player, selected)
    if ok:
        _decided(game)
        _did(game)
        for item in game.stack.items[held:]:
            if item.type is StackItemType.TRIGGERED_ABILITY:
                _happened("stack", item.source_id, item=item.id)
    return ok, reason


def _source_of(item: Any) -> str:
    return getattr(item, "card_id", None) or item.source_id


def _close_window(cur: dict) -> None:
    cur["window"] = None


def _segment_step(game: Any) -> bool:
    """Take the cursor's segment; False once play has stopped."""
    cur = _cursor(game)
    tm, cm, state = game.turn_manager, game.combat_manager, game.state
    seg = cur["seg"]
    if seg == "mulligan":
        return _mulligan_step(game)
    if seg == "turn_begin":
        if game.is_game_over():
            return False
        ts = tm.turn_state
        ts.active_player_id = tm.turn_order[tm.current_player_index]
        state.active_player = ts.active_player_id
        ts.turn_number += 1
        state.turn_number = ts.turn_number
        state.turn_start_timestamp = state.next_timestamp()
        tm._clear_summoning_sickness(ts.active_player_id)
        tm._reset_turn_state()
        tm._do_until_your_next_turn_cleanup(ts.active_player_id)
        run_sync(tm._emit_turn_start())
        tm._set_phase(Phase.BEGINNING)
        _go(cur, "untap")
    elif seg == "untap":
        if not tm.turn_state.skip_untap:
            tm._set_step(Step.UNTAP)
            run_sync(tm._do_untap_step())
        tm._set_step(Step.UPKEEP)
        run_sync(tm._emit_step_start())
        _open_window(game, "draw")
    elif seg == "draw":
        tm._set_step(Step.DRAW)
        if not tm.turn_state.skip_draw:
            skip_first = (not getattr(state, "first_player_draws", False)
                          and tm.turn_state.turn_number == 1 and tm.current_player_index == 0)
            if not skip_first:
                run_sync(tm._do_draw_step())
        run_sync(tm._emit_step_start())
        _happened("turn")
        _open_window(game, "main1")
    elif seg == "main1":
        tm._set_phase(Phase.PRECOMBAT_MAIN)
        tm._set_step(Step.MAIN)
        run_sync(tm._emit_step_start())
        _open_window(game, "after_main1")
    elif seg == "after_main1":
        extra, cur["extra"] = cur["extra"], False
        _go(cur, "begin_combat" if extra or not tm.turn_state.skip_combat else "main2")
    elif seg == "begin_combat":
        tm._set_phase(Phase.COMBAT)
        tm._set_step(Step.BEGINNING_OF_COMBAT)
        run_sync(tm._emit_step_start())
        _open_window(game, "declare_attackers")
    elif seg == "declare_attackers":
        cm.reset_combat()
        active = tm.active_player
        person = stops.person_of(cur, active)
        if cur["script"] is not None:
            can = cm._get_legal_attackers(active)
            _attacks_declared(game, [AttackDeclaration(a, t) for a, t in cur["script"]["attacks"] if a in can])
        elif person is not None and person["done"] == tm.turn_number:
            _attacks_declared(game, [])
        elif active and cm._get_legal_attackers(active) and not game.is_game_over():
            tm._set_step(Step.DECLARE_ATTACKERS)
            kept = placed(game, active) if person is not None else []
            if person is not None and person["going"] == "attack" and person["scene"] == stops.scene(game) and kept == person["placed"]:
                _attacks_declared(game, [AttackDeclaration(a, t) for a, t in kept])
            else:
                if person is not None:
                    person.update(going=None, placed=kept)
                _decide(cur, active, "attack")
        else:
            _attacks_declared(game, [])
    elif seg == "after_attackers":
        _go(cur, "declare_blockers" if cm.combat_state.attackers else "end_combat")
    elif seg == "declare_blockers":
        defender = _defender(game)
        person = stops.person_of(cur, defender)
        if cur["script"] is not None:
            pairs = _block_pairs(game, defender) if defender is not None else []
            _blocks_declared(game, [BlockDeclaration(b, a) for b, a in cur["script"]["blocks"] if (b, a) in pairs])
        elif defender is not None and (pairs := _block_pairs(game, defender)) and not game.is_game_over():
            tm._set_step(Step.DECLARE_BLOCKERS)
            if person is not None:
                kept = placed(game, defender)
                decls = [BlockDeclaration(b, a) for b, a in kept]
                sure = person["going"] == "block" and kept == person["placed"]
                person.update(placed=kept, going=None)
                if sure and not cm.check_blocks(defender, decls)[1]:
                    _blocks_declared(game, decls)
                    return True
            _decide(cur, defender, "block")
        else:
            _blocks_declared(game, [])
    elif seg == "divide":
        person = stops.person_of(cur, tm.active_player)
        attacker = _to_divide(game) if person is not None and not game.is_game_over() else None
        if attacker is None:
            _go(cur, "first_strike")
        else:
            person["divide"] = {"attacker": attacker, "order": []}
            _decide(cur, person["seat"], "choice")
    elif seg == "first_strike":
        first = cm._get_first_strike_creatures()
        cur["first"], cur["regular"] = list(first), list(cm._get_regular_damage_creatures())
        if first:
            tm._set_step(Step.FIRST_STRIKE_DAMAGE)
            _strike(game, first, True)
            cm.combat_state.first_strike_damage_dealt = True
            _open_window(game, "combat_damage")
        else:
            _go(cur, "combat_damage")
    elif seg == "combat_damage":
        tm._set_step(Step.COMBAT_DAMAGE)
        doubles = [cid for cid in cur["first"]
                   if cid in state.objects and has_ability(state.objects[cid], "double_strike", state)]
        _strike(game, list(set(cur["regular"] + doubles)), False)
        cm.combat_state.combat_damage_dealt = True
        _open_window(game, "end_combat")
    elif seg == "end_combat":
        tm._set_step(Step.END_OF_COMBAT)
        run_sync(tm._emit_step_start())
        _open_window(game, "after_combat")
    elif seg == "after_combat" and cur["script"] is not None:
        return False
    elif seg == "after_combat":
        battlefield = state.zones.get("battlefield")
        for oid in list(battlefield.objects if battlefield else []):
            obj = state.objects.get(oid)
            if obj:
                obj.state.attacking = False
                obj.state.blocking = False
        for person in cur["people"].values():
            stops.forget(person)
        if tm.turn_state.extra_combats > 0:
            tm.turn_state.extra_combats -= 1
            cur["extra"] = True
            _go(cur, "main1")
        else:
            _go(cur, "main2")
    elif seg == "main2":
        tm._set_phase(Phase.POSTCOMBAT_MAIN)
        tm._set_step(Step.MAIN)
        run_sync(tm._emit_step_start())
        _open_window(game, "end_step")
    elif seg == "end_step":
        tm._set_phase(Phase.ENDING)
        tm._set_step(Step.END_STEP)
        run_sync(tm._emit_step_start())
        _open_window(game, "cleanup")
    elif seg == "cleanup":
        tm._set_step(Step.CLEANUP)
        tm._discard_to_hand_size()
        _go(cur, "cleanup_end")
    elif seg == "cleanup_end":
        choice = state.pending_choice
        if choice is not None and not game.priority_system.is_ai_player(choice.player) and not game.is_game_over():
            _decide_choice(game, choice)
        else:
            tm._end_cleanup()
            if run_sync(tm.triggered_in_cleanup()):
                _open_window(game, "cleanup")
            else:
                _go(cur, "turn_end")
    elif seg == "turn_end":
        run_sync(tm._emit_turn_end())
        tm.current_player_index = (tm.current_player_index + 1) % len(tm.turn_order)
        _go(cur, "turn_begin")
    else:
        raise PortError(f"unknown segment {seg!r}")
    return True


def _decide_choice(game: Any, choice: Any) -> None:
    cur = _cursor(game)
    _decide(cur, choice.player, "target" if choice.choice_type in _TARGET_CHOICES else "choice")
    _note_seen(game, choice)


def _declare(game: Any, step: str, attacks: list = (), blocks: list = ()) -> bool:
    """Run the combat manager's declare step with these declarations as its handlers' answers
    and its closing priority loop a no-op; True when the step reached that loop."""
    cm, ps = game.combat_manager, game.priority_system
    saved = (cm.get_attack_declarations, cm.get_block_declarations)
    shadowed = ps.__dict__.get("run_priority_loop")
    reached: list[bool] = []

    async def no_window() -> None:
        reached.append(True)

    cm.get_attack_declarations = lambda pid, legal: list(attacks)
    cm.get_block_declarations = lambda pid, attackers, legal: list(blocks)
    ps.run_priority_loop = no_window
    try:
        run_sync(getattr(cm, step)())
    finally:
        if shadowed is None:
            del ps.run_priority_loop
        else:
            ps.run_priority_loop = shadowed
        cm.get_attack_declarations, cm.get_block_declarations = saved
    return bool(reached)


def _attacks_declared(game: Any, declarations: list) -> None:
    for person in _cursor(game)["people"].values():
        person.update(placed=[], going=None, scene=None)
    if _declare(game, "_declare_attackers_step", attacks=declarations):
        _happened("attack", sent=[[a.attacker_id, a.defending_player_id] for a in game.combat_manager.combat_state.attackers])
        _open_window(game, "after_attackers")
    else:
        _did(game)
        _go(_cursor(game), "after_attackers")


def _blocks_declared(game: Any, declarations: list) -> None:
    for person in _cursor(game)["people"].values():
        person.update(placed=[], going=None)
    _declare(game, "_declare_blockers_step", blocks=declarations)
    if declarations:
        _happened("block", blocks=[[b.blocker_id, b.blocking_attacker_id] for b in declarations])
    else:
        _did(game)
    _open_window(game, "divide")


def _strike(game: Any, creatures: list[str], first: bool) -> None:
    """One combat damage step, told with who struck whom and how hard."""
    dealt = run_sync(game.combat_manager._deal_combat_damage(creatures, is_first_strike=first))
    if dealt:
        _happened("damage", first=first, sent=[a.attacker_id for a in game.combat_manager.combat_state.attackers],
                  strikes=[[e.payload["source"], e.payload["target"], e.payload["amount"]] for e in dealt])


def _to_divide(game: Any) -> Optional[str]:
    """The next attacker whose damage can kill some of its blockers and not all, with no order chosen yet."""
    cm, state = game.combat_manager, game.state
    for attack in cm.combat_state.attackers:
        attacker = state.objects.get(attack.attacker_id)
        if attacker is None or attacker.zone != ZoneType.BATTLEFIELD or attacker.id in cm.combat_state.damage_order:
            continue
        needs = [cm.lethal_damage(attacker, state.objects[b]) for b in standing_blockers(game, attacker.id)]
        power = get_power(attacker, state)
        if len(needs) > 1 and min(needs) <= power < sum(needs):
            return attacker.id
    return None


def standing_blockers(game: Any, attacker: str) -> list[str]:
    objects = game.state.objects
    return [b for b in game.combat_manager.get_blockers_of(attacker)
            if b in objects and objects[b].zone == ZoneType.BATTLEFIELD]


def _defender(game: Any) -> Optional[str]:
    defenders = game.combat_manager._get_defending_players()
    if len(defenders) > 1:
        raise PortError("the Magic port plays two-player games")
    return defenders[0] if defenders else None


def _relevant_attackers(game: Any, defender: str) -> list[str]:
    cm = game.combat_manager
    return [a.attacker_id for a in cm.combat_state.attackers if cm._attacks_player_or_their_permanent(a, defender)]


def _block_pairs(game: Any, defender: str) -> list[tuple[str, str]]:
    """(blocker, attacker) pairs that some whole block has in it: with one creature against menace there is none, and
    nobody is asked (2026-12-25)."""
    cm = game.combat_manager
    attackers = _relevant_attackers(game, defender)
    pairs = [(b, a) for b in cm._get_legal_blockers(defender) for a in attackers
             if cm._block_refusal(b, a, defender) is None]
    able = collections.Counter(a for _, a in pairs)
    alone = {a for a, n in able.items() if n == 1 and has_ability(game.state.objects[a], "menace", game.state)}
    return [p for p in pairs if p[1] not in alone]


def placed(game: Any, seat: str) -> list[list[str]]:
    """The attackers or blockers the person at ``seat`` has put forward and could still declare: a spell beside them may
    have killed or tapped one, or taken away what it was sent at."""
    at = _cursor(game)["people"][seat]["placed"]
    if not at:
        return at
    if game.turn_manager.active_player == seat:
        can, aims = game.combat_manager._get_legal_attackers(seat), _defenders_of(game, seat)
        return [p for p in at if p[0] in can and p[1] in aims]
    pairs = _block_pairs(game, seat)
    return [p for p in at if tuple(p) in pairs]


# ---------------------------------------------------------------------------
# The driver: run_priority_loop's body
# ---------------------------------------------------------------------------

def _window_step(game: Any) -> None:
    """One pass of the loop: up to the next decision, a pass for a seat with nothing to do, or the
    window's close."""
    cur, ps, state = _cursor(game), game.priority_system, game.state
    window = cur["window"]
    window["n"] += 1
    if window["n"] > WINDOW_CAP:
        log.warning("MTG port: a priority window hit run_priority_loop's iteration cap (%d)", WINDOW_CAP)
        _close_window(cur)
        return
    if _found(game, state.pending_choice):
        return
    _settle_state(game)
    _tell(game)
    if ps._is_game_over():
        _close_window(cur)
        return
    choice, script, rushed = state.pending_choice, cur["script"], cur["rush"]
    if rushed is not None and choice is not None and choice.player != rushed:
        _answer(game, choice, _their_choice(game, choice))
        return
    if choice is not None and (script or ps.is_ai_player(choice.player)) and ps.game is not None:
        # In a combat played out a land that died and comes back is left tapped: life is paid for one only to use it at once.
        pick = [False] if script and choice.choice_type == "shockland" else ps._auto_choice_fallback(choice)
        # What is refused would be asked again until the window's cap.
        _answer(game, choice, pick if choice.validate_selection(pick)[0] else _their_choice(game, choice))
        return
    if choice is not None:
        _decide_choice(game, choice)
        return
    holder = ps.priority_player
    if rushed is not None and game.stack.is_empty():
        kind = _priority_kind(game, holder)
        if not rushed and kind == "respond":  # nobody's rush: the quick players do nothing outside their main phases
            _close_window(cur)
        else:
            _decide(cur, holder, kind)
        return
    if script is not None or rushed is not None:
        _take(game, PlayerAction(type=ActionType.PASS, player_id=holder), [])
        return
    legal = ps.get_legal_actions(holder)
    offers = [la for la in legal if _offerable(game, la)]
    person = stops.person_of(cur, holder)
    if offers if person is None else stops.asks(game, person, offers):
        _decide(cur, holder, _priority_kind(game, holder))
        return
    _take(game, PlayerAction(type=ActionType.PASS, player_id=holder), legal)


def _found(game: Any, choice: Any) -> bool:
    """A search for one card that can find only one kind, with none but Forests left to fetch: a person is not asked, it is
    taken. It is part of what searched: that is told once, with what it found."""
    if choice is None or choice.choice_type != "library_search" or stops.person_of(_cursor(game), choice.player) is None:
        return False
    return choice.max_choices == 1 == len({game.state.objects[i].name for i in choice.options}) and \
        game.submit_choice(choice.id, choice.player, choice.options[:choice.max_choices])[0]


def _priority_kind(game: Any, seat: str) -> str:
    tm = game.turn_manager
    main = tm.phase in (Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN)
    return "main" if seat == tm.active_player and main and game.stack.is_empty() else "respond"


def _offerable(game: Any, la: Any) -> bool:
    """An action a seat decides on: not Pass, not a mana ability auto-pay taps."""
    if la.type == ActionType.PASS:
        return False
    if (la.ability_id or "").startswith("mana:"):
        source = game.state.objects.get(la.source_id or la.card_id or "")
        if source is not None and game.mana_system.taps_when_paying(source):
            return False
    return True


def _action_key(game: Any, action: PlayerAction) -> list[str]:
    """run_priority_loop's action_log key: the type's name and the card's name."""
    source = action.source_id or action.card_id or "_"
    obj = game.state.objects.get(source) if source != "_" else None
    return [action.type.name, obj.name if obj else source]


def _forced_pass_key(game: Any) -> Optional[list[str]]:
    """The key the next action may not repeat: the loop would turn it into a pass."""
    cur = getattr(game.state, CURSOR, None)
    window = cur["window"] if cur else None
    if window and stops.person_of(cur, game.priority_system.priority_player) is not None:
        return None
    tail = window["log"][-(SAME_IN_A_ROW - 1):] if window else []
    if len(tail) == SAME_IN_A_ROW - 1 and tail[0][0] != "PASS" and all(k == tail[0] for k in tail):
        return tail[0]
    return None


def _take(game: Any, action: PlayerAction, legal: list) -> tuple[bool, str]:
    """A priority holder's action, as the loop takes it (``priority.py`` run_priority_loop)."""
    cur, ps, tm = _cursor(game), game.priority_system, game.turn_manager
    window = cur["window"]
    key = _action_key(game, action)
    window["log"].append(key)
    del window["log"][:-LOG_KEPT]
    if (action.type != ActionType.PASS and len(window["log"]) >= SAME_IN_A_ROW
            and all(k == key for k in window["log"][-SAME_IN_A_ROW:])
            and stops.person_of(cur, action.player_id) is None):
        action = PlayerAction(type=ActionType.PASS, player_id=ps.priority_player)
    if action.type == ActionType.PASS:
        ps._answer(action, True, "")
        ps.passed_players.add(ps.priority_player)
        if ps._all_players_passed():
            if ps.stack and ps.stack.is_empty():
                _close_window(cur)
                return True, ""
            if ps.stack:
                top, since = ps.stack.top(), len(game.state.event_log)
                events = ps.stack.resolve_top()
                ends = _part_ends(top, events)
                for i, event in enumerate(events):
                    ps._emit_event(event)
                    if i in ends:
                        _watch.told(game, "part", None)
                _happened("resolve", _source_of(top), item=top, since=since, by=stops.controller_of(top))
                if game.state.turn_data.pop("end_the_turn", False):
                    _end_the_turn(game, top)
                    return True, ""
            ps.passed_players.clear()
            ps.priority_player = tm.active_player
        else:
            ps.priority_player = ps._get_next_player()
        return True, ""
    if not ps._was_offered(action, legal):
        reason = ps._not_offered_reason(action)
        ps._answer(action, False, reason)
        return False, reason
    pre_zone = None
    if action.card_id and action.type == ActionType.CAST_SPELL:
        pre = game.state.objects.get(action.card_id)
        pre_zone = pre.zone if pre else None
    held = len(game.stack.items)
    executed = run_sync(ps._execute_action(action))
    no_op = not executed and game.state.pending_choice is None
    if (not no_op and action.type == ActionType.CAST_SPELL and action.card_id and pre_zone is not None
            and game.state.pending_choice is None):
        post = game.state.objects.get(action.card_id)
        no_op = post is not None and post.zone == pre_zone
    if no_op:
        reason = f"{ps._action_card_name(action)}: nothing happened"
        ps._answer(action, False, reason)
        return False, reason
    ps.passed_players.clear()
    ps._answer(action, True, "")
    _did(game, action.card_id or action.source_id)
    top = None if game.stack.is_empty() else game.stack.top()
    if top is not None and len(game.stack.items) > held:
        _happened("stack", _source_of(top), item=top.id)
    return True, ""


def _end_the_turn(game: Any, by: Any) -> None:
    """CR 724.1: every spell and ability on the stack is exiled, ``by`` that says so with them, what has triggered is
    forgotten, and the cleanup step comes next."""
    state, cur = game.state, _cursor(game)
    cards = [item.card_id for item in [*game.stack.items, by] if getattr(item, "card_id", None)]
    game.stack.items.clear()
    for oid in cards:
        if oid in state.objects and state.objects[oid].zone in (ZoneType.STACK, ZoneType.GRAVEYARD):
            game.emit(Event(type=EventType.ZONE_CHANGE, source=by.source_id, payload={
                "object_id": oid, "from_zone_type": state.objects[oid].zone, "to_zone_type": ZoneType.EXILE}))
    run_sync(game.priority_system._check_state_based_actions())
    state.pending_triggers.clear()
    _close_window(cur)
    game.turn_manager._set_phase(Phase.ENDING)
    _go(cur, "cleanup")


# ---------------------------------------------------------------------------
# The mulligan (Game._resolve_mulligans, a step at a time)
# ---------------------------------------------------------------------------

def _mulligan_step(game: Any) -> bool:
    cur = _cursor(game)
    mull = cur["mull"]
    if mull["i"] >= len(mull["order"]):
        run_sync(game.turn_manager.start_game())
        cur["mull"] = None
        _go(cur, "turn_begin")
        return True
    seat = mull["order"][mull["i"]]
    if not mull["dealt"]:
        game._mulligan_deal(seat)
        mull["dealt"] = True
    _decide(cur, seat, "choice" if mull["bottom"] else "mulligan")
    return True


def _next_mulligan(mull: dict) -> None:
    mull.update(i=mull["i"] + 1, taken=0, dealt=False, bottom=0)


# ---------------------------------------------------------------------------
# Listing actions
# ---------------------------------------------------------------------------

def _encode(prefix: str, main: str, fields: Iterable[tuple[str, Any]] = ()) -> str:
    parts = [f"{prefix}:{main}"]
    for key, value in fields:
        if value is None or value == "" or value == ():
            continue
        text = str(value)
        if "|" in text:
            raise PortError(f"an action field holds '|': {text!r}")
        parts.append(f"{key}:{text}")
    return "|".join(parts)


def _groups_text(groups: Iterable[Iterable[str]]) -> str:
    groups = [list(g) for g in groups]
    return ";".join(",".join(g) for g in groups) if any(groups) else ""


def _decode(action_id: str) -> tuple[str, str, dict[str, str]]:
    head, *rest = action_id.split("|")
    prefix, _, main = head.partition(":")
    fields = {}
    for part in rest:
        key, _, value = part.partition(":")
        fields[key] = value
    return prefix, main, fields


def _parse_groups(text: Optional[str]) -> list[list[str]]:
    if not text:
        return []
    return [[t for t in group.split(",") if t] for group in text.split(";")]


def _name(game: Any, ident: str) -> str:
    obj = game.state.objects.get(ident)
    if obj is not None:
        return obj.name
    player = game.state.players.get(ident)
    return player.name if player is not None else ident


def _target_choices(game: Any, card: Any, seat: str, requirements: list) -> list[tuple[tuple[str, ...], ...]]:
    """Every legal choice of targets, one group per requirement, as the puzzle loader reads them."""
    state = game.state
    targeting = TargetingSystem(state)
    choices: list[tuple] = []

    def walk(index: int, picks: list) -> None:
        if len(choices) >= MAX_LISTED:
            return
        if index == len(requirements):
            choices.append(tuple(picks))
            return
        spec = requirements[index]
        req = spec if isinstance(spec, TargetRequirement) else spec(state, seat, [list(p) for p in picks])
        legal = targeting.get_legal_targets(req, card, seat)
        most = len(legal) if req.count_type == "any_number" else min(req.count, len(legal))
        for n in range(max(req.min_targets(), 0), most + 1):
            if n == 0 and req.min_targets() > 0:
                continue
            for group in itertools.combinations(legal, n):
                if len(choices) >= MAX_LISTED:
                    return
                walk(index + 1, picks + [tuple(group)])

    walk(0, [])
    CAPPED["targets"] += len(choices) >= MAX_LISTED
    return choices


def _max_x(game: Any, seat: str, card: Any, cost: Optional[ManaCost] = None) -> Optional[int]:
    """The most X a cast of ``card`` for ``cost`` (the offer's; its printed cost by default) can pay, or None
    when that cost holds no X."""
    if cost is None:
        cost = ManaCost.parse(card.characteristics.mana_cost or "")
    if not cost.x_count:
        return None
    ms = game.mana_system
    upper = 0
    try:
        upper = sum(int(v) for v in ms.get_available_mana(seat).values()) + int(ms.get_pool(seat).total())
    except Exception:
        upper = 0
    for x in range(min(upper, 30), 0, -1):
        if ms.can_cast(seat, cost, x, for_card=card):
            return x
    return 0


def _spree_variants(game: Any, seat: str, card: Any) -> list[tuple[tuple[int, ...], tuple[tuple[str, ...], ...]]]:
    """Each affordable set of Spree modes, with each targeted mode's targets: (modes, groups)."""
    state, ms = game.state, game.mana_system
    base = ManaCost.parse(card.characteristics.mana_cost or "")
    castable = castable_spree_modes(card, state, seat, base)
    fewest, most = get_spree_minmax(card)
    out = []
    for n in range(fewest, min(most, len(castable)) + 1):
        for combo in itertools.combinations(castable, n):
            total = total_with_modes(base, [mode for _, mode in combo])
            if not (total.is_free() or ms.can_cast(seat, total, for_card=card)):
                continue
            per_mode = [list(itertools.combinations(spree_mode_targets(card, state, mode), mode.targets_required))
                        if mode.targets_required > 0 else [()] for _, mode in combo]
            for groups in itertools.product(*per_mode):
                out.append((tuple(idx for idx, _ in combo), tuple(groups)))
                if len(out) >= MAX_LISTED:
                    CAPPED["spree"] += 1
                    return out
    return out


def priority_actions(game: Any, seat: str, legal: Optional[list] = None) -> list[Action]:
    """A priority decision's actions: Pass, then each action the engine offers ``seat`` (``legal``, when the caller
    holds the list) but the mana abilities auto-pay taps, a cast once per legal choice of targets, X and Spree modes."""
    ps, state = game.priority_system, game.state
    forced = _forced_pass_key(game)
    out = [Action("pass", "Pass", "pass", chance=_pass_is_chance(game, seat))]
    for la in ps.get_legal_actions(seat) if legal is None else legal:
        if not _offerable(game, la):
            continue
        probe = PlayerAction(type=la.type, player_id=seat, card_id=la.card_id, source_id=la.source_id,
                             ability_id=la.ability_id)
        if forced is not None and _action_key(game, probe) == forced:
            continue
        prefix = _PREFIX.get(la.type)
        if prefix is None:
            continue
        by_source = prefix in _BY_SOURCE
        main = la.source_id if by_source else la.card_id
        other = ("c", la.card_id) if by_source else ("s", la.source_id)
        source = la.card_id or la.source_id
        chance = state.objects.get(source) is not None and state.objects[source].name in CHANCE_CARDS
        base_fields = [other, ("ab", la.ability_id)]
        label = la.description or f"{prefix} {_name(game, source)}"
        card = state.objects.get(la.card_id) if la.type == ActionType.CAST_SPELL else None
        if card is None or card.card_def is None:
            x = la.x_value or None
            for groups in _activation_targets(game, seat, la):
                flat = tuple(t for g in groups for t in g)
                text = label + (" → " + ", ".join(_name(game, t) for t in flat) if flat else "")
                out.append(Action(_encode(prefix, main, base_fields + [("x", x), ("t", _groups_text(groups))]),
                                  text, prefix, source=source, targets=flat, x=x, chance=chance))
            continue
        for x, modes, groups in _cast_variants(game, seat, card, la):
            flat = tuple(t for g in groups for t in g)
            fields = base_fields + [("x", x), ("m", ",".join(map(str, modes))), ("t", _groups_text(groups))]
            text = label
            if x is not None:
                text += f" (X={x})"
            if modes:
                text += f" [modes {', '.join(str(m + 1) for m in modes)}]"
            if flat:
                text += " → " + ", ".join(_name(game, t) for t in flat)
            out.append(Action(_encode(prefix, main, fields), text, prefix, source=source, targets=flat,
                              modes=tuple(modes), x=x, chance=chance))
    if len(out) > MAX_LISTED:
        CAPPED["priority"] += 1
    return out[:MAX_LISTED]


def _cast_variants(game: Any, seat: str, card: Any, la: Any) -> list[tuple[Optional[int], tuple, tuple]]:
    """(X, Spree modes, target groups) for each complete cast of ``card`` by this offer. X runs from 0 to the
    most the offer's cost can pay whenever that cost holds X: a normal cast's printed cost, or an alternative
    one's (Nature's Rhythm's harmonize from the graveyard)."""
    if is_spree_card(card):
        return [(None, modes, groups) for modes, groups in _spree_variants(game, seat, card)]
    requirements = list(getattr(card.card_def, "target_requirements", None) or [])
    groups_list = _target_choices(game, card, seat, requirements) if requirements else [()]
    top = la.most_x or _max_x(game, seat, card, la.mana_cost)
    xs = [None] if top is None else list(range(1 if la.most_x else 0, top + 1))
    return [(x, (), groups) for x in xs for groups in groups_list][:MAX_LISTED]


def _activation_targets(game: Any, seat: str, la: Any) -> list[tuple[tuple[str, ...], ...]]:
    """The target groups of each complete activation of this offer: one per legal choice of targets for a
    registered ability (``activated:N``) with ``target_requirements``, which the engine then takes as given
    (``_handle_activate_registered_ability_sync``) instead of asking; ``[()]`` for any other offer. A
    requirement that divides an amount among its targets is asked by the engine as before. The choice of no
    target at all (every requirement allows none) is listed too: its id carries no ``t:``, so the engine asks
    when a target is legal (none among its options) and activates with none when none is."""
    if la.type != ActionType.ACTIVATE_ABILITY or not (la.ability_id or "").startswith("activated:"):
        return [()]
    source = game.state.objects.get(la.source_id or "")
    if source is None:
        return [()]
    abilities = getattr(source.state, "activated_abilities", None) or []
    try:
        ability = abilities[int(la.ability_id.split(":", 1)[1])]
    except (ValueError, IndexError):
        return [()]
    requirements = list(getattr(ability, "target_requirements", None) or [])
    if not requirements or any(getattr(r, "divide_amount", None) is not None for r in requirements):
        return [()]
    return _target_choices(game, source, seat, requirements)


def _pass_is_chance(game: Any, seat: str) -> bool:
    """A Pass that resolves a stack item whose source is a chance card."""
    ps = game.priority_system
    if game.stack.is_empty() or len(ps.passed_players | {seat}) < len(game.state.players):
        return False
    top = game.stack.top()
    obj = game.state.objects.get(getattr(top, "card_id", None) or top.source_id)
    return obj is not None and obj.name in CHANCE_CARDS


def _defenders_of(game: Any, active: str) -> list[str]:
    """The defending player, then each of their planeswalkers in battlefield order."""
    from src.engine.planeswalker import is_planeswalker

    defender = _other(game, active)
    state = game.state
    walkers = [oid for oid in state.zones["battlefield"].objects
               if (obj := state.objects.get(oid)) is not None and obj.controller == defender and is_planeswalker(obj)]
    return [defender, *walkers]


def _attack_actions(game: Any, d: Decision) -> list[Action]:
    cm = game.combat_manager
    legal = cm._get_legal_attackers(d.seat)
    defenders = _defenders_of(game, d.seat)
    out = []
    for n in range(len(legal) + 1):
        for subset in itertools.combinations(legal, n):
            for aims in itertools.product(defenders, repeat=n):
                pairs = list(zip(subset, aims))
                label = ", ".join(f"{_name(game, a)} → {_name(game, t)}" for a, t in pairs) or "No attack"
                out.append(Action("attack:" + ",".join(f"{a}>{t}" for a, t in pairs), label, "attack",
                                  attackers=tuple(subset), targets=tuple(aims)))
                if len(out) >= MAX_LISTED:
                    CAPPED["attack"] += 1
                    return out
    return out


def _block_actions(game: Any, d: Decision) -> list[Action]:
    """Every way to block, fewest blockers first, up to ``MAX_LISTED``. Only pairs that may meet are put together, and
    the ways the rules refuse as a whole (a lone blocker before menace) count too: four flyers and a creature on the
    ground against ten blockers have 1,024 ways among sixty million that try to block a flyer."""
    cm = game.combat_manager
    may_block: dict[str, list[str]] = {}
    for blocker, attacker in _block_pairs(game, d.seat):
        may_block.setdefault(blocker, []).append(attacker)
    out: list[Action] = []
    tried = 0
    for n in range(len(may_block) + 1):
        for chosen in itertools.combinations(may_block, n):
            for aims in itertools.product(*(may_block[b] for b in chosen)):
                if len(out) >= MAX_LISTED or tried >= MAX_TRIED:
                    CAPPED["block"] += 1
                    return out
                tried += 1
                pairs = tuple(zip(chosen, aims))
                if cm.check_blocks(d.seat, [BlockDeclaration(b, a) for b, a in pairs])[1]:
                    continue
                label = ", ".join(f"{_name(game, b)} blocks {_name(game, a)}" for b, a in pairs) or "No blocks"
                out.append(Action("block:" + ",".join(f"{b}>{a}" for b, a in pairs), label, "block", blocks=pairs))
    return out


def option_id(option: Any) -> Any:
    """What a selection names an option by: a dict's ``id`` (else ``index``), else the option."""
    if isinstance(option, dict):
        if option.get("id") is not None:
            return option["id"]
        if option.get("index") is not None:
            return option["index"]
    return option


def _option_label(game: Any, option: Any) -> str:
    if isinstance(option, dict):
        for key in ("label", "name", "text"):
            if option.get(key):
                return str(option[key])
        option = option_id(option)
    if isinstance(option, bool):
        says = (game.state.pending_choice.callback_data or {}).get("says") if game.state.pending_choice else None
        return (says or ("Yes", "No"))[not option]
    if isinstance(option, str):
        return _name(game, option)
    return str(option)


def choice_actions(game: Any, seat: str) -> list[Action]:
    """A choice decision's actions: each selection the open choice accepts, fewest options first
    (the kept hand's bottom cards during the mulligan)."""
    cur = getattr(game.state, CURSOR, None)
    choice = None
    if cur is not None and cur["mull"] is not None and cur["mull"]["bottom"]:
        hand = list(game.state.zones[f"hand_{seat}"].objects)
        options, fewest, most = hand, cur["mull"]["bottom"], cur["mull"]["bottom"]
    else:
        choice = game.state.pending_choice
        if choice is None or choice.player != seat:
            return []
        options, fewest, most = list(choice.options), choice.min_choices, choice.max_choices
    sizes = range(max(fewest, 0), min(most, len(options)) + 1)
    out = _accepted(game, choice, options, sizes, MAX_LISTED)
    # Evidence out of a graveyard of lands: none of the small ones will do, but everything together does.
    return out or _accepted(game, choice, options, reversed(sizes), 1)


def _accepted(game: Any, choice: Any, options: list, sizes: Iterable[int], most: int) -> list[Action]:
    """The first ``most`` selections of these sizes that ``choice`` accepts, among the first ``MAX_TRIED``."""
    out: list[Action] = []
    picks = itertools.chain.from_iterable(itertools.combinations(options, n) for n in sizes)
    for pick in itertools.islice(picks, MAX_TRIED):
        if len(out) >= most:
            break
        ids = [option_id(o) for o in pick]
        if choice is not None and not choice.validate_selection(ids)[0]:
            continue
        label = ", ".join(_option_label(game, o) for o in pick) or "None"
        out.append(Action(chosen(ids), label, "choose"))
    CAPPED["choice"] += len(out) >= MAX_LISTED
    return out


# ---------------------------------------------------------------------------
# Applying actions
# ---------------------------------------------------------------------------

def player_action(game: Any, seat: str, action_id: str, legal: list) -> PlayerAction:
    """The engine action a priority action id encodes, its targets, X and modes filled in.
    Raises ``ValueError`` on an id that names no action, or one ``legal`` does not offer."""
    if action_id == "pass":
        return PlayerAction(type=ActionType.PASS, player_id=seat)
    prefix, main, fields = _decode(action_id)
    kind = _TYPE_OF.get(prefix)
    if kind is None or not main:
        raise ValueError(f"Unknown action {action_id!r}")
    by_source = prefix in _BY_SOURCE
    card_id = fields.get("c") if by_source else main
    source_id = main if by_source else fields.get("s")
    action = PlayerAction(type=kind, player_id=seat, card_id=card_id or None, source_id=source_id or None,
                          ability_id=fields.get("ab") or None, x_value=int(fields.get("x") or 0))
    ps = game.priority_system
    if not ps._was_offered(action, legal):
        raise ValueError(ps._not_offered_reason(action))
    offer = next(la for la in legal if (la.type, la.card_id or None, la.source_id or None, la.ability_id or None)
                 == (action.type, action.card_id, action.source_id, action.ability_id))
    groups = _parse_groups(fields.get("t"))
    if fields.get("m"):
        modes = [int(m) for m in fields["m"].split(",")]
        spree_targets = {m: group for m, group in zip(modes, groups) if group}
        action.data = {"spree_modes": modes, "spree_targets": spree_targets}
    elif groups:
        players = game.state.players
        action.targets = [[Target(id=t, is_player=t in players) for t in group] for group in groups]
    if offer.crew_with:
        action.data = {**action.data, "crew_with": list(offer.crew_with)}
    return action


def encode(action: Optional[PlayerAction]) -> str:
    """The id of an engine ``PlayerAction`` (a legacy bot's answer, its own targets included)."""
    if action is None or action.type == ActionType.PASS:
        return "pass"
    prefix = _PREFIX[action.type]
    by_source = prefix in _BY_SOURCE
    main = action.source_id if by_source else action.card_id
    other = ("c", action.card_id) if by_source else ("s", action.source_id)
    groups = [[getattr(t, "id", t) for t in group] for group in action.targets or []]
    return _encode(prefix, main, [other, ("ab", action.ability_id), ("x", action.x_value or None),
                                  ("t", _groups_text(groups))])


def _apply_priority(game: Any, d: Decision, action_id: str, listed: Optional[list] = None) -> tuple[bool, str]:
    """``listed``: the engine's legal list, from a caller that has just asked for it."""
    ps = game.priority_system
    if ps.priority_player != d.seat:
        return False, "Not your priority"
    # A Pass is always offered and _take reads no list for it, so it skips the engine's legal list, the most
    # costly call of a playout's pass (MTG-11 round 2).
    legal = [] if action_id == "pass" else listed or ps.get_legal_actions(d.seat)
    try:
        action = player_action(game, d.seat, action_id, legal)
    except ValueError as refused:
        return False, str(refused)
    return _take(game, action, legal)


def _paired(action_id: str) -> list[list[str]]:
    return [p.split(">") for p in action_id.partition(":")[2].split(",") if p]


def _attack_refused(game: Any, seat: str, pairs: list[list[str]]) -> str:
    """Why these attackers may not be declared, or nothing."""
    if any(len(p) != 2 for p in pairs):
        return "Unknown attack"
    cm, defenders, seen = game.combat_manager, _defenders_of(game, seat), set()
    for attacker, target in pairs:
        if attacker in seen:
            return f"{_name(game, attacker)} can attack only once"
        seen.add(attacker)
        if not cm._can_attack(attacker, seat):
            return f"{_name(game, attacker)} can't attack now"
        if target not in defenders:
            return f"{_name(game, attacker)} can't attack {_name(game, target)}"
    return ""


def _apply_attack(game: Any, d: Decision, action_id: str) -> tuple[bool, str]:
    pairs = _paired(action_id)
    if refused := _attack_refused(game, d.seat, pairs):
        return False, refused
    _decided(game)
    _attacks_declared(game, [AttackDeclaration(attacker_id=a, defending_player_id=t) for a, t in pairs])
    return True, ""


def _block_refused(game: Any, seat: str, pairs: list[list[str]]) -> str:
    """Why these blockers may not be declared, or nothing."""
    if any(len(p) != 2 for p in pairs):
        return "Unknown blocks"
    blockers = [b for b, _ in pairs]
    if len(set(blockers)) != len(blockers):
        return "A creature can block only one attacker"
    legal, attackers = set(game.combat_manager._get_legal_blockers(seat)), set(_relevant_attackers(game, seat))
    for blocker, attacker in pairs:
        if blocker not in legal:
            return f"{_name(game, blocker)} can't block"
        if attacker not in attackers:
            return f"{_name(game, attacker)} is not attacking you"
    refused = game.combat_manager.check_blocks(seat, [BlockDeclaration(b, a) for b, a in pairs])[1]
    return refused[0][1] if refused else ""


def _apply_block(game: Any, d: Decision, action_id: str) -> tuple[bool, str]:
    pairs = _paired(action_id)
    if refused := _block_refused(game, d.seat, pairs):
        return False, refused
    _decided(game)
    _blocks_declared(game, [BlockDeclaration(b, a) for b, a in pairs])
    return True, ""


def chosen(ids: list) -> str:
    """The action id of a selection."""
    return "choose:" + json.dumps(ids, separators=(",", ":"))


def selection(action_id: str) -> list:
    """The option ids a ``choose:`` action id names. Raises ``ValueError`` on any other id."""
    prefix, _, text = action_id.partition(":")
    selected = json.loads(text) if prefix == "choose" else None
    if not isinstance(selected, list):
        raise ValueError(f"Unknown selection {action_id!r}")
    return selected


def _apply_choice(game: Any, d: Decision, action_id: str) -> tuple[bool, str]:
    cur = _cursor(game)
    try:
        selected = selection(action_id)
    except ValueError as refused:
        return False, str(refused)
    mull = cur["mull"]
    if mull is not None and mull["bottom"]:
        hand = game.state.zones[f"hand_{d.seat}"].objects
        if len(selected) != mull["bottom"] or len(set(map(str, selected))) != len(selected) \
                or any(s not in hand for s in selected):
            return False, f"Choose {mull['bottom']} different cards of your hand"
        _decided(game)
        game._put_hand_cards_on_bottom(d.seat, list(selected))
        _next_mulligan(mull)
        return True, ""
    choice = game.state.pending_choice
    if choice is None or choice.player != d.seat:
        return False, "No choice is open"
    return _answer(game, choice, selected)


def _apply_mulligan(game: Any, d: Decision, action_id: str) -> tuple[bool, str]:
    cur = _cursor(game)
    mull = cur["mull"]
    if action_id not in ("keep", "mulligan"):
        return False, f"Unknown mulligan answer {action_id!r}"
    _decided(game)
    if action_id == "keep":
        mull["bottom"] = min(mull["taken"], len(game.state.zones[f"hand_{d.seat}"].objects))
        if not mull["bottom"]:
            _next_mulligan(mull)
        return True, ""
    game._mulligan_take(d.seat)
    mull["taken"] += 1
    mull["dealt"] = False
    if mull["taken"] >= max(1, getattr(game.state, "max_mulligans", 7)):
        _next_mulligan(mull)
    return True, ""


def _decided(game: Any) -> None:
    _cursor(game)["decision"] = None


# ---------------------------------------------------------------------------
# What a seat has seen (redeal pins it)
# ---------------------------------------------------------------------------

_SHOWING = ("scry", "surveil", "library_search", "reveal", "look", "duress", "discard")
_LOOKS = "You may look at the top card of your library any time."


def _note_seen(game: Any, choice: Any) -> None:
    """Record the cards a choice shows its chooser from a library or another player's hand, and to both what an explore
    revealed, whose choice names the card in words only."""
    if choice.choice_type == "explore":
        for seat in game.state.players:
            _note(game, seat, game.state.zones[f"library_{choice.player}"].objects[:1])
    _note(game, choice.player, [i for option in choice.options or [] if isinstance(i := option_id(option), str) and i in game.state.objects])


def _note(game: Any, seat: str, idents: Iterable[str]) -> None:
    """Record hidden cards ``seat`` is shown: [object id, zone key, place] (the place counts in a library only; a
    hand's order is open)."""
    state, cur = game.state, _cursor(game)
    seen = cur["seen"].setdefault(seat, [])
    for ident in idents:
        where = _place(state, ident)
        if where is None or where[0] == f"hand_{seat}" or not where[0].startswith(("library_", "hand_")):
            continue
        entry = [ident, *where]
        if entry not in seen:
            seen.append(entry)


def _place(state: Any, oid: str) -> Optional[tuple[str, int]]:
    """(zone key, index in it) of a card; a hand's index is written as 0."""
    for key, zone in state.zones.items():
        if oid in zone.objects:
            return key, 0 if key.startswith("hand_") else zone.objects.index(oid)
    return None


def _still_seen(state: Any, entry: list) -> bool:
    return _place(state, entry[0]) == (entry[1], entry[2])


def known(game: Any, seat: str) -> list[list]:
    """The hidden cards ``seat`` knows, as in ``seen``: what a choice showed it and lies where it lay, and the top card
    of its library while a permanent lets it look there."""
    state, where = game.state, f"library_{seat}"
    out = [e for e in _cursor(game)["seen"].get(seat, []) if _still_seen(state, e)]
    if any(_LOOKS in (obj.card_def.text or "") for oid in state.zones["battlefield"].objects
           if (obj := state.objects[oid]).controller == seat and obj.card_def is not None):
        out += [e for oid in state.zones[where].objects[:1] if (e := [oid, where, 0]) not in out]
    return out


def _following(game: Any, chooser: str, answer: str) -> Callable[[], None]:
    """To be called once the move is made: a card that was seen in a library is still known when those above it are drawn
    or laid in another order, and no longer once the library is shuffled, wherever it lies then. What ``chooser``'s
    ``answer`` put on top of the shuffled library is known."""
    state = game.state
    was = {key: list(state.zones[key].objects) for key in {e[1] for entries in _cursor(game)["seen"].values() for e in entries} if key.startswith("library_")}
    if not was:
        return lambda: None
    dice = getattr(state, "_rng", None)
    rolled = dice and dice.getstate()

    def follow() -> None:
        now = {key: state.zones[key].objects for key in was}
        dice = getattr(state, "_rng", None)
        mixed = {key for key in was if (dice and dice.getstate()) != rolled and _mixed(was[key], now[key])}
        named = selection(answer) if answer.startswith("choose:") else []
        seen = _cursor(game)["seen"]
        for seat, entries in seen.items():
            still: list[list] = []
            for oid, key, place in entries:
                if key in was and was[key][place:place + 1] == [oid]:       # or it was seen as this move was made, and lies where it was seen
                    if key in mixed or oid not in now[key]:
                        continue
                    place = now[key].index(oid)
                if [oid, key, place] not in still:
                    still.append([oid, key, place])
            seen[seat] = still
        for key in mixed:
            if key == f"library_{chooser}" and now[key] and now[key][0] in named:
                _note(game, chooser, now[key][:1])
    return follow


def _mixed(was: list[str], now: list[str]) -> bool:
    """Whether dice that were rolled have laid these cards in another order; of a few it is taken to be so, for they may lie as they lay."""
    still, there = set(now), set(was)
    left = [i for i in was if i in still]
    return len(left) < 7 or left != [i for i in now if i in there]


def _forget_moved(game: Any) -> None:
    """Drop from ``seen`` what is no longer where it was seen, before chance puts it back there."""
    seen = _cursor(game)["seen"]
    for seat, entries in seen.items():
        seen[seat] = [e for e in entries if _still_seen(game.state, e)]


# ---------------------------------------------------------------------------
# The port
# ---------------------------------------------------------------------------

class MTGPort:
    """A ``GamePort`` over the shared ``Game`` in mode "mtg" (see the module docstring)."""

    def start(self, game: Any) -> None:
        """From decks loaded and shuffled (``Game.start_game``'s point) to the first decision."""
        adapter = game.mode_adapter
        if adapter.skips_turn_order_setup() or adapter.delegates_start_to_session():
            raise PortError("the Magic port starts a Magic game")
        order = adapter.shuffle_turn_order(list(game.state.players))
        game.turn_manager.set_turn_order(order)
        if run_sync(adapter.setup_starting_hands(game, order)):
            raise PortError("the Magic port starts a game whose opening hands are Magic's mulligan")
        cur = _new_cursor(game, "mulligan")
        cur["mull"] = {"order": list(order), "i": 0, "taken": 0, "dealt": False, "bottom": 0}
        _advance(game)

    def adopt(self, game: Any, kind: str) -> None:
        """Give a game built at a decision (the puzzle loader's) its cursor, that decision open."""
        tm, ps, state = game.turn_manager, game.priority_system, game.state
        if kind == "mulligan":
            cur = _new_cursor(game, "mulligan")
            seat = ps.priority_player or tm.active_player
            order = list(tm.turn_order or state.players)
            cur["mull"] = {"order": order, "i": order.index(seat), "taken": 0, "dealt": True, "bottom": 0}
            _decide(cur, seat, "mulligan")
            return
        step_seg = {
            Step.UPKEEP: "draw", Step.DRAW: "main1", Step.BEGINNING_OF_COMBAT: "declare_attackers",
            Step.DECLARE_ATTACKERS: "after_attackers", Step.DECLARE_BLOCKERS: "first_strike",
            Step.FIRST_STRIKE_DAMAGE: "combat_damage", Step.COMBAT_DAMAGE: "end_combat",
            Step.END_OF_COMBAT: "after_combat", Step.END_STEP: "cleanup",
        }
        then = {Phase.PRECOMBAT_MAIN: "after_main1", Phase.POSTCOMBAT_MAIN: "end_step"}.get(tm.phase) \
            or step_seg.get(tm.step, "cleanup")
        if kind == "attack":
            cur = _new_cursor(game, "declare_attackers")
            _decide(cur, tm.active_player, "attack")
            return
        if kind == "block":
            cur = _new_cursor(game, "declare_blockers")
            _decide(cur, _defender(game), "block")
            return
        cur = _new_cursor(game, then)
        cur["window"] = {"log": [], "n": 0}
        if kind == "choice" or kind == "target":
            _decide_choice(game, state.pending_choice)
        elif kind in ("main", "respond"):
            _decide(cur, ps.priority_player, _priority_kind(game, ps.priority_player))
        else:
            raise PortError(f"no decision kind {kind!r} to adopt")

    def decision(self, game: Any) -> Optional[Decision]:
        cur = getattr(game.state, CURSOR, None)
        if cur is None or cur["decision"] is None:
            return None
        return Decision(cur["decision"]["seat"], cur["decision"]["kind"])

    def legal(self, game: Any, d: Decision) -> list[Action]:
        if d.kind in ("main", "respond"):
            return priority_actions(game, d.seat)
        if d.kind == "attack":
            return _attack_actions(game, d)
        if d.kind == "block":
            return _block_actions(game, d)
        if d.kind in ("choice", "target"):
            return choice_actions(game, d.seat)
        if d.kind == "mulligan":
            return [Action("keep", "Keep", "keep", chance=True), Action("mulligan", "Mulligan", "mulligan", chance=True)]
        return []

    def named(self, game: Any, move_id: str) -> Optional[Action]:
        """The move of this id, for one of the attacks, blocks and selections that ``legal`` leaves out: on a wide board
        there are more than ``MAX_LISTED``."""
        d, kind = self.decision(game), move_id.partition(":")[0]
        if d is None:
            return None
        if kind == d.kind == "attack" and not _attack_refused(game, d.seat, pairs := _paired(move_id)):
            return Action(move_id, "", "attack", attackers=tuple(a for a, _ in pairs), targets=tuple(t for _, t in pairs))
        if kind == d.kind == "block" and not _block_refused(game, d.seat, pairs := _paired(move_id)):
            return Action(move_id, "", "block", blocks=tuple((b, a) for b, a in pairs))
        choice = game.state.pending_choice
        if kind == "choose" and d.kind in ("choice", "target") and choice is not None and choice.validate_selection(selection(move_id))[0]:
            return Action(move_id, "", "choose")
        return None

    def apply(self, game: Any, a: Action, listed: Optional[list] = None) -> Result:
        """``listed``: what ``get_legal_actions`` has just said of this priority, where the caller holds it."""
        d = MTGPort.decision(self, game)  # what the rules wait for, whatever ``HandPort`` calls it to the person
        if d is None:
            return Result(False, "The game is over")
        before, cur = len(game.state.event_log), _cursor(game)
        apply = {"main": _apply_priority, "respond": _apply_priority, "attack": _apply_attack,
                 "block": _apply_block, "choice": _apply_choice, "target": _apply_choice,
                 "mulligan": _apply_mulligan}[d.kind]
        follow = _following(game, d.seat, a.id)
        ok, reason = apply(game, d, a.id, listed) if apply is _apply_priority else apply(game, d, a.id)
        if not ok:
            return Result(False, reason or "refused")
        if d.kind in ("main", "respond"):
            _decided(game)
        _advance(game)
        for e in game.state.event_log[before:]:
            if e.type == EventType.LOOK_AT_HAND:
                _note(game, e.payload["player"], game.state.zones[f"hand_{e.payload['target']}"].objects)
        follow()
        if cur["rush"] is None:
            _forget_moved(game)
        return Result(True, "", tuple(e.type.name for e in game.state.event_log[before:]))

    def view(self, game: Any, seat: str) -> View:
        """What ``seat`` may see, with seats by index and no object id (see ``_view``)."""
        return View.of(seat, _view(game, seat))

    def outcome(self, game: Any) -> Optional[Outcome]:
        """The winner (None for a draw), the cause, the turn. The cause is the last PLAYER_LOSES
        event's reason ("empty library" for a draw from one, the mode adapter's since PKM-7)."""
        if not game.is_game_over():
            return None
        state = game.state
        loses = [e for e in state.event_log if e.type == EventType.PLAYER_LOSES]
        cause = str(loses[-1].payload.get("reason") or "lost") if loses else "lost"
        return Outcome(game.get_winner(), cause, state.turn_number)

    def known_lists(self, game: Any) -> dict[str, list[str]]:
        """Per seat, the sorted names of every non-token card it owns, in any zone."""
        lists: dict[str, list[str]] = {pid: [] for pid in game.state.players}
        for obj in game.state.objects.values():
            if obj.owner in lists and not obj.state.is_token and obj.card_def is not None:
                lists[obj.owner].append(obj.card_def.name)
        return {pid: sorted(names) for pid, names in lists.items()}

    def redeal(self, fork: Any, seat: str, rng: random.Random) -> None:
        """Deal again what ``seat`` cannot see: its own library's order, the opponent's hand with
        their library, and the opponent's face-down exiled cards. A card a choice showed the seat
        stays where it is while it is still there (``seen``)."""
        state = fork.state
        opp = _other(fork, seat)
        _forget_moved(fork)
        pinned = {entry[0] for entry in known(fork, seat)}
        exile = state.zones["exile"]
        hidden = [oid for oid in exile.objects if state.objects[oid].owner == opp and state.objects[oid].state.face_down]
        pools = [[f"library_{seat}"], [f"hand_{opp}", f"library_{opp}"]]
        if hidden:
            pinned |= set(exile.objects) - set(hidden)
            pools[1].append("exile")
        redeal_pools(fork, seat, rng, pools, frozenset(pinned))
        if hidden:      # which side up a card lies goes with its place
            for zone in pools[1]:
                for oid in state.zones[zone].objects:
                    if oid not in pinned:
                        state.objects[oid].state.face_down = zone == "exile"
        for oid in state.zones[f"hand_{opp}"].objects:      # or only the card that truly lies there could do what it does from a hand
            enter_hand(state.objects[oid], state)

    def facts(self, game: Any) -> dict[str, Any]:
        return _facts(game)


def _seat_index(game: Any) -> dict[str, int]:
    return {pid: i for i, pid in enumerate(game.state.players)}


def _plain(value: Any) -> Any:
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    return str(value)


def _pool(game: Any, pid: str) -> list[str]:
    pool = game.mana_system.pools.get(pid) if hasattr(game.mana_system, "pools") else None
    return sorted(str(unit.color.value) for unit in pool.mana) if pool else []


def _target_ids(item: Any) -> list[str]:
    return [getattr(t, "id", t) for group in (getattr(item, "chosen_targets", None) or []) for t in group]


def _facts(game: Any) -> dict[str, Any]:
    """What ``state_digest`` cannot read from objects and zones (PLAN §1.3)."""
    state, tm, ps = game.state, game.turn_manager, game.priority_system
    seat = _seat_index(game)
    choice = state.pending_choice
    combat = game.combat_manager.combat_state
    return _plain({
        "cursor": getattr(state, CURSOR, None),
        "phase": tm.phase.name, "step": tm.step.name, "turn": tm.turn_number,
        "active": seat.get(tm.active_player), "priority": seat.get(ps.priority_player),
        "passed": sorted(seat[p] for p in ps.passed_players if p in seat),
        "lands_played": state.lands_played_this_turn, "current_player_index": tm.current_player_index,
        "pools": [_pool(game, pid) for pid in state.players],
        "stack": [[item.type.name, _name(game, getattr(item, "card_id", None) or item.source_id),
                   seat.get(getattr(item, "controller_id", None) or getattr(item, "controller", None)),
                   _target_ids(item)] for item in game.stack.items],
        "choice": None if choice is None else {
            "type": choice.choice_type, "seat": seat.get(choice.player),
            "options": [option_id(o) for o in choice.options or []],
            "min": choice.min_choices, "max": choice.max_choices,
        },
        "attacks": [[a.attacker_id, a.defending_player_id] for a in combat.attackers],
        "blocks": [[b.blocker_id, b.blocking_attacker_id] for b in combat.blockers],
    })


def _view(game: Any, seat: str) -> dict[str, Any]:
    state, tm, ps = game.state, game.turn_manager, game.priority_system
    index = _seat_index(game)
    opp = _other(game, seat)

    def hidden_from_me(obj: Any) -> bool:
        return bool(obj.state.face_down) and obj.controller != seat

    def card_name(oid: str) -> str:
        obj = state.objects.get(oid)
        if obj is None:
            return "a player" if oid not in index else f"seat {index[oid]}"
        return "a face-down card" if hidden_from_me(obj) else obj.name

    def target_name(t: str) -> str:
        return f"seat {index[t]}" if t in index else card_name(t)

    players = []
    for pid in state.players:
        hand = [state.objects[o].name for o in state.zones[f"hand_{pid}"].objects]
        players.append({
            "life": state.players[pid].life,
            "pool": _pool(game, pid),
            "hand": sorted(hand) if pid == seat else len(hand),
            "library": len(state.zones[f"library_{pid}"].objects),
            "graveyard": [state.objects[o].name for o in state.zones[f"graveyard_{pid}"].objects],
        })
    battlefield = []
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        down = hidden_from_me(obj)
        creature = is_creature(obj, state)
        battlefield.append({
            "card": "a face-down card" if down else obj.name, "controller": index.get(obj.controller),
            "tapped": obj.state.tapped,
            "power": get_power(obj, state) if creature else None,
            "toughness": get_toughness(obj, state) if creature else None,
            "damage": obj.state.damage, "counters": dict(sorted((str(k), v) for k, v in obj.state.counters.items())),
            "keywords": [] if down else sorted(k for k in _KEYWORDS if has_ability(obj, k, state)),
            "attacking": obj.state.attacking, "blocking": obj.state.blocking,
        })
    exile = []
    for oid in state.zones["exile"].objects:
        obj = state.objects[oid]
        exile.append({"card": "a face-down card" if obj.state.face_down and obj.owner != seat else obj.name,
                      "owner": index.get(obj.owner)})
    stack = [{"card": card_name(getattr(item, "card_id", None) or item.source_id),
              "controller": index.get(getattr(item, "controller_id", None) or getattr(item, "controller", None)),
              "targets": [target_name(t) for t in _target_ids(item)]} for item in game.stack.items]
    combat = game.combat_manager.combat_state
    choice = state.pending_choice
    mine = None
    if choice is not None and choice.player == seat:
        mine = {"type": choice.choice_type, "prompt": choice.prompt, "min": choice.min_choices,
                "max": choice.max_choices, "options": [_option_label(game, o) for o in choice.options or []]}
    seen = [[card_name(e[0]), "your library" if e[1] == f"library_{seat}" else "their " + e[1].split("_")[0], e[2]]
            for e in (known(game, seat) if getattr(state, CURSOR, None) else [])]
    return _plain({
        "me": index[seat], "turn": tm.turn_number, "phase": tm.phase.name, "step": tm.step.name,
        "active": index.get(tm.active_player), "priority": index.get(ps.priority_player),
        "players": players, "battlefield": battlefield, "exile": exile, "stack": stack,
        "attacks": [[card_name(a.attacker_id), target_name(a.defending_player_id)] for a in combat.attackers],
        "blocks": [[card_name(b.blocker_id), card_name(b.blocking_attacker_id)] for b in combat.blockers],
        "choice": mine, "seen": seen, "opponent": index[opp],
    })


_KEYWORDS = ("flying", "reach", "trample", "menace", "deathtouch", "lifelink", "first_strike", "double_strike",
             "vigilance", "haste", "hexproof", "indestructible", "defender", "flash", "ward")

PORT = MTGPort()
