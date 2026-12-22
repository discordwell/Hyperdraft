exec(open('~/lab/printed-1/sc.py').read())
lib=["Craterhoof Behemoth","Badgermole Cub","Ouroboroid","Forest"]*4
U=L(4,"Breeding Pool")
B={"graveyard":["Nature's Rhythm"],"board":["Llanowar Elves",("Ouroboroid",{"counters":{"+1/+1":3}}),("Badgermole Cub",{"sick":True}),"Badgermole Cub"]+L(4),"library":lib}
scene("Harmonize few lands", B,{},[bd,"tapping a creature) with X = 4","Choose your Badgermole Cub (1"])
scene("one helper", B,{},["tapping a creature) with X = 7"])
scene("Harmonize elf", {"graveyard":["Nature's Rhythm"],"board":["Llanowar Elves"]+L(4),"library":lib},{},[bd,"tapping a creature"])
scene("Harmonize none", {"graveyard":["Nature's Rhythm"],"board":["Llanowar Elves"]+L(3),"library":lib},{},[bd])
scene("Harmonize float", {"graveyard":["Nature's Rhythm"],"board":["Badgermole Cub"]+L(4),"library":lib},{},["~Tap Forest (1","~Tap Forest (1","~Tap Forest (1","Tap Forest"," X = 2","Choose nothing"])
