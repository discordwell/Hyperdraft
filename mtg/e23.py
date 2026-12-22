import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/bot.py',
('''    blur: float         # how far off it judges a line (a standard deviation, in ``worth``'s currency)
''','''    blur: float         # how far off it judges a line (a standard deviation, in ``worth``'s currency)
    seconds: float      # one decision at most, when the table's clock runs
'''),
('attack=6000, blur=0.0)','attack=6000, blur=0.0, seconds=4.0)'),
('attack=600, blur=1.5)','attack=600, blur=1.5, seconds=1.5)'),
('''class Bot:
    def __init__(self, seat''','''class Bot:
    clock: Optional[Callable[[], float]] = None     # the table's: a search then stops at the tier's ``seconds``

    def __init__(self, seat'''),
('''        self.spent = 0
        self.budget = 0
''','''        self.spent = 0
        self.until: Optional[float] = None
'''),
('''        self.spent, self.budget = 0, self.tier.nodes
''','''        self.spent, self.until = 0, None if self.clock is None else self.clock() + self.tier.seconds
'''),
('''    def _own_deck(self''','''    def _spent_up(self) -> bool:
        return self.spent >= self.tier.nodes or (self.until is not None and self.clock() > self.until)

    def _own_deck(self'''),
('''                    if done in seen or self.spent >= self.budget:
''','''                    if done in seen or self._spent_up():
'''),
('''            if self.spent >= self.budget:
                break
        return best
''','''            if self._spent_up():
                break
        return best
'''),
('''            if len(options) == 1 or self.spent >= self.budget:
''','''            if len(options) == 1 or self._spent_up():
'''),
('''from typing import Any, Iterable, Optional
''','''from typing import Any, Callable, Iterable, Optional
'''))
