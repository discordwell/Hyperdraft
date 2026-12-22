"""The search every bot shares: a plan for its own turn, and an answer at any other decision.

``plan_turn`` answers a ``main`` decision.

1. **Guesses.** It deals ``budget.worlds`` guesses at everything hidden from the seat (``fork_for_seat``) and never
   searches the true game. It searches the first guess and tries its best lines in the others.
2. **A win now.** Depth first, with a quarter of the copies: the first line that wins. It is played if it wins in every
   guess.
3. **The beam.** Move by move it follows the ``budget.beam`` best lines, a copy for each move of each line, until the
   copies are spent or every line has left the seat's hands. Lines that reach one position (``state_digest``) are one
   line: the one that turns something hidden up later is kept, so that what is certain is done first. A position is
   worth ``evaluate - threat``, or ``WIN`` when it is won.
4. **The second look.** The best ``budget.replay_lines`` lines are played in the other guesses. With ``reply`` copies
   to spend, the other seat then answers each of them in each guess with a small beam of its own, and what is left
   after that counts.
5. **The choice.** The best mean over the guesses; of equals the shorter line, so that a move that gains nothing is
   not made, and then the order of ``legal``. The line is played up to its first ``chance`` move, and then the seat
   plans again.

``choose`` answers every other decision: a ``solver`` where the game has one, else each option tried in each guess.

A position is pickled once however many moves are tried from it, the copies step 2 makes serve step 3, and the last
move tried from a position takes the position itself.

Nothing here reads a clock: at the table ``PlannerBot`` is given one, and ``deadline`` says when to stop. Nothing
orders by raw id or walks a set, so the same seed makes the same plan in any process. A ``WIN`` is 1e9 and not
infinity so that a mean over guesses stays a number: an evaluation must stay far below it.
"""
from __future__ import annotations

from dataclasses import dataclass, field, replace
from typing import Any, Callable, Mapping, Optional

from src.ai.core.budget import Budget
from src.ai.core.fork import Mold, state_digest, worlds_for_seat
from src.ai.core.port import Action, Decision, DecisionKind, GamePort
from src.ai.core.seeds import bot_rng

WIN = 1e9
SEARCH_SHARE = 0.7  # of the time a plan has: the rest is for its second look
REPLY_BEAM = 2

Evaluate = Callable[[Any, str], float]
Prior = Callable[[Any, str, Action], float]
Deadline = Callable[[float], bool]  # ``deadline(share)``: is that share of the time gone?
Solver = Callable[[Any, Decision, GamePort], Action]


class PortError(RuntimeError):
    """The port broke its contract: ``apply`` refused an action ``legal`` listed as enabled."""


@dataclass(frozen=True)
class Plan:
    """A chosen line, what of it to play now, and what the search spent finding it."""

    line: tuple[Action, ...]
    execute: tuple[Action, ...]
    score: float
    others: tuple[tuple[tuple[Action, ...], float], ...] = ()  # the next best lines it looked at, best first, each
    # ending somewhere else, scored as ``score`` is
    lethal: bool = False
    refused_lethal: Optional[tuple[Action, ...]] = None
    search_nodes: int = 0
    replay_copies: int = 0
    reply_nodes: int = 0
    worlds: int = 0
    merged: int = 0


@dataclass
class _Node:
    """A position in a guess: the seat's decision there (None once it has left the seat), its moves, its copies."""

    game: Any
    decision: Optional[Decision]
    moves: Optional[list[tuple[int, Action]]] = None  # enabled, in the order they are tried, with their place in legal
    mold: Optional[Mold] = None
    made: dict[str, "_Node"] = field(default_factory=dict)


@dataclass
class _Line:
    actions: tuple[Action, ...]
    key: tuple[int, ...]  # each action's place in ``legal`` order
    node: _Node
    score: float
    end: Any = None  # the digest of where it ends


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


def _enabled(port: GamePort, game: Any, d: Decision) -> list[Action]:
    enabled = [a for a in port.legal(game, d) if a.disabled_reason is None]
    if not enabled:
        raise PortError(f"{d.seat} has no enabled action at a {d.kind} decision")
    return enabled


class _Search:
    """One seat's looking around in the guesses dealt for it, and what it has spent."""

    def __init__(self, port: GamePort, seat: str, evaluate: Evaluate, threat: Optional[Evaluate] = None,
                 prior: Optional[Prior] = None, deadline: Optional[Deadline] = None):
        self.port, self.seat, self.evaluate, self.threat = port, seat, evaluate, threat
        self.prior, self.deadline = prior, deadline
        self.search_nodes = self.replay_copies = self.reply_nodes = self.worlds = self.merged = 0
        self._key = getattr(port, "key", None)

    def out_of_time(self, share: float = 1.0) -> bool:
        return self.deadline is not None and self.deadline(share)

    def deal(self, game: Any, n: int, rng: Any) -> list[_Node]:
        seeds = [rng.getrandbits(64) for _ in range(n)]
        dealt = []
        if not self.out_of_time():
            for world in worlds_for_seat(game, self.seat, self.port, map(bot_rng, seeds)):
                dealt.append(self.node(world))
                if self.out_of_time(SEARCH_SHARE / 2):
                    break
        self.worlds = len(dealt)
        return dealt

    def node(self, game: Any) -> _Node:
        d = self.port.decision(game)
        return _Node(game, d if d is not None and d.seat == self.seat else None)

    def moves(self, node: _Node) -> list[tuple[int, Action]]:
        if node.moves is None:
            node.moves = [(i, a) for i, a in enumerate(self.port.legal(node.game, node.decision))
                          if a.disabled_reason is None]
            if self.prior is not None:
                node.moves.sort(key=lambda move: -self.prior(node.game, self.seat, move[1]))
        return node.moves

    def child(self, node: _Node, action: Action, last: bool = False) -> _Node:
        """``node`` after ``action``, on a copy; on ``node``'s own game when ``last`` says nobody needs it again."""
        made = node.made.get(action.id)
        if made is not None:
            return made
        self.search_nodes += 1
        if last:
            game = node.game
        else:
            node.mold = node.mold or Mold(node.game)
            game = node.mold.cast()
        result = self.port.apply(game, action)
        if not result.ok:
            raise PortError(f"{action.id} ({action.label}) was listed as enabled and apply refused it: {result.reason}")
        return self.node(game)

    def score(self, game: Any) -> float:
        outcome = self.port.outcome(game)
        if outcome is not None:
            return 0.0 if outcome.winner is None else WIN if outcome.winner == self.seat else -WIN
        worth = self.evaluate(game, self.seat)
        return worth - self.threat(game, self.seat) if self.threat is not None else worth

    def lethal(self, root: _Node, cap: int) -> Optional[_Line]:
        """Depth first over the seat's decisions, at most ``cap`` copies: the first line that wins."""
        def follow(node: _Node, actions: tuple[Action, ...], key: tuple[int, ...]) -> Optional[_Line]:
            for index, action in self.moves(node):
                if self.search_nodes >= cap or self.out_of_time(SEARCH_SHARE / 2):
                    return None
                child = node.made[action.id] = self.child(node, action)
                line = _Line(actions + (action,), key + (index,), child, WIN)
                outcome = self.port.outcome(child.game)
                if outcome is not None:
                    if outcome.winner == self.seat:
                        return line
                elif child.decision is not None and (found := follow(child, line.actions, line.key)):
                    return found
            return None

        return follow(root, (), ())

    def beam(self, root: _Node, cap: int, width: int, share: float = SEARCH_SHARE) -> list[_Line]:
        """The lines the beam ended, and those still open when it stopped."""
        frontier = [_Line((), (), root, 0.0)]
        # Each position's one line, per order of chance actions: lines that take theirs in another order
        # reach one position here but may part in the other guesses, so they are kept apart for the second look.
        reached = {(self.digest(root), ()): frontier[0]}
        ended: list[_Line] = []
        while frontier:
            nxt: list[_Line] = []
            for n, line in enumerate(frontier):
                moves = self.moves(line.node)
                for place, (index, action) in enumerate(moves):
                    if self.search_nodes >= cap or self.out_of_time(share):
                        return ended + [kept for kept in frontier[n:] if kept.actions] + nxt
                    child = self.child(line.node, action, last=place == len(moves) - 1)
                    actions, key = line.actions + (action,), line.key + (index,)
                    end = self.digest(child)
                    reach = (end, tuple(a.id for a in actions if a.chance))
                    known = reached.get(reach)
                    if known is not None:
                        # A line of this depth is still unexpanded: the one taking its chance actions later
                        # replaces it. A shorter one's children already carry its actions.
                        self.merged += 1
                        if len(known.actions) == len(actions) and _chance_places(actions) > _chance_places(known.actions):
                            known.actions, known.key, known.node = actions, key, child
                        continue
                    new = reached[reach] = _Line(actions, key, child, self.score(child.game), end)
                    (nxt if child.decision is not None else ended).append(new)
            frontier = sorted(nxt, key=_rank)[:width]
        return ended

    def digest(self, node: _Node) -> Any:
        """What tells one position from another: the port's quick ``key(game)`` where it has one."""
        return state_digest(node.game, self.port.facts(node.game)) if self._key is None else self._key(node.game)

    def replay(self, guess: _Node, actions: tuple[Action, ...]) -> Any:
        """``guess`` after as much of ``actions`` as can be played there."""
        self.replay_copies += 1
        guess.mold = guess.mold or Mold(guess.game)
        node = self.node(guess.mold.cast())
        for action in actions:
            if node.decision is None:
                break
            match = next((a for a in self.port.legal(node.game, node.decision)
                          if a.id == action.id and a.disabled_reason is None), None)
            if match is None or not self.port.apply(node.game, match).ok:
                break
            node = self.node(node.game)
        return node.game

    def answered(self, game: Any, copies: int, evaluate: Evaluate) -> Any:
        """``game`` after the best turn a small beam finds for the other seat, by its own ``evaluate``."""
        d = self.port.decision(game)
        if d is None or d.seat == self.seat:
            return game
        other = _Search(self.port, d.seat, evaluate, None, self.prior, self.deadline)
        lines = other.beam(other.node(game), copies, REPLY_BEAM, share=1.0)
        self.reply_nodes += other.search_nodes
        return min(lines, key=_rank).node.game if lines else game

    def plan(self, line: tuple[Action, ...], score: float, **more: Any) -> Plan:
        return Plan(line, _until_chance(line), score, search_nodes=self.search_nodes, replay_copies=self.replay_copies,
                    reply_nodes=self.reply_nodes, worlds=self.worlds, merged=self.merged, **more)


def plan_turn(game: Any, seat: str, port: GamePort, evaluate: Evaluate, budget: Budget, rng: Any, *,
              threat: Optional[Evaluate] = None, prior: Optional[Prior] = None, reply: int = 0,
              foe: Optional[Evaluate] = None, deadline: Optional[Deadline] = None) -> Plan:
    """The seat's plan for its turn from here (see the module docstring)."""
    d = port.decision(game)
    if d is None or d.seat != seat:
        raise ValueError(f"plan_turn needs a decision of {seat}'s; the game gives {d}")
    s = _Search(port, seat, evaluate, threat, prior, deadline)
    enabled = _enabled(port, game, d)
    if len(enabled) == 1:
        return s.plan((enabled[0],), 0.0)
    guesses = s.deal(game, budget.worlds, rng)
    if not guesses:
        return s.plan((enabled[0],), 0.0)
    root, others = guesses[0], guesses[1:]
    if reply or others:
        root.mold = Mold(root.game)  # the beam uses its game up

    refused = None
    found = s.lethal(root, budget.search_nodes // 4)
    if found is not None:
        if all(s.score(s.replay(guess, found.actions)) == WIN for guess in others if not s.out_of_time()):
            return s.plan(found.actions, WIN, lethal=True)
        refused = found.actions

    lines = {line.actions: line for line in sorted(s.beam(root, budget.search_nodes, budget.beam), key=_rank)}
    if found is not None:
        lines.setdefault(refused, found)
    if not lines:
        return s.plan((s.moves(root)[0][1],), 0.0, refused_lethal=refused)
    finalists = list(lines.values())[:budget.replay_lines]
    if refused is not None and all(line.actions != refused for line in finalists):
        finalists.append(lines[refused])
    looked: dict[tuple[Action, ...], list[float]] = {}
    for guess in ([root] if reply else []) + others:
        if s.out_of_time():
            break
        # A guess counts for every finalist or for none, or a line could win by being looked at in a kind one.
        got = []
        for line in finalists:
            after = s.replay(guess, line.actions)
            got.append(s.score(s.answered(after, reply, foe or evaluate) if reply else after))
        for line, score in zip(finalists, got):
            looked.setdefault(line.actions, [] if reply else [line.score]).append(score)
    if not looked:
        looked = {line.actions: [line.score] for line in lines.values()}
    mean = {actions: sum(got) / len(got) for actions, got in looked.items()}
    best, *rest = sorted(mean, key=lambda actions: (-round(mean[actions], 9), len(actions), lines[actions].key))
    others, ends = [], {lines[best].end}
    for actions in rest:
        if lines[actions].end not in ends and len(others) < max(budget.replay_lines, 3):
            ends.add(lines[actions].end)
            others.append((actions, mean[actions]))
    return s.plan(best, mean[best], others=tuple(others), refused_lethal=refused)


def choose(game: Any, decision: Decision, port: GamePort, evaluate: Evaluate, budget: Budget, rng: Any, *,
           threat: Optional[Evaluate] = None, solver: Optional[Solver] = None,
           deadline: Optional[Deadline] = None) -> Action:
    """The seat's answer at a decision that is not its turn plan (see the module docstring)."""
    enabled = _enabled(port, game, decision)
    if len(enabled) == 1:
        return enabled[0]
    s = _Search(port, decision.seat, evaluate, threat, None, deadline)
    if solver is not None:
        guesses = s.deal(game, 1, rng)
        return solver(guesses[0].game, decision, port) if guesses else enabled[0]
    totals: list[list[float]] = [[] for _ in enabled]
    for guess in s.deal(game, budget.worlds, rng):
        for place, (scores, action) in enumerate(zip(totals, enabled)):
            if s.out_of_time():
                break
            scores.append(s.score(s.child(guess, action, last=place == len(enabled) - 1).game))
    scored = [(-sum(t) / len(t), i) for i, t in enumerate(totals) if t]
    return enabled[min(scored)[1]] if scored else enabled[0]


def _engine_turn(game: Any) -> int:
    return game.state.turn_number


class PlannerBot:
    """A bot that plans its turns with ``plan_turn`` and answers other decisions with ``choose``.

    The first plan of a turn gets the whole ``budget``. The plans after it, one for each thing turned up, share as
    much again, and none gets less than a quarter: a turn of many draws is not played blind at its end.

    ``record`` holds ``(turn, budget given, Plan)`` for each plan it made. ``clock``, a function giving seconds, is
    for the table: a plan then also stops at ``budget.wall_ceiling_s``, a later one at its share of it. ``guard`` wraps
    the port the bot thinks through, where a game keeps some moves from its search.
    """

    def __init__(self, seat: str, evaluate: Evaluate, budget: Budget, rng: Any, *,
                 threat: Optional[Evaluate] = None, prior: Optional[Prior] = None,
                 solvers: Optional[Mapping[DecisionKind, Solver]] = None, reply: int = 0,
                 foe: Optional[Evaluate] = None, guard: Optional[Callable[[GamePort], GamePort]] = None,
                 turn: Optional[Callable[[Any], int]] = None, clock: Optional[Callable[[], float]] = None):
        self.seat, self.evaluate, self.budget, self.rng = seat, evaluate, budget, rng
        self.threat, self.prior, self.reply, self.foe = threat, prior, reply, foe
        self.solvers, self.guard = dict(solvers or {}), guard
        self.turn = turn or _engine_turn
        self.clock = clock
        self.record: list[tuple[int, Budget, Plan]] = []
        self._turn: Optional[int] = None
        self._queue: list[Action] = []  # what the last plan said to play, not yet played
        self._spent = 0  # copies this turn's plans have made

    def plan(self, game: Any, port: GamePort, budget: Optional[Budget] = None) -> Plan:
        """The plan it would make for its seat now, with this budget. It leaves no trace in the bot."""
        rng = bot_rng(0)
        rng.setstate(self.rng.getstate())
        return self._plan(game, self.guard(port) if self.guard else port, budget or self._next_budget(), rng)

    def _plan(self, game: Any, port: GamePort, budget: Budget, rng: Any) -> Plan:
        return plan_turn(game, self.seat, port, self.evaluate, budget, rng, threat=self.threat, prior=self.prior,
                         reply=self.reply, foe=self.foe, deadline=self._deadline(budget))

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        port = self.guard(port) if self.guard else port
        now = self.turn(game)
        if now != self._turn:
            self._turn, self._queue, self._spent = now, [], 0
        if self._queue:
            queued = self._queue.pop(0)
            match = next((a for a in _enabled(port, game, decision) if a.id == queued.id), None)
            if match is not None:
                return match
            self._queue = []
        if decision.kind != "main":
            return choose(game, decision, port, self.evaluate, self.budget, self.rng, threat=self.threat,
                          solver=self.solvers.get(decision.kind), deadline=self._deadline(self.budget))
        budget = self._next_budget()
        plan = self._plan(game, port, budget, self.rng)
        self.record.append((now, budget, plan))
        self._spent += plan.search_nodes
        first = next((a for a in _enabled(port, game, decision) if a.id == plan.execute[0].id), None)
        if first is None:
            raise PortError(f"the planned {plan.execute[0].id} ({plan.execute[0].label}) is not enabled in the game")
        self._queue = list(plan.execute[1:])
        return first

    def _next_budget(self) -> Budget:
        b = self.budget
        if not self._spent:
            return b
        nodes = max(b.search_nodes // 4, min(b.search_nodes, 2 * b.search_nodes - self._spent), 1)
        return replace(b, search_nodes=nodes,
                       wall_ceiling_s=b.wall_ceiling_s * max(1 / 3, nodes / b.search_nodes))

    def _deadline(self, budget: Budget) -> Optional[Deadline]:
        if self.clock is None:
            return None
        clock, start, ceiling = self.clock, self.clock(), budget.wall_ceiling_s
        return lambda share: clock() - start >= ceiling * share
