from core import *
import random
def value(w, me, R):
    if w.over is not None: return 1e6 if w.over == me else -1e6
    v = 0.0
    a, b = w.seats[me], w.seats[1-me]
    f = lambda h: h*1.0 - 14.0/(max(h,0)+1.5)
    v += f(a.hp) - f(b.hp)
    for s, sg in ((a,1),(b,-1)):
        m = s.mats
        v += sg*(sum(min(x,6)*0.45 + max(0,x-6)*0.1 for x in m) + len(s.hand)*1.3 + s.pick*2.6 + (0.8 if s.sword>1 else 0))
    isn = night(w); 
    # turns until dusk
    cyc = w.clock % (R.day+R.night)
    l = lit(w)
    for m in w.mobs.values():
        base = 0.9*m.atk + 0.65*m.hp + 0.4*(m.card.pace-1) + 0.5*(m.card.reach-1) + (1.5 if m.card.turn else 0)
        dist = abs(m.p % WIDE - door(1-m.owner)) + 1
        t = max(1, -(-(dist - m.card.reach)//max(1,m.card.pace)) if dist>m.card.reach else 1)
        # clear way?
        d = 1 if m.owner==0 else -1; x=m.p%WIDE+d; clear=True
        while 0<=x<WIDE:
            q=m.p//WIDE*WIDE+x
            if w.block[q] or (w.here[q] and w.mobs[w.here[q]].owner!=m.owner): clear=False;break
            x+=d
        if clear: base += m.atk*1.1/t
        if "undead" in m.card.kw and m.p<WIDE and not R.blind:
            if not isn: base*=0.4
            elif cyc==R.day+R.night-1: base*=0.7
        v += base if m.owner==me else -base
    # dark empty places beside my doors are a risk
    if not R.blind:
        for s,sg in ((me,-1),(1-me,1)):
            for lv in range(LEVELS):
                p=lv*WIDE+door(s)
                if not w.block[p] and not w.here[p]:
                    risky = not l[p] or (lv==0 and cyc==R.day-1)
                    if risky: v += sg*0.5
        if R.hold!='budget':
            d0,d1=ahead(w)
            for s,sg in ((me,1),(1-me,-1)):
                # the mover's next start is a round on; the other's is right after this turn, or a round on if it moves second
                dk = d1 if (s==me or s==0) else d0
                if s!=me and me==0: dk=d0
                h=held(w,s); over=h-dk
                if over>0 and R.hold=='fade': v -= sg*min(over,h)*1.0
                else:
                    want = sum(c.cost.get('k',0) for c in w.seats[s].hand) if s==me else 5
                    v += sg*0.25*min(-over,want) if over<0 else 0
    return v

def moves_for(w):
    ms = legal(w)
    # prune: walls & torches only near fronts
    return ms

def plan(w, rng, width=6, depth=9, cap=700):
    me = w.me; R = w.rules
    root = w.copy()
    # hide foe hand/lib is irrelevant for own-turn search except own draws
    beam = [(value(root, me, R), (), root)]
    best = None; seen=set(); n=0
    for _ in range(depth):
        nxt = []
        for v0, line, st in beam:
            for a in legal(st):
                if a[0]=="end":
                    c = st.copy(); 
                    vv = value(c, me, R)
                    vv -= threat(c, me)
                    if best is None or vv > best[0]: best = (vv, line+(a,))
                    continue
                c = st.copy(); apply(c, a); n+=1
                if c.over == me: return line+(a,)
                key = (tuple(c.block),tuple(c.torch),tuple(c.here),tuple((m.hp,m.walked,m.struck) for m in c.mobs.values()),tuple(c.seats[me].mats),len(c.seats[me].hand),c.seats[me].swings,c.seats[me].spent,c.seats[1-me].hp)
                if key in seen: continue
                seen.add(key)
                nxt.append((value(c, me, R)+rng.random()*0.01, line+(a,), c))
        if not nxt or n>cap: break
        nxt.sort(key=lambda t:-t[0]); beam = nxt[:width]
    for v0,line,st in beam:
        vv = v0 - threat(st, me)
        if vv>best[0]: best=(vv,line+(("end",),))
    return best[1]

def threat(w, me):
    """What the other side's pieces can do to my house and mobs next turn if I stop here."""
    foe=1-me; t=0.0
    for m in w.mobs.values():
        if m.owner!=foe: continue
        save=(m.walked,m.struck,m.fresh); m.walked=m.struck=m.fresh=False
        ts=strikes(w,m); m.walked,m.struck,m.fresh=save
        if "house" in ts: t+=power(w,m)*0.9
        else:
            g=0
            for k in ts:
                if k[0]=="m":
                    e=w.mobs[k]; 
                    if power(w,m)>=e.hp: g=max(g,(0.9*e.atk+0.65*e.hp)*0.6)
                    else: g=max(g,power(w,m)*0.3)
            t+=g
    if t>=w.seats[me].hp: t+=50
    return t
