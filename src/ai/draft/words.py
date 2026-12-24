"""The names of things and moves in a drafted match, as the person or an AI at the table reads them.

Every move's words stand alone: "Cast Terminate on their Grave Titan". Two of a kind on one side of the table are told
apart by where they stand: "Goblin", "2nd Goblin"."""
from __future__ import annotations

from typing import Any, Iterable, Optional

from src.engine import draft_core as D

COLOUR = {"W": "white", "U": "blue", "B": "black", "R": "red", "G": "green"}
NTH = {2: "2nd", 3: "3rd"}
STEP = {"main1": "main phase", "main2": "second main phase"}


def listed(names: Iterable[str]) -> str:
    names = list(names)
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1] if names else "nothing"


class Words:
    """Names as ``seat`` (0 or 1) says them."""

    def __init__(self, g: D.Game, seat: int):
        self.g, self.seat = g, seat

    def name(self, oid: Optional[str]) -> str:
        """A card's bare name."""
        return self.g.obj[oid].card.name if oid in self.g.obj else "it"

    def thing(self, ref: Optional[str]) -> str:
        """Anything a move may name: a player, a permanent, a card somewhere, a spell on the stack."""
        g = self.g
        if ref is None:
            return "nothing"
        if D.is_player(ref):
            return "you" if D.seat_of(ref) == self.seat else "them"
        item = next((it for it in g.stack if it.id == ref), None)
        if item is not None:
            return item.card.name if item.kind == "spell" else f"the ability of {item.card.name}"
        o = g.obj.get(ref)
        if o is None:
            return "it"
        if o.zone == "grave":
            whose = "your" if o.owner == self.seat else "their"
            return f"{self._numbered(o, g.grave[o.owner])} in {whose} graveyard"
        if o.zone != "bf":
            return self._numbered(o, g.hand[o.owner] if o.zone == "hand" and o.owner == self.seat else [])
        side = [i for i in g.bf if g.obj[i].ctl == o.ctl]
        return ("your " if o.ctl == self.seat else "their ") + self._numbered(o, side)

    def _numbered(self, o: D.Obj, among: list[str]) -> str:
        same = [i for i in among if self.g.obj[i].card.name == o.card.name]
        k = same.index(o.id) + 1 if o.id in same else 1
        return o.card.name if k == 1 else f"{NTH.get(k, f'{k}th')} {o.card.name}"

    def yours(self, oid: str) -> str:
        """A thing of whoever moves: "Goblin", without whose it is."""
        return self.thing(oid).removeprefix("your ").removeprefix("their ")

    # ---------------------------------------------------------------- moves
    def move(self, move: tuple) -> str:
        kind = move[0]
        if kind == "pass":
            return self.passing()
        if kind == "land":
            return f"Play {self.yours(move[1])}"
        if kind == "cast":
            return self.cast(move)
        if kind in ("act", "mana"):
            act = self.g.obj[move[1]].card.acts[move[2]]
            what = f"{self.yours(move[1])}: {act.label}" if act.label else f"Use {self.yours(move[1])}"
            return what + self.aimed(move[3] if len(move) > 3 else ())
        if kind == "attack":
            return f"Attack with {listed(self.yours(i) for i in move[1])}" if move[1] else "No attack"
        if kind == "block":
            return "; ".join(f"{self.yours(b)} blocks {self.name(a)}" for b, a in move[1]) or "No blocks"
        if kind == "keep":
            return "Keep this hand"
        if kind == "mulligan":
            return "Draw a new hand, one card smaller"
        if kind == "pick":
            return self.pick(move[1])
        return kind

    def aimed(self, refs: tuple) -> str:
        aims = [self.thing(r) for r in refs if r is not None]
        return f" → {listed(aims)}" if aims else " without a target" if refs else ""

    def cast(self, move: tuple) -> str:
        _, oid, how, refs, x, kick, m = move
        card = self.g.obj[oid].card
        words = f"Cast {self.yours(oid)}"
        if x:
            words += f" with X = {x}"
        if kick:
            words += " with kicker" if card.kick_pay is None else ", sacrificing a creature"
        if how == "flashback":
            words = f"Flash back {card.name}"
        elif how == "evoke":
            words += " for its evoke cost"
        elif how == "free":
            words = words.replace(self.yours(oid), f"{card.name} free", 1)
        if len(card.modes) > 1:
            words += f" ({card.modes[m].label.lower()})"
        return words + self.aimed(refs)

    def passing(self) -> str:
        g, a = self.g, self.g.ask
        if a is not None and a.kind == "main":
            return "To combat" if g.step == "main1" else "End turn"
        if g.stack:
            top = g.stack[-1]
            what = top.card.name
            if top.takes in g.obj and top.ctl == self.seat:
                return f"Let {self.name(top.takes)} go"
            return f"Let {what} happen" if top.kind == "spell" else f"Let {what}'s ability happen"
        return {"combat": "Let them attack", "attack": "No answer to the attack", "blocks": "On to the damage",
                "end": "Let their turn end"}.get(a.window if a is not None else "", "Go on")

    def pick(self, option: Any) -> str:
        a = self.g.ask
        source = self.name(a.source) if a.source else ""
        asked = a.prompt.rstrip("?")
        if option is True:
            return f"{source}: {asked[:1].lower() + asked[1:]}" if source else asked
        if option is False:
            return f"{source}: don't" if source else "No"
        if option is None:
            none = a.none or "no more"
            return f"{source}: {none}" if source else none[:1].upper() + none[1:]
        if isinstance(option, tuple):
            head = option[0]
            if head == "cast":
                return self.cast(option)
            if head in ("top", "bottom"):
                return f"Leave {self.name(option[1])} on top" if head == "top" else f"Put {self.name(option[1])} on the bottom"
            if head == "scry":
                stay, under = ([self.name(i) for i in part] for part in option[1:])
                if not stay:
                    return f"Put {listed(under)} on the bottom"
                return f"Leave {', then '.join(stay)} on top" + (f" and put {listed(under)} on the bottom" if under else "")
            if head == "grave":
                return f"Put {self.name(option[1])} into the graveyard"
            if head == "colour":
                return f"Protection from {COLOUR[option[1]]}"
            return f"{source}: {option[-1]}"
        if a.window == "order":
            return f"{self.yours(a.source)} hits {self.thing(option)}"
        if a.again:
            return f"Counter {len(a.got) + 1} of {a.of} on {self.thing(option)}"
        if a.kind == "target":
            return f"{source} → {self.thing(option)}"
        if a.of > 1 or a.window in ("cleanup", "bottom") or a.prompt == "Discard":      # one of several: "Tap your Thopter"
            return f"{asked.split()[0]} {self.thing(option)}" + (" on the bottom" if a.window == "bottom" else "")
        return f"{asked}: {self.thing(option)}"
