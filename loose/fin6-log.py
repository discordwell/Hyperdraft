import sys, json; sys.path.insert(0,'.')
from tests.finance.table import *
def show(f, *m):
    f.log=[]; do(f,*m); print(*[json.dumps(e) for e in f.log], sep="\n"); print()
f = table([("Vulture",2),"Lemming"], [("Bull Calf",5),("Bear Cub",1),"Dove",("Groundhog",1)], ["Crash"]); f.grow(at(f,"Vulture"),5,5); f.grow(at(f,"Bull Calf"),5,5); show(f,"play","Crash")
f = table([("Vulture",1),"Hyena","Cockroach"], [("Fox",2),"Grizzly","Cockroach",("Weasel",1)], ["Crash","Umbrella"]); f.grow(at(f,"Vulture"),5,5); do(f,"play","Umbrella","Hyena"); show(f,"play","Crash")
