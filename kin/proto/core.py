"""Prototype: feed / grow / fall / ghosts. Flags pick the variant."""
import random
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Atk:
    dmg:int; cost:int; bench:int=0; heal:int=0; draw:int=0; per:str=''; k:int=0; burn:int=0; recoil:int=0; light:int=0
@dataclass(frozen=True)
class Form:
    key:str; size:int; hp:int; atks:tuple; colour:str=''; needs:tuple=(); frm:tuple=(); haunt:str=''; armor:int=0; grow:str=''
@dataclass(frozen=True)
class Work:
    key:str; colour:str; op:str; n:int=0

CARDS={}
def add(c): CARDS[c.key]=c; return c
FORMS_FROM={}

class Being:
    __slots__=('id','form','dmg','lights','gifts','since','ate')
    def __init__(s,id,form,dmg=0,lights=(),gifts=(),since=0,ate=()):
        s.id=id;s.form=form;s.dmg=dmg;s.lights=lights;s.gifts=gifts;s.since=since;s.ate=ate
    def copy(s): return Being(s.id,s.form,s.dmg,s.lights,s.gifts,s.since,s.ate)

class Seat:
    __slots__=('names','deck','hand','disc','prizes','front','bench','ghosts','fed','feeds','swapped','last')
    def copy(s):
        n=Seat.__new__(Seat); n.names=s.names;n.deck=s.deck[:];n.hand=s.hand[:];n.disc=s.disc[:];n.prizes=s.prizes
        n.front=s.front.copy() if s.front else None; n.bench=[b.copy() for b in s.bench]; n.ghosts=s.ghosts[:]
        n.fed=s.fed;n.feeds=s.feeds;n.swapped=s.swapped;n.last=s.last
        return n
    def beings(s): return ([s.front] if s.front else [])+s.bench

@dataclass(frozen=True)
class Rules:
    draw:int=2; hand:int=6; bench:int=4; prizes:int=6; prize_card:str='winner'  # winner|loser|none
    ghosts:str='off'   # off|food|lend|both
    devour:bool=False; linear:bool=False; energy:bool=False # energy: free light of the deck's own choice instead of a card
    swap_cost:str='size'; sky:bool=False; first_attack:bool=False; ghost_lights:int=1

class State:
    __slots__=('r','s','turn','me','phase','pend','rng','winner','cause','sky','stat')
    def copy(s):
        n=State.__new__(State); n.r=s.r;n.s=[s.s[0].copy(),s.s[1].copy()];n.turn=s.turn;n.me=s.me;n.phase=s.phase;n.pend=s.pend[:]
        n.rng=s.rng;n.winner=s.winner;n.cause=s.cause;n.sky=s.sky;n.stat=s.stat
        return n

def new(rules,decks,seed):
    st=State.__new__(State); st.r=rules; rng=random.Random(seed); st.s=[]
    for d in decks:
        s=Seat.__new__(Seat); s.names=tuple(d); ids=list(range(len(d)))
        while True:
            rng.shuffle(ids)
            if any(isinstance(CARDS[d[i]],Form) for i in ids[:rules.hand]): break
        s.hand=ids[:rules.hand]; s.deck=ids[rules.hand:]; s.disc=[]; s.prizes=rules.prizes; s.front=None;s.bench=[];s.ghosts=[];s.fed=0;s.feeds=1;s.swapped=False;s.last=False
        st.s.append(s)
    st.turn=1;st.me=0;st.phase='open';st.pend=[0,1];st.rng=rng.getrandbits(30);st.winner=None;st.cause='';st.sky='';st.stat=None
    return st

def rnd(st): st.rng=(st.rng*1103515245+12345)&0x7fffffff; return st.rng
def shuffle(st,l):
    r=random.Random(rnd(st)); r.shuffle(l)
def draw(st,p,n):
    s=st.s[p]
    for _ in range(n):
        if not s.deck:
            return
        s.hand.append(s.deck.pop())

def hp(st,b):
    f=CARDS[b.form]; return f.hp+3*b.gifts.count('hp')
def who(st):
    """seat to act"""
    if st.phase=='over': return None
    if st.phase in('open','promote'): return st.pend[0]
    return st.me

def lends(st,p,k):
    if st.r.ghosts in('lend','both'): return sum(1 for _,f in st.s[p].ghosts if CARDS[f].haunt==k)
    return 0

def atk_dmg(st,p,b,a):
    d=a.dmg
    s=st.s[p]
    if a.per: 
        n={'ghosts':len(s.ghosts),'dmg':b.dmg,'bench':len(s.bench),'lights':len(b.lights),'foelights':len(st.s[1-p].front.lights) if st.s[1-p].front else 0}[a.per]
        d+=a.k*n
    if d>0:
        d+=b.gifts.count('atk')+lends(st,p,'atk')
        if st.r.sky and st.sky and st.sky==CARDS[b.form].colour: d+=1
        t=st.s[1-p].front
        if t: d-=CARDS[t.form].armor+t.gifts.count('arm')+lends(st,1-p,'arm')
        d=max(d,0)
    return d

def swap_cost(st,b):
    if st.r.swap_cost=='free' or 'swift' in b.gifts: return 0
    return {'size':CARDS[b.form].size-1,'one':1,'size1':CARDS[b.form].size}[st.r.swap_cost]

def fits(lights,needs):
    return all(lights.count(c)>=n for c,n in needs)

def grown_from(form): return FORMS_FROM.get(form,())

def legal(st):
    ph=st.phase
    if ph=='over': return []
    if ph=='open':
        s=st.s[st.pend[0]]
        return [('open',c) for c in s.hand if isinstance(CARDS[s.names[c]],Form)]
    if ph=='promote':
        s=st.s[st.pend[0]]; return [('promote',b.id) for b in s.bench]
    if ph=='devour': return [('prize',),('devour',)]
    p=st.me; s=st.s[p]; o=st.s[1-p]; out=[]
    bs=s.beings()
    seen=set()
    for c in s.hand:
        k=s.names[c]
        cd=CARDS[k]
        if k in seen: continue
        seen.add(k)
        if isinstance(cd,Form):
            if len(s.bench)<st.r.bench or not s.front: out.append(('lay',c))
        else:
            op=cd.op
            if op=='heal': out+= [('work',c,b.id) for b in bs if b.dmg]
            elif op=='pull': out+=[('work',c,b.id) for b in o.bench]
            elif op=='shrink': out+=[('work',c,b.id) for b in o.beings() if CARDS[b.form].size>1]
            elif op=='rise': out+=[('work',c,b.id,f) for b in o.beings() for f in grown_from(b.form) ]
            elif op=='swap': out+=[('work',c,b.id) for b in s.bench]
            elif op=='feast': 
                if s.feeds<2 : out.append(('work',c))
            else: out.append(('work',c))
    if s.fed<s.feeds:
        if st.r.energy:
            cols=sorted({CARDS[n].colour for n in s.names})
            out+=[('light',c,b.id) for c in cols for b in bs]
        else:
            seen=set()
            for c in s.hand:
                k=s.names[c]
                if k in seen: continue
                seen.add(k)
                out+=[('feed',c,b.id) for b in bs]
        if st.r.ghosts in('food','both'):
            seen=set()
            for c,f in s.ghosts:
                if f in seen: continue
                seen.add(f)
                out+=[('gfeed',c,b.id) for b in bs]
    for b in bs:
        if b.since<st.turn:
            for f in grown_from(b.form):
                if fits(b.lights,CARDS[f].needs) : out.append(('grow',b.id,f))
    if s.front and not s.swapped and s.bench and len(s.front.lights)>=swap_cost(st,s.front):
        out+=[('swap',b.id) for b in s.bench]
    if s.front and (st.turn>1 or st.r.first_attack):
        for i,a in enumerate(CARDS[s.front.form].atks):
            if len(s.front.lights)>=a.cost:
                if a.bench and o.bench: out+=[('atk',i,b.id) for b in o.bench]
                else: out.append(('atk',i))
    out.append(('end',))
    return out

def find(s,i):
    if s.front and s.front.id==i: return s.front
    for b in s.bench:
        if b.id==i: return b

def do_swap(s,i):
    b=find(s,i); k=s.bench.index(b); s.bench[k],s.front=s.front,b

def fall_check(st):
    """fallen anywhere -> prizes, ghosts, promote queue"""
    for p in (1-st.me,st.me):
        s=st.s[p]; o=st.s[1-p]
        for b in list(s.beings()):
            if b.dmg>=hp(st,b):
                size=CARDS[b.form].size
                if b is s.front: s.front=None
                else: s.bench.remove(b)
                s.ghosts.append((b.id,b.form)); s.disc.extend(b.ate)
                s.last=True
                if st.stat is not None: st.stat.append(('fall',st.turn,p,b.form,size))
                if st.r.devour and p!=st.me and st.s[st.me].front:
                    st.pend.append(('dev',p,size,b.id)); 
                else: prizes(st,1-p,size)
        if st.r.ghosts=='off': 
            s.disc+= [g[0] for g in s.ghosts]; s.ghosts=[]
    settle(st)

def prizes(st,p,n):
    s=st.s[p]; s.prizes-=n
    if st.r.prize_card=='winner': draw(st,p,n)
    elif st.r.prize_card=='loser': draw(st,1-p,n)
    if s.prizes<=0 and st.winner is None: st.winner=p; st.cause='prizes'

def settle(st):
    if st.pend and isinstance(st.pend[0],tuple) and st.pend[0][0]=='dev': st.phase='devour'; return
    if st.winner is not None: st.phase='over'; return
    q=[]
    for p in (1-st.me,st.me):
        if st.s[p].front is None:
            if st.s[p].bench: q.append(p)
    if q: st.phase='promote'; st.pend=[x for x in q]+[x for x in st.pend if x=='next']; return
    if 'next' in st.pend: st.pend=[]; next_turn(st)
    else: st.pend=[]; st.phase='main'

def next_turn(st):
    st.turn+=1; st.me=1-st.me; s=st.s[st.me]; s.fed=0;s.feeds=1;s.swapped=False; st.phase='main'; st.pend=[]
    if not s.deck:
        o=st.s[1-st.me]; o.prizes-=1
        if o.prizes<=0: st.winner=1-st.me; st.phase='over'; st.cause='deck'; return
    draw(st,st.me,st.r.draw)
    if st.turn>80: st.phase='over'; st.cause='long'

def apply(st,a):
    k=a[0]
    if k=='open':
        p=st.pend[0]; s=st.s[p]; s.hand.remove(a[1]); s.front=Being(a[1],s.names[a[1]],since=0); st.pend=st.pend[1:]
        if not st.pend: st.phase='main'; draw(st,0,st.r.draw)
        return
    if k=='promote':
        s=st.s[st.pend[0]]; b=find(s,a[1]); s.bench.remove(b); s.front=b; st.pend=st.pend[1:]; settle(st); return
    if k in('prize','devour'):
        _,p,size,gid=st.pend.pop(0)
        if k=='prize': prizes(st,1-p,size)
        else:
            g=next(g for g in st.s[p].ghosts if g[0]==gid); st.s[p].ghosts.remove(g); st.s[p].disc.append(gid)
            f=st.s[1-p].front; cd=CARDS[g[1]]; f.lights+=(cd.colour,)*(st.r.ghost_lights if st.r.ghost_lights else size); f.gifts+=(cd.haunt,)
            prizes(st,1-p,size-1)
        if st.stat is not None: st.stat.append((k,st.turn))
        settle(st); return
    p=st.me; s=st.s[p]; o=st.s[1-p]
    if k=='lay':
        s.hand.remove(a[1]); nb=Being(a[1],s.names[a[1]],since=st.turn)
        if s.front: s.bench.append(nb)
        else: s.front=nb
    elif k=='feed':
        s.hand.remove(a[1]); b=find(s,a[2]); c=CARDS[s.names[a[1]]].colour; b.lights+=(c,); b.ate+=(a[1],); s.fed+=1; st.sky=c
    elif k=='light': b=find(s,a[2]); b.lights+=(a[1],); s.fed+=1; st.sky=a[1]
    elif k=='gfeed':
        g=next(g for g in s.ghosts if g[0]==a[1]); s.ghosts.remove(g); s.disc.append(a[1]); b=find(s,a[2]); cd=CARDS[g[1]]
        b.lights+=(cd.colour,)*(st.r.ghost_lights or cd.size); b.gifts+=(cd.haunt,); s.fed+=1; st.sky=cd.colour
    elif k=='grow':
        b=find(s,a[1]); b.form=a[2]; b.since=st.turn
        if st.stat is not None: st.stat.append(('grow',st.turn,p,a[2]))
    elif k=='swap':
        n=swap_cost(st,s.front); 
        if n:
            f=s.front; l=list(f.lights)
            nd=dict(CARDS[f.form].needs)
            for _ in range(n): # drop the most plentiful
                c=max(sorted(set(l)),key=lambda c:l.count(c)-nd.get(c,0)); l.remove(c)
            f.lights=tuple(l)
        do_swap(s,a[1]); s.swapped=True
    elif k=='work':
        cd=CARDS[s.names[a[1]]]; s.hand.remove(a[1]); s.disc.append(a[1]); op=cd.op
        if op=='heal': b=find(s,a[2]); b.dmg=max(0,b.dmg-cd.n)
        elif op=='pull': do_swap(o,a[2])
        elif op=='shrink':
            b=find(o,a[2]); f=CARDS[b.form]; b.form=f.frm[0]; b.lights=b.lights[1:]; fall_check(st)
        elif op=='rise': b=find(o,a[2]); b.form=a[3]; b.since=st.turn
        elif op=='swap': do_swap(s,a[2])
        elif op=='draw': draw(st,p,cd.n)
        elif op=='feast': s.feeds+=1
    elif k=='atk':
        at=CARDS[s.front.form].atks[a[1]]; d=atk_dmg(st,p,s.front,at)
        if o.front: o.front.dmg+=d
        else: s.prizes-=1; st.winner=p if s.prizes<=0 else None; st.cause='bare'
        if at.bench:
            if len(a)>2: find(o,a[2]).dmg+=at.bench
        if at.heal: s.front.dmg=max(0,s.front.dmg-at.heal)
        if at.recoil: s.front.dmg+=at.recoil
        if at.draw: draw(st,p,at.draw)
        if at.light: s.front.lights+=(CARDS[s.front.form].colour,)
        o.last=False
        st.pend.append('next'); fall_check(st)
    elif k=='end': next_turn(st)

def key(st):
    def b(x): return (x.form,x.dmg,tuple(sorted(x.lights)),tuple(sorted(x.gifts)),x.since<st.turn) if x else None
    def seat(s): return (b(s.front),tuple(sorted(map(b,s.bench),key=repr)),tuple(sorted(s.names[c] for c in s.hand)),len(s.deck),s.prizes,s.fed,s.feeds,s.swapped,tuple(sorted(f for _,f in s.ghosts)))
    return (seat(st.s[0]),seat(st.s[1]),st.me,st.phase,st.turn,st.sky,tuple(st.pend))
