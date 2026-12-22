import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/worth.py',('''"Abandon Attachments": Note(2.6,''','''"Abandon Attachments": Note(1.9,'''))
edit('src/ai/mtg/bot.py',
('''        self.coming: tuple = ()     # creatures it means to play after this combat
''','''        self.coming: tuple = ()     # creatures it means to play after this combat
        self.done_with: Any = None  # the position it last chose to leave as it is
'''),
('''            self.plan = []
        world, eye = self._world(game), W.Eye.of(game, self.seat)
        best = self._search(world, eye)
        steps = list(best.line)
''','''            self.plan = []
        now = _shape(game, self.seat)
        if now[2:] == self.done_with:
            return offered["pass"]
        world, eye = self._world(game), W.Eye.of(game, self.seat)
        best = self._search(world, eye)
        steps = list(best.line)
        if not steps:
            self.done_with = now[2:]
            return offered["pass"]
'''),
('''            steps = [steps[first]]
        if not steps:
            return offered["pass"]
''','''            steps = [steps[first]]
'''),
('''    return (state.turn_number, game.turn_manager.phase, tuple(sorted''','''    return (game.turn_manager.phase, state.turn_number, state.turn_number, tuple(sorted'''),
('''    "hard": Tier(nodes=90,''','''    "hard": Tier(nodes=70,'''))
s=open('~/wt/mtg/src/ai/mtg/bot.py').read()
s=s.replace("return (game.turn_manager.phase, state.turn_number, state.turn_number, tuple(sorted","return (game.turn_manager.phase, state.turn_number, tuple(sorted").replace("now[2:]","now[1:]")
open('~/wt/mtg/src/ai/mtg/bot.py','w').write(s)
