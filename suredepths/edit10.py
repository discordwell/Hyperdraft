p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''        place = place(root)
        self.missing[place] = self._guess(root)
        while self.missing[place][0] > 0 and self.missing[place][1] > 0 and self._goes_on():
            self._search(root, place, NEVER, NEVER)
        return self.missing[place][0] == 0''','''        at = place(root)
        self.missing[at] = self._guess(root)
        while self.missing[at][0] > 0 and self.missing[at][1] > 0 and self._goes_on():
            self._search(root, at, NEVER, NEVER)
        return self.missing[at][0] == 0''')
r("def _search(self, sea: Sea, place: Any,","def _search(self, sea: Sea, at: Any,")
r("self.missing[place] = now","self.missing[at] = now")
open(p,'w').write(s)
p='src/ai/depths/think.py'; s=open(p).read()
r('''        """What the position is worth after the other side's shots back."""
        if sea.winner is None:
            do(sea, END)
            sea = shots_back(sea)
        return value(sea, self.seat)
''','''        """What the position is worth after the other side's shots back. Lost is lost, but the better position before them is
        still the better one: they may not see it."""
        before = value(sea, self.seat)
        if sea.winner is None:
            do(sea, END)
            sea = shots_back(sea)
        after = value(sea, self.seat)
        return after if after > -WIN else 0.1 * before - WIN
''')
r('''carry_on(after, self.seat, self.effort.ahead) - TIRED * len(found[i])''','''carry_on(after, self.seat, self.effort.ahead) * (1 - TIRED * len(found[i]))''')
open(p,'w').write(s)
p='scripts/compile_cores.py'; s=open(p).read()
r('''"src/ai/depths/judge.py", "src/ai/depths/think.py"]''','''"src/ai/depths/judge.py", "src/ai/depths/win.py", "src/ai/depths/think.py"]''')
open(p,'w').write(s)
