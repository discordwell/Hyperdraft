p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''    """The search for one turn, from ``sea`` on. What it has proved holds until the turn is over. ``open_``: nothing is hidden."""

    def __init__(self, sea: Sea, open_: bool = False):
        self.me, self.turn, self.open = sea.active, sea.turn, open_
''','''    """The search for one turn, from ``sea`` on. What it has proved holds until the turn is over. ``open_``: nothing is hidden.
    ``short``: it looks for a line without needless moves, and finds fewer."""

    def __init__(self, sea: Sea, open_: bool = False, short: bool = False):
        self.me, self.turn, self.open, self.short = sea.active, sea.turn, open_, short
''')
r('''        """How much is missing to a proof, before the position was looked into: more after more moves were ``made``, so that a
        line without a move that does nothing comes first."""
''','''        """How much is missing to a proof, before the position was looked into, after so many moves were ``made``."""
''')
r("        return 1 + STEP * made + MISSING * max(0, need - _at_once(sea)), 1\n","        missing = max(0, need - _at_once(sea))\n        return 1 + (made + 3 * missing if self.short else missing), 1\n")
r("NONE = -99\nSTEP, MISSING = 0, 1\n","NONE = -99\n")
open(p,'w').write(s)
p='src/ai/depths/think.py'; s=open(p).read()
r('''        self.win = Win(sea)
        return self.win.move(sea) if self.win.found(sea, self.effort.wins, late) else None
''','''        self.win = Win(sea)
        if not self.win.found(sea, self.effort.wins, late):
            return None
        short = Win(sea, short=True)
        if short.found(sea, self.effort.wins // 2, late):
            self.win = short
        return self.win.move(sea)
''')
open(p,'w').write(s)
p='src/ai/depths/bot.py'; s=open(p).read()
r("wins=1500, sight=300","wins=1500, sight=3000")
open(p,'w').write(s)
p='/tmp/suredepths/pos.py'; s=open(p).read()
s=s[:s.index("import src.ai.depths.bot as NB")]
open(p,'w').write(s)
