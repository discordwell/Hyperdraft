from real import *
print("#### Gran-Gran + Artist 2 with three lessons: costs"); 
r=Laid({"board":["Steam Vents"]*9+["Mountain","Gran-Gran","Artist's Talent"],"hand":["Accumulate Wisdom","Accumulate Wisdom","Firebending Lesson","Monument to Endurance","Consult the Star Charts","Burst Lightning","Nova Hellkite","Stormchaser's Talent"],"graveyard":["Firebending Lesson","Combustion Technique","Iroh's Demonstration"],"library":["Shock","Island","Mountain","Nova Hellkite","Stormchaser's Talent"]+["Island"]*20},{"board":["Forest","Llanowar Elves","Llanowar Elves","Sentinel of the Nameless City"],"library":["Forest"]*20})
print({c["name"]:(c.get("cost"),c.get("printed")) for c in r.m.board()["cards"].values() if c["name"] in("Accumulate Wisdom","Firebending Lesson","Monument to Endurance","Consult the Star Charts","Burst Lightning","Nova Hellkite","Stormchaser's Talent")})
r.do("Artist's Talent: {2}{R}")
b=r.m.board(); print({b["cards"][i]["name"]:(b["cards"][i].get("cost"),b["cards"][i].get("printed")) for i in b["you"]["hand"]})
print([l for l in r.labels() if "kicker" in l and "Sentinel" in l], b["you"]["mana"])
r.do("Cast Accumulate"); r.do("Artist's Talent: Don't",look=True)
r.do("Cast Burst Lightning (kicker {4}) on their Sent"); r.do("Artist's Talent: Don't",look=True)
print("#### Combustion: dies -> exile; after damage dealt by others; token; Stormchaser level 3 ; Monument thrice a turn")
r=Laid({"board":["Steam Vents"]*12+["Mountain","Stormchaser's Talent","Monument to Endurance","Artist's Talent"],"hand":["Combustion Technique","Shock","Shock","Accumulate Wisdom","Shock"],"graveyard":[],"library":["Island"]*20},{"board":["Forest","Llanowar Elves","Fecund Greenshell"],"library":["Forest"]*20})
r.do("Stormchaser's Talent: {3}{U}"); r.do("Stormchaser's Talent: {5}{U}",look=True)
r.do("Cast Combustion Technique on their Llan"); r.do("Choose your Shock",look=True); r.do("Monument to Endurance: Each"); r.show()
r.do("Cast Shock on them"); r.do("Choose your Shock"); r.show(); r.do("Monument to Endurance: Draw"); r.show()
