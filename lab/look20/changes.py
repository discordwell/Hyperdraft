from base import *
from collections import Counter
errs, slow, n = Counter(), [], 0
r = random.Random(int(sys.argv[1]) if len(sys.argv) > 1 else 1); end = time.time()+45; first={}
while time.time() < end:
    a, b = r.choice(DECKS), r.choice(DECKS)
    m = match(a, b, r.randrange(10**6)); s = Seat(m, Guest("AAAA-BBBB"))
    for _ in range(r.randrange(10, 60)):
        if m.ended: break
        if s.mine and r.random() < .3:
            line=[]; here=[x for x in m.legal(s.seat) if not x.disabled_reason]; w=None
            for _ in range(r.randrange(1,6)):
                if not here: break
                x=r.choice(here); line.append(x.id)
                if x.kind=="end": break
                here,w=m.next_moves(x.id,s.seat,w); here=[y for y in here if not y.disabled_reason]
            t=time.time(); n+=1
            try: s.attempt(line)
            except Exception as e:
                errs[repr(e)]+=1; first.setdefault(repr(e),(a,b,m.setup.seed,list(m.log),line,traceback.format_exc()))
            slow.append((time.time()-t,a,b,line))
        quick(m, r)
print(n, errs); slow.sort(key=lambda x:-x[0]); print(slow[:3], sum(x[0] for x in slow)/max(1,n))
for k,v in first.items(): print(k, v[:5]); print(v[5][-900:])
