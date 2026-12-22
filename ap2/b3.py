from real import *
J=["Island"]*3+["Mountain"]*3+["Plains"]*3
print("--- Revelation: options; permanent of theirs + damage to player")
r=Laid(dict(hand=["Jeskai Revelation"],board=J),dict(board=["Demon Wall","Forest"]))
print(r.labels()); r.do("Cast Jeskai Revelation on their Demon Wall and them"); r.show(False)
print("--- both on the same creature: bounce it then 4 damage to nothing, rest happens")
r=Laid(dict(hand=["Jeskai Revelation"],board=J),dict(board=["Demon Wall","Forest"]))
r.do("Cast Jeskai Revelation on their Demon Wall and their Demon Wall"); r.show(False)
print("--- their spell returned to hand: in reply")
r=Laid(dict(hand=["Jeskai Revelation"],board=J),dict(hand=["Lightning Strike"],board=["Mountain"]*2),wants=["Cast Lightning Strike on you"])
r.do("End turn") if any(l=="End turn" for l in r.labels()) else None
print(r.labels()); r.do("Cast Jeskai Revelation on their Lightning Strike and them"); r.show(False)
print("--- Unagi's ward: Get Lost on it; tap helpers")
r=Laid(dict(hand=["Get Lost","Get Lost"],board=["Plains"]*5+["Monument to Endurance","Hired Claw"]),dict(board=["The Unagi of Kyoshi Island"]))
r.do("Cast Get Lost on their The Unagi"); r.show(); r.do("The Unagi of Kyoshi Island: Pay"); r.show(); 
