import json, orders3 as O
GAME = """We see her exactly from the side, flat, without perspective, whole. She has no arms in this picture: the five round turrets on her deck are empty, a flat round cap on each. All her holds are open and every one of them is EMPTY: one looks straight at the plain pale cream back wall with thin panel lines, a rail and clamps, quiet and nearly bare, for things will be laid over it later. All roofs are rolled back and stand up like in the model.
The background is completely transparent: nothing is there, no paper, no sky, no shadow. No containers, no arms, no hands.
"""
END = O.END.replace("Behind her is plain empty off-white paper: no sky, no ground, no shadow, no lettering.", "No sky, no ground, no shadow, no lettering.").replace("The second reference picture is an earlier drawing of such a ship: take from it only how rich the small things are, ports, seams, rails, struts, the inside of the holds, and the clean colours; not its shape, not its eye and not its arms.", "The second reference picture is a finished drawing of this very ship at work: take from it how she is drawn, her colours, her eye and all small things. For every length, place and pose the 3D model alone counts.")
HER = O.HER.replace(" In some holds stand big plain steel cargo containers with upright corrugation, in the colours of the model.", "")
assert HER != O.HER and "3D model alone" in END
J = [{"prompt": O.KEEP+HER+GAME+END, "out": "game/open-p.png", "refs": ["game/open.png", "p-work.png", "../../style/ref-0-hand.png"], "key": False, "transparent": True}]
json.dump(J, open('jobs-g.json', 'w'), indent=1)
