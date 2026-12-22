p='src/ai/depths/think.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
i=s.index("def _likeness(sea"); j=s.index("def answered(sea: Sea)"); helpers=s[i:j]; s=s[:i]+s[j:]
r('''from src.ai.depths.judge import JUDGE, chance
from src.engine.depths_core import BOAT, MINE, Held, Move, Sea, do, moves, to_move

WIN = 100.0
END = Move("end")
''','''from src.ai.depths.judge import JUDGE, chance
from src.ai.depths.win import END, Win, different, doomed, place
from src.engine.depths_core import BOAT, MINE, Held, Move, Sea, do, moves, to_move

WIN = 100.0
''')
s=s.replace("_key(","place(")
r('''    ahead: int = 3  # ... for so many turns of either side, and judged there
''','''    ahead: int = 3  # ... for so many turns of either side, and judged there
    wins: int = 0   # positions looked into for a win this turn that nothing can stop, before all else
    sight: int = 0  # the same to see whether a line leaves the other side such a win next turn
''')
r('''        self.seat, self.effort, self.rng = seat, effort, rng

''','''        self.seat, self.effort, self.rng = seat, effort, rng
        self.win: Optional[Win] = None  # what is known of a sure win in this turn

''')
r('''    def turn(self, sea: Sea, late''','''    def sure(self, sea: Sea, late: Callable[[], bool] = lambda: False) -> Optional[Move]:
        """The next move of a line that wins this turn whatever is hidden and whatever the other side answers, if it finds one."""
        if self.win is not None and self.win.turn == sea.turn:
            move = self.win.move(sea)
            if move is not None:
                return move
        self.win = Win(sea)
        return self.win.move(sea) if self.win.found(sea, self.effort.wins, late) else None

    def turn(self, sea: Sea, late''')
r('''        ends = sorted(self._beam(root, late), key=lambda e: -e[0])[:self.effort.ends]
''','''        kept = sorted(self._beam(root, late), key=lambda e: -e[0])
        ends = kept[:self.effort.ends]
''')
r('''            found = self._tried(sea, found[:self.effort.lines], late) + found[self.effort.lines:]
        return''','''            found = self._tried(sea, found[:self.effort.lines], late) + found[self.effort.lines:]
        if self.effort.sight:
            safe = self._safe(root, found + [line for _, line, _ in kept[self.effort.ends:]], late)
            found = safe + [line for line in found if line not in safe]
        return''')
r('''    def _tried(self, sea''','''    def _safe(self, root: Sea, lines: list[list[Move]], late: Callable[[], bool]) -> list[list[Move]]:
        """The first of these lines after which the other side has no sure win in what the seat sees of it, or none."""
        for i, line in enumerate(lines):
            if i and late():
                break
            after = self._replayed(root, line)
            if after.winner is None and not doomed(after, self.effort.sight, late):
                return [line]
        return []

    def _tried(self, sea''')
open(p,'w').write(s)
p='src/ai/depths/win.py'; s=open(p).read()
r('''from src.ai.depths.think import END, different, _key
''','')
r('''NEVER = 1000000
''','''END = Move("end")
NEVER = 1000000
''')
r('''def _place(sea: Sea) -> tuple:
    return (_key(sea), sea.cold, sea.winner)
''',helpers.replace("def _key(sea: Sea) -> tuple:\n","def place(sea: Sea) -> tuple:\n    \"\"\"What tells one position of a turn from another.\"\"\"\n").replace("sea.light, sea.lit, me.unanswerable, sea.active)","sea.light, sea.lit, sea.cold, me.unanswerable, sea.active, sea.winner)").rstrip()+"\n")
s=s.replace("_place(","place(")
open(p,'w').write(s)
p='src/ai/depths/bot.py'; s=open(p).read()
r('''            self.plan = self.thinker.turn(sea, self._late())
''','''            self.plan = self._turn(sea)
''')
r('''    def _late(self) -> Callable[[], bool]:
        if self.clock is None:
            return lambda: False
        clock, end = self.clock, self.clock() + self.level.seconds
''','''    def _turn(self, sea: C.Sea) -> list[C.Move]:
        late = self._late()
        sure = self.thinker.sure(sea, self._late(0.25)) if self.level.effort.wins else None
        return [sure] if sure is not None else self.thinker.turn(sea, late)

    def _late(self, part: float = 1.0) -> Callable[[], bool]:
        if self.clock is None:
            return lambda: False
        clock, end = self.clock, self.clock() + part * self.level.seconds
''')
r("lines=6, tries=90, ahead=3), 3.0)","lines=6, tries=90, ahead=3, wins=1500, sight=300), 3.0)")
open(p,'w').write(s)
