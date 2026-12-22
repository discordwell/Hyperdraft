"""Magic's bot: CORE-5's ``PlannerBot`` with Magic's evaluation, threat, prior, search port and solvers.

``Bot(seat, difficulty, rng, deck=None)``, ``decide(game, decision, port) -> Action``, at ``regular`` and ``hard``.

- **Its turn** (``main``): ``planner.plan_turn`` over the whole turn in worlds re-dealt from the seat's view,
  through ``plans.SearchPort``: a line plays land, spells, the attack (``combat.best_attack``'s choice or none),
  main 2 and the end step, the other seat answered as the port's docstring says. Each line's end is scored by
  the evaluation (``features.Evaluation``, the deck's plan, overruled by the clocks) less the threat. Holding
  mana for an instant is a line of its own: the evaluation's ``held`` feature prices the open mana of a held
  counter or answer (hints ``hold`` and ``opp_end``).
- **The threat** (``threat``): the opponent's best attack on its next turn, into the seat's untapped creatures
  (``combat.plan_attack`` on ``combat._next_turn`` of the world's board, at most ``THREAT_WORK`` units), what it
  takes from the seat's score over not attacking, plus what the burn in the world's hand (hints ``reach``) then
  takes from the seat's life, all at most ``THREAT_CAP`` (a lethal threat is about the whole of 20 life, never
  the planner's ``WIN``, which would drown every other difference between lines).
- **The prior** (``prior``): a land first, then ``best_attack``'s choice at an attack, a spell or ability, Pass,
  no attack. Casting a creature in main 2 (``mtg.md`` §2) comes from the search port's order instead: in a world
  it lists lands, then Pass, then the rest, so of two lines that end alike the one that passes to combat first
  wins the planner's tie-break, for every card (so the hints have no ``main2`` timing). A prior that put a
  creature after Pass would also send the lethal pass through combat first, so it would take two turns' worth
  of risk to win with Sunspine Lynx's enter trigger (``mtg-casts-lynx-into-nonbasics``).
- **Its own priority in its own turn, at an empty stack outside its main phases** (a step of its combat, its end
  step) **or with its own spell or ability on top**: Pass, as the search port plays it, so the game follows the
  line the plan scored and the plan's next action waits for the seat's next decision.
- **Responses** (``respond``): each enabled option is applied in ``RESPOND_WORLDS`` worlds (the one the planner
  dealt and more dealt from it; fewer, down to one, when the options times the worlds would pass
  ``RESPOND_PLAYOUTS``), then both seats pass until the stack is empty and the step has ended, each
  target on the way and each choice of at most ``ONE_PLY_OPTIONS`` options answered one ply deep (the
  chooser's best for it), a larger choice (a discard from a full hand, cards to keep) by its first option, as
  the search port answers the other seat, and the position is scored. So a counter
  is priced by what it stops (``mtg.md``: counter the spell that matters, not the first spell cast). In the
  opponent's end step an ``opp_end`` card wins a tie with Pass; any other tie goes to the earlier option in
  ``legal`` order (Pass first).
- **Attack and block** decisions: ``combat.best_attack`` and ``best_blocks`` on the dealt world, scored with the
  evaluation's combat part (``features.CombatScore``). **Targets and choices**: the response solver's playout
  on the dealt world alone. **The mulligan** and its bottom cards: ``plans``.

Budgets (``BUDGETS``; PLAN §1.4: a Hard turn under 3 s at p95 and any other Hard decision under 1 s, on the
reference machine): see ``BUDGETS``' comment for how each number was set.
"""
from __future__ import annotations

import random
from typing import Any, Callable, Optional

from src.ai.core.budget import HARD_CEILING_S, Budget, tiers
from src.ai.core.fork import Mold, fork_for_seat
from src.ai.core.planner import PlannerBot, PortError
from src.ai.core.port import Action, Decision, GamePort
from src.ai.mtg import combat, plans
from src.ai.mtg.features import Evaluation, _burn, deck_plan, hint, life_value

TIERS = ("regular", "hard")
# Copies a plan spends: search_nodes in its search world plus replay_lines in each other world. Both are under
# Regular's 96 search nodes, so a turn's plans stay inside the cap of twice a plan's copies (CORE-5). Set from
# costs measured at this unit's head on the reference machine (tests.time_bounds.Meter, medians of 7, served games
# at turns 4, 8 and 12; MTG-11's report, "Budgets"): fork_for_seat 3.3-3.5 ms, fork_world 3.3-3.6 ms, legal
# 0.9-1.5 ms, state_digest with facts 0.3 ms, the evaluation 0.1-1.0 ms, the threat 0.06-0.7 ms on boards of
# 0-3 creatures, and a fork_world with an apply through the search port 6.6-31.6 ms (the apply answers the
# other seat up to the seat's next decision). A copy so costs about 10-35 ms. Hard first planned 48 + 2 x 3 = 54
# copies: a whole turn at p50 1.3 s and p95 1.4 s in one game against random-legal, but over the first 4 pairs
# against legacy (run seed 101, 102 turns, bench's meter) p50 1.49 s and p95 3.59 s, and every other decision
# p95 1.68 s, both over PLAN 1.4's 3 s and 1 s. So Hard plans 36 + 2 x 3 = 42 copies (a fifth fewer), and a
# response plays out at most RESPOND_PLAYOUTS options-times-worlds. Regular is about half Hard's copies. Every
# other decision still read p95 1.04-1.05 s over 4 pairs (run seed 101), its tail the responses of 12 to 18
# options. With ONE_PLY_OPTIONS, a Pass applied without the legal list and the seat's own priority passed in the
# game as in the search, 4 pairs read every other decision p95 499 ms (run seed 101) and 248 ms (run seed 102),
# a whole turn p95 2.93 s and 2.30 s (MTG-11's report, "Round 2").
BUDGETS = tiers(Budget(search_nodes=36, beam=5, worlds=3, replay_lines=3, wall_ceiling_s=HARD_CEILING_S))
RESPOND_WORLDS = {"regular": 1, "hard": 3}
RESPOND_PLAYOUTS = {"regular": 4, "hard": 8}   # options x worlds a response plays out at most (one world at least)
# A choice met inside a playout (a target always is) is answered one ply deep, a copy per option, only when it
# has at most this many options. Larger ones (Three Steps Ahead's discard after its draw is one option per card in
# hand, a discard to hand size of 2 from 9 is 36) cost a copy per option in every playout that meets them.
# MTG-11's round-2 probe re-solved the responses, targets and choices of Hard's game against legacy in pairing 0
# (run seed 101, to turn 50; CPU ms on a loaded Mac). With every choice one ply deep and a Pass applied through the
# engine's legal list, 131 solves took p50 522 and p95 2,349 (a response of 15 options 2.5-3 s); with choices of
# more than 4 options answered by their first option and a Pass applied without the list (port._apply_priority),
# p50 244 and p95 959, and all 131 chose the same action. Bounding targets too saved a tenth more (p95 859); it is
# not taken, since a target (Aang's Iceberg's exile) is where the one ply matters. Over the 203 solves of two
# earlier runs of the same game, a first option at every choice changed one action: Three Steps Ahead's
# draw-and-discard at an empty stack, which a first-option discard prices below Pass.
ONE_PLY_OPTIONS = 4
THREAT_WORK = 300
THREAT_CAP = 60.0      # about life_value(20): a lethal attack costs the whole life total, no more
PLAYOUT_STEPS = 200    # decisions a response's playout answers at most


def _other(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


def _enabled(port: GamePort, game: Any, d: Decision) -> list[Action]:
    return [a for a in port.legal(game, d) if a.disabled_reason is None]


def _apply(port: GamePort, game: Any, action: Action) -> None:
    result = port.apply(game, action)
    if not result.ok:
        raise PortError(f"{action.id} ({action.label}) was listed as enabled and apply refused it: {result.reason}")


def served_deck_of(game: Any, seat: str, port: GamePort) -> Optional[str]:
    """The served deck whose list is the seat's (every card it owns), or None."""
    from src.ai.mtg.registry import _decks, deck_list

    mine = sorted(port.known_lists(game)[seat])
    return next((deck for deck in _decks() if sorted(deck_list(deck)) == mine), None)


class Bot:
    """``Bot(seat, difficulty, rng, deck=None)``: ``decide(game, decision, port) -> Action`` (module docstring).

    ``deck`` names the seat's served deck for its plan and mulligan rule; without it the bot finds it from the
    seat's own list at its first decision."""

    clock: Optional[Callable[[], float]] = None  # the table's: a plan then stops at its ceiling

    def __init__(self, seat: str, difficulty: str, rng: random.Random, deck: Optional[str] = None):
        if difficulty not in TIERS:
            raise ValueError(f"Magic's bot plays {list(TIERS)}, not {difficulty!r}")
        self.seat, self.difficulty, self.rng, self.deck = seat, difficulty, rng, deck
        self.planner: Optional[PlannerBot] = None
        self.evaluation: Optional[Evaluation] = None

    @property
    def record(self) -> list:
        return self.planner.record if self.planner is not None else []

    def _build(self, game: Any, port: GamePort) -> None:
        if self.deck is None:
            self.deck = served_deck_of(game, self.seat, port)
        self.evaluation = Evaluation(deck_plan(self.deck))
        self.score = self.evaluation.combat
        self.planner = PlannerBot(
            self.seat, self.evaluation, BUDGETS[self.difficulty], self.rng, threat=self.threat, prior=prior,
            solvers={"attack": self.attack, "block": self.block, "respond": self.respond,
                     "target": self.one_world, "choice": self.one_world},
            guard=lambda port: plans.SearchPort(port, self.seat, self.score), clock=self.clock)

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        if self.planner is None:
            self._build(game, port)
        if decision.kind == "mulligan":
            return plans.mulligan_action(game, decision, port, self.deck)
        if plans.in_bottom(game, decision):
            return plans.bottom_action(game, decision, port, self.deck)
        if decision.kind == "respond" and (plans.own_empty_stop(game, self.seat) or plans.own_on_top(game, self.seat)):
            return next(a for a in port.legal(game, decision) if a.id == "pass")
        return self.planner.decide(game, decision, port)

    # -- the threat ----------------------------------------------------------

    def threat(self, game: Any, seat: str) -> float:
        """What the opponent's best attack next turn and the burn in the world's hand take from ``seat``."""
        snapshot = combat.snapshot_of(game, seat)
        nxt = combat._next_turn(snapshot, (), combat.resolve(snapshot, (), ()))
        life = dict(nxt.life)[seat]
        loss = 0.0
        if any(u.seat == nxt.attacker and u.can_attack and u.power > 0 for u in nxt.units):
            plan = combat.plan_attack(nxt, self.score, work=THREAT_WORK)
            loss = min(THREAT_CAP, max(0.0, plan.value - plan.stay))
            life = dict(plan.outcome.life)[seat]
        burn = _burn(game, _other(game, seat))
        if burn:
            loss += self.score.life * (life_value(life) - life_value(max(life - burn, -10)))
        return min(THREAT_CAP, loss)

    # -- solvers -------------------------------------------------------------

    def attack(self, world: Any, decision: Decision, port: GamePort) -> Action:
        return plans.best_attack_action(world, decision.seat, self.score)

    def block(self, world: Any, decision: Decision, port: GamePort) -> Action:
        return plans.best_blocks_action(world, decision.seat, self.score)

    def respond(self, world: Any, decision: Decision, port: GamePort) -> Action:
        options = len(_enabled(getattr(port, "port", port), world, decision))
        worlds = max(1, min(RESPOND_WORLDS[self.difficulty], RESPOND_PLAYOUTS[self.difficulty] // max(1, options)))
        return self._solve(world, decision, port, worlds)

    def one_world(self, world: Any, decision: Decision, port: GamePort) -> Action:
        return self._solve(world, decision, port, 1)

    def _solve(self, world: Any, decision: Decision, port: GamePort, n_worlds: int) -> Action:
        """Each enabled option played out in ``n_worlds`` worlds and scored there (module docstring)."""
        real = getattr(port, "port", port)
        options = _enabled(real, world, decision)
        if len(options) == 1:
            return options[0]
        seat = decision.seat
        rng = random.Random(world.state._rng.getrandbits(64))
        worlds = [world] + [fork_for_seat(world, seat, real, random.Random(rng.getrandbits(64)))
                            for _ in range(n_worlds - 1)]
        end_step = self._their_end_step(world, seat)
        best, best_key = None, None
        molds = [(w, Mold(w)) for w in worlds]
        for index, option in enumerate(options):
            total = 0.0
            for w, mold in molds:
                child = mold.cast()
                _apply(real, child, option)
                self._play_out(real, child, seat, (w.state.turn_number, w.turn_manager.step))
                total += self._value(real, child, seat)
            mean = total / len(worlds)
            late = end_step and option.kind == "cast" and hint(_name(world, option.source)).get("timing") == "opp_end"
            key = (round(mean, 9), late, -index)
            if best_key is None or key > best_key:
                best, best_key = option, key
        return best

    def _their_end_step(self, game: Any, seat: str) -> bool:
        from src.engine.turn import Step

        return game.turn_manager.active_player != seat and game.turn_manager.step == Step.END_STEP

    def _value(self, port: GamePort, game: Any, seat: str) -> float:
        outcome = port.outcome(game)
        if outcome is not None:
            return 0.0 if outcome.winner is None else (combat.WIN if outcome.winner == seat else -combat.WIN)
        return self.evaluation(game, seat) - self.threat(game, seat)

    def _play_out(self, port: GamePort, game: Any, seat: str, when: tuple) -> None:
        """Both seats pass until the stack is empty and the step of ``when`` (turn, step) has ended; each choice
        on the way answered one ply deep. Stops at an attack, block or mulligan decision."""
        for _ in range(PLAYOUT_STEPS):
            d = port.decision(game)
            if d is None:
                return
            if d.kind in ("main", "respond"):
                if game.stack.is_empty() and (game.state.turn_number, game.turn_manager.step) != when:
                    return
                _apply(port, game, Action("pass", "Pass", "pass"))
            elif d.kind in ("choice", "target"):
                _apply(port, game, self._one_ply(port, game, d, seat))
            else:
                return

    def _one_ply(self, port: GamePort, game: Any, d: Decision, seat: str) -> Action:
        """The option best for the chooser by the evaluation after it alone (the seat's best, the other's worst);
        at a ``choice`` of more than ``ONE_PLY_OPTIONS`` options, the first option."""
        options = _enabled(port, game, d)
        if len(options) == 1 or (d.kind == "choice" and len(options) > ONE_PLY_OPTIONS):
            return options[0]
        sign = 1 if d.seat == seat else -1
        best, best_value = options[0], None
        mold = Mold(game)
        for option in options:
            child = mold.cast()
            _apply(port, child, option)
            value = sign * self.evaluation(child, seat)
            if best_value is None or value > best_value + 1e-9:
                best, best_value = option, value
        return best


def _name(game: Any, oid: Optional[str]) -> str:
    obj = game.state.objects.get(oid or "")
    return obj.name if obj is not None else ""


def prior(game: Any, seat: str, action: Action) -> float:
    """Children in this order: a land, an attack with creatures, a spell or ability, Pass, no attack."""
    if action.kind == "land":
        return 5
    if action.kind == "attack":
        return 4 if action.attackers else 1
    if action.id == "pass":
        return 2
    return 3
