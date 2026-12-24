"""Finance on the table: Wall Street's animals, and money that is borrowed."""
from __future__ import annotations

import re
from typing import Any

from src.ai.core.port import Action, Result
from src.ai.finance import registry, search
from src.ai.finance.judge import JUDGE
from src.ai.finance.port import PORT, SEATS, label, move_of, names
from src.cards.finance.floor import DECK_FACE, DECK_LINE, DECKS
from src.engine import finance_core as C
from src.engine.finance_core import Card, Floor, Piece
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.sides import across
from src.table.telling import value


AHEAD = 4           # turns a line is played on for before the judge says who stands better


def drawing(card: Card) -> str:
    """The name of the drawing that shows this card (there are no paintings): "loan-shark"."""
    return re.sub(r"[^a-z]+", "-", card.name.lower()).strip("-")


def _printed(card: Card, mine: bool = True) -> dict[str, Any]:
    """The card as it is printed. One of the other side's (not ``mine``) brings ``across`` as well: its words with "you" for
    whoever reads them (``src/table/sides.py``)."""
    face = {"name": card.name, "kind": card.kind, "house": card.house or None, "cost": card.cost, "text": card.text,
            "keywords": sorted(w for w in card.keywords if w in C.KEYWORDS), "draw": drawing(card), "art": None}
    if card.kind in (C.TRADER, C.GEAR):
        face |= {"attack": card.attack, "health": card.health, "credit": card.credit}
    return face if mine or not (turned := card.across or across(card.text)) else face | {"across": turned}


def _parts(takes: dict[str, int]) -> list[dict[str, Any]]:
    """What takes a side's Capital, for the board: first what does by the rules, then the cards that take some and those that give
    some, each by its name."""
    parts: list[dict[str, Any]] = [{"why": why, "n": n} for why, n in takes.items() if why in C.TAKERS]
    for gives in (False, True):
        cards = [{"name": name, "n": n} for name, n in takes.items() if name not in C.TAKERS and (n < 0) == gives]
        if cards:
            parts.append({"why": "cards", "n": sum(card["n"] for card in cards), "cards": cards})
    return parts


class Finance(TableGame):
    id, name, port = "finance", "Finance", PORT
    passing = {"Floor.log": None}

    def decks(self) -> list[Deck]:
        return [Deck(name, name, DECK_LINE[name], DECK_FACE[name]) for name in DECKS]

    def first_match(self) -> tuple[str, str]:
        return "Bull Run", "Vulture Fund"              # you borrow, as the introduction says; Regular wins 42 of 100 with theirs, 51 with Old Money

    def printed(self) -> dict[str, Any]:
        return C.CARDS

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def library(self, game: Floor, seat: str) -> list[str]:
        return [card.name for _, card in game.seats[SEATS.index(seat)].library]

    def lines(self, game: Floor, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        return self.bot(seat, deck, "hard", seed).lines(game, seconds)

    def shows(self, before: Floor, after: Floor, seat: str, action: Action) -> bool:
        return C.drew(before, after) if after.quiet else action.chance

    def foresee(self, game: Floor, action: Action, seat: str) -> tuple[Result, bool]:
        """The move when no face-down order springs: exact, and not sure where one lies that might."""
        unsure = C.may_spring(game, move_of(action.id))
        game.quiet = True
        return PORT.apply(game, action), not unsure

    def play_out(self, game: Floor, seat: str, seed: int) -> float:
        return search.carry_on(game, SEATS.index(seat), AHEAD, JUDGE)

    def heard(self, game: Floor, action: Action) -> str:
        move = move_of(action.id)
        if move[0] == "play" and next(card for cid, card in game.seats[C.to_move(game)].hand if cid == move[1]).kind == C.HIDDEN:
            return "Lays an order face down"
        seat = C.to_move(game)
        return {"swap": "Keeps a card after all" if move[-1] in game.sent else "Swaps a card", "pick": "Takes a card"}.get(move[0]) or label(game, seat, move, names(game, seat, heard=True))

    def beats(self, before: Floor, after: Floor, action: Action, seat: str) -> list[dict[str, Any]]:
        """What happened inside the move, in order; ``id`` is a card of the board before or after, ``seat`` "you" or "foe",
        ``by`` the card on the floor that does it by its text.

        ``turn`` (turn, day, rate), ``draw`` and ``burn`` (a full hand drops the card), ``play`` (card, aims), ``lay`` (face
        down), ``come`` (a Trader takes the floor), ``wear`` (gear), ``use``, ``cash`` (n), ``debt`` (n, less than 0 when it
        goes), ``bill`` (rate: it is about to be paid), ``capital`` (n, why: attack, rate, due, dry, gain or the card's name, by), ``grow`` for good and ``now`` for
        this turn (attack, health, and the words it has until then), ``lends`` (what a card that comes changes in others by standing there), ``mark`` (n it holds), ``link`` (a bet, to), ``rate`` and ``tape`` (the Rate changes),
        ``attack`` (ids), ``clash`` (attacker, blocker, there and back: the damage), ``hurt`` (n, by), ``spring`` (a face-down
        order: card, at), ``dead`` (ids: they go at once; then each in turn with all it sets off), ``insured``, ``take`` (changes sides), ``ready`` (it may attack once more this turn), ``leave`` (to: discard, hand; debt that fell due; into: the Trader it became one with)."""
        me = SEATS.index(seat)
        return [{**{k: v for k, v in e.items() if v is not None},
                 **({"seat": "you" if e["seat"] == me else "foe"} if "seat" in e else {})} for e in after.log or ()]

    # ---------------------------------------------------------------- the board
    def board(self, game: Floor, seat: str) -> dict[str, Any]:
        f, me = game, SEATS.index(seat)
        foe = 1 - me
        who = {me: "you", foe: "foe"}
        called = names(f, me)
        cards: dict[str, Any] = {}

        def piece(p: Piece) -> str:
            mine = p.seat == me
            card = _printed(p.card, mine) | {"called": called[p.id], "side": who[p.seat]}
            if p.card.kind == C.TRADER:
                moving = f.active == p.seat and f.phase == "main"
                card |= {"attack": f.attack(p), "health": f.health(p), "damage": p.damage,
                         "printed_attack": p.card.attack, "printed_health": p.card.health,
                         "debt": p.debt, "credit": p.credit, "can_borrow": f.room(p) if moving else 0,
                         "can_repay": p.debt - p.fresh if moving else 0, "debt_taken_this_turn": p.fresh if moving else 0,
                         "token": p.id[0] == "t",
                         "due_if_it_dies": 0 if p.has(C.INSURED) else f.due(p.seat, p),
                         "keywords": sorted(w for w in C.KEYWORDS if f.has(p, w)),
                         "spent": p.spent, "just_came": p.new, "can_attack": f.can_attack(p),
                         "cannot_block_this_turn": "no block" in p.now_words,
                         "dies_at_end_of_turn": C.ONE_DAY in p.words,
                         "gear": [_printed(g, mine) for _, g, _ in p.gear],
                         "bet_against": called.get(p.link) if p.link else None}
                for gid, g, _ in p.gear:   # it lies open on its Trader: whoever sees it put on is shown the card
                    shown(gid, g, mine, side=who[p.seat], on=p.id)
            if p.card.use is not None:
                card |= {"used_this_turn": p.used, "holds_cash": p.mark if p.card.kind == C.FIXTURE else None}
            cards[p.id] = card
            return p.id

        def shown(cid: str, card: Card, mine: bool = True, **more: Any) -> str:
            cards[cid] = _printed(card, mine) | {"called": called.get(cid, card.name)} | more
            return cid

        def face_down(h: Piece) -> str:
            cards[h.id] = {"name": "A face-down order", "called": called[h.id], "kind": C.HIDDEN, "side": "foe",
                           "face_down": True, "draw": "face-down", "art": None}
            return h.id

        def side(i: int) -> dict[str, Any]:
            s, own = f.seats[i], i == me
            return {"id": SEATS[i], "cash": s.cash, "cash_each_turn": s.cash_most,
                    "cash_next_turn": C.next_cash(f, i), **self._purse(f, i),
                    "due_if_all_die": f.due(i),
                    "rate_paid_so_far": s.paid, "attack_in_all": sum(f.attack(p) for p in s.floor),
                    "orders_this_turn": s.orders,
                    "hand": [shown(cid, c, cost=f.cost(c, i), printed_cost=c.cost) for cid, c in s.hand] if own else [],
                    "hand_size": len(s.hand), "library": len(s.library), "empty_draw_costs": s.dry + 1,
                    "floor": [piece(p) for p in s.floor], "fixtures": [piece(p) for p in s.fixtures],
                    "face_down": [shown(h.id, h.card, side="you") if own else face_down(h) for h in s.hidden],
                    "discard": [shown(cid, c, own) for cid, c in s.discard]}

        ask = f.ask if f.ask is not None and f.ask.seat == me else None
        return {"turn": f.day + 1, "active": who[f.active], "phase": "choice" if f.ask else f.phase,
                "goes_first": who[f.first], "tape": self._tape(f, me),
                "you": side(me), "foe": side(foe), "attack": self._attack(f, me),
                "swapping": list(f.sent) if f.phase == "deal" and f.active == me else [],
                "ask": {"words": ask.words, "options": [shown(cid, c) for cid, c in ask.options]} if ask else None,
                "cards": cards}

    def at_end(self, game: Floor, seat: str) -> dict[str, Any]:
        """The orders of theirs that never sprang are seen for what they were."""
        board = self.board(game, seat)
        for h in game.seats[1 - SEATS.index(seat)].hidden:
            board["cards"][h.id] = _printed(h.card, False) | {"called": f"their {h.card.name}", "side": "foe"}
        return board

    @staticmethod
    def _purse(f: Floor, i: int) -> dict[str, Any]:
        """A side's Capital, and what its next bill does to it if nobody does anything more: played on a copy. ``bill_takes``: all
        that is lost until then, by what takes it."""
        day = f.bill_day(i)
        bill, after, takes = C.reckon(f, i)
        return {"capital": max(0, f.seats[i].capital), "debt": f.seats[i].debt, "rate": f.rate(i, day), "bill": bill,
                "bill_day": day + 1, "capital_after_bill": after, "bill_takes": _parts(takes)}

    @staticmethod
    def _tape(f: Floor, me: int) -> list[dict[str, Any]]:
        """The days shown: the Rate of each, and each side's own Rate and bill on it with the floor as it stands (None: it
        has paid that day already), and whether it has nothing left once it has paid all of them until then."""
        coming = {i: C.reckon(f, i) for i in (me, 1 - me)}
        left = {i: after for i, (_, after, _) in coming.items()}

        def pays(i: int, day: int) -> tuple[int | None, int | None]:
            if day < f.bill_day(i):
                return None, None
            rate = f.rate(i, day)
            stays = sum(p.debt for p in f.seats[i].floor if C.ONE_DAY not in p.words)
            if day == f.bill_day(i):
                return rate, coming[i][0]
            left[i] -= rate * stays
            return rate, rate * stays

        days = []
        for day in range(f.day, f.day + C.TAPE_SHOWN):
            (yours, you), (theirs, they) = pays(me, day), pays(1 - me, day)
            days.append({"day": day + 1, "rate": f.tape[day], "your_rate": yours, "their_rate": theirs, "your_bill": you, "their_bill": they,
                         "you_out": you is not None and left[me] <= 0, "they_out": they is not None and left[1 - me] <= 0})
        return days

    def _attack(self, f: Floor, me: int) -> dict[str, Any] | None:
        """The attack lined up or being blocked, and both sides as it leaves them if it stands so (no face-down order
        springing)."""
        if f.phase not in ("main", "block"):
            return None
        end = C.forecast(f)
        if end is None:
            return {"done": f.fought, "line": [], "blocks": {}, "may_block": {}, "as_it_stands": None}
        alive = {p.id for p in end.traders()}
        return {"done": False, "line": list(f.sent), "blocks": {b: a for a, b in f.blocks.items()},
                "may_block": {a: [b.id for b in f.seats[1 - f.active].floor if f.can_block(b, f.find(a))] for a in f.sent},
                "as_it_stands": {**{who: self._purse(end, i) | {"fight_takes": _parts(C.takes(end.log, i))} for who, i in (("you", me), ("foe", 1 - me))},
                                 "tape": self._tape(end, me),
                                 "die": [p.id for p in f.traders() if p.id not in alive]}}

    # ---------------------------------------------------------------- the board in words
    def tell(self, board: dict[str, Any]) -> str:
        cards, you, foe = board["cards"], board["you"], board["foe"]

        def called(cid: Any) -> str:
            card = cards.get(cid) if isinstance(cid, str) else None
            return value(card["called"]) if isinstance(card, dict) and "called" in card else "?"

        def listed(row: Any) -> list[Any]:
            return row if isinstance(row, list) else []

        lines = [_NOW.get((board["phase"], board["active"]), "") if isinstance(board["phase"], str) else ""]
        days = [f"day {d['day']}: {value(d['rate'])}" for d in board["tape"] if isinstance(d, dict) and "day" in d]
        lines[0] = f"Turn {value(board['turn'])} of each side. {lines[0]} The Rate, {', '.join(days)}."

        def trader(cid: Any) -> str:
            card = cards.get(cid) if isinstance(cid, str) else None
            if not isinstance(card, dict) or "called" not in card:
                return "?"
            if card["kind"] != C.TRADER:
                holds = card.get("holds_cash")
                return called(cid) + (f" (holds {value(holds)} Cash)" if holds else "")
            facts = [f"{value(card['attack'])}/{value(card['health'])}",
                     f"Debt {value(card['debt'])} of {value(card['credit'])} Credit"]
            facts += [C.KEYWORDS[w][0] for w in listed(card["keywords"]) if w in C.KEYWORDS]
            facts += [words for key, words in _MARKS if card.get(key) is True]
            facts += [f"wears {value(g['name'])}" for g in listed(card["gear"]) if "name" in g]
            if card["bet_against"]:
                facts.append(f"bet against {value(card['bet_against'])}")
            return f"{called(cid)} ({', '.join(facts)})"

        for s, who in ((you, "You"), (foe, "They")):
            v = {k: value(x) for k, x in s.items() if not isinstance(x, list)}
            lines.append(
                f"{who}: {v['capital']} Capital, {v['cash']} Cash ({v['cash_next_turn']} next turn), {v['debt']} Debt. The next "
                f"bill is {v['bill']} on day {v['bill_day']} (Rate {v['rate']}), which leaves {v['capital_after_bill']} Capital; if "
                f"every Trader died, {v['due_if_all_die']} would fall due. Hand {v['hand_size']}, library "
                f"{v['library']}.")
            for key, title in (("floor", "Traders"), ("fixtures", "Fixtures"), ("face_down", "Face down")):
                if s[key]:
                    lines.append(f"  {title}: " + ("; ".join(trader(c) for c in listed(s[key])) or "?"))
            if s["discard"]:
                lines.append("  Discard: " + (", ".join(called(c) for c in listed(s["discard"])) or "?"))
        attack = board["attack"]
        if isinstance(attack, dict) and attack.get("line"):
            pairs = attack["blocks"] if isinstance(attack["blocks"], dict) else {}
            end = attack["as_it_stands"]
            lines.append("Attacking: " + ", ".join(called(c) for c in listed(attack["line"])) + "." + "".join(
                f" {called(b)} blocks {called(a)}." for b, a in pairs.items() if b != "unsure"))
            if isinstance(end, dict) and "die" in end:
                dead = ", ".join(called(c) for c in listed(end["die"])) or "nobody"
                then = [f"{value(end[k]['capital'])} Capital ({value(end[k]['capital_after_bill'])} after the next bill of "
                        f"{value(end[k]['bill'])})" for k in ("you", "foe")]
                lines.append(f"As it stands you end at {then[0]}, they at {then[1]}, and {dead} dies.")
        hand = []
        for cid in listed(you["hand"]):
            card = cards.get(cid) if isinstance(cid, str) else None
            if not isinstance(card, dict) or "called" not in card:
                hand.append("?")
                continue
            size = f", {value(card['attack'])}/{value(card['health'])}, Credit {value(card['credit'])}" \
                if card["kind"] in (C.TRADER, C.GEAR) else ""
            words = "".join(f", {C.KEYWORDS[w][0]}" for w in listed(card["keywords"]) if w in C.KEYWORDS)
            hand.append(f"{called(cid)} ({card['kind']}, costs {value(card['cost'])}{size}{words})")
        lines.append("Your hand: " + ("; ".join(hand) or "empty") + ".")
        if isinstance(board["ask"], dict) and "words" in board["ask"]:
            lines.append(f"{board['ask']['words']}: " + ", ".join(called(c) for c in listed(board["ask"]["options"])))
        return "\n".join(lines)


_NOW = {("deal", "you"): "Opening hands: you may swap any of your cards, once.", ("deal", "foe"): "They look over their hand.",
        ("main", "you"): "Your turn.", ("main", "foe"): "Their turn.", ("block", "foe"): "They attack; you choose the blocks.",
        ("block", "you"): "You attack; they choose the blocks.", ("choice", "you"): "A choice is open.",
        ("choice", "foe"): "A choice is open.", ("over", "you"): "The match is over.", ("over", "foe"): "The match is over."}
_MARKS = (("spent", "spent"), ("just_came", "just came"), ("cannot_block_this_turn", "cannot block this turn"),
          ("dies_at_end_of_turn", "dies when the turn ends"), ("used_this_turn", "used this turn"))
GAME = Finance()
