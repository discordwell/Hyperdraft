"""The one search every new bot runs: a plan for the seat's turn, and a choice at any other decision (PLAN §1.4).

``plan_turn(game, seat, port, evaluate, budget, rng, *, threat, prior, deadline) -> Plan``
answers a ``main`` decision:

0. Worlds. If the seat has one enabled action, return it and deal no world.
   Otherwise draw ``budget.worlds`` seeds from ``rng`` and deal world k with
   ``fork_for_seat(game, seat, port, bot_rng(seed_k))``. World 1 is the
   search world. No copy of the true game is ever searched.
1. Lethal pass. A depth-first search in world 1 over the seat's decisions,
   children in prior order or else ``legal`` order, of at most
   ``budget.search_nodes // 4`` copies, that stops at the first child whose
   ``port.outcome`` names the seat as winner. That line is replayed in every
   other world. If it wins in all of them it is returned with ``lethal=True``
   and no beam runs; otherwise it is kept as ``refused_lethal``.
2. Beam in world 1, with the copies the lethal pass left. Depth by depth, each
   kept line is expanded in rank order and its children in prior or ``legal``
   order, one copy each. Lines that reach one position (``state_digest(child,
   port.facts(child))``) and take the same chance actions in the same order
   (by ``Action.id``) merge into one; lines whose chance actions differ in
   order may part in the other worlds, so both stay for the replays to tell
   apart. Of two lines of one depth that merge, the one
   that takes its chance actions later is kept: its first chance action later,
   on a tie its second, and so on, no chance action left counting as latest;
   on a full tie, the one reached first. A child that reaches the position of
   a shorter line is dropped, since that line's children carry its actions.
   Each merge, a child dropped or a line replaced, counts once in ``merged``,
   and the child cost its copy. A line ends when the game is over or the
   decision passes to another seat. A position scores ``WIN`` or ``-WIN`` by ``port.outcome`` (0
   for a draw), else ``evaluate - threat``. The best ``budget.beam`` open lines
   are kept at each depth. The beam stops when world 1 has used
   ``budget.search_nodes`` copies, lethal pass included, or no open line is
   left; the lines still open then are scored where they stand.
3. Replay. The best ``budget.replay_lines`` lines, ended or open (the refused
   lethal line aside, whose replays are done), are replayed in every other
   world: one ``fork_world`` of the world, then the actions in order. A replay
   stops at an action not among the enabled actions at that world's decision
   (matched by ``Action.id``), at an action ``apply`` refuses, or where the
   decision leaves the seat; it scores the position it reached, and each early
   stop counts in ``replays_ended_early``.
4. Score and choose. A line's score is its mean over world 1 and the worlds it
   was replayed in. Only replayed lines are candidates; with one world, the
   best line in world 1 is the choice. Ties go to the line whose actions come
   earlier in ``legal`` order, depth by depth. No ordering here compares raw
   ids or iterates a set: engine ids come from ``uuid4``.
5. Execute. ``Plan.execute`` is the line up to and including its first
   ``chance`` action, or the whole line if it has none.

Copies a plan makes, as ``Plan`` counts them: ``worlds`` deals;
``search_nodes`` copies in world 1, exactly ``budget.search_nodes`` whenever the
turn has that many children; ``replay_copies``, one per replayed line per other
world (``budget.replay_lines × (budget.worlds − 1)`` when that many lines
exist, plus ``budget.worlds − 1`` for a refused lethal line). Copies an
evaluation makes are its own and not counted.

``choose(game, decision, port, evaluate, budget, rng, *, threat, solver, deadline) -> Action``
answers every other kind: with one enabled option it returns it; with a
``solver`` it returns ``solver(world, decision, port)`` on one dealt world;
otherwise each enabled option costs one copy, an apply and a score in each of
``budget.worlds`` worlds, and the best mean wins (ties to the earlier option).

``PlannerBot(seat, evaluate, budget, rng, *, threat, prior, solvers, turn, clock)``
answers ``decide(game, decision, port)``, the call ``bench.play_port`` makes.
It queues a plan's ``execute`` and plans again when the queue is spent or no
longer fits; the plans of one turn share a cap of twice the plan's copies,
which a budget under Regular's search nodes never passes (see ``PlannerBot``).

The true game is read only through ``port.decision``, ``port.legal`` at the
seat's own decision, ``turn(game)`` and ``fork_for_seat``; the planner never
applies an action to it. ``deadline`` is a zero-argument function that turns
True once time is up, checked before each copy; only the server passes one,
and this module reads no clock. A ``WIN`` of 1e9 rather than infinity keeps a
mean over worlds a number when a line wins in one world and loses in another,
so an evaluation must stay far below it.
"""
from __future__ import annotations

import dataclasses
from dataclasses import dataclass
from typing import Any, Callable, Mapping, Optional

from src.ai.core.budget import Budget
REGULAR = Budget(96, 8, 4, 3, 1.0)
from src.ai.core.fork import fork_for_seat, fork_world, state_digest
from src.ai.core.port import Action, Decision, DecisionKind, GamePort
from src.ai.core.seeds import bot_rng

WIN = 1e9

Evaluate = Callable[[Any, str], float]
Prior = Callable[[Any, str, Action], float]
Deadline = Callable[[], bool]
Solver = Callable[[Any, Decision, GamePort], Action]


class PortError(RuntimeError):
    """The port broke its contract: ``apply`` refused an action ``legal`` listed as enabled."""


@dataclass(frozen=True)
class Plan:
    """A chosen line, what of it to play now, and what the search spent finding it."""

    line: tuple[Action, ...]
    execute: tuple[Action, ...]
    score: float
    lethal: bool
    refused_lethal: Optional[tuple[Action, ...]]
    search_nodes: int
    replay_copies: int
    worlds: int
    merged: int
    replays_ended_early: int


@dataclass
class _Line:
    actions: tuple[Action, ...]
    key: tuple[int, ...]  # each action's place in ``legal`` order: the tie-break
    node: Any
    score: float
    open: bool


def _rank(line: _Line) -> tuple[float, tuple[int, ...]]:
    return -line.score, line.key


def _chance_places(line: tuple[Action, ...]) -> tuple[int, ...]:
    """Where ``line`` takes its chance actions, then its length: of two lines of one length, the one whose
    tuple is greater takes its first chance action later (then its second, and so on; none left is latest)."""
    return tuple(i for i, action in enumerate(line) if action.chance) + (len(line),)


def _until_chance(line: tuple[Action, ...]) -> tuple[Action, ...]:
    for i, action in enumerate(line):
        if action.chance:
            return line[:i + 1]
    return line


def _no_threat(game: Any, seat: str) -> float:
    return 0.0


class _Search:
    """One plan's or choice's copies and counts, over the worlds it dealt for one seat."""

    def __init__(self, port: GamePort, seat: str, evaluate: Evaluate, threat: Optional[Evaluate],
                 prior: Optional[Prior], deadline: Optional[Deadline]):
        self.port, self.seat, self.evaluate = port, seat, evaluate
        self.threat = threat or _no_threat
        self.prior, self.deadline = prior, deadline
        self.search_nodes = self.replay_copies = self.worlds = self.merged = self.replays_ended_early = 0

    def out_of_time(self) -> bool:
        return self.deadline is not None and self.deadline()

    def deal(self, game: Any, n: int, rng: Any) -> list[Any]:
        seeds = [rng.getrandbits(64) for _ in range(n)]
        worlds = []
        for seed in seeds:
            if self.out_of_time():
                break
            worlds.append(fork_for_seat(game, self.seat, self.port, bot_rng(seed)))
        self.worlds = len(worlds)
        return worlds

    def own_decision(self, node: Any) -> Optional[Decision]:
        d = self.port.decision(node)
        return d if d is not None and d.seat == self.seat else None

    def options(self, node: Any, d: Decision) -> list[tuple[int, Action]]:
        """The enabled actions with their place in ``legal`` order, in prior order (stable), else in that order."""
        listed = [(i, a) for i, a in enumerate(self.port.legal(node, d)) if a.disabled_reason is None]
        if self.prior is not None:
            listed.sort(key=lambda item: -self.prior(node, self.seat, item[1]))
        return listed

    def child(self, node: Any, action: Action) -> Any:
        """One copy in the search world, with ``action`` applied."""
        self.search_nodes += 1
        child = fork_world(node)
        result = self.port.apply(child, action)
        if not result.ok:
            raise PortError(f"{action.id} ({action.label}) was listed as enabled and apply refused it: {result.reason}")
        return child

    def score(self, node: Any) -> float:
        outcome = self.port.outcome(node)
        if outcome is not None:
            return 0.0 if outcome.winner is None else WIN if outcome.winner == self.seat else -WIN
        return self.evaluate(node, self.seat) - self.threat(node, self.seat)

    def lethal(self, root: Any, cap: int) -> Optional[_Line]:
        """Depth first over the seat's decisions, at most ``cap`` copies: the first line that wins."""
        def dfs(node: Any, actions: tuple[Action, ...], key: tuple[int, ...]) -> Optional[_Line]:
            for index, action in self.options(node, self.own_decision(node)):
                if self.search_nodes >= cap or self.out_of_time():
                    return None
                child = self.child(node, action)
                line = _Line(actions + (action,), key + (index,), child, WIN, False)
                outcome = self.port.outcome(child)
                if outcome is not None:
                    if outcome.winner == self.seat:
                        return line
                    continue
                if self.own_decision(child) is not None and (found := dfs(child, line.actions, line.key)):
                    return found
            return None

        return dfs(root, (), ())

    def beam(self, root: Any, cap: int, width: int) -> list[_Line]:
        """The lines the beam ended, and those still open when it stopped."""
        frontier = [_Line((), (), root, 0.0, True)]
        # Each position's one line, per order of chance actions: lines that take theirs in another order
        # reach one position here but may part in the other worlds, so they are kept apart for the replays.
        reached = {(state_digest(root, self.port.facts(root)), ()): frontier[0]}
        ended: list[_Line] = []
        while frontier:
            nxt: list[_Line] = []
            for n, line in enumerate(frontier):
                for index, action in self.options(line.node, self.own_decision(line.node)):
                    if self.search_nodes >= cap or self.out_of_time():
                        return ended + [kept for kept in frontier[n:] if kept.actions] + nxt
                    child = self.child(line.node, action)
                    actions, key = line.actions + (action,), line.key + (index,)
                    reach = (state_digest(child, self.port.facts(child)), tuple(a.id for a in actions if a.chance))
                    known = reached.get(reach)
                    if known is not None:
                        # A line of this depth is still unexpanded: the one taking its chance actions later
                        # replaces it. A shorter one's children already carry its actions.
                        self.merged += 1
                        if len(known.actions) == len(actions) and _chance_places(actions) > _chance_places(known.actions):
                            known.actions, known.key, known.node, known.score = actions, key, child, self.score(child)
                        continue
                    is_open = self.port.outcome(child) is None and self.own_decision(child) is not None
                    new = reached[reach] = _Line(actions, key, child, self.score(child), is_open)
                    (nxt if is_open else ended).append(new)
            frontier = sorted(nxt, key=_rank)[:width]
        return ended

    def replay(self, world: Any, actions: tuple[Action, ...]) -> Optional[float]:
        """The score of ``actions`` played in ``world`` from one copy; None if time ran out first."""
        if self.out_of_time():
            return None
        self.replay_copies += 1
        node = fork_world(world)
        for action in actions:
            d = self.own_decision(node)
            match = None if d is None else next(
                (a for a in self.port.legal(node, d) if a.id == action.id and a.disabled_reason is None), None)
            if match is None or not self.port.apply(node, match).ok:
                self.replays_ended_early += 1
                break
        return self.score(node)

    def plan(self, line: tuple[Action, ...], score: float, *, lethal: bool = False,
             refused: Optional[tuple[Action, ...]] = None) -> Plan:
        return Plan(line, _until_chance(line), score, lethal, refused, self.search_nodes, self.replay_copies,
                    self.worlds, self.merged, self.replays_ended_early)


def _enabled(port: GamePort, game: Any, d: Decision) -> list[Action]:
    enabled = [a for a in port.legal(game, d) if a.disabled_reason is None]
    if not enabled:
        raise PortError(f"{d.seat} has no enabled action at a {d.kind} decision")
    return enabled


def plan_turn(game: Any, seat: str, port: GamePort, evaluate: Evaluate, budget: Budget, rng: Any, *,
              threat: Optional[Evaluate] = None, prior: Optional[Prior] = None,
              deadline: Optional[Deadline] = None) -> Plan:
    """The seat's plan for its turn from here (see the module docstring)."""
    d = port.decision(game)
    if d is None or d.seat != seat:
        raise ValueError(f"plan_turn needs a decision of {seat}'s; the game gives {d}")
    s = _Search(port, seat, evaluate, threat, prior, deadline)
    enabled = _enabled(port, game, d)
    if len(enabled) == 1:
        return s.plan((enabled[0],), 0.0)
    worlds = s.deal(game, budget.worlds, rng)
    if not worlds:
        return s.plan((enabled[0],), 0.0)
    root = worlds[0]

    scores: dict[tuple[Action, ...], list[float]] = {}
    keys: dict[tuple[Action, ...], tuple[int, ...]] = {}
    refused = None
    found = s.lethal(root, budget.search_nodes // 4)
    if found is not None:
        results = [s.replay(world, found.actions) for world in worlds[1:]]
        if all(r == WIN for r in results):
            return s.plan(found.actions, WIN, lethal=True)
        refused = found.actions
        scores[refused] = [WIN, *(r for r in results if r is not None)]
        keys[refused] = found.key

    ranked = sorted(s.beam(root, budget.search_nodes, budget.beam), key=_rank)
    for line in ranked:
        scores.setdefault(line.actions, [line.score])
        keys.setdefault(line.actions, line.key)
    for line in [line for line in ranked if line.actions != refused][:budget.replay_lines]:
        for world in worlds[1:]:
            result = s.replay(world, line.actions)
            if result is not None:
                scores[line.actions].append(result)

    candidates = [actions for actions, got in scores.items() if len(got) > 1] or list(scores)
    if not candidates:
        return s.plan((s.options(root, s.own_decision(root))[0][1],), 0.0, refused=refused)
    best = min(candidates, key=lambda actions: (-sum(scores[actions]) / len(scores[actions]), keys[actions]))
    return s.plan(best, sum(scores[best]) / len(scores[best]), refused=refused)


def choose(game: Any, decision: Decision, port: GamePort, evaluate: Evaluate, budget: Budget, rng: Any, *,
           threat: Optional[Evaluate] = None, solver: Optional[Solver] = None,
           deadline: Optional[Deadline] = None) -> Action:
    """The seat's answer at a decision that is not its turn plan (see the module docstring)."""
    enabled = _enabled(port, game, decision)
    if len(enabled) == 1:
        return enabled[0]
    s = _Search(port, decision.seat, evaluate, threat, None, deadline)
    if solver is not None:
        worlds = s.deal(game, 1, rng)
        return solver(worlds[0], decision, port) if worlds else enabled[0]
    totals: list[list[float]] = [[] for _ in enabled]
    for world in s.deal(game, budget.worlds, rng):
        for scores, action in zip(totals, enabled):
            if s.out_of_time():
                break
            scores.append(s.score(s.child(world, action)))
    scored = [(-sum(t) / len(t), i) for i, t in enumerate(totals) if t]
    return enabled[min(scored)[1]] if scored else enabled[0]


def _engine_turn(game: Any) -> int:
    return game.state.turn_number


def _copies(budget: Budget) -> int:
    """N(b): a whole plan's copies, the search world's and the replays'."""
    return budget.search_nodes + budget.replay_lines * (budget.worlds - 1)


class PlannerBot:
    """A port bot that plans its turns with ``plan_turn`` and answers other decisions with ``choose``.

    ``record`` holds ``(turn, budget given, Plan)`` for each plan it made. The
    plans of one turn share a cap of ``2 × N(budget)`` copies, N being a plan's
    search nodes plus its replays, counted as ``Plan`` counts them (deals and
    ``choose`` are not). The first plan gets the budget. A re-plan:

    - with the budget's search nodes at least ``REGULAR.search_nodes`` (PLAN
      §1.4 step 5): what is left of the cap once its replays are set aside,
      never fewer search nodes than Regular's and never more than the budget's
      own, so such a turn may pass the cap;
    - under them, inside the cap: its replays, a refused lethal line's
      included, are set aside first and its search nodes get the rest, up to
      the budget's own. When that is not one copy it replays fewer lines, then
      deals fewer worlds, down to one world and no replays. When even that
      leaves no copy, the cap is spent: the bot deals and copies nothing more
      that turn, and plays the rest of its last plan's line while each next
      action is enabled, then the first enabled action in ``legal`` order
      (the true game is never read through ``prior``).

    ``clock``, a zero-argument function giving seconds, is for the server only:
    each plan's and choice's deadline is then ``clock() - start >= budget.wall_ceiling_s``.
    """

    def __init__(self, seat: str, evaluate: Evaluate, budget: Budget, rng: Any, *,
                 threat: Optional[Evaluate] = None, prior: Optional[Prior] = None,
                 solvers: Optional[Mapping[DecisionKind, Solver]] = None,
                 turn: Optional[Callable[[Any], int]] = None, clock: Optional[Callable[[], float]] = None):
        self.seat, self.evaluate, self.budget, self.rng = seat, evaluate, budget, rng
        self.threat, self.prior = threat, prior
        self.solvers = dict(solvers or {})
        self.turn = turn or _engine_turn
        self.clock = clock
        self.record: list[tuple[int, Budget, Plan]] = []
        self._turn: Optional[int] = None
        self._queue: list[Action] = []  # the last plan's execute, not yet played
        self._rest: list[Action] = []  # its line after the execute
        self._plans = self._spent = 0  # this turn's

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        now = self.turn(game)
        if now != self._turn:
            self._turn, self._queue, self._rest, self._plans, self._spent = now, [], [], 0, 0
        enabled = _enabled(port, game, decision)
        if decision.kind == "main" and not self._queue and self._next_budget() is None:
            self._queue, self._rest = self._rest, []  # the cap is spent: play on along the last plan's line
        if self._queue:
            queued = self._queue.pop(0)
            match = next((a for a in enabled if a.id == queued.id), None)
            if match is not None:
                return match
            self._queue, self._rest = [], []
        if decision.kind != "main":
            return choose(game, decision, port, self.evaluate, self.budget, self.rng, threat=self.threat,
                          solver=self.solvers.get(decision.kind), deadline=self._deadline())
        budget = self._next_budget()
        if budget is None:
            return enabled[0]
        plan = plan_turn(game, self.seat, port, self.evaluate, budget, self.rng, threat=self.threat,
                         prior=self.prior, deadline=self._deadline())
        self.record.append((now, budget, plan))
        self._plans += 1
        self._spent += plan.search_nodes + plan.replay_copies
        first = next((a for a in enabled if a.id == plan.execute[0].id), None)
        if first is None:
            raise PortError(f"the planned {plan.execute[0].id} ({plan.execute[0].label}) is not enabled in the game")
        self._queue, self._rest = list(plan.execute[1:]), list(plan.line[len(plan.execute):])
        return first

    def _next_budget(self) -> Optional[Budget]:
        """The budget of this turn's next plan, or None once the turn's cap cannot pay one search copy."""
        b = self.budget
        if not self._plans:
            return b
        left = 2 * _copies(b) - self._spent
        if b.search_nodes >= REGULAR.search_nodes:
            search = left - b.replay_lines * (b.worlds - 1)
            return dataclasses.replace(b, search_nodes=min(b.search_nodes, max(search, REGULAR.search_nodes)))
        shapes = [(worlds, lines) for worlds in range(b.worlds, 1, -1) for lines in range(b.replay_lines, 0, -1)]
        for worlds, lines in [*shapes, (1, 0)]:
            search = left - (lines + 1) * (worlds - 1)  # + 1: a refused lethal line's replays
            if search >= 1:
                return dataclasses.replace(b, search_nodes=min(b.search_nodes, search), worlds=worlds,
                                           replay_lines=lines)
        return None

    def _deadline(self) -> Optional[Deadline]:
        if self.clock is None:
            return None
        clock, start, ceiling = self.clock, self.clock(), self.budget.wall_ceiling_s
        return lambda: clock() - start >= ceiling
