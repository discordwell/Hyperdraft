"""The drafted match at the table: the core (``src/engine/draft_core.py``) behind the bots' port and the person's.

``DraftGame`` holds one match. Its moves are the core's own tuples, written as JSON for their ids. A bot answers whole
questions: an attack is one move. The person (``HandPort``) puts attackers and blockers forward one at a time and then
confirms, from the first main phase or in the window where an instant may still be cast; the kinds of move are those of
``src/ai/mtg/hand.py``, so one screen draws both games:

    keep, mulligan | land, cast, act, mana | send, home, send_all, attack, combat, end | guard, unguard, block
    pass | choose, first | hold

In a copy that was dealt again for somebody's eyes (``redeal``) the other side does not answer, so a preview shows what
the move does if it is let happen."""
from __future__ import annotations

import json
import random
from dataclasses import dataclass, field, replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.draft.words import Words, listed
from src.engine import draft_core as D

SEATS = D.PLAYERS
SEAT_INDEX = {name: i for i, name in enumerate(SEATS)}
KIND = {"main": "main", "respond": "respond", "attack": "attack", "block": "block", "target": "target",
        "choice": "choice", "mulligan": "mulligan"}
CAUSE = {"life": "Out of life", "empty library": "Out of cards"}


@dataclass
class DraftGame:
    """One match. ``people`` are the seats (0, 1) that place attackers and blockers by hand, ``placed`` what whoever is
    asked has laid out."""

    g: D.Game
    people: tuple[int, ...] = ()
    placed: list[tuple[str, str]] = field(default_factory=list)
    casts: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])


def write(move: tuple) -> str:
    return json.dumps(move, separators=(",", ":"))


def read(text: str) -> tuple:
    def tupled(v: Any) -> Any:
        return tuple(tupled(x) for x in v) if isinstance(v, list) else v
    return tupled(json.loads(text))


def ways(g: D.Game, oid: str, moves: list[tuple]) -> list[tuple]:
    """The different ways to cast one card among ``moves``: (how, kicked, mode), in the order a player reads them."""
    found = {(m[2], m[5], m[6]) for m in moves if m[0] == "cast" and m[1] == oid}
    return sorted(found, key=lambda w: (w[0] != "hand", w[1], w[2]))


def way_words(card: D.Card, way: tuple) -> str:
    how, kick, m = way
    if len(card.modes) > 1:
        return card.modes[m].label
    if kick:
        return "With kicker"
    return {"evoke": "Evoke", "flashback": "Flashback"}.get(how, "As printed")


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
        shows = Turned(g, seat) if seat in game.people else None
        return [self.action(game, m, words, several, shows) for m in moves]

    def action(self, game: DraftGame, move: tuple, words: Optional[Words] = None, several: Optional[dict] = None,
               shows: Optional["Turned"] = None) -> Action:
        g, a = game.g, game.g.ask
        words = words or Words(g, a.seat)
        kind, source, targets, modes, x = move[0], None, (), (), None
        extra: dict[str, Any] = {}
        if kind in ("land", "cast", "act", "mana"):
            source = move[1]
        if kind == "cast":
            targets, x = tuple(r for r in move[3] if r is not None), move[4] or None
            way = (several or {}).get(source, {}).get((move[2], move[5], move[6]))
            modes = () if way is None else (way,)
        elif kind == "act":
            targets = tuple(r for r in move[3] if r is not None)
            if len(g.obj[source].card.acts) > 1:
                modes = (move[2],)
        elif kind == "attack":
            extra["attackers"] = move[1]
        elif kind == "block":
            extra["blocks"] = move[1]
        elif kind == "pick":
            option = move[1]
            kind = "first" if a.window == "order" else "choose"
            source = a.source if kind == "first" else None
            if isinstance(option, str):
                targets = (option,)
            elif isinstance(option, tuple) and option[0] in ("top", "bottom"):
                targets, extra["placement"] = (option[1],), option[0]
        return Action(write(move), words.move(move), kind, source=source, targets=targets, modes=modes, x=x,
                      chance=shows is not None and shows(move), **extra)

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
        D.apply(g, move)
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


class Turned:
    """Whether a move shows its player something hidden, found by making it on a copy dealt again."""

    def __init__(self, g: D.Game, seat: int):
        self.seat = seat
        self.world = D.clone(g)
        self.world.log, self.world.quiet = None, seat
        D.redeal(self.world, seat, random.Random(1))
        self.seen: dict[tuple, bool] = {}

    def __call__(self, move: tuple) -> bool:
        if move[0] in ("land", "mana"):
            return False
        # one card with many aims shows the same thing whichever is chosen
        key = move[:3] + move[4:] if move[0] == "cast" else move[:3] if move[0] == "act" else move
        if key not in self.seen:
            after = D.clone(self.world)
            try:
                D.apply(after, move)
            except ValueError:      # the deal went another way: what hides behind the move decides it
                self.seen[key] = True
            else:
                self.seen[key] = after.peeks[self.seat] != self.world.peeks[self.seat]
        return self.seen[key]


def turned_by(game: DraftGame, what: str) -> bool:
    """The same for a confirmed attack or block, or the end of the turn."""
    g = game.g
    copy = DraftGame(D.clone(g), game.people, list(game.placed))
    me = g.ask.seat
    copy.g.quiet = me
    D.redeal(copy.g, me, random.Random(1))
    before = copy.g.peeks[me]
    HAND._go(copy, what)
    return copy.g.peeks[me] != before


def apart(moves: list[Action]) -> list[Action]:
    """No two moves read alike."""
    count: dict[str, int] = {}
    out = []
    for a in moves:
        n = count[a.label] = count.get(a.label, 0) + 1
        out.append(a if n == 1 else replace(a, label=f"{a.label} ({n})"))
    return out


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
            return apart(self.actions(game, D.moves(g)))
        moves: list[Action] = []
        if kind in ("main", "respond"):
            moves += self.actions(game, [m for m in D.moves(g) if m[0] != "pass"])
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
        moves = [replace(a, chance=True) if a.id.startswith("go:") and not a.disabled_reason and turned_by(game, a.id[3:])
                 else a for a in apart(moves)]
        wary = g.wary >> g.ask.seat & 1
        moves.append(Action("hold", "Ask you only where it matters" if wary else "Ask you every time you could answer", "hold"))
        return moves

    @staticmethod
    def _sending(game: DraftGame, words: Words) -> list[Action]:
        g = game.g
        can, foe = D.can_attack(g, g.active), SEATS[1 - g.active]
        at = [a for a, _ in game.placed]
        out = [Action(f"send:{c}", f"{words.yours(c)} attacks", "send", source=c, targets=(foe,)) for c in can if c not in at]
        out += [Action(f"home:{c}", f"Keep {words.yours(c)} home", "home", source=c) for c in at]
        if len(can) - len(at) > 1:
            out.append(Action("send_all", "Attack with everybody", "send_all"))
        if at:
            refused = D.check_attack(g, tuple(at))
            out.append(Action("go:attack", f"Attack: {listed(words.yours(c) for c in at)}", "attack", attackers=tuple(at),
                              targets=(foe,) * len(at), disabled_reason=refused))
        return out

    @staticmethod
    def _guards(game: DraftGame, words: Words) -> list[Action]:
        g, at = game.g, dict(game.placed)
        out = [Action(f"guard:{b}>{a}", f"{words.yours(b)} blocks {words.thing(a)}", "guard", source=b, targets=(a,))
               for b, a in D.block_pairs(g) if at.get(b) != a]
        out += [Action(f"unguard:{b}", f"{words.yours(b)} does not block", "unguard", source=b) for b in at]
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
        placed, turn = tuple(game.placed), g.turn
        if what == "combat":
            game.placed = []
            D.apply(g, D.PASS)
        elif what == "attack":
            able = set(D.can_attack(g, me)) if g.ask.kind == "main" else None
            if able is not None:
                D.apply(g, D.PASS)
            ask = g.ask
            if ask is None or ask.kind != "attack" or (able is not None and set(D.can_attack(g, me)) != able):
                self._stand(game)       # something came between: the attack is looked at again
                return Result(True)
            group = tuple(a for a, _ in placed)
            refused = D.check_attack(g, group)
            if refused:
                return Result(False, refused)
            game.placed = []
            D.apply(g, ("attack", group))
        elif what == "block":
            laid, attack = placed, list(g.att)
            if g.ask.kind == "respond":
                D.apply(g, D.PASS)
            if g.ask is None or g.ask.kind != "block" or g.att != attack or D.check_blocks(g, laid):
                self._stand(game)
                return Result(True)
            game.placed = []
            D.apply(g, ("block", laid))
        elif what == "end":
            game.placed = []
            for _ in range(4):
                a = g.ask
                if a is None or a.seat != me or g.turn != turn:
                    break
                if a.kind == "attack":
                    if D.must_attack(g):
                        break
                    D.apply(g, ("attack", ()))
                elif a.kind == "main":
                    D.apply(g, D.PASS)
                else:
                    break
        else:
            return Result(False, f"There is no move called {what}")
        return Result(True, events=tuple(str(n[0]) for n in g.log))

    @staticmethod
    def _stand(game: DraftGame) -> None:
        """What is laid out and can still be there."""
        g = game.g
        if g.ask is None:
            game.placed = []
        elif g.ask.kind == "block" or g.ask.window == "attack":
            fine = set(D.block_pairs(g))
            game.placed = [p for p in game.placed if tuple(p) in fine]
        else:
            fine = set(D.can_attack(g, g.active))
            game.placed = [p for p in game.placed if p[0] in fine]

    def do(self, game: DraftGame, move: tuple) -> Result:
        before = game.g.ask.kind, game.g.step
        done = super().do(game, move)
        if (game.g.ask.kind if game.g.ask else "", game.g.step) != before or game.placed:
            self._stand(game)
        return done


PORT, HAND = DraftPort(), HandPort()


def new_game(lists: tuple[list[str], list[str]], seed: int, people: tuple[int, ...] = ()) -> DraftGame:
    return DraftGame(D.new_game(lists, seed), people)
