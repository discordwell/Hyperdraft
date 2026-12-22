"""The one rules path of a Finance game (PLAN §1.3).

``decision(game)`` says which seat owes what; ``apply(game, action)`` refuses
an action with the reason a person would be given and changes nothing, or
takes it and runs every automatic step of the turn to the next decision.
The server (through ``FinanceTurnManager.run_turn``), the legacy bots, the
ladder and the tests reach the rules through ``apply``. It is synchronous and
never starts an event loop, so it runs inside the server's loop and in plain
code alike. Between two decisions the whole game is data on the ``Game``
(``fin_turn_state``), so ``src.ai.core.fork.fork(game)`` copies a game
mid-turn and ``apply`` on the copy plays on.

Decisions (``FinDecision.kind``):

- ``main``: the active seat's Trading Session main step (before combat) or
  Settlement: ``play``, ``declare`` (a person's attack, stored for the
  attack), ``end``.
- ``attack``: the active seat's attack, after its Trading Session's main
  step: ``attack`` with the Traders that attack (none is legal).
- ``block``: the defender's blocks: ``block`` with (attacker, blocker) pairs.
- ``respond``: the seat with priority over the stack: ``respond`` with an
  Order, or ``pass``.
- ``choice``: the player of ``state.pending_choice``, a seat outside the turn
  manager's ``ai_players`` (a bot's choices are answered as they are made):
  ``choose`` with the option ids. A target, a discard, a "you may", a payment.

A card's target is not a field of its play: the card's resolution asks it, as
a ``choice`` decision of the same seat. The engine still takes a target sent
with the play (``_answer_sent_target``), so a sent target stays valid; FIN-9's
port decides whether it folds targets into the play.
"""
from __future__ import annotations

import itertools
import json
from dataclasses import dataclass, field
from typing import Any, Literal, Optional

from .finance_turn import (
    _ACTION_LOOP_CAP, _ACTIVATION_TARGETS, _DEFAULT_HAND_LIMIT, FinancePhase, FinanceTurnManager, TurnStep,
)
from .types import CardType, Event, EventType

Kind = Literal["main", "attack", "block", "respond", "choice"]

# The action dicts a person and a legacy bot send (modes/finance.py, finance_adapter.py).
_PLAY = ("FIN_PLAY_CARD_ACTION", "play_card")
_ACTIVATE = ("FIN_ACTIVATE_ABILITY", "activate_ability")
_DECLARE = ("FIN_DECLARE_ATTACKERS",)
_BLOCK = ("FIN_DECLARE_BLOCKERS",)
_RESPOND = ("FIN_PLAY_RESPONSE", "play_response")
_PASS = ("FIN_PASS_RESPONSE", "pass", "FIN_PASS")
_END = ("FIN_END_PHASE", "FIN_END_TURN", "end_phase", "end_turn")

# Why an action of another kind is refused at a decision.
_NOT_YOUR_MAIN = "Abilities are used in your Trading Session or Settlement"
_WRONG_KIND = {
    "main": {"block": "Nothing is attacking you", "respond": "Nothing to respond to",
             "pass": "Nothing to respond to"},
    "attack": {"activate": _NOT_YOUR_MAIN},
    "block": {"activate": _NOT_YOUR_MAIN},
    "respond": {"activate": _NOT_YOUR_MAIN},
    "choice": {"activate": _NOT_YOUR_MAIN},
}
_WAITING = {
    "main": "You cannot do that now",
    "attack": "Declare your attack first",
    "block": "Choose your blocks first",
    "respond": "Respond with an Order or pass",
    "choice": "Answer the choice first",
}


@dataclass(frozen=True)
class FinDecision:
    seat: str   # the player id that owes it
    kind: Kind
    turn: int


@dataclass(frozen=True)
class FinAction:
    """One thing a seat may do at a decision. ``id`` is built from the fields,
    so it is stable for the same action in the same position; ``label`` (set
    by ``legal_actions``) and ``disabled_reason`` are not compared."""

    kind: str                                  # play | activate | declare | end | attack | block | respond | pass | choose
    seat: str
    card: Optional[str] = None                 # play, respond: the hand card; activate: the permanent
    index: int = 0                             # activate: the ability's index in obj.state.activated_abilities
    targets: tuple[Any, ...] = ()              # play (a target sent with it), activate, respond
    attackers: tuple[str, ...] = ()            # declare (a person's stored declaration), attack
    blocks: tuple[tuple[str, str], ...] = ()   # block: (attacker, blocker) pairs
    picks: tuple[Any, ...] = ()                # choose: the option ids, as Game.submit_choice takes them
    disabled_reason: Optional[str] = field(default=None, compare=False)
    label: str = field(default="", compare=False)

    @property
    def id(self) -> str:
        parts: list[Any] = [self.kind, self.seat]
        if self.card is not None:
            parts.append(self.card)
        if self.kind == "activate":
            parts.append(self.index)
        for name in ("targets", "attackers", "picks"):
            value = getattr(self, name)
            if value:
                parts.append({name: _plain(value)})
        if self.blocks:
            parts.append({"blocks": sorted(_plain(self.blocks))})
        return json.dumps(parts, separators=(",", ":"))


@dataclass(frozen=True)
class FinResult:
    ok: bool
    reason: str                    # "" when ok; the engine's refusal otherwise
    events: tuple[Event, ...]      # every event the action and the steps after it logged


# ---------------------------------------------------------------------------
# The decision
# ---------------------------------------------------------------------------

def start(game, first: Optional[str] = None) -> list[Event]:
    """A dealt game (5 cards each) to its first decision: the first turn
    begins for ``first`` (default: the first seat in turn order)."""
    tm: FinanceTurnManager = game.turn_manager
    if tm.fin_turn_state.step is not None:
        raise ValueError("the Finance game has started")
    if not tm.turn_order:
        tm.set_turn_order(list(game.state.players))
    begin = len(game.state.event_log)
    tm._begin_turn(first or tm.turn_order[tm.current_player_index])
    tm._advance(stop_at_turn_end=False)
    return game.state.event_log[begin:]


def decision(game) -> Optional[FinDecision]:
    """The decision open now, or None once the game is over (or before it
    starts, and between two of ``run_turn``'s turns). Pure."""
    return _decision(game.turn_manager)


def _decision(tm: FinanceTurnManager) -> Optional[FinDecision]:
    ts = tm.fin_turn_state
    if ts.step is None or tm._is_game_over():
        return None
    choice = tm._owed_choice()
    if choice is not None:
        return FinDecision(choice.player, "choice", ts.turn_number)
    if ts.step is TurnStep.MAIN:
        return FinDecision(ts.active_player_id, "main", ts.turn_number)
    if ts.step is TurnStep.ATTACK:
        return FinDecision(ts.active_player_id, "attack", ts.turn_number)
    if ts.step is TurnStep.BLOCK:
        return FinDecision(tm._get_opponent(ts.active_player_id), "block", ts.turn_number)
    if ts.step is TurnStep.PRIORITY:
        return FinDecision(ts.priority_player, "respond", ts.turn_number)
    return None


# ---------------------------------------------------------------------------
# Legal actions
# ---------------------------------------------------------------------------

_TARGET_REASONS = frozenset(_ACTIVATION_TARGETS.values()) | {"Choose a target"}

CHOICE_CAP = 64
"""At most this many selections are listed for one choice (the heuristic pick first)."""


def legal_actions(game, seat: str) -> list[FinAction]:
    """Every action ``seat`` may take at the decision open now, enabled or
    disabled with the reason ``apply`` gives; [] when the seat owes nothing.
    Pure. Order: hand order for plays and responses; Traders by printed name,
    then battlefield position (never by id, PLAN §5).

    - main: one ``play`` per hand card, then ``end``;
    - attack: every subset of the Traders that can attack, the empty one
      first, then by size (no cap);
    - block: no blocks, then every assignment of blockers that can block to
      attackers in this combat, one blocker per attacker and each blocker
      once, by size;
    - respond: one ``respond`` per Order in hand (a counter names the stack's
      top as its target), then ``pass``;
    - choice: one ``choose`` per allowed selection of the options, by size,
      at most ``CHOICE_CAP`` with the choice's heuristic pick first.
    """
    tm: FinanceTurnManager = game.turn_manager
    d = _decision(tm)
    if d is None or d.seat != seat:
        return []
    if d.kind == "main":
        return _main_actions(tm, seat)
    if d.kind == "attack":
        return _attack_actions(tm, seat)
    if d.kind == "block":
        return _block_actions(tm, seat)
    if d.kind == "respond":
        return _respond_actions(tm, seat)
    return _choice_actions(tm, seat)


def _main_actions(tm: FinanceTurnManager, seat: str) -> list[FinAction]:
    actions = []
    for card_id in tm._get_hand(seat):
        _cost, refusal = tm._play_cost(seat, card_id)
        actions.append(FinAction("play", seat, card=card_id, disabled_reason=refusal,
                                 label=f"Play {tm._name(card_id)}"))
    actions += _activations(tm, seat)
    in_session = tm.fin_turn_state.phase == FinancePhase.TRADING_SESSION
    actions.append(FinAction("end", seat, label="Go to combat" if in_session else "End the turn"))
    return actions


def _activations(tm: FinanceTurnManager, seat: str) -> list[FinAction]:
    """One ``activate`` per (permanent, ability, target) of ``seat``'s; an
    ability refused whatever its target is listed once, with its reason."""
    zone = tm.state.zones.get("battlefield")
    mine = [oid for oid in (zone.objects if zone else ()) if tm.state.objects[oid].controller == seat
            and tm.state.objects[oid].state.activated_abilities]
    actions = []
    for source in _by_name(tm, mine):
        name = tm._name(source)
        for index, ability in enumerate(tm.state.objects[source].state.activated_abilities):
            targets = _by_target(tm, tm.activation_targets(ability, seat)) if ability.targets_required else [None]
            refusal = tm._activation_refusal(seat, source, index, [targets[0]] if targets and targets[0] else [])
            if not targets or (refusal is not None and refusal not in _TARGET_REASONS):
                actions.append(FinAction("activate", seat, card=source, index=index,
                                         disabled_reason=refusal, label=f"Use {name}"))
                continue
            for target in targets:
                on = "" if target is None else f" on {'opponent' if target in tm.state.players else tm._name(target)}"
                actions.append(FinAction("activate", seat, card=source, index=index,
                                         targets=() if target is None else (target,),
                                         disabled_reason=refusal, label=_words(f"Use {name}{on}")))
    return actions


def _by_target(tm: FinanceTurnManager, ids: list[str]) -> list[str]:
    players = [pid for pid in ids if pid in tm.state.players]
    return players + _by_name(tm, [oid for oid in ids if oid not in tm.state.players])


def _by_name(tm: FinanceTurnManager, ids) -> list[str]:
    zone = tm.state.zones.get("battlefield")
    position = {oid: i for i, oid in enumerate(zone.objects if zone else ())}
    return sorted(ids, key=lambda oid: (tm._name(oid), position.get(oid, len(position))))


def _attack_actions(tm: FinanceTurnManager, seat: str) -> list[FinAction]:
    ready = _by_name(tm, tm.finance_combat_manager.get_legal_attackers(seat))
    actions = []
    for size in range(len(ready) + 1):
        for chosen in itertools.combinations(ready, size):
            label = ("No attack" if not chosen else f"Attack with {tm._name(chosen[0])}" if size == 1
                     else f"Attack with {size} Traders")
            actions.append(FinAction("attack", seat, attackers=chosen, label=label))
    return actions


def _block_actions(tm: FinanceTurnManager, seat: str) -> list[FinAction]:
    attackers = _by_name(tm, tm.attacking_now(tm.fin_turn_state.attackers_declared))
    blockers = _by_name(tm, tm.finance_combat_manager.get_legal_blockers(seat, list(attackers)))
    actions = [FinAction("block", seat, label="No blocks")]
    for size in range(1, min(len(attackers), len(blockers)) + 1):
        for blocked in itertools.combinations(attackers, size):
            for by in itertools.permutations(blockers, size):
                pairs = tuple(zip(blocked, by))
                label = (f"Block {tm._name(blocked[0])} with {tm._name(by[0])}" if size == 1
                         else f"Block with {size} Traders")
                actions.append(FinAction("block", seat, blocks=pairs, label=_words(label)))
    return actions


def _respond_actions(tm: FinanceTurnManager, seat: str) -> list[FinAction]:
    top = tm.fin_stack.peek()
    actions = []
    for card_id in tm._get_hand(seat):
        obj = tm.state.objects[card_id]
        if CardType.FIN_ORDER not in obj.characteristics.types:
            continue
        _cost, refusal = tm._response_cost(seat, card_id)
        targets = ((top.card_id,),) if top is not None and getattr(obj.card_def, "_counters", None) else ()
        actions.append(FinAction("respond", seat, card=card_id, targets=targets, disabled_reason=refusal,
                                 label=f"Respond with {obj.name}"))
    actions.append(FinAction("pass", seat, label="Pass"))
    return actions


def _choice_actions(tm: FinanceTurnManager, seat: str) -> list[FinAction]:
    choice = tm.state.pending_choice
    labels = {}
    for option in choice.options:
        oid = _option_id(option)
        labels[oid] = str(option.get("label", oid)) if isinstance(option, dict) else tm._name(oid)
    ids = list(labels)
    heuristic = (choice.callback_data or {}).get("heuristic_pick")
    heuristic = heuristic if isinstance(heuristic, list) else [] if heuristic is None else [heuristic]
    if choice.choice_type == "divide_allocation":
        # A selection is (option id, amount) pairs, each at least 1, summing to the total.
        first = tuple((h.get("target_id") or h.get("id"), h.get("amount", 0)) if isinstance(h, dict) else h
                      for h in heuristic)
        every = _allocations(ids, int((choice.callback_data or {}).get("total_amount", 0)))
    else:
        first = tuple(_option_id(h) for h in heuristic)
        every = (chosen for size in range(max(choice.min_choices, 0), min(choice.max_choices, len(ids)) + 1)
                 for chosen in itertools.combinations(ids, size))
    picks: list[tuple] = [first] if heuristic and choice.validate_selection(list(first))[0] else []
    for chosen in every:
        if len(picks) >= CHOICE_CAP:
            break
        if chosen not in picks:
            picks.append(chosen)
    actions = []
    for chosen in picks:
        if not chosen:
            label = "Choose none"
        elif len(chosen) > 1:
            label = f"Choose {len(chosen)}"
        else:
            only = chosen[0][0] if choice.choice_type == "divide_allocation" else chosen[0]
            label = labels.get(only, "")
        actions.append(FinAction("choose", seat, picks=chosen, label=_words(label)))
    return actions


def _allocations(ids: list, total: int):
    """Every way to split ``total`` over options, each chosen option getting at least 1, in option order."""
    for size in range(1, min(total, len(ids)) + 1):
        for chosen in itertools.combinations(ids, size):
            for cuts in itertools.combinations(range(1, total), size - 1):
                bounds = (0, *cuts, total)
                yield tuple(zip(chosen, (bounds[i + 1] - bounds[i] for i in range(size))))


def _option_id(option: Any) -> Any:
    return option.get("id") if isinstance(option, dict) else option


def _words(text: str, most: int = 8) -> str:
    return " ".join(text.split()[:most])


# ---------------------------------------------------------------------------
# Apply
# ---------------------------------------------------------------------------

def apply(game, action: FinAction) -> FinResult:
    """Refuse ``action`` and change nothing, or take it and run every
    automatic step to the next decision (on through a turn's end)."""
    return _apply(game, action, stop_at_turn_end=False)


def _apply(game, action: FinAction, *, stop_at_turn_end: bool) -> FinResult:
    tm: FinanceTurnManager = game.turn_manager
    d = _decision(tm)
    reason, prepared = _check(game, tm, d, action)
    if reason is not None:
        return FinResult(False, reason, ())
    begin = len(game.state.event_log)
    _take(game, tm, action, prepared)
    tm._advance(stop_at_turn_end=stop_at_turn_end)
    return FinResult(True, "", tuple(game.state.event_log[begin:]))


def _check(game, tm: FinanceTurnManager, d: Optional[FinDecision], a: FinAction) -> tuple[Optional[str], Any]:
    """The refusal of ``a`` now (None if it is taken), and what taking it
    needs (a play's or a response's cost). Read-only."""
    if d is None:
        return "The game is over" if tm._is_game_over() else "Nothing to decide now", None
    if a.seat != d.seat:
        return "Not your turn", None
    ts = tm.fin_turn_state
    if d.kind == "main":
        if a.kind == "play":
            cost, refusal = tm._play_cost(a.seat, a.card)
            return refusal, cost
        if a.kind == "declare":
            return tm._attack_refusal(a.seat, list(a.attackers)), None
        if a.kind == "end":
            return None, None
        if a.kind == "activate":
            return tm._activation_refusal(a.seat, a.card, a.index, _engine_targets(a.targets)), None
    elif d.kind == "attack" and a.kind == "attack":
        named = list(a.attackers)
        twice = next((aid for aid in named if named.count(aid) > 1), None)
        if twice is not None:
            return f"{tm._name(twice)} is named twice", None
        legal = set(tm.finance_combat_manager.get_legal_attackers(a.seat))
        for aid in named:
            if aid not in legal:
                return tm._trader_refusal(aid, a.seat, attacking=True), None
        return None, None
    elif d.kind == "block" and a.kind == "block":
        named = [attacker for attacker, _ in a.blocks]
        twice = next((aid for aid in named if named.count(aid) > 1), None)
        if twice is not None:
            return f"{tm._name(twice)} can be blocked by one Trader", None
        return tm._block_refusal(a.seat, ts.attackers_declared, dict(a.blocks)), None
    elif d.kind == "respond":
        if a.kind == "respond":
            cost, refusal = tm._response_cost(a.seat, a.card)
            return refusal, cost
        if a.kind == "pass":
            return None, None
    elif d.kind == "choice" and a.kind == "choose":
        ok, error = tm.state.pending_choice.validate_selection(list(a.picks))
        return (None if ok else error), None
    return _WRONG_KIND[d.kind].get(a.kind, _WAITING[d.kind]), None


def _take(game, tm: FinanceTurnManager, a: FinAction, prepared: Any) -> None:
    ts = tm.fin_turn_state
    if a.kind == "play":
        tm._play_paid(a.seat, a.card, _engine_targets(a.targets), prepared)
        if ts.stack_player is None:
            tm._check_game_over()
    elif a.kind == "declare":
        ts.attackers_declared = list(a.attackers)
        tm._check_game_over()
    elif a.kind == "activate":
        # The activation's own event, before its tap and its effects: the line a log writes for it.
        tm._emit(Event(type=EventType.ACTIVATE,
                       payload={"source_id": a.card, "ability_index": a.index, "controller": a.seat,
                                "targets": _plain(a.targets), "is_finance": True},
                       source=a.card, controller=a.seat))
        tm._activate(a.seat, a.card, a.index, _engine_targets(a.targets))
    elif a.kind == "end":
        tm._end_main()
    elif a.kind == "attack":
        tm._attack(a.seat, list(a.attackers))
    elif a.kind == "block":
        tm._block(a.seat, dict(a.blocks))
    elif a.kind == "respond":
        tm._respond(a.seat, a.card, _engine_targets(a.targets), prepared)
    elif a.kind == "pass":
        tm._pass()
    elif a.kind == "choose":
        choice = tm.state.pending_choice
        ok, reason, _events = game.submit_choice(choice.id, a.seat, list(a.picks))
        if not ok:
            raise RuntimeError(f"a checked choice was refused: {reason}")
    else:
        raise RuntimeError(f"no Finance action {a.kind!r}")


# ---------------------------------------------------------------------------
# The action dicts of a person and a legacy bot
# ---------------------------------------------------------------------------

def from_request(seat: str, action: dict) -> FinAction:
    """A person's (or a legacy bot's) action dict as an action. A kind this
    path does not know is kept, and ``apply`` refuses it."""
    atype = action.get("type") or action.get("action_type", "")
    targets = _frozen(action.get("targets") or [])
    if atype in _PLAY:
        return FinAction("play", seat, card=action.get("card_id"), targets=targets)
    if atype in _ACTIVATE:
        return FinAction("activate", seat, card=action.get("source_id"),
                         index=int(action.get("ability_index") or 0), targets=targets)
    if atype in _DECLARE:
        raw = action.get("attackers", [])
        ids = [a["attacker_id"] if isinstance(a, dict) else str(a) for a in raw]
        # A Trader named twice attacks once.
        return FinAction("declare", seat, attackers=tuple(dict.fromkeys(ids)))
    if atype in _BLOCK:
        return FinAction("block", seat, blocks=tuple(dict(action.get("blocks", {})).items()))
    if atype in _RESPOND:
        return FinAction("respond", seat, card=action.get("card_id"), targets=targets)
    if atype in _PASS:
        return FinAction("pass", seat)
    if atype in _END:
        return FinAction("end", seat)
    return FinAction(atype or "unknown", seat)


def legacy_answer(game, adapter, d: FinDecision) -> FinAction:
    """A ``FinanceAIAdapter``'s answer to ``d``, by the calls ``run_turn``
    has always made:

    | Decision | Call                                          | Action                         |
    |----------|-----------------------------------------------|--------------------------------|
    | main     | ``choose_play_action(state, seat)``           | ``play``, or ``end``           |
    | attack   | ``choose_attackers(state, seat)``             | ``attack`` with those it takes |
    | block    | ``choose_blockers(state, attackers, seat)``   | ``block``                      |
    | respond  | ``choose_response_action(state, seat, top)``  | ``respond``, or ``pass``       |
    | choice   | ``choose_discard(state, seat, hand)`` per card | ``choose`` (a discard)        |

    A refused play is the bot's no-op: it is asked again.
    """
    tm: FinanceTurnManager = game.turn_manager
    state = game.state
    seat = d.seat
    if d.kind == "main":
        action = adapter.choose_play_action(state, seat)
        return FinAction("end", seat) if action is None else from_request(seat, action)
    if d.kind == "attack":
        return FinAction("attack", seat,
                         attackers=takeable_attackers(game, seat, adapter.choose_attackers(state, seat) or []))
    if d.kind == "block":
        blocks = adapter.choose_blockers(state, list(tm.fin_turn_state.attackers_declared), seat) or {}
        return FinAction("block", seat, blocks=tuple(blocks.items()))
    if d.kind == "respond":
        response = adapter.choose_response_action(state, seat, tm.fin_stack.peek())
        action = from_request(seat, response) if response else None
        if action is None or action.kind != "respond" or not action.card:
            return FinAction("pass", seat)
        return action
    choice = state.pending_choice
    if choice.choice_type == "discard":
        hand = tm._get_hand(seat)
        picks = []
        while len(hand) > _DEFAULT_HAND_LIMIT:
            pick = tm._choose_discard(seat, hand)
            if pick is None:
                break
            picks.append(pick)
            hand = [cid for cid in hand if cid != pick]
        return FinAction("choose", seat, picks=tuple(picks))
    pick = (choice.callback_data or {}).get("heuristic_pick")
    picks = [] if pick is None else list(pick) if isinstance(pick, list) else [pick]
    return FinAction("choose", seat, picks=tuple(picks))


def legacy_step(game, adapter, d: FinDecision, *, stop_at_turn_end: bool = False) -> FinResult:
    """Ask a legacy bot for ``d`` (``legacy_answer``) and apply its answer by
    the rules ``run_turn`` has always kept: a refused play changes nothing and
    the seat is asked again, up to ``_ACTION_LOOP_CAP`` asks a main step, then
    the step ends; a refused response is a pass; refused blocks are cut to
    the ones the engine takes."""
    tm: FinanceTurnManager = game.turn_manager
    ts = tm.fin_turn_state
    if d.kind == "main":
        if ts.main_asks >= _ACTION_LOOP_CAP:
            return _apply(game, FinAction("end", d.seat), stop_at_turn_end=stop_at_turn_end)
        ts.main_asks += 1
    if d.kind == "respond" and not hasattr(adapter, "choose_response_action"):
        return _apply(game, FinAction("pass", d.seat), stop_at_turn_end=stop_at_turn_end)
    action = legacy_answer(game, adapter, d)
    result = _apply(game, action, stop_at_turn_end=stop_at_turn_end)
    if result.ok or d.kind == "main":
        return result
    if d.kind == "respond":
        return _apply(game, FinAction("pass", d.seat), stop_at_turn_end=stop_at_turn_end)
    if d.kind == "block":
        return _apply(game, takeable_blocks(game, action), stop_at_turn_end=stop_at_turn_end)
    return result


def takeable_attackers(game, seat: str, ids) -> tuple[str, ...]:
    """The Traders of ``ids`` that can attack now, each once, in order: what
    the combat manager takes of a declaration."""
    legal = set(game.turn_manager.finance_combat_manager.get_legal_attackers(seat))
    return tuple(aid for aid in dict.fromkeys(ids) if aid in legal)


def takeable_blocks(game, action: FinAction) -> FinAction:
    """The blocks of ``action`` the engine takes: each on an attacker in this
    combat, by a Trader that can block, each blocker and attacker once."""
    tm: FinanceTurnManager = game.turn_manager
    attackers = tm.fin_turn_state.attackers_declared
    attacking = set(tm.attacking_now(attackers))
    legal = set(tm.finance_combat_manager.get_legal_blockers(action.seat, list(attackers)))
    taken: list[tuple[str, str]] = []
    for attacker, blocker in action.blocks:
        if attacker in attacking and blocker in legal and all(attacker != a and blocker != b for a, b in taken):
            taken.append((attacker, blocker))
    return FinAction("block", action.seat, blocks=tuple(taken))


# ---------------------------------------------------------------------------
# Facts state_digest cannot read
# ---------------------------------------------------------------------------

def state_facts(game) -> dict:
    """The game's own state that objects and zones do not hold, as JSON
    values with ids as they are (``state_digest`` renumbers them).

    ``players``: each seat's Liquidity (available and maximum), fatigue, loss
    and cards played this turn. ``turn_data``: every entry whose value is
    JSON (the Dark Pool slot, each Derivatives Desk and Structure count, the
    turn flags). ``battlefield``: each permanent's summoning sickness,
    attacking, blocking, frozen, host and "until Market Close" changes.
    ``turn``: number, phase, step, active seat, priority seat, the stored or
    accepted attackers, the blocks, the Dark Pool Order the Trading Session
    opened with, the seat whose card is on the stack and where the turn goes
    after it. ``stack``: each item in order. ``choice``: the pending choice.
    """
    tm: FinanceTurnManager = game.turn_manager
    ts = tm.fin_turn_state
    state = game.state
    players = {
        pid: {"liquidity": p.mana_crystals_available, "liquidity_max": p.mana_crystals,
              "fatigue": getattr(p, "fatigue_damage", 0), "has_lost": p.has_lost,
              "played": getattr(p, "cards_played_this_turn", 0)}
        for pid, p in state.players.items()
    }
    battlefield = []
    zone = state.zones.get("battlefield")
    for oid in zone.objects if zone else ():
        s = state.objects[oid].state
        battlefield.append({
            "id": oid, "sick": bool(s.summoning_sickness), "attacking": bool(getattr(s, "attacking", False)),
            "blocking": bool(getattr(s, "blocking", False)), "frozen": bool(getattr(s, "frozen", False)),
            "attached_to": getattr(s, "attached_to", None),
            "pt": [[m.get("power_mod", 0), m.get("toughness_mod", 0), str(m.get("duration", ""))]
                   for m in (getattr(s, "pt_modifiers", None) or [])],
        })
    choice = state.pending_choice
    return {
        "players": players,
        "turn_data": {k: v for k, v in state.turn_data.items() if _is_json(v)},
        "battlefield": battlefield,
        "turn": {
            "number": ts.turn_number, "phase": ts.phase.name, "step": ts.step.name if ts.step else None,
            "active": ts.active_player_id, "priority": ts.priority_player,
            "attackers": list(ts.attackers_declared), "blocks": dict(ts.combat_blocks),
            "dark_pool_at_open": ts.dark_pool_at_open, "stack_player": ts.stack_player,
            "after_stack": ts.after_stack.name if ts.after_stack else None,
        },
        "stack": [{"card": i.card_id, "controller": i.controller, "targets": _plain(i.targets),
                   "countered": i.countered, "is_response": i.is_response} for i in tm.fin_stack.items],
        "choice": None if choice is None else {
            "type": choice.choice_type, "player": choice.player,
            "options": [o.get("id") if isinstance(o, dict) else o for o in choice.options],
            "min": choice.min_choices, "max": choice.max_choices,
        },
    }


# ---------------------------------------------------------------------------
# Values
# ---------------------------------------------------------------------------

def _frozen(value: Any) -> Any:
    """``value`` with every list a tuple, so an action holding it is hashable."""
    if isinstance(value, (list, tuple)):
        return tuple(_frozen(v) for v in value)
    return value


def _engine_targets(targets: tuple) -> list:
    """An action's targets as the engine has always taken them: lists."""
    return [list(_plain(t)) if isinstance(t, tuple) else t for t in targets]


def _plain(value: Any) -> Any:
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    return value


def _is_json(value: Any) -> bool:
    try:
        json.dumps(value)
    except (TypeError, ValueError):
        return False
    return True
