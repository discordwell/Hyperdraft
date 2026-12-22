def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='src/ai/kindling/bot.py'
sub(p,'''    wins: int = 0  # moves tried in looking for a sure win of several; one of a single move is always seen
''','''    #: moves tried in looking for a sure win: each time more, as long as the time before was quick. A win of a single move is always seen
    wins: tuple[int, ...] = (0,)
''')
sub(p,'tidy=12, wins=6000)','tidy=12, wins=(1500, 6000))')
sub(p,'''        won = winning(st, self.effort.wins if anew else 0)
''','''        won = self.sure(st) if anew else winning(st, 0)
''')
sub(p,'''    def ranked(self, st: State, seconds: float)''','''    def sure(self, st: State) -> Optional[Line]:
        """A line that wins this turn whatever is hidden, if it finds one in a small part of its time."""
        for nodes in self.effort.wins:
            began = self.clock() if self.clock is not None else 0.0
            won = winning(st, nodes)
            if won is not None or self.clock is not None and self.clock() - began > 0.03 * self.effort.seconds:
                return won
        return None

    def ranked(self, st: State, seconds: float)''')
p='src/table/games/kindling.py'
sub(p,'won = winning(game.st, bot.effort.wins)','won = bot.sure(game.st)')
sub(p,'''from src.ai.kindling.win import winning
''','')
