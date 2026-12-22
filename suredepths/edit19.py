p='src/ai/depths/think.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''    def turn(self, sea: Sea, late: Callable[[], bool] = lambda: False) -> list[Move]:
        """The moves of the turn from here, the last of them ``end`` unless it wins."""
        return self.lines(sea, 1, late)[0]

    def lines(self, sea: Sea, n: int, late: Callable[[], bool] = lambda: False) -> list[list[Move]]:
        """The best ``n`` ways to go on, best first: a turn of its own, or one answer to a shot."""
''','''    def turn(self, sea: Sea, late: Callable[[], bool] = lambda: False, last: Optional[Callable[[], bool]] = None) -> list[Move]:
        """The moves of the turn from here, the last of them ``end`` unless it wins."""
        return self.lines(sea, 1, late, last)[0]

    def lines(self, sea: Sea, n: int, late: Callable[[], bool] = lambda: False,
              last: Optional[Callable[[], bool]] = None) -> list[list[Move]]:
        """The best ``n`` ways to go on, best first: a turn of its own, or one answer to a shot. After ``late`` it only looks
        whether the best of them leaves its Flagship to what is in sight, until ``last``."""
''')
r("[line for _, line, _ in kept[self.effort.ends:]], late)","[line for _, line, _ in kept[self.effort.ends:]], last or late)")
open(p,'w').write(s)
p='src/ai/depths/bot.py'; s=open(p).read()
r('''        late = self._late()
        sure = self.thinker.sure(sea, self._late(0.25)) if self.level.effort.wins else None
        return [sure] if sure is not None else self.thinker.turn(sea, late)
''','''        soon, late, last = self._late(0.2), self._late(0.8), self._late()
        sure = self.thinker.sure(sea, soon) if self.level.effort.wins else None
        return [sure] if sure is not None else self.thinker.turn(sea, late, last)
''')
open(p,'w').write(s)
