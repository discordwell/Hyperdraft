"""the pages' sentences about each other deck: fears.py LINES -> with and without their card on the table"""
import sys,json; R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
def pc(v): return f"{round(100*sum(v)/len(v))}({len(v)})" if v else '-'
T=[('WU','BR','Zealous Conscripts'),('WU','BR','Flametongue Kavu'),('WU','RG','Rancor'),('WU','WG','Swords to Plowshares'),('WU','WG','Armadillo Cloak'),('WU','RG','Glorybringer'),('WU','UR','Glorybringer'),
('WB','UR','Glorybringer'),('WB','UR','Balmor, Battlemage Captain'),('WB','UR','Flametongue Kavu'),('WB','BR','Zealous Conscripts'),('WB','BR','Flametongue Kavu'),('WB','RG','Bloodbraid Elf'),('WB','WG','Overrun'),
('WR','WB','Archangel of Thune'),('WR','WB','Loxodon Warhammer'),('WR','WG','Armadillo Cloak'),('WR','UG','Experiment One'),('WR','UG','Cloudfin Raptor'),('WR','UG','Verdurous Gearhulk'),('WR','UR','Balmor, Battlemage Captain'),
('WG','UB','Looter il-Kor'),('WG','UB','Silver-Fur Master'),('WG','UB','Slither Blade'),('WG','UR','Glorybringer'),('WG','UR','Flametongue Kavu'),('WG','BR','Zealous Conscripts'),('WG','WU','Soulherder'),
('UB','WR','Siege-Gang Commander'),('UB','WR','Beetleback Chief'),('UB','WR','Legion Warboss'),('UB','UR','Electrolyze'),('UB','UR','Arc Trail'),('UB','UR','Glorybringer'),('UB','BR','Zealous Conscripts'),('UB','WG','Abzan Falconer'),
('UR','WU','Ephemerate'),('UR','WU','Brago, King Eternal'),('UR','WB','Archangel of Thune'),('UR','BG','Lotleth Troll'),('UR','RG','Bloodbraid Elf'),('UR','WG','Armadillo Cloak'),('UR','WG','Overrun'),('UR','BR','Zealous Conscripts'),
('UG','BR','Flametongue Kavu'),('UG','BR','Zealous Conscripts'),('UG','UB','Pteramander'),('UG','UB','Sower of Temptation'),('UG','UR','Flametongue Kavu'),('UG','UR','Legion Warboss'),('UG','RG','Flametongue Kavu'),('UG','RG','Bloodbraid Elf'),
('BR','WG',"Healer's Hawk"),('BR','WG','Abzan Falconer'),('BR','WB','Swords to Plowshares'),('BR','WB','Selfless Spirit'),('BR','WB','Indulging Patrician'),('BR','BG','Grave Titan'),('BR','UR','Glorybringer'),('BR','UR','Guttersnipe'),
('BG','UR','Glorybringer'),('BG','BR','Zealous Conscripts'),('BG','WB','Archangel of Thune'),('BG','WG','Armadillo Cloak'),('BG','WU','Blade Splicer'),('BG','RG','Bloodbraid Elf'),('BG','WR','Siege-Gang Commander'),
('RG','BG','Grave Titan'),('RG','BG','Doom Blade'),('RG','UB','Mulldrifter'),('RG','UB','Slither Blade'),('RG','WG','Armadillo Cloak'),('RG','WB','Indulging Patrician'),('RG','WB','Archangel of Thune'),('RG','BR','Zealous Conscripts'),('RG','WU','Cloudgoat Ranger')]
for d,f,c in T:
    a,b=[],[]
    for m in R:
        for s in (0,1):
            if m['pairs'][s]==d and m['pairs'][1-s]==f: (a if any(x==c for x,_ in m['when'][1-s]) else b).append(int(m['won']==s))
    print(f"{d} v {f} {c}: with {pc(a)} without {pc(b)}")
