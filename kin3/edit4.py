def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='src/ai/kindling/bot.py'
sub(p,'''the one that ends best."""
from''','''the one that ends best. Before all that it looks for a win in its hand (``win.py``)."""
from''')
sub(p,'''from src.ai.kindling.quick import pick, play_on
''','''from src.ai.kindling.quick import pick, play_on
from src.ai.kindling.win import winning
''')
sub(p,'''    tidy: int = 0  # deals in which the best turn is looked at again without each of its moves
''','''    tidy: int = 0  # deals in which the best turn is looked at again without each of its moves
    wins: int = 0  # moves tried in looking for a sure win of several; one of a single move is always seen
''')
sub(p,'again=60, tidy=12)','again=60, tidy=12, wins=6000)')
sub(p,'''        if self._turn != st.turn or not self._line or self._line[0] not in able:
            best = self.ranked(st, self.effort.seconds)[0][0]
            self._turn, self._line = st.turn, list(self.tidied(st, best) if self.effort.tidy else best)
''','''        anew = self._turn != st.turn or not self._line or self._line[0] not in able
        won = winning(st, self.effort.wins if anew else 0)
        if won is not None:
            self._line = list(won)
        elif anew:
            best = self.ranked(st, self.effort.seconds)[0][0]
            self._line = list(self.tidied(st, best) if self.effort.tidy else best)
        self._turn = st.turn
''')
p='src/ai/kindling/win.py'
sub(p,'''    line = Search(me, st.turn, nodes).line(world)
    if line is not None:
        for i, m in enumerate(line):
            if m.source.startswith("?") or any([t.startswith("?") for t in m.targets]):
                return line[:i]
    return line
''','''    search = Search(me, st.turn, nodes)
    line = search.line(world)
    if line is None:
        return None
    i = 0
    while i < len(line) - 1:  # without what it does not need
        fewer = line[:i] + line[i + 1:]
        if search.wins(world.copy(), fewer):
            line = fewer
        else:
            i += 1
    return next((line[:i] for i, m in enumerate(line) if any([id.startswith("?") for id in (m.source, *m.targets)])), line)
''')
sub(p,'''    def over(self, st: State) -> bool:''','''    def wins(self, st: State, line: Line) -> bool:
        """Whether these moves can be made and win by themselves. ``st`` is used up."""
        for m in line:
            if m not in C.moves(st):
                return False
            C.do(st, m)
        return self.over(st)

    def over(self, st: State) -> bool:''')
sub(p,"import ANY, Being, Card, Move, Per, Side, State","import ANY, Being, Card, Move, Per, State")
p='src/table/games/kindling.py'
sub(p,'''        for line, _ in bot.ranked(game.st, seconds)[:LINES]:
''','''        won = winning(game.st, bot.effort.wins)
        for line in [won] if won else [line for line, _ in bot.ranked(game.st, seconds)[:LINES]]:
''')
sub(p,'''from src.ai.kindling.quick import play_on
''','''from src.ai.kindling.quick import play_on
from src.ai.kindling.win import winning
''')
sub('scripts/compile_cores.py','for part in ("judge", "quick", "bot"))],\n    "minecraft"','for part in ("judge", "quick", "win", "bot"))],\n    "minecraft"')
