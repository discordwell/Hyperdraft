import sys; sys.argv=['x']
src=open('/tmp/kinlook/r.py').read().split('if 1:')[0].replace("print(","str(")
src=src.replace("str(","(lambda *a:None)("); exec(src)
w=keep.copy()
for m in ("play:b35:a32","play:b25:a32","attack:b9:0"):
    C.do(w,{move_id(x):x for x in C.moves(w)}[m]); print(m,[ (b.form.name,b.form.health if hasattr(b.form,'health') else '',b.hurt if hasattr(b,'hurt') else '') for b in w.sides[0].beings()][:1],'candles',[s.candles for s in w.sides],'winner',w.winner)
# state at start of Hard's turn 3 (after promote:b9)
g=new_game(("fen","tent"),248889810); s=g.st
for m in log[:log.index("feed:b39:b9")]: C.do(s,{move_id(x):x for x in C.moves(s)}[m])
import time
for lab,secs in (("3s as served",3.0),("no clock",None)):
  for seed in range(5):
    b=Bot("b",HARD,random.Random(seed)); t0=time.monotonic()
    if secs: b.clock=lambda:time.monotonic()-t0
    x=s.copy(); line=[]
    while x.winner is None and C.to_move(x)[0]==1 and x.turn==s.turn: 
        m=b.move(x); line.append(move_id(m)); C.do(x,m)
        if m.kind in("attack","end"): break
    print(lab,seed,round(time.monotonic()-t0,1),'WIN' if x.winner==1 else 'no',line)

