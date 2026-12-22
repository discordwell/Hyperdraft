import sys,io,contextlib
src=open('/tmp/dbs/fears.py').read(); i=src.index('T=['); j=src.index('for d,f,c in T:')
T=[('WB','UB','Silver-Fur Master'),('WB','UB','Looter il-Kor'),('WB','BR','Flametongue Kavu'),('WB','RG','Bloodbraid Elf'),('WB','WG','Overrun'),('WR','WB','Archangel of Thune'),('WR','WB','Loxodon Warhammer'),('WR','WG','Armadillo Cloak'),('WR','UG','Verdurous Gearhulk'),
('WG','WU','Soulherder'),('WG','UR','Glorybringer'),('WG','BR','Zealous Conscripts'),('UB','BR','Zealous Conscripts'),('UB','UR','Electrolyze'),('UR','WU','Ephemerate'),('UR','WU','Brago, King Eternal'),('UR','WB','Archangel of Thune'),('UR','WG','Armadillo Cloak'),('UR','BG','Lotleth Troll'),
('UG','BR','Flametongue Kavu'),('UG','BR','Zealous Conscripts'),('BR','WG',"Healer's Hawk"),('BR','WG','Abzan Falconer'),('BR','WB','Indulging Patrician'),('BG','BR','Zealous Conscripts'),('BG','WB','Archangel of Thune'),('BG','WG','Armadillo Cloak'),('BG','WU','Blade Splicer'),('BG','RG','Bloodbraid Elf'),
('RG','BG','Doom Blade'),('RG','BG','Grave Titan'),('RG','WU','Cloudgoat Ranger'),('RG','WG','Armadillo Cloak'),('RG','WB','Indulging Patrician'),('WU','BR','Zealous Conscripts'),('WU','BR','Flametongue Kavu'),('WU','RG','Rancor'),('WU','WG','Swords to Plowshares')]
exec(src[:i]+src[j:])
