import json
NO = " No lettering, no numbers, no signs, no balloon, no border, no signature."
SAME = "The first reference picture is a finished comic picture. Paint this very same picture again, exactly, line for line and colour for colour: the same composition, outlines, figures, colours, paper and hatching. Change only what is named here, and nothing else.\n\n"
NEST = "is a huge shallow bird's nest, woven out of hundreds of long pale ivory spars laid round and through one another, exactly as in the second reference picture; draw it so, with the same outline and in the same place, instead of the smooth bowl that is there now. Take nothing else from the second picture."
J = [{"prompt": SAME+"The change: the wall behind him has a pale, cream-coloured upper half, which is a mistake. The same flat dark petrol-blue wall reaches from the bottom to the very top of the picture and to all four edges; there is no pale area and no edge or line across the wall any more."+NO+" Nearly square.", "out": "2a-b.png", "refs": ["2a.png"], "key": False},
     {"prompt": SAME+"The change: what carries the wood of dark trees at the top of the picture, behind the green container, "+NEST+NO+" Nearly square.", "out": "2b-b.png", "refs": ["2b.png", "page1-c.png"], "key": False},
     {"prompt": SAME+"The change: the great round thing at the top edge of the picture, from which the ivory dwellings hang, seen from below, "+NEST+NO+" Tall page, width to height three to four.", "out": "page2-e.png", "refs": ["page2-d.png", "page1-c.png"], "key": False}]
json.dump(J, open('jobs3.json', 'w'), indent=1)
