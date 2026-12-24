"""Finance's ``GamePort`` over ``src.engine.finance_core``: the one way a person, a bot and the server move the game.

A core move is a tuple; an ``Action``'s id is that tuple as JSON, so an id is the same for the same move in the same
position and decodes to one move. A label says the whole move in words, and no two moves of one position share one:
Traders of one name on one side are told apart by number ("Fox 2").
"""
from __future__ import annotations

import json
import random
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.finance import search
from src.engine import finance_core as C
from src.engine.finance_core import Card, Floor, Move

SEATS = ("p0", "p1")
# Where on the table a Trader is taken for each thing that can be done with it: up the street to attack, to the pump for air.
PLACE = {"send": "street", "back": "home", "unblock": "home", "borrow": "pump", "repay": "cash"}
_KIND = {"deal": "mulligan", "main": "main", "block": "block"}


def move_id(move: Move) -> str:
    return json.dumps(move, separators=(",", ":"))


def move_of(action_id: str) -> Move:
    def frozen(v: Any) -> Any:
        return tuple(frozen(x) for x in v) if isinstance(v, list) else v
    move = frozen(json.loads(action_id))
    if not isinstance(move, tuple) or not move or not isinstance(move[0], str):
        raise ValueError(f"{action_id} is no Finance move")
    return move


def names(f: Floor, seat: int, heard: bool = False) -> dict[str, str]:
    """What to call each card ``seat`` can see: "Fox", "Fox 2", "their Hawk". ``heard``: as the other seat is told of what
    ``seat`` does, whose own card is "your Hawk" then."""
    out: dict[str, str] = {}
    for i in (seat, 1 - seat):
        s = f.seats[i]
        whose = "" if i == seat else "your " if heard else "their "
        seen: dict[str, int] = {}
        for p in s.floor + s.fixtures:
            seen[p.card.name] = n = seen.get(p.card.name, 0) + 1
            out[p.id] = f"{whose}{p.card.name}" + (f" {n}" if n > 1 else "")
        for n, h in enumerate(s.hidden, 1):
            out[h.id] = h.card.name if i == seat else f"your {h.card.name}" if heard else f"their face-down order {n}"
    for zone in (f.seats[seat].hand, f.seats[seat].discard):
        seen = {}
        for cid, card in zone:
            seen[card.name] = n = seen.get(card.name, 0) + 1
            out[cid] = card.name + (f" {n}" if n > 1 else "")
    if f.ask is not None and f.ask.seat == seat:
        seen = {}
        for cid, card in f.ask.options:
            seen[card.name] = n = seen.get(card.name, 0) + 1
            out[cid] = card.name + (f" {n}" if n > 1 else "")
    return out


def _hand_card(f: Floor, seat: int, cid: str) -> Card:
    return next(card for i, card in f.seats[seat].hand if i == cid)


def label(f: Floor, seat: int, move: Move, called: dict[str, str]) -> str:
    kind = move[0]
    if kind == "play":
        card, name, aims = _hand_card(f, seat, move[1]), called[move[1]], [called.get(a, a) for a in move[2]]
        if card.kind == C.GEAR:
            return f"Put {name} on {aims[0]}" if aims else f"Put {name} on a Trader"
        if card.kind == C.HIDDEN:
            return f"Lay {name} face down"
        if card.ways and len(card.aim(f, seat)) > 1:
            return f"Play {name}: {card.ways(f, seat)[move[2] == C.LEAVE]}"
        if not aims:
            return f"Play {name}"
        if len(aims) == 2:
            return f"Play {name}: {aims[0]} and {aims[1]}, onto {aims[0]}"
        return f"Play {name} on {aims[0]}"
    if kind == "borrow":
        return f"Borrow {move[2]} on {called[move[1]]}"
    if kind == "repay":
        return f"Repay {move[2]} on {called[move[1]]}"
    if kind == "use":
        aims = [called.get(a, a) for a in move[2]]
        return f"Use {called[move[1]]}" + (f" on {aims[0]}" if aims else "")
    if kind == "send":
        return f"Line up {called[move[1]]} to attack"
    if kind == "back":
        return f"Call {called[move[1]]} back"
    if kind == "fight":
        return "Attack with " + _list([called[c] for c in f.sent])
    if kind == "block":
        return f"Block {called[move[2]]} with {called[move[1]]}"
    if kind == "unblock":
        return f"Take {called[move[1]]} out of the block"
    if kind == "done":
        return "Block with " + _list([called[b] for b in f.blocks.values()]) if f.blocks else "Let it come"
    if kind == "pick":
        return f"Take {called[f.ask.options[move[1]][0]]}"
    if kind == "swap":
        return f"Keep {called[move[1]]} after all" if move[1] in f.sent else f"Swap {called[move[1]]}"
    if kind == "keep":
        return f"Swap {len(f.sent)} and begin" if f.sent else "Keep this hand"
    bill, *_ = C.reckon(f, seat)
    return f"End the turn and pay {bill} Capital on your Debt" if bill else "End the turn"


def _list(words: list[str]) -> str:
    return words[0] if len(words) == 1 else ", ".join(words[:-1]) + " and " + words[-1]


class FinancePort:
    def decision(self, game: Floor) -> Optional[Decision]:
        seat = C.to_move(game)
        if seat is None:
            return None
        return Decision(SEATS[seat], "choice" if game.ask is not None else _KIND[game.phase])

    def legal(self, game: Floor, d: Decision) -> list[Action]:
        seat = SEATS.index(d.seat)
        called = names(game, seat)
        out = []
        for move, why in C.legal(game, refused=True):
            source, targets = None, ()
            if move[0] in ("play", "use"):
                source, targets = move[1], () if move[2] == C.LEAVE else tuple(move[2])
            elif move[0] == "block":
                source, targets = move[1], (move[2],)
            elif move[0] == "pick":
                source = game.ask.options[move[1]][0]
            elif len(move) > 1:
                source = move[1]
            out.append(Action(move_id(move), label(game, seat, move, called), move[0], source=source, targets=targets,
                              placement=PLACE.get(move[0]), x=move[2] if move[0] in ("borrow", "repay") else None, disabled_reason=why,
                              chance=why is None and C.turns_up(game, move),
                              attackers=tuple(game.sent) if move[0] == "fight" else ()))
        return out

    def apply(self, game: Floor, a: Action) -> Result:
        try:
            move = move_of(a.id)
        except ValueError as wrong:
            return Result(False, str(wrong))
        if game.log is None:
            game.log = []
        why = C.apply(game, move)
        return Result(why is None, why or "", tuple(e["what"] for e in game.log) if why is None else ())

    def outcome(self, game: Floor) -> Optional[Outcome]:
        if game.winner is None:
            return None
        return Outcome(SEATS[game.winner], game.cause, game.turn)

    def view(self, game: Floor, seat: str) -> View:
        from src.table.games.finance import GAME
        return View.of(seat, GAME.board(game, seat))

    def known_lists(self, game: Floor) -> dict[str, list[str]]:
        """Each seat's cards at the deal, by name: both decks are named before the match."""
        found: dict[str, list[tuple[str, str]]] = {seat: [] for seat in SEATS}
        for s in game.seats:
            cards = s.hand + s.library + s.discard + [(p.id, p.card) for p in s.floor + s.fixtures + s.hidden]
            cards += [(cid, card) for p in s.floor for cid, card, _ in p.gear]
            for cid, card in cards + (list(game.ask.options) if game.ask is not None and s is game.seats[0] else []):
                if cid[0] == "s":
                    found[SEATS[int(cid[1])]].append((card.name, cid))
        return {seat: [name for name, _ in sorted(cards)] for seat, cards in found.items()}

    def redeal(self, fork: Floor, seat: str, rng: random.Random) -> None:
        search.redeal(fork, SEATS.index(seat), rng)

    def facts(self, game: Floor) -> dict[str, Any]:
        return {"position": repr(game.key()), "active": game.active, "turn": game.turn}


PORT = FinancePort()
