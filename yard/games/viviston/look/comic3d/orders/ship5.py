import json; HAND = open('../../style/HAND.txt').read()
TELL = {'shut': "In this picture every roof and every door is SHUT. The three leaves of each roof lie side by side, flush, as the round top of its segment, with two fine seams across; the side door under it is folded up and closes the upper hold, flush, with its pale rim as a fine line all round; the two leaves of each lower hold are closed and meet in one level seam. Nothing of the inside is seen, no struts are seen, nothing stands up from her deck at the segments, nothing hangs down.",
        'mid1': "In this picture her roofs have just begun to run back: the three leaves of each roof are pushed over one another towards the stern, level, one lying on the other in low steps, so that the front part of each segment is open above; the side doors of the upper holds are still nearly shut and stand full height; the two leaves of each lower hold are only a hand's breadth open, a dark gap between them.",
        'mid2': "In this picture her roofs have run back and are just rising like a hand of cards, less high than in the first picture; the side doors of the upper holds hang half open, still covering the lower half of the hold, seen from outside in shade; the leaves of the lower holds are open about two thirds, so that a lower band of the pale empty hold is seen between them."}
def order(k): return f"""The first reference picture is a finished drawing of a spaceship from the side, with all her roofs and doors open. Paint this very same picture again, exactly, line for line: the same size, the same place, the bow, the eye, the ports, the stern, the engine bells, the masts, the railings, the seams, the scratches, the patched plate, the colours, the joints between her five segments. Change only her roofs and doors.

The second reference picture is a plain 3D model of the same ship at another moment. The roofs, the side doors and the lower leaves of all five segments stand in your picture exactly as in this model, to the point: place, size, angle and outline. {TELL[k]}

What you see of a leaf is drawn like the leaves in the first picture: slate paint above, rose paint below, thick, with a pale machined rim, plain cream inside, small hinges. The background is completely transparent: no paper, no sky, no shadow. No containers, no arms, no hands, no glow.

"""+HAND
J = [{"prompt": order(k), "out": f"game/{k}-p.png", "refs": ["game/open-p.png", f"game/{k}.png", "../../style/ref-0-hand.png"], "key": False, "transparent": True} for k in ('shut', 'mid1', 'mid2')]
json.dump(J, open('jobs-d.json', 'w'), indent=1)
