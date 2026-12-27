from src.table.game import table_game
from src.table.games import mtg
from src.ai.mtg import registry
import collections,inspect
print([n for n in dir(registry) if not n.startswith('__')])
