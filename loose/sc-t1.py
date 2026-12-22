import sys, random; sys.path.insert(0, '.')
from src.table.game import table_game
from src.ai.core.fork import fork_for_seat
from src.ai.clankers.port import PORT, new_game
from src.engine import clankers_core as C
g = new_game(5, 'forge', 'bulwark')
s = g.state
print('true', sorted(s.names[x].name for x in s.seats[1].hand))
for n in range(4):
    w = fork_for_seat(g, 'p1', PORT, random.Random(12345+n))
    print(n, sorted(w.state.names[x].name for x in w.state.seats[1].hand))
