p='src/ai/kindling/bot.py'; s=open(p).read()
s=s.replace('''            found.setdefault(self._made_up(world, who, self.effort.odd if n else 0.0))
        return list(found)

    def _made_up(self, st: State, who: int, odd: float) -> Line:
        turn, cards, line = st.turn, len(st.sides[who].deck), []
''','''            keep = self.rng.choice(KEEP) if n else 0.0
            kept = {id for id, _ in st.sides[who].hand if self.rng.random() < keep}
            found.setdefault(self._made_up(world, who, self.effort.odd if n else 0.0, kept))
        return list(found)

    def _made_up(self, st: State, who: int, odd: float, kept: Collection[str]) -> Line:
        """A turn as the quick player would have it, without the cards of ``kept`` and with ``odd`` moves in between."""
        turn, cards, line = st.turn, len(st.sides[who].deck), []
''')
s=s.replace('''            line.append(move or pick(st, self.rng))''','''            line.append(move or pick(st, self.rng, kept))''')
s=s.replace('''LONGEST = 30  # moves of one turn
''','''LONGEST = 30  # moves of one turn
KEEP = (0.0, 0.15, 0.4)  # how much of the hand a made-up turn holds back
''').replace('from typing import Any, Callable, Optional','from typing import Any, Callable, Collection, Optional')
open(p,'w').write(s)
