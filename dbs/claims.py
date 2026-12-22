"""every number the deck pages lean on, from the matches: claims.py LINES"""
import sys,json,collections; sys.path.insert(0,'.')
from src.engine.draft_core import CARDS
from src.cards.cube.decks import DECKS
B={'Plains','Island','Swamp','Mountain','Forest'}
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
G=collections.defaultdict(list)
for m in R:
    for s in (0,1): G[m['pairs'][s]].append((m,s,int(m['won']==s)))
def pc(v): return f"{round(100*sum(v)/len(v))}({len(v)})" if v else '-'
def own(m,s,t): return (t+1)//2 if s==0 else t//2
def over(d,lo,hi): return pc([w for m,s,w in G[d] if lo<=(m['turns']+1)//2<=hi])
def hand(d,f): return pc([w for m,s,w in G[d] if len(m['first'][s])==7 and f(m['first'][s])])
def six(d): return pc([w for m,s,w in G[d] if len(m['first'][s])<7])
L=lambda h:sum(c in B for c in h)
ch=lambda h:sum(1 for c in h if c not in B and CARDS[c].mv<=2)
cc=lambda h:sum(1 for c in h if c not in B and CARDS[c].mv<=2 and CARDS[c].creature)
def firstc(d,t): 
    out=[]
    for m,s,w in G[d]:
        x=[own(m,s,k) for c,k in m['when'][s] if c in CARDS and CARDS[c].creature]
        if x and min(x)==t: out.append(w)
    return pc(out)
def cast(d,c,lo=1,hi=99):
    out=[]
    for m,s,w in G[d]:
        x=[own(m,s,k) for n,k in m['when'][s] if n==c]
        if x and lo<=min(x)<=hi: out.append(w)
    return pc(out)
def both(d,a,b,t):
    out=[]
    for m,s,w in G[d]:
        x={n for n,k in m['when'][s] if own(m,s,k)<=t}
        if a in x and b in x: out.append(w)
    return pc(out)
def go(d): return 'first',pc([w for m,s,w in G[d] if s==0]),'second',pc([w for m,s,w in G[d] if s==1])
def pairs(d): return {b:pc([w for m,s,w in G[d] if m['pairs'][1-s]==b]) for b in DECKS if b!=d}
for d in DECKS:
    print('==',d,pc([w for *_,w in G[d]]),go(d),'by turn 6',over(d,1,6),'7',over(d,7,7),'8+',over(d,8,99)); print('  lands',{k:hand(d,lambda h:L(h)==k) for k in range(1,7)},'six',six(d),'cheap creatures',{k:hand(d,lambda h:cc(h)==k) for k in range(4)},'first creature',{t:firstc(d,t) for t in range(1,6)})
    print('  3L',{k:hand(d,lambda h:L(h)==3 and ch(h)==k) for k in range(4)},'2L',{k:hand(d,lambda h:L(h)==2 and ch(h)==k) for k in range(5)},'4L',{k:hand(d,lambda h:L(h)==4 and ch(h)==k) for k in range(4)}); print('  pairs',pairs(d))
C={'WU':[('Soulherder',4),('Blade Splicer',4),('Cloudblazer',6),('Wall of Omens',3),('Kor Skyfisher',3)],
'WB':[('Archangel of Thune',6),('Doom Blade',4),("Ajani's Pridemate",3),('Vampire Nighthawk',4),('Loxodon Warhammer',5),('Soul Warden',2),('Swords to Plowshares',4),('Ophiomancer',4)],
'WR':[('Legion Warboss',4),('Siege-Gang Commander',6),('Goblin Bushwhacker',2),('Banisher Priest',4),('Adanto Vanguard',3),('Kari Zev, Skyship Raider',3),('Glorious Anthem',4),('Hero of Bladehold',5)],
'WG':[("Healer's Hawk",2),('Luminarch Aspirant',3),('Travel Preparations',3),('Scavenging Ooze',3),('Overrun',7),('Llanowar Elves',2),('Banisher Priest',4),('Armadillo Cloak',4)],
'UB':[('Mulldrifter',6),("Man-o'-War",4),('Mist-Syndicate Naga',5),('Doom Blade',4),('Silver-Fur Master',4),('Pteramander',2),('Changeling Outcast',2),('Slither Blade',2),('Baleful Strix',3)],
'UR':[('Glorybringer',6),('Flametongue Kavu',5),('Monastery Swiftspear',2),("Man-o'-War",4),('Balmor, Battlemage Captain',4),('Legion Warboss',4),('Pteramander',2),('Kiln Fiend',3)],
'UG':[('Cloudfin Raptor',2),('Experiment One',2),('Zegana, Utopian Speaker',5),('Verdurous Gearhulk',6),('Crocanura',4),('Shambleshark',4),('Tireless Tracker',5),('Shardless Agent',4)],
'BR':[('Falkenrath Aristocrat',5),('Zealous Conscripts',6),('Mogg Fanatic',2),('Lightning Bolt',4),('Young Pyromancer',3),('Flametongue Kavu',5),('Mayhem Devil',4),('Carrion Feeder',2)],
'BG':[('Lotleth Troll',4),('Grave Titan',7),('Verdurous Gearhulk',6),('Thragtusk',6),("Stitcher's Supplier",2),('Vicious Offering',4),('Scavenging Ooze',3),('Doom Blade',4)],
'RG':[('Bloodbraid Elf',5),('Rancor',4),('Experiment One',2),('Strangleroot Geist',3),('Bloodrage Brawler',3),('Thragtusk',6),('Call of the Herd',4),('Charging Monstrosaur',6),('Flame Slash',4)]}
print()
for d,v in C.items(): print(d,', '.join(f"{c} <={t}: {cast(d,c,1,t)} later {cast(d,c,t+1)}" for c,t in v))
T=[('WU','Soulherder','Blade Splicer',5),('WU','Soulherder','Wall of Omens',5),('WB','Soul Warden',"Ajani's Pridemate",5),('WB','Archangel of Thune','Soul Warden',6),('WB','Archangel of Thune',"Healer's Hawk",6),('WG',"Healer's Hawk",'Luminarch Aspirant',5),('WG',"Healer's Hawk",'Llanowar Elves',5),
('UR','Balmor, Battlemage Captain','Burst Lightning',5),('UR','Balmor, Battlemage Captain','Lightning Bolt',5),('UR','Legion Warboss','Burst Lightning',5),('UR','Legion Warboss','Lightning Bolt',5),('UR','Legion Warboss','Flame Slash',5),('UR','Balmor, Battlemage Captain','Flame Slash',5),
('BR','Goblin Bombardment','Mayhem Devil',5),('BR','Goblin Bombardment','Mayhem Devil',99),('BR','Judith, the Scourge Diva','Goblin Bombardment',99),('UG','Cloudfin Raptor','Zegana, Utopian Speaker',5),('UG','Experiment One','Zegana, Utopian Speaker',5),('RG','Rancor','Strangleroot Geist',5)]
for d,a,b,t in T: print(d,a,'+',b,'by',t,both(d,a,b,t))
