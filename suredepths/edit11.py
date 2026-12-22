p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''        if sea.winner is None and any(["end" in h.card.on for h in sea.sides[self.me].standing]):
            sea = _after(sea, END) if _after(sea, END).winner == self.me else sea
        if sea.winner is not None:
            return (0, NEVER) if sea.winner == self.me else (NEVER, 0)
''','''        if sea.winner is not None:
            return (0, NEVER) if sea.winner == self.me else (NEVER, 0)
        if any(["end" in h.card.on for h in sea.sides[self.me].standing]) and _after(sea, END).winner == self.me:
            return 0, NEVER
''')
r('''        """The move of the proof."""
        for move in [END] + different(sea, moves(sea)):
            if move is END:
                if _after(sea, END).winner == self.me:
                    return move
            elif move.kind != "end" and all([self.missing.get(place(after), (1, 1))[0] == 0 or after.winner == self.me
                                             for after in self._outcomes(sea, move)]):
                return move
        return None
''','''        """The move of the proof; of several a shot at the Flagship."""
        if _after(sea, END).winner == self.me:
            return END
        at_it = (FLAG_IDS[1 - self.me],)
        listed = [move for move in different(sea, moves(sea)) if move.kind != "end"]
        for move in sorted(listed, key=lambda m: m.kind != "fire" or m.targets != at_it):
            if all([after.winner == self.me or self.missing.get(place(after), (1, 1))[0] == 0 for after in self._outcomes(sea, move)]):
                return move
        return None
''')
r("from src.engine.depths_core import (BOAT, CRUSH, FLAG_IDS, MINE, SURFACE, Boat, Card, Held, Move, Sea, do,\n                                    moves)","from src.engine.depths_core import BOAT, CRUSH, FLAG_IDS, MINE, SURFACE, Boat, Card, Held, Move, Sea, do, moves")
open(p,'w').write(s)
