from real import *
print("#### Gran-Gran: attack taps, loot; three lessons cheaper; Accumulate Wisdom 3; Monument three modes; ")
r=Laid({"board":["Steam Vents"]*7+["Mountain","Gran-Gran","Monument to Endurance"],"hand":["Accumulate Wisdom","Firebending Lesson","Combustion Technique","Iroh's Demonstration","Accumulate Wisdom"],"library":["Shock","Island","Mountain","Nova Hellkite","Stormchaser's Talent"]+["Island"]*20},{"board":["Forest","Llanowar Elves","Llanowar Elves","Sentinel of the Nameless City"],"library":["Forest"]*20})
r.do("Attack them with Gran"); r.do("Declare"); r.do("Choose your Shock",look=True); r.do("Monument to Endurance: Create",look=True)
r.skip()
r.do("Cast Accumulate",look=True); r.do("Choose",look=True)
r.do("Cast Iroh's Demonstration: ",look=True)
