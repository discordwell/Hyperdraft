"""Finance on the table: Wall Street's animals, and money that is borrowed."""
from __future__ import annotations

import re
from typing import Any

from src.ai.core.port import Action
from src.ai.finance import registry
from src.ai.finance.port import PORT, SEATS, names
from src.cards.finance.floor import DECK_FACE, DECK_LINE, DECKS
from src.engine import finance_core as C
from src.engine.finance_core import Card, Floor, Piece
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from


def drawing(card: Card) -> str:
    """The name of the drawing that shows this card (there are no paintings): "loan-shark"."""
    return re.sub(r"[^a-z]+", "-", card.name.lower()).strip("-")


def _printed(card: Card) -> dict[str, Any]:
    face = {"name": card.name, "kind": card.kind, "house": card.house or None, "cost": card.cost, "text": card.text,
            "keywords": sorted(w for w in card.keywords if w in C.KEYWORDS), "draw": drawing(card), "art": None}
    if card.kind in (C.TRADER, C.GEAR):
        face |= {"attack": card.attack, "health": card.health, "credit": card.credit}
    return face


class Finance(TableGame):
    id, name, port = "finance", "Finance", PORT

    def decks(self) -> list[Deck]:
        return [Deck(name, name, DECK_LINE[name], DECK_FACE[name]) for name in DECKS]

    def first_match(self) -> tuple[str, str]:
        return "Bull Run", "The Deep End"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def beats(self, before: Floor, after: Floor, action: Action, seat: str) -> list[dict[str, Any]]:
        me = SEATS.index(seat)
        out = []
        for e in after.log or ():
            e = dict(e)
            if "seat" in e:
                e["seat"] = "you" if e["seat"] == me else "foe"
            if e["what"] == "burn" or "aims" in e:
                e = {k: v for k, v in e.items() if v is not None}
            out.append(e)
        return out

    def board(self, game: Floor, seat: str) -> dict[str, Any]:
        f, me = game, SEATS.index(seat)
        foe = 1 - me
        who = {me: "you", foe: "foe"}
        cards: dict[str, Any] = {}

        def piece(p: Piece) -> str:
            card = _printed(p.card)
            card |= {"side": who[p.seat], "new": p.new, "used": p.used, "mark": p.mark}
            if p.card.kind == C.TRADER:
                words = {w for w in C.KEYWORDS if f.has(p, w)}
                card |= {"attack": f.attack(p), "health": f.health(p), "damage": p.damage,
                         "printed_attack": p.card.attack, "printed_health": p.card.health,
                         "debt": p.debt, "credit": p.credit, "can_borrow": f.room(p) if f.active == p.seat else 0,
                         "can_repay": p.debt - p.fresh if f.active == p.seat else 0,
                         "due_if_it_dies": 0 if C.DEFAULTS in p.words else p.debt,
                         "keywords": sorted(words), "spent": p.spent, "dies_at_end_of_turn": C.ONE_DAY in p.words,
                         "can_attack": f.can_attack(p), "cannot_block_now": "no block" in p.now_words,
                         "gear": [_printed(g) for _, g, _ in p.gear], "watches": p.link}
            if p.card.use is not None:
                card["use_cost"] = p.card.use_cost
            cards[p.id] = card
            return p.id

        def shown(cid: str, card: Card, **more: Any) -> str:
            cards[cid] = {**_printed(card), **more}
            return cid

        def face_down(h: Piece) -> str:
            cards[h.id] = {"kind": C.HIDDEN, "side": "foe", "face_down": True}
            return h.id

        def side(i: int) -> dict[str, Any]:
            s, own = f.seats[i], i == me
            debt, rate = s.debt, f.rate(i)
            return {"id": SEATS[i], "capital": s.capital, "cash": s.cash, "cash_each_turn": s.cash_most,
                    "debt": debt, "rate": rate, "bill": debt * rate, "capital_after_bill": s.capital - debt * rate,
                    "due_if_all_die": sum(p.debt for p in s.floor if C.DEFAULTS not in p.words),
                    "paid_so_far": s.paid, "attack_in_all": sum(f.attack(p) for p in s.floor),
                    "hand": [shown(cid, c, cost=f.cost(c, i), printed_cost=c.cost) for cid, c in s.hand] if own else [],
                    "hand_size": len(s.hand), "library": len(s.library), "next_empty_draw_costs": s.dry + 1,
                    "floor": [piece(p) for p in s.floor], "fixtures": [piece(p) for p in s.fixtures],
                    "face_down": [shown(h.id, h.card, side="you") if own else face_down(h) for h in s.hidden],
                    "discard": [shown(cid, c) for cid, c in s.discard]}

        you, them = side(me), side(foe)
        return {"turn": f.turn, "day": f.day + 1, "active": who[f.active], "phase": "choice" if f.ask else f.phase,
                "goes_first": who[f.first],
                "tape": [{"day": d + 1, "rate": f.tape[d]} for d in range(f.day, f.day + C.TAPE_SHOWN)],
                "rate_extra": sum(n for n, _ in f.extra),
                "you": you, "foe": them, "attack": self._attack(f, me), "swapping": list(f.sent) if f.phase == "deal"
                and f.active == me else [],
                "ask": {"words": f.ask.words, "options": [shown(cid, c) for cid, c in f.ask.options]}
                if f.ask is not None and f.ask.seat == me else None, "cards": cards}

    @staticmethod
    def _attack(f: Floor, me: int) -> dict[str, Any] | None:
        """The attack lined up or being blocked, and how it ends as it stands (no face-down order springing)."""
        if f.phase not in ("main", "block"):
            return None
        end = C.forecast(f)
        if end is None:
            return {"done": f.fought, "line": [], "blocks": {}, "as_it_stands": None}
        alive = {p.id for p in end.traders()}
        return {"done": False, "line": list(f.sent), "blocks": {b: a for a, b in f.blocks.items()},
                "may_block": {a: [b.id for b in f.seats[1 - f.active].floor if f.can_block(b, f.find(a))] for a in f.sent},
                "as_it_stands": {"your_capital": end.seats[me].capital, "their_capital": end.seats[1 - me].capital,
                                 "die": [p.id for p in f.traders() if p.id not in alive]}}

    def tell(self, game: Floor, seat: str) -> str:
        """The position in words, for a player who sees no board."""
        f, me = game, SEATS.index(seat)
        called = names(f, me)
        lines = []
        if f.winner is not None:
            return "You won." if f.winner == me else "You lost."
        turn = {"deal": "Opening hands: swap any cards once, then begin.",
                "block": "They attack; you block." if f.active != me else "You attack; they block."}.get(
            f.phase, "Your turn." if f.active == me else "Their turn.")
        tape = ", ".join(str(n) for n in f.tape[f.day + 1:f.day + C.TAPE_SHOWN])
        lines.append(f"Turn {f.turn}. {turn} The Rate is {f.tape[f.day] + sum(n for n, _ in f.extra)} today, then {tape}.")

        def trader(p: Piece) -> str:
            facts = [f"{f.attack(p)}/{f.health(p)}"]
            if p.debt or p.credit:
                facts.append(f"Debt {p.debt} of {p.credit}")
            facts += [C.KEYWORDS[w][0] for w in sorted(C.KEYWORDS) if f.has(p, w)]
            if p.spent:
                facts.append("spent")
            elif p.new and not p.has(C.FAST):
                facts.append("just came")
            facts += [g.name for _, g, _ in p.gear]
            return f"{called[p.id]} ({', '.join(facts)})" + (f": {p.card.text}" if p.card.text else "")

        for i, whose in ((me, "You"), (1 - me, "They")):
            s = f.seats[i]
            verb = "have" if whose == "You" else "have"
            lines.append(f"{whose} {verb} {s.capital} Capital, {s.cash} Cash of {s.cash_most} a turn, {s.debt} Debt "
                         f"(it costs {f.rate(i) * s.debt} when the turn ends today), {len(s.hand)} cards in hand, "
                         f"{len(s.library)} in the library" + (f", {len(s.hidden)} face down" if s.hidden else "") + ".")
            for p in s.floor + s.fixtures:
                lines.append("  " + (trader(p) if p.card.kind == C.TRADER else f"{called[p.id]}: {p.card.text}"
                                     + (f" It holds {p.mark}." if p.card.use is not None else "")))
        for h in f.seats[me].hidden:
            lines.append(f"  You have face down: {h.card.name}: {h.card.text}")
        if f.sent and f.phase in ("main", "block"):
            lines.append("Attacking: " + ", ".join(called[c] for c in f.sent) + "." + "".join(
                f" {called[b]} blocks {called[a]}." for a, b in f.blocks.items()))
            end = C.forecast(f)
            lines.append(f"As it stands: you would have {end.seats[me].capital} Capital, they {end.seats[1 - me].capital}.")
        lines.append("Your hand:" if f.seats[me].hand else "Your hand is empty.")
        for cid, card in f.seats[me].hand:
            size = f" {card.attack}/{card.health}, Credit {card.credit}." if card.kind == C.TRADER else ""
            words = " ".join(f"{C.KEYWORDS[w][0]}." for w in sorted(card.keywords) if w in C.KEYWORDS)
            lines.append(f"  {called[cid]}, {card.kind}, costs {f.cost(card, me)}.{size} {words} {card.text}".rstrip())
        if f.ask is not None and f.ask.seat == me:
            lines.append(f"{f.ask.words}: " + "; ".join(f"{card.name} ({card.text})" for _, card in f.ask.options))
        return "\n".join(lines)


GAME = Finance()
