W='~/wt/h-scp/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('src/ai/scp/registry.py',
("from typing import Any\n","from typing import Any, Optional, Sequence\n"),
("""def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
""","""def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any, lists: Optional[Sequence[Sequence[str]]] = None) -> Match:
    \"\"\"``lists``: other cards for the two leaders, by their keys, in place of what the decks hold (the road's).\"\"\"
"""),
("    site = C.deal((guards.boss, list(guards.cards)), (thieves.boss, list(thieves.cards)), seed, FRONT)\n",
"""    cards = [[C.BOOK[key] for key in own] for own in lists] if lists else [guards.cards, thieves.cards]
    for deck, own in zip((guards, thieves), cards):
        if any(c.side != deck.side for c in own):
            raise ValueError(f"{deck.name} cannot use a card of the other side")
    site = C.deal((guards.boss, list(cards[0])), (thieves.boss, list(cards[1])), seed, FRONT)
"""),
)
sub('src/table/games/scp.py',
("""def face(s: Any, c: int, me: int) -> dict[str, Any]:
    \"\"\"What is printed on a card, with what this match has changed about it, as ``me`` reads it.\"\"\"
    card = s.cards[c]
    out = {"name": card.name, "kind": card.kind, "side": SEATS[card.side], "art": art(card), "cost": card.cost,
           **worded(card.on["spent"] if c in s.marks and "spent" in card.on else card.text, card.side, me)}
    if card.kind == MONSTER:
        out.update(need=card.need, worth=s.plus[c] if c in s.plus else card.worth)
    if card.door:  # closing it is all it is ever paid for, and the leader has a say in that
        out.update(door=card.door, strength=card.strength, bite=card.bite, cost=s.price(c, -1), printed=card.cost, cost_by=priced(s, c))
    if card.kind == C.CREW:
        out.update(breaks=list(card.breaks), power=card.power)
    return out
""","""def printed(card: C.Card) -> dict[str, Any]:
    \"\"\"What is printed on a card.\"\"\"
    out = {"name": card.name, "kind": card.kind, "side": SEATS[card.side], "art": art(card), "cost": card.cost, "text": card.text}
    if card.kind == MONSTER:
        out.update(need=card.need, worth=card.worth)
    if card.door:
        out.update(door=card.door, strength=card.strength, bite=card.bite, printed=card.cost, cost_by=[])
    if card.kind == C.CREW:
        out.update(breaks=list(card.breaks), power=card.power)
    return out


def face(s: Any, c: int, me: int) -> dict[str, Any]:
    \"\"\"What is printed on a card, with what this match has changed about it, as ``me`` reads it.\"\"\"
    card = s.cards[c]
    out = {**printed(card), **worded(card.on["spent"] if c in s.marks and "spent" in card.on else card.text, card.side, me)}
    if card.kind == MONSTER:
        out.update(worth=s.plus[c] if c in s.plus else card.worth)
    if card.door:  # closing it is all it is ever paid for, and the leader has a say in that
        out.update(cost=s.price(c, -1), cost_by=priced(s, c))
    return out
"""),
("from src.cards.scp.site import CREWS, DECKS, SITES\n","from src.cards.scp.site import CREWS, DECKS, FRONT, SITES\n"),
("from src.table.telling import value\n","from src.table.road import Way\nfrom src.table.telling import value\n"),
)
s=open(W+'src/table/games/scp.py').read()
i=s.index("class SCP(TableGame):")
s=s[:i]+'''class Robbed(Way):
    """A site takes cards from sites and a crew from crews: neither can use what belongs to the other side."""

    takes = 3

    def list_of(self, deck: str) -> Sequence[str]:
        return [card.key for card in DECKS[deck].cards]

    def most(self, card: str) -> int:
        """Four, as of The Doorbell Colony and The Bell Under Water."""
        d = C.BOOK.get(card)
        return 4 if d and d.kind != C.BOSS and d is not FRONT else 0

    def face(self, card: str) -> dict[str, Any]:
        return printed(C.BOOK[card])


'''+s[i:]
open(W+'src/table/games/scp.py','w').write(s)
