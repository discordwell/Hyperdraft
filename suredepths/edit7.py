p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''    def _covered(self, sea: Sea) -> Sea:
        """A shape that was guessed at and is still not known is a blank again."""
        for id_''','''    def _covered(self, sea: Sea) -> Sea:
        """A shape that was guessed at and is still not known is a blank again, and what the other side drew may be any card."""
        theirs = sea.sides[1 - self.me]
        if theirs.hand:
            _hold(sea, 1 - self.me, [h.card for h in theirs.library + theirs.hand])
        for id_''')
r("_hold(sea, 1 - self.me, [h.card for h in sea.sides[1 - self.me].library] + [boat.card])","_hold(sea, 1 - self.me, [h.card for h in theirs.library] + [boat.card])")
open(p,'w').write(s)
