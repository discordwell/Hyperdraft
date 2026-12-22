from real import *
print("######## Sunspine Lynx: each player damage per nonbasic, no life gain, no prevention; foe Lightning Helix/ Ugin gain")
r=Real(["Mountain"]*4+["Sunspine Lynx","Sunspine Lynx","Soulstone Sanctuary","Mountain","Mountain"],["Steam Vents","Hallowed Fountain","Sunbillow Verge","Hallowed Fountain","Lightning Helix","Lightning Helix","Lightning Helix","Lightning Helix"],wants=[], fill="Mountain", ffill="Plains",quiet=True)
r.to(3); r.do("Play Soulstone") ; r.to(4); r.quiet=False; r.show(); r.do("Cast Sunspine",look=True)
r.foe.wants=["Cast Lightning Helix on them"]; r.do("End turn"); r.show()
print("####### Tersa: enters discards up to two, haste, attack with 7 in grave: land and spell exiled")
for g in ("Mountain","Shock","Hired Claw"):
    r=Real(["Mountain"]*5+["Tersa Lightshatter",g]+[g]*2,[], fill="Mountain", ffill="Forest",quiet=True)
    r.to(3); 
    if g=="Mountain": r.quiet=False
    r.do("Cast Tersa",look=(g=="Mountain")); r.do("Choose "+g if g!="Mountain" else "Choose your Mountain"); r.do("Choose "); r.do("Done"); r.show(moves=False)
    # fill graveyard
    st=r.st; you=list(st.players)[0]
    lib=st.zones["library_"+you]
    r.quiet=False
