from real import *
r=Laid(dict(hand=["Lightning Helix"],board=["Mountain","Plains"]),dict(hand=["Shock"],board=["Hired Claw","Mountain"]),wants=["Cast Shock on their Hired"],quiet=False)
r.do("Cast Lightning Helix on their Hired")
r=Laid(dict(hand=["Lightning Helix"],board=["Mountain","Plains"]),dict(hand=["Shock"],board=["Hired Claw","Mountain"]),wants=["Cast Shock on your Hired"],quiet=False)
r.do("Cast Lightning Helix on their Hired")
