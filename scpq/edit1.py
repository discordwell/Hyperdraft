p='src/table/games/scp.py'
t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a)
    t=t.replace(a,b)
sub("import random\nimport time\nfrom dataclasses", "import random\nimport time\nfrom collections import Counter\nfrom dataclasses")
sub('''def art(card: C.Card) -> str:
    return f"scp/{card.art}.png"
''','''def art(card: C.Card) -> str:
    return f"scp/{card.art}.png"


def face(s: Any, c: int) -> dict[str, Any]:
    """What is printed on a card, with what this match has changed about it."""
    card = s.cards[c]
    out = {"name": card.name, "kind": card.kind, "side": SEATS[card.side], "art": art(card), "cost": card.cost,
           "text": card.on["spent"] if c in s.marks and "spent" in card.on else card.text}
    if card.kind == MONSTER:
        out.update(need=card.need, worth=s.plus[c] if c in s.plus else card.worth)
    if card.door:
        out.update(door=card.door, strength=card.strength, bite=card.bite)
    if card.kind == C.CREW:
        out.update(breaks=list(card.breaks), power=card.power)
    return out


def unseen(s: Any) -> dict[str, Any]:
    """The guards' cards the thieves have not seen, as the thieves can count them: how many there are in the deck, the
    hand and the cells together, and which of them are monsters. It says nothing of where any of them lies."""
    left = [s.cards[c] for zone in (s.deck[GUARDS], s.hand[GUARDS], [x.card for x in s.cells if x.card >= 0]) for c in zone
            if c not in s.seen]
    monsters = Counter(card for card in left if card.kind == MONSTER)
    return {"cards": len(left), "monsters": [
        {"name": m.name, "art": art(m), "need": m.need, "worth": m.worth, "left": n}
        for m, n in sorted(monsters.items(), key=lambda x: (-x[0].worth, -x[0].need, x[0].name))]}
''')
sub('''            card = s.cards[c]
            face = {"name": card.name, "kind": card.kind, "side": SEATS[card.side], "art": art(card), "cost": card.cost,
                    "text": card.on["spent"] if c in s.marks and "spent" in card.on else card.text}
            if card.kind == MONSTER:
                face.update(need=card.need, worth=s.plus[c] if c in s.plus else card.worth)
            if card.door:
                face.update(door=card.door, strength=card.strength, bite=card.bite)
            if card.kind == C.CREW:
                face.update(breaks=list(card.breaks), power=card.power)
            cards[key] = {**face, **now}
            return key
''','''            cards[key] = {**face(s, c), **now}
            return key
''')
sub('''                "cells": [cell(p) for p in range(1, len(s.cells))],
''','''                "cells": [cell(p) for p in range(1, len(s.cells))], "unseen": unseen(s),
''')
sub('''            if isinstance(e.get("place"), int):
                e["place"] = f"cell/{e['place']}"
            e.pop("target", None)
''','''            if isinstance(e.get("place"), int):
                e["place"] = f"cell/{e['place']}"
            if e["what"] == "over":  # told here and not by ``board``: a preview draws a board of cards it only guessed
                e["behind"] = [{"place": f"cell/{p}", "heat": at.heat, "card": face(s, at.card)}
                               for p, at in enumerate(s.cells) if at.card >= 0]
            e.pop("target", None)
''')
sub('''        cells = b["cells"] if isinstance(b["cells"], list) else []
        return "\\n".join(said + [self.cell(n, cell) for n, cell in enumerate(cells, 1)])
''','''        cells = b["cells"] if isinstance(b["cells"], list) else []
        return "\\n".join(said + [self.cell(n, cell) for n, cell in enumerate(cells, 1)] + self.unseen(b["unseen"]))

    def unseen(self, left: Any) -> list[str]:
        if _unsure(left) or not isinstance(left["monsters"], list):
            return []
        what = ", ".join(f"{value(m['left'])} {value(m['name'])} (needs {value(m['need'])}, worth {value(m['worth'])})"
                         for m in left["monsters"] if not _unsure(m))
        return [f"Of the guards' cards in the deck, the hand and the cells, the thieves have not seen {value(left['cards'])}. "
                f"The monsters among those: {what or 'none'}."]
''')
open(p,'w').write(t)
