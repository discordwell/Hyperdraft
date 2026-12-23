"""Magic's bot. ``Bot(seat, difficulty, rng, deck=None)``, ``decide(game, decision, port) -> Action``.

It thinks in a world dealt from its own seat (``fork_for_seat``) that is played in a rush (``port.rush``): what it does
resolves, nobody answers, and it stops where it has a choice. Every position is judged by ``worth.value``.

- **A win first** (``_turn``, ``win.line``): when the attack kills them as things lie it goes to the attack; else a line of
  this turn that wins whatever they block with is looked for and played. When the best line it knows leaves it dead on
  their next turn, the same search looks for one after which it lives (``win.exposed``).
- **Its main phases** (``_turn``): a beam over sets of actions. At each step every sensible action (``_moves``: a land
  first, no counterspell or pump thrown away, the best few targets, the largest X) is played in a copy and judged; the
  best few go on. Doing nothing more is always one of the lines, so an action has to earn its place. The best line is
  then followed for as long as the game goes as it foresaw (``_shape``), and thought through again when it does not. What
  a line draws counts as an unseen card and is not played on; a line with a draw in it draws first, and thinks again.
- **Attacks and blocks**: ``combat.plan_attack`` and ``plan_blocks``, with the other's next attack in the balance.
- **What comes of it** (Hard; ``_foresee``, ``ahead``): its best few lines, and doing nothing more, are each played on
  through the whole of the other side's next turn, in a few deals of what it cannot see, by two light copies of this bot.
  Added to the search's own judgment, that chooses: so mana kept up, a land drawn in time or a life total in reach of
  their burn count for what comes of them.
- **On the other's turn, and in fights** (``_answer``): letting it happen against each answer, both played out and judged,
  and on Hard played on to its own next turn in the same way.
  A counterspell waits for their spell, a draw for their end step (or their attack, when it also strikes or blocks), a
  pump for the blocks.
- **Choices** (``_choose``): each selection played out and judged; a look at the top of the library by what the card is.

``Tier`` says how much of this each difficulty gets. A thinner search and a duller eye are all that make Regular easier:
it plays by the same rules and the same sums.
"""
from __future__ import annotations

import random
import re
from dataclasses import dataclass, replace
from itertools import combinations
from typing import Any, Callable, Iterable, Optional

from src.ai.core.fork import Mold, fork_for_seat
from src.ai.core.port import Action, Decision, GamePort
from src.ai.mtg import ahead, combat, opening, win
from src.ai.mtg import port as P
from src.ai.mtg import worth as W
from src.engine.mana import ManaCost
from src.engine.planeswalker import get_loyalty
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.steady import steady
from src.engine.turn import Phase, Step
from src.engine.types import CardType, ZoneType


@dataclass(frozen=True)
class Tier:
    nodes: int          # positions a turn's search looks at
    width: int          # lines it carries on
    depth: int          # actions in a line
    aims: int           # targets tried for each thing that has some
    picks: int          # selections tried for each choice
    attack: int         # the attack search's budget (``combat._Work``)
    far: bool           # whether it looks past this turn: their next attack, what a card goes on doing, an instant kept.
                        # One that does not still looks at their attack, and answers it, while it could die of it (``wary``)
    seconds: float      # one decision at most, when the table's clock runs
    wins: tuple         # (positions, actions) its search for a win this turn looks at, and as long as its lines may be
    worlds: int = 0     # the deals in which its best lines are played on through the other side's next turn (``ahead``)
    rivals: int = 4     # and how many lines that are, with doing nothing more


TIERS = {
    "hard": Tier(nodes=70, width=3, depth=7, aims=3, picks=14, attack=6000, far=True, seconds=4.0,
                 wins=(60, 6), worlds=3),
    "regular": Tier(nodes=8, width=1, depth=2, aims=1, picks=3, attack=800, far=False, seconds=2.0,
                    wins=(12, 2)),
}
# The two players of a line played on: each decision of theirs in a few thousandths of a second.
LIGHT = replace(TIERS["hard"], nodes=12, width=1, depth=4, aims=2, picks=1, attack=800, worlds=0)
CLOSE = 6.0             # what the search thinks a line may be worth less than its best and still be played on
WORTHWHILE = 0.15       # what one more action must add
PER_MANA = 1.2          # what a mana put to use this turn is worth
A_LOOK = 0.5            # seconds the search for a win may take, when the table's clock runs
ANSWER_FOR = 0.4        # what an answer must gain over letting it happen
SHELTER = 0.7           # what it is worth that a spell cannot be countered
_SHELTERS = "The next spell you cast this turn can't be countered"


@dataclass
class _Node:
    world: Any
    value: float
    line: tuple = ()        # ((shape before it, action), ...)
    done: tuple = ()        # what was done, in any order
    eye: Any = None
    drew: tuple = ()        # which steps of the line turned up a card
    way: tuple = ()         # its moves with the choices on the way, up to the first that turned something up
    blind: bool = False     # one of them did


class Bot:
    clock: Optional[Callable[[], float]] = None     # the table's: a search then stops at the tier's ``seconds``

    def __init__(self, seat: str, difficulty: str, rng: random.Random, deck: Optional[str] = None):
        self.seat, self.rng, self.deck, self.tier = seat, rng, deck, TIERS[difficulty]
        self.plan: list[tuple[Any, Action]] = []
        self.coming: tuple = ()     # creatures it means to play after this combat
        self.done_with: Any = None  # the position it last chose to leave as it is
        self.spent, self.nodes = 0, self.tier.nodes
        self.pressed = False
        self.wary = self.tier.far
        self.until: Optional[float] = None
        self.tried: Optional[list[_Node]] = None    # a list here is filled with every line its turns' searches look at

    # -- one decision --------------------------------------------------------

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        with W.sight(self.tier.far):
            return self._decide(game, decision, port)

    def _decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        self.spent, self.nodes, self.wary = 0, self.tier.nodes, self.tier.far or self._in_reach(game)
        self.until = None if self.clock is None else self.clock() + self.tier.seconds
        kind = decision.kind
        if kind == "mulligan":
            return opening.mulligan_action(game, decision, port, self._own_deck(game))
        if opening.in_bottom(game, decision):
            return opening.bottom_action(game, decision, port, self._own_deck(game))
        if kind == "main":
            return self._turn(game, port)
        if kind == "attack":
            return self._attack(game)
        if kind == "block":
            return self._block(game)
        if kind == "respond":
            return self._answer(game, port)
        return self._choose(game, decision, port)

    def _in_reach(self, game: Any) -> bool:
        """Whether everything the other side has on the table could kill it in one attack."""
        state = game.state
        theirs = [o for o in map(state.objects.get, state.zones["battlefield"].objects) if o.controller != self.seat and is_creature(o, state)]
        return sum(get_power(o, state) * (2 if has_ability(o, "double_strike", state) else 1) for o in theirs) >= state.players[self.seat].life

    def _late(self) -> bool:
        return self.until is not None and self.clock() > self.until

    def _spent_up(self) -> bool:
        return self.spent >= self.nodes or self._late()

    def _own_deck(self, game: Any) -> Optional[str]:
        if self.deck is None:
            from src.ai.mtg.registry import _decks, deck_list

            mine = P.PORT.known_lists(game)[self.seat]
            self.deck = next((deck for deck in _decks() if sorted(deck_list(deck)) == mine), "")
        return self.deck

    def _world(self, game: Any) -> Any:
        world = fork_for_seat(game, self.seat, P.PORT, random.Random(self.rng.getrandbits(64)))
        P.rush(world, self.seat)
        return world

    def _mold(self, world: Any) -> Any:
        return Mold(world)

    def _value(self, world: Any, eye: W.Eye) -> float:
        self.spent += 1
        return W.value(world, eye, score=self._score())

    # -- its own turn --------------------------------------------------------

    def _turn(self, game: Any, port: GamePort) -> Action:
        offered = {a.id: a for a in port.legal(game, Decision(self.seat, "main"))}
        if self.plan:
            shape, step = self.plan.pop(0)
            if shape in (None, _shape(game, self.seat)) and step.id in offered:
                return offered[step.id]
            self.plan = []
        now = _shape(game, self.seat)
        if now[1:] == self.done_with:
            return offered["pass"]
        self.coming = ()
        world, eye = self._world(game), W.Eye.of(game, self.seat)
        if win.short(world, self.seat)[0] <= 0:     # the attack wins as things lie
            self.done_with = now[1:]
            return offered["pass"]
        sure, best, looked = self._line(world, eye), None, []
        if not sure:
            best = self._search(world, eye, looked)
            if best.value < -W.WIN / 2 and self.tier.far:       # dead next turn, whatever it has thought of
                sure = self._line(world, eye, lacks=win.exposed, hope=lambda *_: win.FAR)[:-1]
        if sure and sure[0][1].id in offered:
            self.plan = sure[1:]
            return offered[sure[0][1].id]
        best = best or self._search(world, eye, looked)
        if self.tier.worlds:
            best = self._foresee(game, best, looked)
        steps = list(best.line)
        if not steps:
            self.done_with = now[1:]
            return offered["pass"]
        self.plan = [*steps[1:], (_shape(best.world, self.seat), _PASS)]
        first = next((i for i in best.drew if steps[i][1].id in offered), None)
        if first:   # what a draw turns up may change the rest
            steps, self.plan = [steps[first]], []
        if game.turn_manager.phase == Phase.PRECOMBAT_MAIN:
            now = [s for s in steps if not self._waits(game, best, s[1])]
            if not now:
                self.plan = []
                return offered["pass"]
            if len(now) < len(steps):
                steps, self.plan = now, [(None, _PASS)] if len(now) == 1 else []
        first = offered.get(steps[0][1].id, offered["pass"])
        shelter = self._shelter(game, offered, best, [step for _, step in steps]) if first.kind == "cast" and self.tier.far else None
        if shelter is not None:
            self.plan = [(None, first)]
            return shelter
        return first

    def _shelter(self, game: Any, offered: dict[str, Action], best: _Node, steps: list[Action]) -> Optional[Action]:
        """Mistrise Village's ability, before a spell the other side's deck could counter with the mana it has up, when the whole
        line is still paid and what the mana was kept for is worth no more."""
        state = game.state
        shelter = next((a for a in offered.values() if a.kind == "act" and _SHELTERS in state.objects[a.source].card_def.text), None)
        foe = P._other(game, self.seat)
        if (shelter is None or not state.zones[f"hand_{foe}"].objects or not game.mana_system.get_untapped_mana_sources(foe)
                or not any(W.note(name).when == "answer" for name in P.PORT.known_lists(game)[foe])):
            return None
        world, eye = self._world(game), W.Eye.of(game, self.seat)
        for step in (shelter, *steps):
            if not P.PORT.apply(world, step).ok:
                return None
            world, eye = self._settle(world, eye)
        return shelter if self._value(world, eye) > best.value - SHELTER else None

    def _line(self, world: Any, eye: W.Eye, **goal: Any) -> list[tuple[Any, Action]]:
        nodes, depth = self.tier.wins
        until = None if self.clock is None else min(self.until, self.clock() + A_LOOK)
        return win.line(world, eye, nodes, depth, lambda w, choice, e: self._selections(w, choice, e, self.tier.picks), _shape,
                        lambda: until is not None and self.clock() > until, **goal)

    def _waits(self, game: Any, best: _Node, step: Action) -> bool:
        """Whether this step of the line gives nothing to the attack that is coming: such a permanent waits for the second
        main phase, where it gives nothing away. The attack counts on it as a blocker to come (``coming``)."""
        if step.kind != "cast" or not _only_arrives(game, step):
            return False
        snapshot = W.grown(combat.snapshot_of(best.world, self.seat), best.world.state, True)
        if not W._planned(snapshot, 400, self._score()).attacks:
            return False
        self.coming += tuple(replace(u, can_attack=False, can_block=True) for u in snapshot.units if u.id == step.source)
        return True

    def _foresee(self, game: Any, best: _Node, looked: list[_Node]) -> _Node:
        """The best of the lines the search liked and of doing nothing more, once the other side's next turn is played as
        well: the same deals for each, as many as the time allows (``ahead``)."""
        nodes = {best.done: best}
        for node in sorted(looked, key=lambda n: -n.value):
            if len(nodes) >= self.tier.rivals or node.value < best.value - CLOSE:
                break
            nodes.setdefault(node.done, node)
        nodes.setdefault((), looked[0])
        if len(nodes) == 1:
            return best
        way = self._played_on(game, [(node.value, {"line": node.line, "draws": bool(node.drew)}) for node in nodes.values()])
        return best if way is None else list(nodes.values())[way]

    def _played_on(self, game: Any, ways: list[tuple[float, dict[str, Any]]]) -> Optional[int]:
        """Which of these ways (what the seat is worth after it at once, how ``ahead`` is told of it) leaves the best chance;
        None when there was no time to play them on."""
        total, played = [ahead.chance(value) for value, _ in ways], 0
        while played < self.tier.worlds and not self._late():
            mold = Mold(fork_for_seat(game, self.seat, P.PORT, random.Random(self.rng.getrandbits(64))))
            seed, here = self.rng.getrandbits(64), []
            for _, way in ways:
                players = {pid: _Light(pid, random.Random(seed), self._late) for pid in game.state.players}
                here.append(ahead.chance_after(mold.cast(), players, self.seat, self._late, **way))
                if self._late():
                    break
            else:       # a deal counts only when every way has been played in it
                total, played = [a + b for a, b in zip(total, here)], played + 1
        return max(range(len(ways)), key=total.__getitem__) if played else None

    def _search(self, world: Any, eye: W.Eye, looked: Optional[list[_Node]] = None) -> _Node:
        """The best line from here. ``looked`` is filled with doing nothing more and then every line it looks at."""
        root = best = _Node(world, self._value(world, eye), eye=eye)
        tried, looked = self.tried, [] if looked is None else looked
        looked.append(root)
        self.pressed = root.value < -W.WIN / 2      # it is dead next turn if it leaves things as they are
        front, seen = [root], {()}
        for _ in range(self.tier.depth):
            grown = []
            for node in front:
                with steady(node.world.state):      # the engine's list is the same in every copy, and dear
                    listed = node.world.priority_system.get_legal_actions(self.seat)
                    moves = self._moves(node.world, node.eye, listed)
                if not moves:
                    continue
                mold, shape = self._mold(node.world), _shape(node.world, self.seat)
                for action, same in moves:
                    done = tuple(sorted((*node.done, same)))
                    if done in seen or self._spent_up():
                        continue
                    seen.add(done)
                    child = mold.cast()
                    held = _hand(child, self.seat)
                    if not P.PORT.apply(child, action, listed).ok:
                        continue
                    at, picks = (len(node.line),), [action]
                    child, eye_now = self._settle(child, node.eye, picks)
                    drew = any(c not in eye_now.known for c in _hand(child, self.seat) if c not in held)
                    blind = drew or None in picks
                    way = node.way if node.blind else (*node.way, *([action] if drew else picks[:picks.index(None)] if blind else picks))
                    grown.append(_Node(child, self._value(child, eye_now), (*node.line, (shape, action)), done, eye_now,
                                       node.drew + at if drew else node.drew, way, node.blind or blind))
            if not grown:
                break
            if tried is not None:
                tried += grown
            looked += grown
            grown.sort(key=lambda n: -n.value)
            front = grown[:self.tier.width]
            if front[0].value > best.value + WORTHWHILE:
                best = front[0]
            if self._spent_up():
                break
        return best

    def _settle(self, world: Any, eye: W.Eye, picks: Optional[list] = None) -> tuple[Any, W.Eye]:
        """The seat's own choices on the way, each by a short look, until nothing waits. They go into ``picks``, and a None
        before one among cards that this world only guesses."""
        picks = [] if picks is None else picks
        for _ in range(20):
            d = P.PORT.decision(world)
            if d is None or d.kind not in ("choice", "target"):
                break
            choice = world.state.pending_choice
            if choice is None:
                break
            hidden = [i for i in _ids(choice) if i in world.state.objects and world.state.objects[i].zone == ZoneType.LIBRARY]
            if hidden:
                if choice.choice_type == "library_search":
                    eye = eye.finds(hidden)
                else:
                    eye = eye.looks_at(hidden)
                    picks.append(None)
            options = self._pays(world, choice) or self._selections(world, choice, eye, 3 if self.tier.width > 1 else 1)
            if len(options) == 1 or self._spent_up():
                P.PORT.apply(world, options[0])
                picks.append(options[0])
                continue
            mold, best = self._mold(world), None
            for option in options:
                if best is not None and self._late():
                    break
                child = mold.cast()
                if not P.PORT.apply(child, option).ok:
                    continue
                worth = W.value(child, eye, score=self._score()) if P.PORT.decision(child) is None or world.state.pending_choice is not None else 0.0
                self.spent += 1
                if best is None or worth > best[0] + 1e-6:
                    best = (worth, child, option)
            if best is None:
                P.PORT.apply(world, options[0])
            else:
                world = best[1]
            picks.append(options[0] if best is None else best[2])
        P.let_it_happen(world)
        return world, eye

    # -- what is worth trying ------------------------------------------------

    def _moves(self, world: Any, eye: W.Eye, listed: list) -> list[tuple[Action, Any]]:
        """(action, what it amounts to) for each thing worth trying in the seat's own main phase, likeliest first.
        ``listed``: all the engine lets it do."""
        d = P.PORT.decision(world)
        if d is None or d.seat != self.seat or d.kind != "main" or not world.stack.is_empty():
            return []
        state, seat = world.state, self.seat
        lands: dict[str, Action] = {}
        groups: dict[Any, list[Action]] = {}
        for a in P.priority_actions(world, seat, listed):
            obj = state.objects.get(a.source or "")
            if a.id == "pass" or a.disabled_reason or obj is None or (a.source not in eye.known and obj.zone != ZoneType.BATTLEFIELD):
                continue
            ability = P._decode(a.id)[2].get("ab", "")
            if a.kind == "land":
                lands.setdefault(obj.name, a)
                continue
            if ability.startswith("mana:") or self._keeps_for_later(world, a, obj):
                continue
            key = (a.kind, obj.name, ability, a.modes, _state_of(obj))
            groups.setdefault(key, []).append(a)
        moves = []
        if lands:
            order = sorted(lands.values(), key=lambda a: -self._land_rank(world, eye, state.objects[a.source]))
            moves = [(a, ("land", state.objects[a.source].name)) for a in order[:max(2, self.tier.aims)]]
            hand = [state.objects[o] for o in _hand(world, seat)]
            if not any(word in (o.card_def.text or "") for word in ("Landfall", "discard up to two cards, then draw")
                       for o in hand if o.card_def and CardType.LAND not in o.characteristics.types):
                return moves
        ranked = []
        for key, group in groups.items():
            source = group[0].source     # of several alike, the first
            top = max((a.x or 0) for a in group)
            variants = [a for a in group if a.source == source and (a.x or 0) == top and (top or a.x is None)]
            for a in self._aimed(world, variants)[:self.tier.aims]:
                ranked.append((a, (*key[:4], a.targets)))
        ranked.sort(key=lambda m: -W.mana_value(state.objects[m[0].source].characteristics.mana_cost))
        return moves + ranked

    def _keeps_for_later(self, world: Any, a: Action, obj: Any) -> bool:
        """Whether this is no time for it: a counterspell with nothing to counter, a pump before blocks, a draw that can
        wait for their end step (unless this turn still wants a land)."""
        when = W.note(obj.name).when
        if when == "answer":
            return obj.zone == ZoneType.HAND and world.stack.is_empty()
        if when == "fight":
            return a.kind == "act"
        if when == "late" and self.tier.far and obj.zone == ZoneType.HAND and not self.pressed:
            state = world.state
            lands = [o for o in state.zones["battlefield"].objects if state.objects[o].controller == self.seat
                     and CardType.LAND in state.objects[o].characteristics.types]
            holds = any(CardType.LAND in state.objects[o].characteristics.types for o in _hand(world, self.seat))
            return len(lands) >= 5 or holds or not world.priority_system._can_play_land(self.seat)
        return False

    def _land_rank(self, world: Any, eye: W.Eye, land: Any) -> float:
        """Which land first: the colours the deck lacks, then one that enters tapped while nothing needs the mana."""
        return self._brings(world, eye, W.colours_of(land)) + (0.05 if "enters tapped" in (land.card_def.text or "") else 0.0)

    def _brings(self, world: Any, eye: W.Eye, colours: Iterable[str]) -> float:
        """What a land of these colours adds: the more the deck asks for one and the fewer lands make it, the more."""
        makers: dict[str, int] = {}
        state = world.state
        for oid in state.zones["battlefield"].objects:
            obj = state.objects[oid]
            if obj.controller == self.seat:
                for colour in W.colours_of(obj, True):
                    makers[colour] = makers.get(colour, 0) + 1
        return sum(eye.colours.get(c, 0.0) / (1 + makers.get(c, 0)) for c in colours)

    def _aimed(self, world: Any, actions: list[Action]) -> list[Action]:
        """The variants of one action, the likeliest targets first."""
        if len(actions) <= 1:
            return actions
        state, seat = world.state, self.seat
        source = state.objects[actions[0].source]
        helps, reach = _intent(source)
        combat = world.combat_manager.combat_state
        coming = {a.attacker_id for a in combat.attackers if a.defending_player_id == seat} if world.turn_manager.phase == Phase.COMBAT else set()

        def rank(a: Action) -> float:
            total = 0.0
            for t in a.targets:
                if t in state.players:
                    kills = not helps and t != seat and reach >= state.players[t].life
                    total += 99.0 if kills else (4.0 if t == seat else -4.0) if helps else (1.0 if t != seat else -9.0)
                    continue
                obj = state.objects[t]
                worth = _thing(world, obj)
                own = obj.controller == seat if obj.zone == ZoneType.BATTLEFIELD else obj.owner == seat
                if helps and obj.zone != ZoneType.STACK:  # Three Steps Ahead copies its own and counters theirs
                    total += worth if own else -worth
                else:
                    total += -worth if own else (worth + (6.0 if reach and _dies_to(world, obj, reach) else 0.0)
                                                 + (get_power(obj, state) if t in coming else 0.0))
            return total

        return sorted(actions, key=lambda a: -rank(a))

    # -- fights --------------------------------------------------------------

    def _attack(self, game: Any) -> Action:
        snapshot = W.grown(combat.snapshot_of(game, self.seat), game.state, False)
        snapshot = replace(snapshot, units=snapshot.units + tuple(u for u in self.coming if u.id not in snapshot.by_id))
        plan = combat.plan_attack(snapshot, self._score(), self.tier.attack)
        attacks = plan.attacks
        if plan.value < W.WIN / 2:
            missing, everybody = win.short(game, self.seat)
            attacks = everybody if missing <= 0 else attacks
        label = ", ".join(f"{P._name(game, a)} → {P._name(game, t)}" for a, t in attacks) or "No attack"
        return Action("attack:" + ",".join(f"{a}>{t}" for a, t in attacks), label, "attack",
                      attackers=tuple(a for a, _ in attacks), targets=tuple(t for _, t in attacks))

    def _block(self, game: Any) -> Action:
        attacker = P._other(game, self.seat)
        attacks = tuple((a.attacker_id, a.defending_player_id) for a in game.combat_manager.combat_state.attackers)
        blocks = combat.plan_blocks(combat.snapshot_of(game, attacker), attacks, self._score()).blocks
        label = ", ".join(f"{P._name(game, b)} blocks {P._name(game, a)}" for b, a in blocks) or "No blocks"
        return Action("block:" + ",".join(f"{b}>{a}" for b, a in blocks), label, "block", blocks=tuple(blocks))

    def _score(self) -> Any:
        return W.SCORE if self.tier.far else W.NEAR if self.wary else W.BLIND

    # -- answers -------------------------------------------------------------

    def _answer(self, game: Any, port: GamePort) -> Action:
        """Letting it happen, or the answer that leaves the seat best off."""
        moment = self._moment(game)
        legal = port.legal(game, Decision(self.seat, "respond"))
        passing = next(a for a in legal if a.id == "pass")
        if moment is None or not (self.wary or moment == "theirs"):
            return passing
        state = game.state
        groups: dict[Any, list[Action]] = {}
        for a in legal:
            obj = state.objects.get(a.source or "")
            if a.id == "pass" or a.disabled_reason or obj is None:
                continue
            ability = P._decode(a.id)[2].get("ab", "")
            if ability.startswith("mana:") or not self._timely(moment, a, obj):
                continue
            groups.setdefault((a.kind, obj.name, ability, a.modes), []).append(a)
        if not groups:
            return passing
        world, eye = self._world(game), W.Eye.of(game, self.seat)
        mold, tried, listed = self._mold(world), [], world.priority_system.get_legal_actions(self.seat)
        for group in groups.values():
            top = max((a.x or 0) for a in group)
            source = group[0].source
            tried += self._aimed(world, [a for a in group if a.source == source and (a.x or 0) == top])[:self.tier.aims]
        world = mold.cast()
        P.let_it_happen(world)
        world, seen = self._settle(world, eye)
        base, best = self._value(world, seen), passing
        margin, weighed = ANSWER_FOR, [(base, passing)]
        for a in tried:
            if self._late():
                break
            child = mold.cast()
            if not P.PORT.apply(child, a, listed).ok:
                continue
            child, seen = self._settle(child, eye)
            value = self._value(child, seen)
            if self.tried is not None:
                self.tried.append(_Node(child, value, way=(a,)))
            weighed.append((value, a))
            if value > base + margin:
                base, best, margin = value, a, 1e-6
        return self._foresee_answers(game, best, weighed) if self.tier.worlds else best

    def _foresee_answers(self, game: Any, best: Action, weighed: list[tuple[float, Action]]) -> Action:
        """The best of letting it happen (the first) and of the likeliest answers, once the turn is played on."""
        top = max(value for value, _ in weighed)
        rivals = sorted(weighed[1:], key=lambda w: -w[0])[:self.tier.rivals - 1]
        ways = [weighed[0], *(w for w in rivals if w[0] >= top - CLOSE)]
        way = self._played_on(game, [(value, {"answer": a}) for value, a in ways]) if len(ways) > 1 else None
        return best if way is None else ways[way][1]

    def _moment(self, game: Any) -> Optional[str]:
        """What kind of moment this is: ``theirs`` (their spell or ability is next), ``attacked``, ``blocked``, ``end``
        (their end step), or None when there is nothing to answer."""
        tm = game.turn_manager
        own = tm.active_player == self.seat
        if not game.stack.is_empty():
            return "theirs" if P.stops.controller_of(game.stack.top()) != self.seat else None
        if tm.step == Step.DECLARE_BLOCKERS and game.combat_manager.combat_state.attackers:
            return "blocked"
        if own:
            return None
        if tm.step == Step.DECLARE_ATTACKERS and game.combat_manager.combat_state.attackers:
            return "attacked"
        return "end" if tm.step == Step.END_STEP else None

    @staticmethod
    def _timely(moment: str, a: Action, obj: Any) -> bool:
        when = W.note(obj.name).when
        if moment == "theirs":
            return when == "answer"
        if moment == "end":
            return when != "fight"
        if moment == "blocked" and CardType.LAND in obj.characteristics.types:
            return False        # a land that becomes a creature now is in nobody's way
        # A late card that strikes at something or can block meets an attack as well as their end step.
        return when != "answer" and (when != "late" or bool(a.targets) or CardType.CREATURE in obj.characteristics.types)

    # -- choices -------------------------------------------------------------

    def _choose(self, game: Any, decision: Decision, port: GamePort) -> Action:
        choice = game.state.pending_choice
        if self.plan and self.plan[0][1].kind == "choose":      # on the way to a win it has found
            shape, step = self.plan.pop(0)
            if shape == _shape(game, self.seat) and choice.validate_selection(P.selection(step.id))[0]:
                return next((a for a in port.legal(game, decision) if a.id == step.id), step)
            self.plan = []
        eye = W.Eye.of(game, self.seat)
        options = self._selections(game, choice, eye, self.tier.picks)
        if len(options) > 1:
            world = self._world(game)
            mold, best = self._mold(world), None
            for option in options:
                if best is not None and self._late():      # the likeliest came first
                    break
                child = mold.cast()
                if not P.PORT.apply(child, option).ok:
                    continue
                child, seen = self._settle(child, eye)
                self.nodes = self.spent + max(4, self.tier.nodes // len(options))
                value = self._search(child, seen).value     # with what it lets the seat do this turn
                if best is None or value > best[0] + 1e-6:
                    best = (value, option)
            if best is not None:
                options = [best[1]]
        return next((a for a in port.legal(game, decision) if a.id == options[0].id), options[0])

    def _pays(self, world: Any, choice: Any) -> list[Action]:
        """Life for a land that comes in untapped: worth it when its mana is used this turn. Nothing for another choice."""
        land, life = world.state.objects.get(choice.source_id), world.state.players[self.seat].life
        if choice.choice_type != "shockland" or land is None or CardType.LAND not in land.characteristics.types:
            return []
        now = self._usable(world)
        land.state.tapped = True
        gain = now - self._usable(world)
        land.state.tapped = False
        return [Action(P.chosen([PER_MANA * gain > W.life_value(life) - W.life_value(life - 2)]), "", "choose")]

    def _usable(self, world: Any) -> int:
        """The most mana the hand can put to use now."""
        state, system = world.state, world.mana_system
        sums = {0}
        for oid in _hand(world, self.seat):
            obj = state.objects[oid]
            cost = ManaCost.parse(obj.characteristics.mana_cost or "")
            if CardType.LAND not in obj.characteristics.types and system.can_cast(self.seat, cost, for_card=obj):
                sums |= {n + cost.mana_value for n in sums}
        have = sum(source.most for source in system.get_untapped_mana_sources(self.seat))
        return max(n for n in sums if n <= have)

    def _selections(self, game: Any, choice: Any, eye: W.Eye, most: int) -> list[Action]:
        """The selections worth trying, the likeliest first."""
        state = game.state
        ids = [P.option_id(o) for o in choice.options or []]
        rank = {repr(i): self._wish(game, choice, i, eye) for i in ids}
        ordered = sorted(ids, key=lambda i: -rank[repr(i)])
        fewest, limit = max(0, choice.min_choices), min(choice.max_choices, len(ids))
        out: list[list] = []
        if choice.choice_type in ("scry", "surveil"):
            out = [[i for i in ids if rank[repr(i)] > 0]]
        elif limit <= 1:
            out = [[i] for i in ordered[:most]]
            if fewest == 0:
                out.insert(1 if out and rank[repr(ordered[0])] > 0 else 0, [])
        else:
            good = [i for i in ordered if rank[repr(i)] > 0]
            for n in dict.fromkeys((min(limit, max(fewest, len(good))), limit, fewest, max(fewest, min(1, limit)))):
                out.append(ordered[:n])
            if fewest == limit and len(ids) <= 8:
                out += [list(c) for c in combinations(ordered, limit)][:most]
        actions, seen = [], set()
        for pick in out:
            pick = [i for i in ids if i in pick]     # in the order they were offered
            action = Action(P.chosen(pick), "", "choose")
            if action.id not in seen and choice.validate_selection(pick)[0]:
                seen.add(action.id)
                actions.append(action)
        return actions[:most] or [Action(P.chosen(game.priority_system._auto_choice_fallback(choice)), "", "choose")]

    def _wish(self, game: Any, choice: Any, option: Any, eye: W.Eye) -> float:
        """How much the seat would like this option, at a glance: above 0 it wants it."""
        state, seat = game.state, self.seat
        kind = choice.choice_type
        obj = state.objects.get(option) if isinstance(option, str) else None
        if obj is None:
            if option in state.players:
                return 1.0 if option != seat else -1.0
            if isinstance(option, bool):    # not looked up beside the numbers other choices offer: 1 == True
                return float(option)
            named = next((o.get("text") for o in choice.options if isinstance(o, dict) and P.option_id(o) == option), None)
            if named in W.BASIC:    # a land becomes this type
                return self._brings(game, eye, W.BASIC[named])
            return {"yes": 1.0, "pay": 1.0, "no": 0.0, "decline": 0.0}.get(option, 0.5)
        worth = self._card(game, obj)
        if kind in ("scry", "surveil"):
            return 1.5 - worth          # picked: put away
        if obj.zone == ZoneType.BATTLEFIELD:
            worth = _thing(game, obj)
            return worth if obj.controller != seat else -worth if kind in ("sacrifice", "discard") else 0.3 * worth
        if obj.zone == ZoneType.GRAVEYARD and any(i in state.objects and state.objects[i].owner != seat for i in _ids(choice)):
            return worth if obj.owner != seat else -worth       # either graveyard: it is to be exiled
        if obj.zone == ZoneType.HAND and obj.owner == seat and kind not in ("hand_to_battlefield", "cast"):
            return -worth
        return worth

    def _card(self, game: Any, obj: Any) -> float:
        """A card for the seat's hand now: a land is worth more the fewer it has."""
        if CardType.LAND not in obj.characteristics.types:
            return W.in_hand(obj)
        state = game.state
        lands = sum(1 for o in state.zones["battlefield"].objects if state.objects[o].controller == self.seat
                    and CardType.LAND in state.objects[o].characteristics.types)
        held = sum(1 for o in _hand(game, self.seat) if CardType.LAND in state.objects[o].characteristics.types and o != obj.id)
        return W.land_in_hand(lands, held)


class _Light(Bot):
    """The bot as a player of a line played on (``ahead``). It is in a dealt world already, so it looks at that one and
    deals no other; it does all it means to do before its attack; and it is out of time when the bot that asks is."""

    def __init__(self, seat: str, rng: random.Random, late: Callable[[], bool]):
        super().__init__(seat, "hard", rng)
        self.tier, self._late, self.over = LIGHT, late, 0

    def _turn(self, game: Any, port: GamePort) -> Action:
        turn = game.state.turn_number
        if self.plan:
            shape, step = self.plan.pop(0)
            if shape in (None, _shape(game, self.seat)):
                return step
            self.plan, self.over = [], 0
        if self.over == turn or win.short(game, self.seat)[0] <= 0:     # the attack wins as things lie
            return _PASS
        best = self._search(game, W.Eye.of(game, self.seat))
        steps = best.line[:best.drew[0] + 1] if best.drew else best.line    # what a draw turns up may change the rest
        if not best.drew:
            self.over = turn
        self.plan = list(steps[1:])
        return steps[0][1] if steps else _PASS

    def prospect(self, world: Any) -> float:
        """What the best it can do from here comes to."""
        P.rush(world, self.seat)
        self.spent, self.nodes = 0, self.tier.nodes
        return self._search(world, W.Eye.of(world, self.seat)).value

    def _world(self, game: Any) -> Any:
        return game

    def _mold(self, world: Any) -> Any:
        return _Rushed(world, self.seat)


class _Rushed(Mold):
    """Copies that are played in a rush, whatever the world is."""

    __slots__ = ()

    def __init__(self, world: Any, seat: str):
        super().__init__(world)
        cast = self.cast

        def rushed() -> Any:
            copy = cast()
            P.rush(copy, seat)
            return copy

        self.cast = rushed


def _only_arrives(game: Any, a: Action) -> bool:
    """A permanent card whose arrival does nothing to anybody: no haste, nothing said about entering or about others."""
    obj = game.state.objects[a.source]
    if not obj.characteristics.types & {CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT} or a.targets:
        return False
    text = (obj.card_def.text or "").lower() if obj.card_def else ""
    return not re.search(r"\bhaste\b|\benters\b|creatures you control|beginning of combat|whenever you attack", text)


_PASS = win.PASS
_HELP = re.compile(r"[Tt]arget (?:creature|land|artifact|permanent)[^.]{0,30} you control|\+\d+/\+\d+|\+1/\+1 counter|[Tt]arget player draws"
                   r"|counters? on target creature|[Uu]ntap (?:another )?target|[Tt]arget creature[^.]{0,30} can't be blocked")
_HARM = re.compile(r"(?:[Dd]estroy|[Ee]xile) (?:up to one )?(?:other )?target")  # whatever else the card gives (Get Lost's Maps)
_DAMAGE = re.compile(r"deals (\d+) damage|gets? -\d+/-(\d+)")


def _intent(source: Any) -> tuple[bool, int]:
    """Whether a card means its target well, and the damage it can deal."""
    text = source.card_def.text or "" if source.card_def else ""
    reach = [int(a or b) for a, b in _DAMAGE.findall(text)]
    return bool(_HELP.search(text)) and not reach and not _HARM.search(text), max(reach, default=0)


def _dies_to(world: Any, obj: Any, damage: int) -> bool:
    return is_creature(obj, world.state) and get_toughness(obj, world.state) - obj.state.damage <= damage


def _thing(game: Any, obj: Any) -> float:
    """What a card is worth where it lies."""
    state = game.state
    if obj.zone == ZoneType.STACK:
        return W.in_hand(obj)
    if obj.zone != ZoneType.BATTLEFIELD:
        return W.in_hand(obj) if CardType.LAND not in obj.characteristics.types else 0.5
    if is_creature(obj, state):
        keywords = frozenset(k for k in W.KEYWORD_VALUE if has_ability(obj, k, state))
        return W.creature(obj, get_power(obj, state), get_toughness(obj, state), keywords, state, obj.id in W.lands_animated(state))
    if CardType.LAND in obj.characteristics.types:
        return 1.5 + 0.5 * len(W.colours_of(obj, True))
    if CardType.PLANESWALKER in obj.characteristics.types:
        return W.WALKER + get_loyalty(obj) + (W.note(obj.name).stays or 0.0)
    return W.in_play(obj)


def _hand(game: Any, seat: str) -> list[str]:
    return list(game.state.zones[f"hand_{seat}"].objects)


def _ids(choice: Any) -> Iterable[str]:
    return [i for i in map(P.option_id, choice.options or []) if isinstance(i, str)]


def _state_of(obj: Any) -> tuple:
    return (obj.zone.name, bool(obj.state.tapped), tuple(sorted(obj.state.counters.items())))


def _shape(game: Any, seat: str) -> tuple:
    """What a line foresaw, near enough: the seat's cards, everything in play and how it lies, and both lives."""
    state = game.state
    table = sorted((obj.controller, obj.name, bool(obj.state.tapped), sorted(obj.state.counters.items()))
                   for obj in map(state.objects.get, state.zones["battlefield"].objects))
    return (game.turn_manager.phase, state.turn_number, sorted(state.objects[o].name for o in _hand(game, seat)), table,
            tuple(p.life for p in state.players.values()), len(state.zones[f"hand_{P._other(game, seat)}"].objects))
