"""Hearthstone's bot: CORE-3's ``PlannerBot`` with this game's evaluation, threat and prior (PLAN §1.4-1.8).

A turn is planned with ``planner.plan_turn`` over the legal list of the position at hand: each line's end is
scored by ``features.Evaluation`` minus its threat (the opponent's best next turn), in worlds dealt from the
seat's view (``port.redeal``). The bot plays a line up to its first chance action and plans again, so it
decides each action from the list of the position it is in: an attack never comes from a list made before a
Deathrattle took the attacker, and a spell an attack makes legal (Execute after a hit) is in the next plan.

The prior (children's order; ``prior``): an attack at the enemy hero that looks lethal (the board's ready
damage at least the enemy hero's health, no Taunt in the way), then a play whose measured burn kills the enemy
hero, then trades by what they kill and lose, plays by mana spent, the Hero Power, other attacks at the hero,
and End turn last. It reads the position and forks nothing: an "evaluation after one apply" costs a fork per
child, and the lethal pass asks for the order at every node it visits (``options`` in ``planner``).

Places (``Places``). A minion is listed once per place on the board. The place matters only where an adjacency
effect reads it: the played card's text or an own minion's says "adjacent". Elsewhere only the right end is a
child, so the search spends no copy on boards that differ by order alone.

Hard removal (``hints.json``, ``features.held_removal``): a card the hints hold is worth the threat line in
hand while the opponent's list still hides a big minion, so the evaluation spends it only on a target worth
more than that.

Budgets (``BUDGETS``; PLAN §1.4: a whole Hard turn under 3 s at p95 on the reference machine, re-plans
included, any other Hard decision under 1 s). Each number is copies: ``search_nodes`` in the search world, then
``replay_lines`` lines replayed in each other world. How they were set (HS-9, 2026-12-17, this Mac at
``nice -n 10``, times in ms of CPU on the reference machine through ``bench``'s meter):

- Per-call costs (``tests/ai/hearthstone/test_fork.py``'s table, turns 4, 8 and 12 of a Vanilla, a Riftclash
  and a Frierenrift game): a fork 1.8-2.4 ms at p50 (2.5-3.9 at p95), a step (``legal`` and one ``apply``)
  0.3-1.1 ms at p50 (0.4-1.8 at p95), a redeal 0.06 ms; the evaluation 0.06 ms and the threat 0.3 ms (this
  Mac's CPU time). A copy, with its digest, legal list and scores, so costs about 4 to 8 ms.
- Plans per turn. Every action the chance rule marks ends a plan's ``execute`` (End turn always; every action
  while an opposing Secret or a ``CHANCE_BOARD`` card is in play), so half the plans execute one action and a
  turn holds 2 plans at the median and up to 6 or 7 (4 pairs against legacy, run seed 101).
- Beam. At beam 4 the search dropped a line whose first action looks bad alone: two Raptors trading into
  Sylvanas Windrunner, the first of them dying for nothing (``test_bot.py``); beam 8 keeps it. Under 96 search
  nodes a turn's cap binds (CORE-5) and the rest of a turn is played without search, so neither tier goes under.
- Measured, Hard against legacy, 4 pairs, run seed 101: 96/8/4/3 a turn p50 0.53 s, p95 1.88 s (81 turns);
  128/8/4/4 p50 0.62 s, p95 2.17 s (87 turns, within a third of 3 s); 96/4/4/3, 3 pairs, p50 0.43 s, p95 1.89 s
  (60 turns). Hard is
  96/8/4/3 (PLAN's Regular preset), the widest of these outside a third of the bound.
- Regular is the same bot with a narrower beam and two worlds: 96/4/2/2.
"""
from __future__ import annotations

import random
from typing import Any

from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.planner import PlannerBot
from src.ai.core.port import Action, Decision, GamePort
from src.ai.hearthstone.features import Evaluation, face_damage
from src.ai.hearthstone.port import opponent
from src.engine.hearthstone_cost import effective_cost
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import CardType

TIERS = ("regular", "hard")
# Hearthstone's own budgets (PLAN §1.4: a port unit sets them from its measured costs); how each was set is in
# the module docstring's "Budgets".
BUDGETS = {
    "regular": Budget(search_nodes=96, beam=4, worlds=2, replay_lines=2, wall_ceiling_s=REGULAR.wall_ceiling_s),
    "hard": Budget(search_nodes=96, beam=8, worlds=4, replay_lines=3, wall_ceiling_s=HARD.wall_ceiling_s),
}
EVALUATION = Evaluation.load()


def evaluate(game: Any, seat: str) -> float:
    return EVALUATION(game, seat)


def threat(game: Any, seat: str) -> float:
    return EVALUATION.threat(game, seat)


def _health(obj: Any, state: Any) -> int:
    if CardType.HERO in obj.characteristics.types:
        player = state.players[obj.owner]
        return player.life + player.armor
    return max(0, (get_toughness(obj, state) or 0) - obj.state.damage)


def _power(obj: Any, state: Any) -> int:
    if CardType.HERO in obj.characteristics.types:
        return int(state.players[obj.owner].weapon_attack or 0)
    return max(0, get_power(obj, state) or 0)


def _value(obj: Any, state: Any) -> int:
    return _power(obj, state) + _health(obj, state)


def prior(game: Any, seat: str, action: Action) -> float:
    """The children's order (module docstring); higher first."""
    kind = action.kind
    if kind == "end_turn":
        return -1000.0
    state = game.state
    opp = opponent(game, seat)
    enemy = state.players[opp]
    enemy_health = enemy.life + enemy.armor
    if kind == "attack":
        attacker, target = state.objects[action.source], state.objects[action.targets[0]]
        power = _power(attacker, state)
        if target.id == enemy.hero_id:
            taunts = any(state.objects[o].controller == opp and has_ability(state.objects[o], "taunt", state)
                         for o in state.zones["battlefield"].objects)
            if not taunts and _ready_damage(game, seat) >= enemy_health:
                return 1000.0 + power
            return 100.0 + power
        kills = power >= _health(target, state) and not target.state.divine_shield
        dies = _power(target, state) >= _health(attacker, state) and not attacker.state.divine_shield
        gain = (_value(target, state) if kills else 0) - (_value(attacker, state) if dies and
                                                          CardType.HERO not in attacker.characteristics.types else 0)
        return 300.0 + gain
    if kind == "play_card":
        card = state.objects[action.source]
        if action.targets in ((enemy.hero_id,), ()) and face_damage(card.name) >= enemy_health:
            return 900.0
        return 200.0 + effective_cost(card, seat, state)
    if kind == "attune_card":
        return 250.0
    if kind == "hero_power":
        return 150.0
    return 0.0


def _ready_damage(game: Any, seat: str) -> int:
    """The damage the seat's characters that may attack the enemy hero now deal."""
    state = game.state
    combat = game.combat_manager
    hero = state.players[opponent(game, seat)].hero_id
    return sum(_power(state.objects[a], state) * (2 if state.objects[a].state.windfury else 1)
               for a in combat._get_legal_attackers(seat) if combat.attack_refusal(a, hero) is None)


def _adjacent(obj: Any) -> bool:
    return "adjacent" in str(obj.card_def.text if obj.card_def else "").lower()


class Places:
    """The port, with a minion's play listed at the right end only, unless an adjacency effect reads its place
    (module docstring). ``dropped`` counts the listed places left out, over every ``legal`` call."""

    dropped = 0
    listed = 0

    def __init__(self, port: GamePort):
        self.port = port

    def __getattr__(self, name: str) -> Any:
        return getattr(self.port, name)

    def legal(self, game: Any, d: Decision) -> list[Action]:
        actions = self.port.legal(game, d)
        Places.listed += len(actions)
        state = game.state
        if any(_adjacent(state.objects[o]) for o in state.zones["battlefield"].objects
               if state.objects[o].controller == d.seat):
            return actions
        right: dict[tuple, int] = {}
        for a in actions:
            if a.placement is not None and a.disabled_reason is None:
                key = (a.source, a.targets, a.modes)
                right[key] = max(right.get(key, -1), int(a.placement))
        kept = [a for a in actions if a.placement is None or a.disabled_reason is not None
                or _adjacent(state.objects[a.source]) or int(a.placement) == right[(a.source, a.targets, a.modes)]]
        Places.dropped += len(actions) - len(kept)
        return kept


class Bot:
    """``Bot(seat, difficulty, rng)``: ``decide(game, decision, port) -> Action`` for either seat."""

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in TIERS:
            raise ValueError(f"Hearthstone's bot plays {list(TIERS)}, not {difficulty!r}")
        self.seat, self.difficulty, self.rng = seat, difficulty, rng
        self.planner = PlannerBot(seat, evaluate, BUDGETS[difficulty], rng, threat=threat, prior=prior)

    @property
    def record(self) -> list:
        return self.planner.record

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        return self.planner.decide(game, decision, Places(port))
