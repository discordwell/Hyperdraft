exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('tests/table/mtg_table.py',[('''def lay(you: dict[str, Any]''','''class Hard:
    """The other side is our own bot on Hard."""

    def __init__(self) -> None:
        self.bot: Optional[Bot] = None

    def decide(self, game: Any, d: Any, port: Any) -> Any:
        self.bot = self.bot or Bot(d.seat, "hard", random.Random(1))
        return self.bot.decide(game, d, port)


def lay(you: dict[str, Any]'''),('''from typing import Any, Callable, Iterable, Optional, Union

from src.ai.mtg import port as P
''','''import random
from typing import Any, Callable, Iterable, Optional, Union

from src.ai.mtg import port as P
from src.ai.mtg.bot import Bot
''')])
p='tests/table/test_mtg.py'
s=open(p).read()
s=s.replace('''    from src.ai.mtg.bot import Bot
    import random
''','')
s=s.replace('bot=lambda: Bot(None, "hard", random.Random(1))','bot=Hard')
s=s.replace("from tests.table.mtg_table import Passer, do,","from tests.table.mtg_table import Hard, Passer, do,")
open(p,'w').write(s)
