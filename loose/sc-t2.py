import sys, random, time; sys.path.insert(0, '.')
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table import thinking
from src.table.guest import Seat
from src.ai.core.fork import fork_for_seat
import inspect
print(inspect.signature(Match.__init__)); print([n for n in dir(Match) if 'open' in n or 'new' in n or 'start' in n])
