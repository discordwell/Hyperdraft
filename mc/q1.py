from play import *
D=list(W.DECKS)
t=time.process_time(); n=0; T=0
for s in range(6):
    w=C.new_world((W.DECKS[D[s%5]],W.DECKS[D[(s+2)%5]]),s); w.log=None
    while w.over is None and w.turn<80: B.quick(w)
    n+=1; T+=w.turn
print("quick",(time.process_time()-t)/n,"s a match",T/n)
t=time.process_time(); n=0; T=0
for s in range(6):
    w=C.new_world((W.DECKS[D[s%5]],W.DECKS[D[(s+2)%5]]),s); w.log=None
    while w.over is None and w.turn<80: B.answer(w)
    n+=1; T+=w.turn
print("answer",(time.process_time()-t)/n,"s a match",T/n)
# who is better
win=0; n=0; t=time.time()
while time.time()-t<15:
    for side in (0,1):
        w=C.new_world((W.DECKS[D[n%5]],W.DECKS[D[(n//5)%5]]),n//2); w.log=None
        while w.over is None and w.turn<80: (B.quick if w.me==side else B.answer)(w)
        win+=0.5 if w.over in (None,2) else float(w.over==side); n+=1
print("quick v answer",win/n,n)
