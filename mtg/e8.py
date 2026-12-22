import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/table/match.py',('''            if move.chance and len(worlds) == 1:
                worlds += self._other_deals(me, moves)
''',''),
("not made[0][0] and self.rules.shows(before[0][0], worlds[0][0], me):","not made[0][0] and self.rules.shows(before[0][0], worlds[0][0], me, move):"),
("        shown = self._settle() or move.chance or self.rules.shows(before, self.game, eyes)\n","        shown = self.turned_up = self._settle() or self.rules.shows(before, self.game, eyes, move)\n"),
('''        self._past: list[_Past] = []
''','''        self.turned_up = False  # whether the last move showed its mover something hidden
        self._past: list[_Past] = []
'''))
edit('src/table/game.py',('''    def shows(self, before: Any, after: Any, seat: str) -> bool:
        """Something hidden from ``seat`` was turned up between the two: the move cannot be taken back, and its preview
        is made in several deals. ``Action.chance`` says the same of a move beforehand; this looks."""
        return False
''','''    def shows(self, before: Any, after: Any, seat: str, action: Action) -> bool:
        """Whether ``action`` turned up something hidden from ``seat``: then it cannot be taken back, and its preview is
        made in several deals. By default what ``Action.chance`` said beforehand; a game may look at the two instead."""
        return action.chance
'''))
edit('src/table/guest.py',("            if move.chance and self.mine and line[n + 1:]:","            if match.turned_up and self.mine and line[n + 1:]:"))
edit('src/table/games/mtg.py',('''    def shows(self, before: Any, after: Any, seat: str) -> bool:''','''    def shows(self, before: Any, after: Any, seat: str, action: Action) -> bool:'''))
edit('src/ai/mtg/port.py',('''    "Aang's Iceberg", "Agna''','''    "Aang's Iceberg", "Accumulate Wisdom", "Agna'''))
