exec(open('~/lab/printed-1/sc.py').read())
U=L(4,"Breeding Pool")
lib=["Craterhoof Behemoth","Badgermole Cub","Ouroboroid","Forest"]*4
scene("Harmonize", {"graveyard":["Nature's Rhythm"],"board":["Llanowar Elves",("Ouroboroid",{"counters":{"+1/+1":3}})]+L(7),"library":lib},{},["Cast Nature's Rhythm (harmonize) with X = 4"])
scene("Hand X4", {"hand":["Nature's Rhythm"],"board":["Llanowar Elves",("Ouroboroid",{"counters":{"+1/+1":3}})]+L(7),"library":lib},{},["Cast Nature's Rhythm with X = 4","Choose your Ouro"])
scene("Harmonize few lands", {"graveyard":["Nature's Rhythm"],"board":["Llanowar Elves",("Ouroboroid",{"counters":{"+1/+1":3}})]+L(4),"library":lib},{},[bd])
scene("Riddler draw step, no hand", {"board":["Quantum Riddler"]+U},{},["No attack"])
scene("Riddler + Riddler", {"hand":["Quantum Riddler","Forest"],"board":["Quantum Riddler"]+U+["Island"]},{},["Cast Quantum Riddler"])
