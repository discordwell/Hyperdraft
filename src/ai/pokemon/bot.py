"""Pokémon's bot: CORE-3's ``PlannerBot`` with Pokémon's evaluation, prior and opening.

Its turn is a plan over the whole turn (``planner.plan_turn``): lines of its own moves to its attack or End turn,
each ending position scored by ``features.Evaluation`` in worlds dealt from its view (``port.redeal``). It plays a
line up to and including its first chance move (a draw, a search, a shuffle, an attack) and plans again. Every
other decision (a promotion, a search's pick, an attack's pick) is ``planner.choose``: each answer applied in each
world and scored by the evaluation. No threat term: the other seat's reply is PKM-9's (U13); ``race`` already
reads how soon the other Active knocks out the seat's. The opening (``plans.opening``) is placed in the setup, so
the seat's ``make_choice`` answers it.

By construction it takes every target from the position it acts on (an action is a move of ``PORT.legal`` there)
and never sends a refused action: the planner plays only enabled actions, and replays match them by id.

Budgets (``BUDGETS``; PLAN §1.4: a whole Hard turn under 3 s at p95 and any other Hard decision under 1 s on the
reference machine, re-plans included). Each number is copies a plan spends: ``search_nodes`` in its search world,
then ``replay_lines`` lines in each other world.

- Per-call costs (median of 7, CPU ms on the reference machine through ``tests/time_bounds``, turns 4, 8 and 12
  of three seeded games of the served Hard on both seats, 2026-12-17): a fork 1.6-2.1, ``fork_world`` 1.6-1.7,
  a redeal 0.05-0.07 for either seat, ``PORT.apply`` 0.05 (End turn, which runs the turn's end and the next
  start, 0.1), ``PORT.legal`` 0.09-0.12 with no Trainer that opens a choice in hand and 1.7-4.0 with one or two
  (each read on a fork), ``state_digest`` with facts 0.36-0.40, the evaluation 0.06-0.07. A searched copy so
  costs about 2.3 ms with the legal list of its expansion shared among its siblings, a replayed line 2-6 ms.
- PLAN's Hard preset (256/16/8/6, 298 copies a plan) read a whole turn at 1.50 s p50 and 4.37 s p95 (``bench``'s
  meter, 4 pairs against ``legacy`` on run seed 101): a turn plans again after each chance move (a draw, a
  search, a shuffle), and a re-plan of a budget at or above Regular's search nodes gets at least those, so a
  turn of several draws spends several plans. 160/12/6/4 read 1.10 s and 2.83 s (6 pairs); 144/12/6/4, the
  budget below, 1.08 s and 2.37 s, and every other Hard decision 0.20 s at p95 (6 pairs, 110 turns).
- Regular is the same bot with under half the copies: 64/8/3/2 (68 a plan) read a turn at 0.37 s p50 and
  0.79 s p95, every other decision 0.10 s at p95 (6 pairs). PLAN's Regular preset (96/8/4/3) read 0.65 s and
  1.75 s.
"""
from __future__ import annotations

import random
from typing import Any

from src.ai.core.budget import HARD, REGULAR, Budget
from src.ai.core.planner import PlannerBot
from src.ai.core.port import Action, Decision, GamePort
from src.ai.pokemon import plans
from src.ai.pokemon.features import Evaluation, best_damage, hp_left
from src.engine.pokemon_choices import PokemonChoice, choice_kind
from src.engine.pokemon_combat import PokemonCombatManager
from src.engine.pokemon_energy import PokemonEnergySystem

TIERS = ("regular", "hard")
BUDGETS = {
    "regular": Budget(search_nodes=64, beam=8, worlds=3, replay_lines=2, wall_ceiling_s=REGULAR.wall_ceiling_s),
    "hard": Budget(search_nodes=144, beam=12, worlds=6, replay_lines=4, wall_ceiling_s=HARD.wall_ceiling_s),
}
EVALUATION = Evaluation.load()
DRAWS = frozenset({"Professor's Research", "Iono", "Judge"})


def evaluate(game: Any, seat: str) -> float:
    return EVALUATION(game, seat)


def _actives(game: Any, seat: str) -> tuple[Any, Any]:
    state = game.state
    other = next(pid for pid in state.players if pid != seat)
    mine, theirs = state.zones[f"active_spot_{seat}"].objects, state.zones[f"active_spot_{other}"].objects
    return (state.objects[mine[0]] if mine else None), (state.objects[theirs[0]] if theirs else None)


def _knocks_out(game: Any, attacker: Any, defender: Any) -> bool:
    if attacker is None or defender is None:
        return False
    state = game.state
    return best_damage(state, attacker, defender, PokemonEnergySystem(state), PokemonCombatManager(state)) \
        >= hp_left(defender)


def prior(game: Any, seat: str, action: Action) -> float:
    """Children in this order: an attack that knocks out the other Active, Boss's Orders onto a Pokémon the
    seat's Active knocks out, an evolution, an Energy, a Basic to the Bench, other plays, a draw Supporter, another
    attack, a retreat, End turn. The evaluation chooses."""
    kind = action.kind
    if kind == "attack":
        mine, theirs = _actives(game, seat)
        return 10 if _knocks_out(game, mine, theirs) else 2
    if kind == "play_supporter":
        name = game.state.objects[action.source].name
        if action.targets:
            mine, _theirs = _actives(game, seat)
            target = game.state.objects.get(action.targets[0])
            return 9 if target is not None and _knocks_out(game, mine, target) else 1
        return 3 if name in DRAWS else 2.5
    return {"evolve": 8, "attach_energy": 7, "play_basic": 6, "play_item": 5, "use_ability": 5, "use_stadium": 5,
            "play_stadium": 4, "retreat": 1.5, "end_turn": 0}.get(kind, 0)


class Bot:
    """``Bot(seat, difficulty, rng)``: ``decide(game, decision, port) -> Action``, and ``make_choice`` for the
    opening the setup asks of a bot seat. Regular and Hard differ only in their budget."""

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in TIERS:
            raise ValueError(f"Pokémon's bot plays {list(TIERS)}, not {difficulty!r}")
        self.seat, self.difficulty = seat, difficulty
        self.planner = PlannerBot(seat, evaluate, BUDGETS[difficulty], rng, prior=prior)

    @property
    def record(self) -> list:
        return self.planner.record

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        return self.planner.decide(game, decision, port)

    def make_choice(self, player_id: str, choice: Any, state: Any) -> list[str]:
        """The opening's two choices (``plans.opening``); any other choice is asked through the port."""
        kind = choice_kind(choice)
        ids = [o.get("id") if isinstance(o, dict) else o for o in choice.options]
        if kind == PokemonChoice.OPENING_ACTIVE:
            active, _bench = plans.opening(state._game, player_id, ids)
            return [active]
        if kind == PokemonChoice.OPENING_BENCH:
            return ids[:min(choice.max_choices, plans.BENCH)]
        return []
