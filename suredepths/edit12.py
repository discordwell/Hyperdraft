p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''        self.missing[at] = self._guess(root)
''','''        self.missing[at] = self._guess(root, 0)
''')
r("            self._search(root, at, NEVER, NEVER)\n","            self._search(root, at, 0, NEVER, NEVER)\n")
r('''    def _guess(self, sea: Sea) -> tuple[int, int]:
        """How much is missing to a proof, before the position was looked into."""
''','''    def _guess(self, sea: Sea, made: int) -> tuple[int, int]:
        """How much is missing to a proof, before the position was looked into: more after more moves were ``made``, so that a
        line without a move that does nothing comes first."""
''')
r("        return 1 + max(0, need - _at_once(sea)), 1\n","        return 1 + STEP * made + MISSING * max(0, need - _at_once(sea)), 1\n")
r("    def _tries(self, sea: Sea) ->","    def _tries(self, sea: Sea, made: int) ->")
r("self.missing[key] = self._guess(after)","self.missing[key] = self._guess(after, made + 1)")
r("def _search(self, sea: Sea, at: Any, wins","def _search(self, sea: Sea, at: Any, made: int, wins")
r("        tries = self._tries(sea)\n","        tries = self._tries(sea, made)\n")
r("self._search(left[weakest][2], left[weakest][1], min(","self._search(left[weakest][2], left[weakest][1], made + 1, min(")
r("NONE = -99\n","NONE = -99\nSTEP, MISSING = 0, 1\n")
open(p,'w').write(s)
