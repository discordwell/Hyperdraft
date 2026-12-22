p='src/ai/depths/win.py'; s=open(p).read()
i=s.index("class Win:"); j=s.index("    def _goes_on(self)")
s=s[:i]+'''class Win:
    """The search for one turn, from ``sea`` on. What it has proved holds until the turn is over."""

    def __init__(self, sea: Sea):
        self.me, self.turn = sea.active, sea.turn
        self.hand = {held.id for held in sea.sides[self.me].hand}  # what is drawn later is a blank
        self.left = 0  # positions it may still look into
        self.late: Callable[[], bool] = lambda: False
        self.shapes: dict[str, Card] = {}  # the blank that stands for each dark shape
        self.missing: dict[Any, tuple[int, int]] = {}  # by position: about how many to a proof that it wins, and that it does not

    def found(self, sea: Sea, nodes: int, late: Callable[[], bool]) -> bool:
        """Whether a line that surely wins was found in ``nodes`` positions."""
        self.left, self.late = nodes, late
        root = self._as_seen(sea)
        place = _place(root)
        self.missing[place] = self._guess(root)
        while self.missing[place][0] > 0 and self.missing[place][1] > 0 and self._goes_on():
            self._search(root, place, NEVER, NEVER)
        return self.missing[place][0] == 0

    def move(self, sea: Sea) -> Optional[Move]:
        """The next move of the line that was found, whatever the other side has answered; None where none was."""
        root = self._as_seen(sea)
        return self._proved(root) if self.missing.get(_place(root), (1, 1))[0] == 0 else None

'''+s[j:]
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''        mine.library = [Held(f"?{i}", BLANK) for i in range(len(mine.library))]
''','''        mine.library = [Held(f"?{i}", BLANK) for i in range(len(mine.library))]
        mine.hand = [held if held.id in self.hand else Held(held.id, BLANK) for held in mine.hand]
''')
open(p,'w').write(s)
p='/tmp/suredepths/lab.py'; s=open(p).read()
r("    if i: T.redeal(s,me,rng)\n","    if i: T.redeal(s,me,rng)\n    s.sides[me].library=[C.Held(h.id,BLANK) for h in s.sides[me].library]\n")
r("from src.table.patience import Patience\n","from src.table.patience import Patience\nfrom src.ai.depths.exact import NOTHING as BLANK\n")
open(p,'w').write(s)
