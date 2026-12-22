"""the pages' contrasts, with a margin that counts equal deals once: contrast.py LINES"""
import sys,json,collections,math; sys.path.insert(0,'.')
from src.engine.draft_core import CARDS
from src.cards.cube.decks import DECKS
B={'Plains','Island','Swamp','Mountain','Forest'}
G=collections.defaultdict(list)
for f in sys.argv[1:]:
    for l in open(f):
        m=json.loads(l)
        for s in (0,1): G[m['pairs'][s]].append((m,s,int(m['won']==s),(m['seed'],s)))
own=lambda s,t: (t+1)//2 if s==0 else t//2
L=lambda m,s: sum(c in B for c in m['first'][s]); seven=lambda m,s: len(m['first'][s])==7
cc=lambda m,s: sum(1 for c in m['first'][s] if c not in B and CARDS[c].mv<=2 and CARDS[c].creature)
ch=lambda m,s: sum(1 for c in m['first'][s] if c not in B and CARDS[c].mv<=2)
when=lambda m,s,c: min([own(s,t) for n,t in m['when'][s] if n==c],default=None)
fc=lambda m,s: min([own(s,t) for c,t in m['when'][s] if c in CARDS and CARDS[c].creature],default=99)
def mean(rows):
    n=len(rows)
    if n<8: return None
    p=sum(w for w,_ in rows)/n; g=collections.defaultdict(float)
    for w,k in rows: g[k]+=w-p
    return p,math.sqrt(sum(v*v for v in g.values()))/n,n,len(g)
def show(d,name,a,b=None):
    x=mean([(w,k) for m,s,w,k in G[d] if a(m,s)]); y=mean([(w,k) for m,s,w,k in G[d] if (b(m,s) if b else not a(m,s))])
    if not x or not y: print(f"{d} {name}: too few"); return
    z=(x[0]-y[0])/math.hypot(x[1],y[1]); print(f"{d} {name}: {100*x[0]:.0f} (+-{196*x[1]:.0f}, {x[2]}/{x[3]} hands) against {100*y[0]:.0f} (+-{196*y[1]:.0f}, {y[2]}/{y[3]})  z={z:.1f}{'  ***' if abs(z)>2 else ''}")
land=lambda *n: (lambda m,s: seven(m,s) and L(m,s) in n)
for d in DECKS:
    print('--',d,{k:(lambda r: f"{100*r[0]:.0f}+-{196*r[1]:.0f}" if r else '-')(mean([(w,q) for m,s,w,q in G[d] if (seven(m,s) and L(m,s)==k if k<9 else not seven(m,s))])) for k in (2,3,4,5,9)})
    show(d,'5 lands v 2-4',land(5),land(2,3,4)); show(d,'2 lands v 3-4',land(2),land(3,4)); show(d,'six v seven',lambda m,s:not seven(m,s))
    show(d,'no cheap creature v one+',lambda m,s:seven(m,s) and cc(m,s)==0,lambda m,s:seven(m,s) and cc(m,s)>0)
    show(d,'two+ cheap creatures v 0-1',lambda m,s:seven(m,s) and cc(m,s)>1,lambda m,s:seven(m,s) and cc(m,s)<2)
    show(d,'first creature turn<=2 v 3+',lambda m,s:fc(m,s)<=2,lambda m,s:fc(m,s)>2)
    show(d,'over by turn 6 v 8+',lambda m,s:m['turns']<=12,lambda m,s:m['turns']>=15); show(d,'first v second',lambda m,s:s==0)
C={'WU':[('Soulherder',4),('Blade Splicer',4),('Cloudblazer',6),('Wall of Omens',3)],'WB':[('Archangel of Thune',6),('Doom Blade',4),("Ajani's Pridemate",3),('Vampire Nighthawk',4),('Loxodon Warhammer',5),('Soul Warden',2),('Swords to Plowshares',4)],
'WR':[('Legion Warboss',4),('Siege-Gang Commander',6),('Goblin Bushwhacker',2),('Banisher Priest',4),('Adanto Vanguard',3),('Kari Zev, Skyship Raider',3)],'WG':[("Healer's Hawk",2),('Luminarch Aspirant',3),('Travel Preparations',3),('Overrun',7)],
'UB':[('Mulldrifter',6),("Man-o'-War",4),('Doom Blade',4),('Pteramander',2),('Changeling Outcast',2),('Slither Blade',2),('Baleful Strix',3)],'UR':[('Glorybringer',6),('Flametongue Kavu',5),('Monastery Swiftspear',2),("Man-o'-War",4),('Balmor, Battlemage Captain',4),('Pteramander',2),('Kiln Fiend',3)],
'UG':[('Cloudfin Raptor',2),('Experiment One',2),('Zegana, Utopian Speaker',5),('Verdurous Gearhulk',6),('Crocanura',4),('Shambleshark',4)],'BR':[('Falkenrath Aristocrat',5),('Zealous Conscripts',6),('Mogg Fanatic',2),('Lightning Bolt',4),('Flametongue Kavu',5),('Mayhem Devil',4),('Carrion Feeder',2)],
'BG':[('Lotleth Troll',4),('Grave Titan',7),('Thragtusk',6),("Stitcher's Supplier",2),('Vicious Offering',4)],'RG':[('Bloodbraid Elf',5),('Rancor',4),('Experiment One',2),('Strangleroot Geist',3),('Bloodrage Brawler',3),('Thragtusk',6),('Charging Monstrosaur',6)]}
for d,v in C.items():
    for c,t in v:
        show(d,f"{c} by {t} v later",lambda m,s:(when(m,s,c) or 99)<=t,lambda m,s:t<(when(m,s,c) or 99)<99)
        x=mean([(w,k) for m,s,w,k in G[d] if when(m,s,c)]); y=mean([(w,k) for *_,w,k in [(0,0,w,k) for m,s,w,k in G[d]]]); 
        if x: print(f"      {c} cast at all {100*x[0]:.0f}+-{196*x[1]:.0f}, deck {100*y[0]:.0f}")
