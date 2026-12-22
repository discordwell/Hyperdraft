from real import *
print("--- Three Steps: copy my Claw + draw; they Shock the Claw in reply")
r=Laid(dict(hand=["Three Steps Ahead"],board=["Island"]*8+["Hired Claw"]),dict(hand=["Shock"],board=["Mountain"]),wants=["Cast Shock on your Hired"])
r.do(next(l for l in r.labels() if "copy" in l and "Draw" in l)); r.show(False)
