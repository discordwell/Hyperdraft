import json; G = {}; B = open('orders3.py').read(); exec(B[:B.index("J = []")], G); K, W_, B_, BF, OPEN, ARMS, PLAIN, HAND = (G[k] for k in ('KEEP', 'WHALE', 'B', 'BF', 'OPEN', 'ARMS', 'PLAIN', 'HAND'))
END = G['END'].replace("The other reference pictures show only how it is drawn: the line, the hatching, the washes, the paper. Take nothing else from them, no object, no person, no colour scheme.", "The second reference picture is a finished drawing of this same ship: take from it her face, colours, hide, bone, boxes, hands and how she is drawn. Her proportions have changed since: her bays are longer now and her boxes wider, so for every length, place and pose the 3D model alone counts. The third shows only the hand of the drawing.")
J = []
def job(n, lay, text, ref): J.append({"prompt": K+text+HAND+END, "out": f"{n}.png", "refs": [f"lay4/{lay}.png", ref, "../../style/ref-0-hand.png"], "key": False})
job('c-opening', 'opening', W_+B_+OPEN+ARMS+"We see her exactly from the side."+PLAIN, 'b-three-opening.png')
job('c-folded', 'folded', W_+BF+"We see her exactly from the side."+PLAIN, 'b-three-opening.png')
job('c-three-opening', 'three-opening', W_+B_+OPEN+ARMS+"We see her from in front and a little above."+PLAIN, 'b-opening.png')
json.dump(J, open('jobs4.json', 'w'), indent=1)
