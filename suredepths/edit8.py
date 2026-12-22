p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''    """The search for one turn, from ``sea`` on. What it has proved holds until the turn is over."""

    def __init__(self, sea: Sea):
        self.me, self.turn = sea.active, sea.turn
''','''    """The search for one turn, from ``sea`` on. What it has proved holds until the turn is over. ``open_``: nothing is hidden."""

    def __init__(self, sea: Sea, open_: bool = False):
        self.me, self.turn, self.open = sea.active, sea.turn, open_
''')
r('''        """The position with blanks for what the side cannot see. What the other side may hold lies in its library."""
        seen = sea.copy()
''','''        """The position with blanks for what the side cannot see. What the other side may hold lies in its library."""
        seen = sea.copy()
        if self.open:
            return seen
''')
r('''def _place(sea: Sea)''','''def doomed(sea: Sea, nodes: int, late: Callable[[], bool] = lambda: False) -> bool:
    """Whether the side to move, if it ends its turn here, surely loses in the next one to what it can see: to the boats it
    knows and the orders in force, without a card or a shape it does not know."""
    me = sea.active
    world = sea.copy()
    for side in world.sides:
        side.library = [Held(f"?{i}", BLANK) for i in range(len(side.library))]
    theirs = world.sides[1 - me]
    theirs.hand = [Held(f"?h{i}", BLANK) for i in range(len(theirs.hand))]
    for b in world.boats.values():
        if b.side != me and not b.known:
            b.card, b.extra = Card("?", BOAT, power=-99, hull=99, top=b.depth, floor=b.depth), 0
    do(world, END)
    if world.winner is not None:
        return world.winner != me
    return Win(world, True).found(world, nodes, late)


def _place(sea: Sea)''')
open(p,'w').write(s)

p='src/ai/depths/think.py'; s=open(p).read()
i=s.index("    def lines(self"); j=s.index("    def _tried(self")
print(s[i:j])
