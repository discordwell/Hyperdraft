import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/dbs/contrast.py').read())
by=lambda a,b,t:(lambda m,s:(when(m,s,a) or 99)<=t and (when(m,s,b) or 99)<=t)
for d in DECKS: show(d,'first v second',lambda m,s:s==0)
show('WR','2 lands, 3+ cheap v other 2-4 lands',lambda m,s:seven(m,s) and L(m,s)==2 and ch(m,s)>=3,lambda m,s:seven(m,s) and L(m,s) in(2,3,4) and not(L(m,s)==2 and ch(m,s)>=3))
show('RG','4 lands, 0-1 cheap v other 2-4',lambda m,s:seven(m,s) and L(m,s)==4 and ch(m,s)<=1,lambda m,s:seven(m,s) and L(m,s) in(2,3,4) and not(L(m,s)==4 and ch(m,s)<=1))
for d,a,b,t in [('WU','Soulherder','Wall of Omens',6),('WU','Soulherder','Blade Splicer',6),('WG',"Healer's Hawk",'Luminarch Aspirant',5),('WB','Soul Warden',"Ajani's Pridemate",5),('BR','Goblin Bombardment','Mayhem Devil',6),('BR','Judith, the Scourge Diva','Goblin Bombardment',7),('UG','Experiment One','Zegana, Utopian Speaker',6),('UG','Cloudfin Raptor','Zegana, Utopian Speaker',6),('UR','Balmor, Battlemage Captain','Burst Lightning',6),('RG','Rancor','Strangleroot Geist',6)]: show(d,f'{a} + {b} by {t} v rest',by(a,b,t))
for d,c,t in [('BR','Mogg Fanatic',2),('WG',"Healer's Hawk",2),('RG','Experiment One',2),('RG','Strangleroot Geist',3),('RG','Bloodbraid Elf',5),('BG','Lotleth Troll',4),('BG',"Stitcher's Supplier",2),('UB','Baleful Strix',3),('UG','Shambleshark',4),('UG','Experiment One',2),('UR','Balmor, Battlemage Captain',4),('UR','Kiln Fiend',3),('WR','Banisher Priest',4),('WR','Goblin Bushwhacker',2),('BR','Carrion Feeder',2),('UB','Mulldrifter',6),('UB',"Man-o'-War",4)]:
    show(d,f"{c} by {t} v later",lambda m,s:(when(m,s,c) or 99)<=t,lambda m,s:t<(when(m,s,c) or 99)<99)
