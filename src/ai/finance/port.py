"""Finance's ``GamePort`` (PLAN §1.3), over the rules path ``src.engine.finance_actions``.

``apply`` is ``finance_actions.apply``, the call the server's action path makes, so a bot, a test and
the server play by one set of rules. Finance's five decisions are the core's kinds: ``main``,
``attack``, ``block``, ``respond`` and ``choice``.

The action. One core ``Action`` per ``FinAction``, field by field: ``id`` is the ``FinAction``'s own
(JSON of its kind, seat, card, ability index, targets, attackers, picks and sorted blocks), ``label``,
``kind`` and ``disabled_reason`` as given, ``source`` its card (the hand card, or the permanent of an
activation), ``targets`` its targets flattened to ids, ``attackers`` as given and ``blocks`` turned round
to the core's (blocker, attacker) pairs, in the engine's order. ``apply`` decodes the ``id`` back to the
one ``FinAction`` and takes the blocks' order from ``blocks``, the one thing the id sorts. ``chance``
marks a play, a response or an activation of a card in ``CHANCE_CARDS``.

Two ports. ``PORT`` is the bot's:

- **Combat as the solver chooses it.** At ``attack`` it lists "No attack" and the
  ``ATTACK_CANDIDATES`` best attacks ``combat.rank_attacks`` ranks; at ``block``, "No blocks" and the
  ``BLOCK_CANDIDATES`` best assignments ``combat.block_candidates`` finds. Both are functions of the
  public board, so a line's attack has one ``id`` in every world. The engine's own list holds up to
  2,048 attacks and 4,051 blocks (FIN-7) and stays as it is.
- **Forced answers.** After an action it answers, for the other seat, a ``respond`` whose only enabled
  action is Pass and a ``block`` with no legal blocker, and goes on until a decision that is not
  forced: every Order or Strategy opens the opponent's window (``_cast_to_stack``), and the planner's
  line would otherwise end there with the card still on the stack. ``decision`` reports the true
  decision as it is.

``ENGINE_PORT`` is random-legal's: the engine's whole list, nothing answered for a seat.

``redeal`` deals what a seat cannot see, from the true lists (``known_lists``: the Draft door names
both decks): its own library's order; the other seat's hand and library, pooled; and the other seat's
staged Dark Pool Order, drawn first from its Dark Pool Orders in the slot, its hand and its library.
"""
from __future__ import annotations

import json
import random
import re
from typing import Any, Literal, Optional

from src.ai.core.fork import redeal_pools
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import finance
from src.engine import finance_actions as A
from src.engine.finance_actions import FinAction
from src.engine.queries import get_power, get_toughness
from src.engine.types import CardType, EventType, ZoneType

ATTACK_CANDIDATES = 6
"""Attacks the bot's port lists besides "No attack": the best by ``combat.rank_attacks``."""
BLOCK_CANDIDATES = 4
"""Block assignments the bot's port lists besides "No blocks": the best by ``combat.block_candidates``."""

# The served cards whose play, response or activation, played out with its choices answered, draws, moves
# a card out of a library, shows a library card in a choice or calls the game's RNG (Liquidity
# Provision's 2 or 3). tests/ai/finance/test_port.py finds the set from behaviour (the chance census,
# with the seat ahead on Traders so a conditional draw draws) and fails when it differs.
CHANCE_CARDS: frozenset[str] = frozenset({
    "All-In Board Seat", "All-In Schedule 13D", "All-In White Knight Search", "Buyback Due Diligence",
    "Buyback Fairness Opinion", "Buyback Merger Model", "Buyback Term Sheet", "Correlation Matrix",
    "Coupon Bond Ladder", "Covenant Lien Search", "Covenant Rescue Facility", "Dark Inventory Position",
    "Factor Model Analyst", "Hedge Limit Check", "Hedge Tail Event Map", "Information Advantage",
    "Liquidity Provision", "Lit-Market Decoy", "Quant Signal", "Rebalancing Halt", "Restructure Claim Diligence",
    "Restructure Liquidation Trust", "Restructure Plan Sponsor", "Rho Opportunist",
})


def _flat(value: Any) -> tuple[str, ...]:
    if isinstance(value, (list, tuple)):
        return tuple(x for v in value for x in _flat(v))
    return () if value is None else (str(value),)


def _frozen(value: Any) -> Any:
    if isinstance(value, list):
        return tuple(_frozen(v) for v in value)
    return value


def is_dark_pool_order(obj: Any) -> bool:
    return bool(getattr(getattr(obj, "card_def", None), "_dark_pool", False))


def is_chance(game: Any, fa: FinAction) -> bool:
    """Whether what follows ``fa`` depends on a card or a draw its seat cannot see (PLAN §1.4 step 5)."""
    if fa.kind not in ("play", "respond", "activate") or fa.card is None:
        return False
    obj = game.state.objects.get(fa.card)
    return obj is not None and obj.name in CHANCE_CARDS


def action_of(game: Any, fa: FinAction) -> Action:
    return Action(fa.id, fa.label, fa.kind, source=fa.card, targets=_flat(fa.targets),
                  disabled_reason=fa.disabled_reason, chance=is_chance(game, fa), attackers=tuple(fa.attackers),
                  blocks=tuple((blocker, attacker) for attacker, blocker in fa.blocks))


def decode(a: Action) -> FinAction:
    """The ``FinAction`` whose ``id`` is ``a.id``: every field from the id, the blocks' order from ``a.blocks``.
    Raises ``ValueError`` when ``a`` is not one."""
    parts = json.loads(a.id)
    kind, seat = parts[0], parts[1]
    card, index, fields = None, 0, {}
    for part in parts[2:]:
        if isinstance(part, str):
            card = part
        elif isinstance(part, int):
            index = part
        else:
            fields.update({k: _frozen(v) for k, v in part.items()})
    fa = FinAction(kind, seat, card=card, index=index, targets=fields.get("targets", ()),
                   attackers=fields.get("attackers", ()), picks=fields.get("picks", ()),
                   blocks=tuple((attacker, blocker) for blocker, attacker in a.blocks))
    if fa.id != a.id:
        raise ValueError(f"{a.id} does not decode to one Finance action (its blocks read {a.blocks})")
    return fa


def _other(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


def _no_blocker(game: Any, defender: str) -> bool:
    tm = game.turn_manager
    attackers = tm.fin_turn_state.attackers_declared
    return not tm.finance_combat_manager.get_legal_blockers(defender, list(attackers))


def _only_pass(game: Any, seat: str) -> bool:
    return all(a.kind == "pass" for a in A.legal_actions(game, seat) if a.disabled_reason is None)


def answer_forced(game: Any, seat: str) -> list:
    """Answer the other seat's forced decisions after ``seat``'s action: a respond with only Pass
    enabled, a block with no legal blocker. Returns the events they logged."""
    events: list = []
    while (d := A.decision(game)) is not None and d.seat != seat:
        if d.kind == "respond" and _only_pass(game, d.seat):
            answer = FinAction("pass", d.seat)
        elif d.kind == "block" and _no_blocker(game, d.seat):
            answer = FinAction("block", d.seat)
        else:
            break
        result = A.apply(game, answer)
        if not result.ok:
            raise RuntimeError(f"a forced {d.kind} answer was refused: {result.reason}")
        events += result.events
    return events


class FinancePort:
    def __init__(self, *, combat: Literal["solver", "engine"] = "solver", forced: bool = True):
        self.combat, self.forced = combat, forced

    def decision(self, game: Any) -> Optional[Decision]:
        d = A.decision(game)
        return None if d is None else Decision(d.seat, d.kind)

    def legal(self, game: Any, d: Decision) -> list[Action]:
        if self.combat == "solver" and d.kind in ("attack", "block"):
            return [action_of(game, fa) for fa in _solver_combat(game, d)]
        return [action_of(game, fa) for fa in A.legal_actions(game, d.seat)]

    def apply(self, game: Any, a: Action) -> Result:
        try:
            fa = decode(a)
        except (ValueError, TypeError, IndexError, json.JSONDecodeError) as exc:
            return Result(False, f"Not a Finance action: {exc}")
        result = A.apply(game, fa)
        events = list(result.events)
        if result.ok and self.forced:
            events += answer_forced(game, fa.seat)
        return Result(result.ok, result.reason, tuple(e.type.name for e in events))

    def view(self, game: Any, seat: str) -> View:
        """What ``seat`` sees, with no object id: seats by index, cards by name and place.

        Both boards with the numbers the server sends (effective power and toughness, damage, counters,
        the host of an attached card, tapped, summoning-sick, attacking, blocking), each seat's Capital,
        Liquidity and maximum, hand and library sizes, graveyard, Derivatives Desk and Structure count,
        the stack, the turn and its flags, a choice the seat owes, the seat's own hand, and whether the
        Dark Pool holds an Order, named only to the seat that staged it."""
        state, tm = game.state, game.turn_manager
        seats = list(state.players)
        places = _places(game, seat)
        put = lambda value: _placed(value, places)  # noqa: E731
        board = state.zones["battlefield"].objects
        staged = finance.get_dark_pool(state)
        players = []
        for pid in seats:
            p = state.players[pid]
            hand = state.zones[f"hand_{pid}"].objects
            players.append({
                "capital": p.life, "liquidity": p.mana_crystals_available, "liquidity_max": p.mana_crystals,
                "fatigue": getattr(p, "fatigue_damage", 0), "played": getattr(p, "cards_played_this_turn", 0),
                "hand": sorted(state.objects[o].name for o in hand) if pid == seat else len(hand),
                "library": len(state.zones[f"library_{pid}"].objects),
                "graveyard": [state.objects[o].name for o in state.zones[f"graveyard_{pid}"].objects],
                "desk": [places.get(o) for o in finance.get_deriv_desk(state, pid)],
                "structures": finance.get_structure_count(state, pid),
            })
        cards = []
        for oid in board:
            obj = state.objects[oid]
            s = obj.state
            card = {"name": obj.name, "seat": seats.index(obj.controller), "tapped": bool(s.tapped),
                    "sick": bool(s.summoning_sickness), "damage": s.damage,
                    "counters": dict(sorted((str(k), v) for k, v in s.counters.items())),
                    "attached_to": places.get(s.attached_to) if s.attached_to else None,
                    "attacking": bool(getattr(s, "attacking", False)), "blocking": bool(getattr(s, "blocking", False))}
            if CardType.FIN_TRADER in obj.characteristics.types:
                card.update(power=get_power(obj, state), toughness=get_toughness(obj, state))
            cards.append(card)
        ts = tm.fin_turn_state
        d = A.decision(game)
        choice = state.pending_choice
        owed = None
        if choice is not None and d is not None and d.kind == "choice" and d.seat == seat:
            owed = {"type": choice.choice_type, "min": choice.min_choices, "max": choice.max_choices,
                    "options": [put(o) for o in choice.options]}
        pool = None
        if staged:
            mine = state.objects[staged].controller == seat
            pool = {"seat": seats.index(state.objects[staged].controller),
                    "card": state.objects[staged].name if mine else None}
        return View.of(seat, {
            "seat": seats.index(seat), "turn": ts.turn_number, "phase": ts.phase.name,
            "step": ts.step.name if ts.step else None, "active": seats.index(ts.active_player_id),
            "decision": None if d is None else [seats.index(d.seat), d.kind],
            "players": players, "board": cards,
            "stack": [{"name": state.objects[i.card_id].name, "seat": seats.index(i.controller),
                       "targets": put(list(i.targets)), "countered": i.countered, "is_response": i.is_response}
                      for i in tm.fin_stack.items],
            "combat": {"attackers": [places.get(a) for a in ts.attackers_declared],
                       "blocks": put(dict(ts.combat_blocks))},
            "turn_data": put({k: v for k, v in sorted(state.turn_data.items()) if A._is_json(v)
                              and k != "finance_dark_pool"}),
            "dark_pool": pool, "choice": owed,
        })

    def outcome(self, game: Any) -> Optional[Outcome]:
        if not game.is_game_over():
            return None
        return Outcome(game.get_winner(), _cause(game), game.state.turn_number)

    def known_lists(self, game: Any) -> dict[str, list[str]]:
        """Each seat's true list, by name, sorted: every card it owns. The Draft door names both decks."""
        lists: dict[str, list[str]] = {pid: [] for pid in game.state.players}
        for obj in game.state.objects.values():
            if obj.owner in lists and obj.card_def is not None and not obj.state.is_token:
                lists[obj.owner].append(obj.name)
        return {pid: sorted(names) for pid, names in lists.items()}

    def redeal(self, fork: Any, seat: str, rng: random.Random) -> None:
        """Deal again, in place, what ``seat`` cannot see, from ``rng`` alone.

        First the other seat's staged Dark Pool Order, when the slot holds one: of that seat's Dark Pool
        Orders in the slot, its hand and its library, sorted by name then id, ``rng`` picks the staged
        one, and it swaps places with the true one. Then ``redeal_pools`` deals the seat's own library
        and the other seat's hand and library, pooled, and reseeds the state RNG. Nothing is pinned:
        no served card shows a seat a card that stays hidden where it was (the chance census)."""
        state = fork.state
        opp = _other(fork, seat)
        staged = finance.get_dark_pool(state)
        if staged is not None and state.objects[staged].controller == opp:
            places = [(None, None)] + [(key, i) for key in (f"hand_{opp}", f"library_{opp}")
                                       for i in range(len(state.zones[key].objects))]

            def card_at(place):
                key, i = place
                return staged if key is None else state.zones[key].objects[i]

            orders = sorted((p for p in places if is_dark_pool_order(state.objects[card_at(p)])),
                            key=lambda p: (state.objects[card_at(p)].name, card_at(p)))
            key, i = rng.choice(orders)
            if key is not None:
                picked = state.zones[key].objects[i]
                state.zones[key].objects[i] = staged
                state.objects[staged].zone = state.zones[key].type
                state.objects[picked].zone = ZoneType.EXILE
                finance.set_dark_pool(state, picked)
        redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{opp}", f"library_{opp}"]])

    def facts(self, game: Any) -> dict[str, Any]:
        """``state_facts`` and the staged Dark Pool Order's name: the digest walks zone lists, and a staged
        Order waits in none."""
        staged = finance.get_dark_pool(game.state)
        return {**A.state_facts(game), "dark_pool": None if staged is None else game.state.objects[staged].name}


def _solver_combat(game: Any, d: Decision) -> list[FinAction]:
    """The attacks or blocks the bot's port lists: "No attack" or "No blocks" first, then the solver's best."""
    from src.ai.finance import combat

    if d.kind == "attack":
        return combat.attack_actions(game, d.seat, ATTACK_CANDIDATES)
    return combat.block_actions(game, d.seat, BLOCK_CANDIDATES)


def _places(game: Any, seat: str) -> dict[str, str]:
    """Each id ``seat`` may know, as the place it holds: ``p<seat>``, ``b<board index>``, ``s<stack index>``,
    ``g<seat>:<index>``, ``h<index>`` (its own hand), ``pool``; every other id is ``hidden``."""
    state = game.state
    seats = list(state.players)
    places = {pid: f"p{i}" for i, pid in enumerate(seats)}
    places.update({oid: f"b{i}" for i, oid in enumerate(state.zones["battlefield"].objects)})
    places.update({item.card_id: f"s{i}" for i, item in enumerate(game.turn_manager.fin_stack.items)})
    for k, pid in enumerate(seats):
        places.update({oid: f"g{k}:{i}" for i, oid in enumerate(state.zones[f"graveyard_{pid}"].objects)})
    places.update({oid: f"h{i}" for i, oid in enumerate(state.zones[f"hand_{seat}"].objects)})
    staged = finance.get_dark_pool(state)
    if staged is not None:
        places[staged] = "pool"
    for oid in state.objects:
        places.setdefault(oid, "hidden")
    return places


def _placed(value: Any, places: dict[str, str]) -> Any:
    """``value`` with every id in any string, dict key included, replaced by its place."""
    pattern = re.compile("|".join(re.escape(i) for i in sorted(places, key=len, reverse=True) if i))

    def walk(v: Any) -> Any:
        if isinstance(v, str):
            return pattern.sub(lambda m: places[m.group(0)], v)
        if isinstance(v, dict):
            return {walk(k): walk(x) for k, x in v.items()}
        if isinstance(v, (list, tuple)):
            return [walk(x) for x in v]
        return v

    return walk(value)


def _cause(game: Any) -> str:
    """How the game ended: a card's win, else the loser's Capital Reserve at 0 (bankruptcy)."""
    for event in game.state.event_log:
        if event.type == EventType.PLAYER_WINS:
            return str(event.payload.get("reason", "win"))
    lost = [p for p in game.state.players.values() if p.has_lost]
    return "bankruptcy" if any(p.life <= 0 for p in lost) else "loss"


PORT = FinancePort()
ENGINE_PORT = FinancePort(combat="engine", forced=False)
