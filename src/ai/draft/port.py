"""The drafted match at the table: the core (``src/engine/draft_core.py``) behind the bots' port and the person's.

``DraftGame`` holds one match. Its moves are the core's own tuples, written as JSON for their ids. A bot answers whole
questions: an attack is one move. The person (``HandPort``) puts attackers and blockers forward one at a time and then
confirms, from the first main phase or in the window where an instant may still be cast; the kinds of move are those of
``src/ai/mtg/hand.py``, so one screen draws both games:

    keep, mulligan | land, cast, act, mana | send, home, send_all, attack, combat, end | guard, unguard, block
    pass | choose, first | hold

A card of the hand that is no move is listed too, refused, with the reason (``why.py``).

A person is asked where an answer now is better than one later, and what needs none happens (``go_on``, ``stops.py``).
In a copy that was dealt again for somebody's eyes (``redeal``) the other side does not answer, so a preview shows what
the move does if it is let happen."""
from __future__ import annotations

import json
import random
import re
from dataclasses import dataclass, field, replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.draft import stops, why
from src.ai.draft.words import Words, listed
from src.engine import draft_core as D

SEATS = D.PLAYERS
SEAT_INDEX = {name: i for i, name in enumerate(SEATS)}
KIND = {"main": "main", "respond": "respond", "attack": "attack", "block": "block", "target": "target",
        "choice": "choice", "mulligan": "mulligan"}
CAUSE = {"life": "life ran out", "empty library": "library ran out"}      # whose, the reader says


@dataclass(frozen=True)
class Meant:
    """"Attack" or "End turn", pressed in ``turn``, before a creature of one's own asked something at the beginning of combat.
    ``able``: who could attack then."""

    what: str
    turn: int
    able: frozenset[str] = frozenset()


@dataclass
class DraftGame:
    """One match. ``people`` are the seats (0, 1) that place attackers and blockers by hand, ``placed`` what whoever is
    asked has laid out."""

    g: D.Game
    people: tuple[int, ...] = ()
    placed: list[tuple[str, str]] = field(default_factory=list)
    casts: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    told: dict[str, list] = field(default_factory=dict)     # what happened inside the last move, by reader (the table's)
    _core_world_seat: Optional[str] = None      # ``core/fork.py``: the seat this copy was dealt again for
    waved: tuple = ()       # the attack a person last let through (``stops.scene``)
    struck: Any = None      # in a look ahead: the blows that fell in it (the table's, ``_draft_board.Struck``)
    meant: Optional["Meant"] = None     # what a person pressed, while a question on the way to it waits

    def copied(self) -> "DraftGame":
        """A whole copy, as ``src.ai.core.fork`` takes it."""
        return DraftGame(D.clone(self.g), self.people, self.placed[:], [dict(c) for c in self.casts],
                         {reader: list(told) for reader, told in self.told.items()}, self._core_world_seat, self.waved, self.struck, self.meant)


def still_placed(game: DraftGame) -> list[tuple[str, str]]:
    """What is ``placed`` and can still be there: a creature sent to attack may have left the table since."""
    g = game.g
    if g.att:
        pairs = set(D.block_pairs(g))
        return [p for p in game.placed if tuple(p) in pairs]
    able = set(D.can_attack(g, g.active))
    return [p for p in game.placed if p[0] in able]


def go_on(game: DraftGame, move: tuple) -> None:
    """``move`` is made, and what needs no answer from a person (``stops``) happens."""
    g = game.g
    if move == D.PASS and g.ask.window in ("attack", "blocks") and g.ask.seat in game.people:
        game.waved = stops.scene(g)
    D.apply(g, move)
    while (a := g.ask) is not None and a.kind == "respond" and a.seat in game.people and not stops.asks(g, game.waved):
        D.apply(g, D.PASS)


def stand(game: DraftGame) -> None:
    """What is laid out and can still be there, and in the attack whoever has no choice."""
    g = game.g
    game.placed = still_placed(game) if g.ask is not None else []
    if g.ask is not None and g.ask.kind == "attack":
        there = {p[0] for p in game.placed}
        game.placed += [(i, SEATS[1 - g.active]) for i in D.must_attack(g) if i not in there]


def attack(game: DraftGame, able: Optional[frozenset[str]]) -> Optional[str]:
    """The attack as it is placed: declared, or why it cannot be. ``able``: who could attack when it was pressed, in the main
    phase. A question of one's own on the way is answered first (``carry_on``); where something else came between, the
    attack stands there to be looked at again."""
    g = game.g
    a, group = g.ask, tuple(i for i, _ in game.placed)
    if able is not None:
        if a is not None and a.seat == g.active and a.kind in ("target", "choice"):
            game.meant = Meant("attack", g.turn, able)
        now, must = D.can_attack(g, g.active), D.must_attack(g)
        came = tuple(i for i in now if i not in able)       # who came just now and has to attack goes along
        if a is None or a.kind != "attack" or not able <= set(now) or any(i not in must for i in came):
            stand(game)
            return None
        group += tuple(i for i in came if i not in group)
    refused = D.check_attack(g, group)
    if refused:
        return refused
    game.placed = []
    go_on(game, ("attack", group))
    return None


def end_turn(game: DraftGame) -> None:
    """On to the other side's turn, as far as nobody has to attack; a question on the way is answered first."""
    g, me, turn = game.g, game.g.active, game.g.turn
    game.placed = []
    for _ in range(4):
        a = g.ask
        if a is None or a.seat != me or g.turn != turn:
            return
        if a.kind == "attack" and not D.must_attack(g):
            go_on(game, ("attack", ()))
        elif a.kind == "main":
            go_on(game, D.PASS)
        else:
            if a.kind == "attack":
                stand(game)
            elif a.kind in ("target", "choice"):
                game.meant = Meant("end", turn)
            return


def carry_on(game: DraftGame, move: tuple) -> None:
    """The question on the way to what a person had pressed is answered, so that is done: they need not say it twice. Not once
    somebody did anything else in between."""
    g, meant = game.g, game.meant
    if move[0] not in ("pick", "pass") or g.ask is None or g.turn != meant.turn:
        game.meant = None
    elif g.ask.seat == g.active and g.ask.kind in ("main", "attack"):
        game.meant = None
        if meant.what == "attack":
            attack(game, meant.able)
        elif g.quiet is None:       # a look ahead stays in the turn: it shows what the answer does
            end_turn(game)


def on_table(g: D.Game, ref: str) -> str:
    """What stands on the table for ``ref``: a spell on its way lies there as its card."""
    return next((it.src for it in g.stack if it.id == ref and it.kind == "spell"), ref)


def write(move: tuple) -> str:
    return json.dumps(move, separators=(",", ":"))


def read(text: str) -> tuple:
    def tupled(v: Any) -> Any:
        return tuple(tupled(x) for x in v) if isinstance(v, list) else v
    return tupled(json.loads(text))


def ways(g: D.Game, oid: str, moves: list[tuple]) -> list[tuple]:
    """The different ways to cast one card among ``moves``: (how, kicked, mode), in the order a player reads them. Evoke
    is not one of them: it has a place of its own beside the card (``_use``)."""
    found = {(m[2], m[5], m[6]) for m in moves if m[0] == "cast" and m[1] == oid and m[2] != "evoke"}
    return sorted(found, key=lambda w: (w[0] != "hand", w[1], w[2]))


def way_words(card: D.Card, way: tuple) -> str:
    how, kick, m = way
    if len(card.modes) > 1:
        return card.modes[m].label
    if card.kicker is not None or card.kick_pay is not None:
        what = re.search(r"^Kicker\s*[—-]?\s*([^(\n.]+)", card.text, re.M)
        what = what.group(1).strip() if what else ""
        return f"With kicker: {what[:1].lower() + what[1:]}" if kick else "Without kicker"
    return "Flashback" if how == "flashback" else "As printed"


class DraftPort:
    """The bots' port, and the only rules path."""

    def decision(self, game: DraftGame) -> Optional[Decision]:
        a = game.g.ask
        return None if a is None or game.g.over is not None else Decision(SEATS[a.seat], KIND[a.kind])

    def legal(self, game: DraftGame, d: Decision) -> list[Action]:
        g = game.g
        if g.ask is None or SEATS[g.ask.seat] != d.seat:
            return []
        return apart(self.actions(game, D.moves(g)))

    def named(self, game: DraftGame, move_id: str) -> Optional[Action]:
        """The move of this id, for attacks and blocks there are too many of to write out."""
        try:
            move = read(move_id)
        except ValueError:
            return None
        g = game.g
        if g.ask is None or not move or move[0] != g.ask.kind or move[0] not in ("attack", "block"):
            return None
        refused = (D.check_attack if move[0] == "attack" else D.check_blocks)(g, move[1])
        return None if refused else self.action(game, move)

    def actions(self, game: DraftGame, moves: list[tuple]) -> list[Action]:
        g, seat = game.g, game.g.ask.seat
        several = {}
        for oid in {m[1] for m in moves if m[0] == "cast"}:
            found = ways(g, oid, moves)
            several[oid] = {w: n for n, w in enumerate(found)} if len(found) > 1 else {}
        words = Words(g, seat)
        return [self.action(game, m, words, several) for m in moves]

    def action(self, game: DraftGame, move: tuple, words: Optional[Words] = None, several: Optional[dict] = None) -> Action:
        g, a = game.g, game.g.ask
        words = words or Words(g, a.seat)
        kind, source, targets, modes, x = move[0], None, (), (), None
        extra: dict[str, Any] = {}
        if kind in ("land", "cast", "act", "mana"):
            source = move[1]
        if kind == "cast":
            targets, x = tuple(on_table(g, r) for r in move[3] if r is not None), move[4] or None
            way = (several or {}).get(source, {}).get((move[2], move[5], move[6]))
            modes = () if way is None else (way,)
        elif kind == "act":
            targets = tuple(on_table(g, r) for r in move[3] if r is not None)
            if len(g.obj[source].card.acts) > 1:
                modes = (move[2],)
        elif kind == "attack":
            extra["attackers"] = move[1]
        elif kind == "block":
            extra["blocks"] = move[1]
        elif kind == "pick":
            option = move[1]
            kind = "first" if a.window == "order" else "choose"
            if isinstance(option, str):
                targets = (on_table(g, option),)
            elif isinstance(option, tuple) and option[0] in ("top", "bottom", "grave"):
                targets, extra["placement"] = (option[1],), option[0]
            elif isinstance(option, tuple) and option[0] == "scry":
                targets, extra["placement"] = option[1], "top" if option[1] else "bottom"
        return Action(write(move), words.move(move), kind, source=source, targets=targets, modes=modes, x=x, **extra)

    def apply(self, game: DraftGame, a: Action) -> Result:
        return self.do(game, read(a.id))

    def do(self, game: DraftGame, move: tuple) -> Result:
        g = game.g
        if g.ask is None:
            return Result(False, "The match is over")
        cast = move if move[0] == "cast" else move[1] if move[0] == "pick" and isinstance(move[1], tuple) and move[1][0] == "cast" else None
        if cast:
            seen, name = game.casts[g.ask.seat], g.obj[cast[1]].card.name
            seen[name] = seen.get(name, 0) + 1
        g.log = []
        go_on(game, move)
        if game.placed:
            game.placed = still_placed(game)
        if game.meant is not None:
            carry_on(game, move)
        return Result(True, events=tuple(str(n[0]) for n in g.log))

    def outcome(self, game: DraftGame) -> Optional[Outcome]:
        g = game.g
        if g.over is None:
            return None
        return Outcome(SEATS[g.over] if g.over >= 0 else None, CAUSE.get(g.cause, g.cause), g.turn)

    def known_lists(self, game: DraftGame) -> dict[str, list[str]]:
        g = game.g
        return {SEATS[s]: sorted(o.card.name for o in g.obj.values() if o.owner == s and not o.token) for s in (0, 1)}

    def redeal(self, fork: DraftGame, seat: str, rng: random.Random) -> None:
        fork.g.quiet = SEAT_INDEX[seat]
        D.redeal(fork.g, SEAT_INDEX[seat], rng)

    def view(self, game: DraftGame, seat: str) -> View:
        g, me = game.g, SEAT_INDEX[seat]
        vw = D.view(g)
        return View.of(seat, {
            "turn": g.turn, "active": g.active, "step": g.step, "life": g.life, "hand": list(g.hand[me]),
            "known": sorted(g.known[me]), "sizes": [[len(g.hand[s]), len(g.lib[s])] for s in (0, 1)],
            "grave": [list(g.grave[s]) for s in (0, 1)], "exile": list(g.exile),
            "table": [[i, (o := g.obj[i]).card.name, o.ctl, o.tapped, o.plus, o.dmg, o.att,
                       [vw[i].p, vw[i].t, sorted(vw[i].kw)] if i in vw else None] for i in g.bf],
            "stack": [[it.id, it.kind, it.src, it.ctl] for it in g.stack], "fight": [list(g.att), g.blk],
            "ask": None if g.ask is None else [g.ask.seat, g.ask.kind, g.ask.prompt]})

    def facts(self, game: DraftGame) -> dict[str, Any]:
        return {seat: self.view(game, seat).data for seat in SEATS} | {"libraries": [list(p) for p in game.g.lib]}


def apart(moves: list[Action]) -> list[Action]:
    """No two moves read alike."""
    count: dict[str, int] = {}
    out = []
    for a in moves:
        n = count[a.label] = count.get(a.label, 0) + 1
        out.append(a if n == 1 else replace(a, label=f"{a.label} ({n})"))
    return out


def _side_by_side(moves: list[Action]) -> list[Action]:
    """Each ability of a card has a place of its own, "use:0", and so has its evoke: the hand says which is meant, and
    that it is no attack, or no creature that stays."""
    return [replace(a, placement=use, modes=()) if (use := _use(a)) else a for a in moves]


def _use(a: Action) -> Optional[str]:
    """What of its card a move uses, when it is not the card itself: "use:0", its first ability; "use:evoke"."""
    if a.kind == "cast":
        return "use:evoke" if read(a.id)[2] == "evoke" else None
    return f"use:{read(a.id)[2]}" if a.kind in ("act", "mana") else None


def _never_meant(g: D.Game, m: tuple) -> bool:
    """Legal, and nobody wants it: a harmful use aimed at the creature it belongs to (Mogg Fanatic at Mogg Fanatic), and a
    crew for a Vehicle that is tapped and can neither attack nor block."""
    if m[0] != "act":
        return False
    act = g.obj[m[1]].card.acts[m[2]]
    return m[1] in m[3][:1] and not act.specs[0].good or act.label == "Crew" and g.obj[m[1]].tapped


def _turning_up(game: DraftGame, moves: list[Action]) -> list[Action]:
    """What is asked for on the table is chosen by one click where Undo can take it back: so each says beforehand whether
    it shows the chooser a card they have not seen."""
    g, me = game.g, game.g.ask.seat

    def shows(a: Action) -> bool:
        if not a.targets or a.placement or a.targets[0] not in (*g.bf, *SEATS):
            return False
        then = game.copied()
        go_on(then, read(a.id))
        return then.g.peeks[me] != g.peeks[me]
    return [replace(a, chance=shows(a)) for a in moves]


class HandPort(DraftPort):
    """The person's port: one decision at a time (module docstring)."""

    def decision(self, game: DraftGame) -> Optional[Decision]:
        d = super().decision(game)
        if d is not None and d.kind == "respond" and self._guarding(game):
            return Decision(d.seat, "block")
        return d

    @staticmethod
    def _guarding(game: DraftGame) -> bool:
        """The window after an attack in which the blockers may already be placed."""
        g = game.g
        return g.ask.window == "attack" and g.ask.seat != g.active and bool(D.block_pairs(g))

    def legal(self, game: DraftGame, d: Decision) -> list[Action]:
        g = game.g
        if g.ask is None or SEATS[g.ask.seat] != d.seat:
            return []
        words, kind = Words(g, g.ask.seat), g.ask.kind
        if kind in ("choice", "target", "mulligan"):
            return _turning_up(game, apart(self.actions(game, D.moves(g))))
        moves: list[Action] = []
        if kind in ("main", "respond"):
            moves += self.actions(game, [m for m in D.moves(g) if m[0] != "pass" and not _never_meant(g, m)])
        if kind == "main":
            if g.step == "main1":
                moves += self._sending(game, words)
                if D.can_attack(g, g.active) or any("combat" in g.obj[i].card.on for i in g.bf if g.obj[i].ctl == g.active):
                    moves.append(Action("go:combat", "Go to combat without attacking yet", "combat"))
            must = [i for i in D.must_attack(g)] if g.step == "main1" else []
            moves.append(Action("go:end", "End turn", "end", disabled_reason=f"{words.name(must[0])} has to attack" if must else None))
        elif kind == "attack":
            moves += self._sending(game, words)
            if not game.placed:
                must = D.must_attack(g)
                moves.append(Action("go:attack", "No attack", "attack",
                                    disabled_reason=f"{words.name(must[0])} has to attack" if must else None))
        elif kind == "block" or self._guarding(game):
            moves += self._guards(game, words)
        else:
            moves.append(self.actions(game, [D.PASS])[0])
        moves = apart(_side_by_side(moves) + why.refused(g, g.ask.seat, moves))
        wary = g.wary >> g.ask.seat & 1
        moves.append(Action("hold", "Ask you only where it matters" if wary else "Ask you every time you could answer", "hold"))
        return moves

    @staticmethod
    def _sending(game: DraftGame, words: Words) -> list[Action]:
        g = game.g
        can, at, must = D.can_attack(g, g.active), [a for a, _ in game.placed], D.must_attack(g)
        out = [Action(f"send:{c}", f"{words.yours(c)} attacks", "send", source=c, placement="front") for c in can if c not in at]
        out += [Action(f"home:{c}", f"Keep {words.yours(c)} home", "home", source=c, placement="home",
                       disabled_reason=f"{words.name(c)} has to attack" if c in must else None) for c in at]
        out += why.kept_home(g, g.active)
        if len(can) - len(at) > 1:
            out.append(Action("send_all", "Attack with everybody", "send_all"))
        if at:
            left = next((i for i in must if i not in at), None)
            refused = f"{words.name(left)} has to attack too" if left else D.check_attack(g, tuple(at))
            out.append(Action("go:attack", f"Attack: {listed(words.yours(c) for c in at)}", "attack", attackers=tuple(at),
                              disabled_reason=refused))
        return out

    @staticmethod
    def _guards(game: DraftGame, words: Words) -> list[Action]:
        g, at = game.g, dict(game.placed)
        out = [Action(f"guard:{b}>{a}", f"{words.yours(b)} blocks {words.thing(a)}", "guard", source=b, targets=(a,))
               for b, a in D.block_pairs(g) if at.get(b) != a]
        out += [Action(f"unguard:{b}", f"{words.yours(b)} does not block", "unguard", source=b, placement="home") for b in at]
        laid = tuple(at.items())
        out.append(Action("go:block", f"Block: {listed(words.yours(b) for b in at)}" if at else "No blocks", "block",
                          blocks=laid, disabled_reason=D.check_blocks(g, laid)))
        return out

    def apply(self, game: DraftGame, a: Action) -> Result:
        g = game.g
        if g.ask is None:
            return Result(False, "The match is over")
        kind, _, rest = a.id.partition(":")
        if kind == "hold":
            g.wary ^= 1 << g.ask.seat
        elif kind == "send":
            game.placed = [p for p in game.placed if p[0] != rest] + [(rest, SEATS[1 - g.active])]
        elif kind in ("home", "unguard"):
            game.placed = [p for p in game.placed if p[0] != rest]
        elif kind == "send_all":
            out = {p[0] for p in game.placed}
            game.placed = game.placed + [(c, SEATS[1 - g.active]) for c in D.can_attack(g, g.active) if c not in out]
        elif kind == "guard":
            blocker, attacker = rest.split(">")
            game.placed = [p for p in game.placed if p[0] != blocker] + [(blocker, attacker)]
        elif kind == "go":
            return self._go(game, rest)
        else:
            return super().apply(game, a)
        return Result(True)

    def _go(self, game: DraftGame, what: str) -> Result:
        g, me = game.g, game.g.ask.seat
        g.log = []
        placed, game.meant = tuple(game.placed), None
        if what == "combat":
            game.placed = []
            go_on(game, D.PASS)
            stand(game)
        elif what == "attack":
            able = frozenset(D.can_attack(g, me)) if g.ask.kind == "main" else None
            if able is not None:
                go_on(game, D.PASS)
            if refused := attack(game, able):
                return Result(False, refused)
        elif what == "block":
            laid, came = placed, list(g.att)
            if g.ask.kind == "respond":
                go_on(game, D.PASS)
            if g.ask is None or g.ask.kind != "block" or g.att != came or D.check_blocks(g, laid):
                stand(game)
                return Result(True)
            game.placed = []
            go_on(game, ("block", laid))
        elif what == "end":
            end_turn(game)
        else:
            return Result(False, f"There is no move called {what}")
        return Result(True, events=tuple(str(n[0]) for n in g.log))

    def do(self, game: DraftGame, move: tuple) -> Result:
        before = game.g.ask.kind, game.g.step
        done = super().do(game, move)
        if (game.g.ask.kind if game.g.ask else "", game.g.step) != before:
            stand(game)
        return done


PORT, HAND = DraftPort(), HandPort()


def new_game(lists: tuple[list[str], list[str]], seed: int, people: tuple[int, ...] = (),
             prizes: tuple[Optional[str], Optional[str]] = (None, None)) -> DraftGame:
    return DraftGame(D.new_game(lists, seed, prizes), people)
