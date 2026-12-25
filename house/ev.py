import sys; sys.path.insert(0,'/tmp/house/mut2')
from tests.table.finance_floor import *
from src.engine import finance_core as C
print(C.__file__)
f = table([("Unicorn", 6)], tape=[1, 1, 0, 1], capital=(12, 30))
print(f.day,f.turn,f.tape[:6],f.first, f.bill_day(0), f.bill_day(1), f.rate(0,f.day), f.rate(0))
print(C.evenings(f,4))
print(C.reckon(f,0),C.reckon(f,1))
