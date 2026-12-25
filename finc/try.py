import sys; sys.path.insert(0, '.')
from src.engine import finance_core as C
print(C.__file__[-30:])
from tests.table.finance_floor import table, evenings, go
from src.table.game import table_game
G = table_game("finance")
f = table([("Unicorn", 6)], tape=[1, 1, 0, 1], capital=(12, 30))
print('core', C.evenings(f, 4)); print('real', evenings(f))
print('board', [(d['rate'], d['your_rate'], d['your_bill'], d['you_out']) for d in G.board(f, 'p0')['tape']])
print('reckon', C.reckon(f, 0), C.reckon(f, 1))
f = table(["Fox", ("Unicorn", 6)], tape=[1, 2, 0, 1], capital=(30, 30))
print('core', C.evenings(f, 4)); print('real', evenings(f))
