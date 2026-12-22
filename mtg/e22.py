import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/registry.py',
('''- ``regular`` and ``hard`` are the new bot (``src.ai.mtg.bot.Bot``, MTG-11): a planner over the whole turn
  through the port, with the deck's plan and mulligan rule; Regular is the same bot with a smaller budget.
''','''- ``regular`` and ``hard`` are the served bot (``src.ai.mtg.bot.Bot``) at its two ``Tier``s.
'''),
('''- A game with a port bot starts with ``PORT.start`` and is played a decision at a time with
  ``bench.play_port``'s loop and caps.''','''- A game with a port bot starts with ``PORT.start``, by the table's rule (an ability waits on the stack), and is
  played a decision at a time with ``bench.play_port``'s loop and caps.'''),
('''    game = match.game
    PORT.start(game)
''','''    game = match.game
    game.state.options.auto_resolve_triggers = False
    PORT.start(game)
'''))
