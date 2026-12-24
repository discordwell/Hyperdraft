import pickle, time
from truth import *
game = pickle.load(open("/tmp/n15-435-45.pkl","rb")); g = game.core
w = H._strikers(g, 0, 0)
print(side(w,0)); print(side(w,1)); print("stirs", H._stirs(w), "blows", H._blows(w,0), "hope power", [H._blows(n,0) for n in H._powered(w,0)])
for looks in (50,100,200,400,1000,4000):
    H.LOOKS=looks; H._MOST.clear(); t=time.perf_counter(); n=H._most(w,0); print(looks, n, round(1000*(time.perf_counter()-t),1),"ms")
for s in w.sides:
    for m in s.board: print(m.key, CARDS[m.key].on and list(CARDS[m.key].on), CARDS[m.key].dies, m.extra)
