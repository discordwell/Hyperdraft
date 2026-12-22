import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/table/games/mtg.py',
('''    def during(self, game: Any, seat: str)''','''    def play_out(self, game: Any, seat: str, seed: int) -> float:
        return quick.play_out(game, seat, seed)

    def during(self, game: Any, seat: str)'''),
('''from src.ai.mtg import port as P
''','''from src.ai.mtg import port as P
from src.ai.mtg import quick
'''))
