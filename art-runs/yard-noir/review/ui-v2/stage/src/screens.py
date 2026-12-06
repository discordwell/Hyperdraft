"""The states the stage design is drawn in.

Mocks 1 to 4 are the asked-for screens. The c-* states are today's other four
skin-B moments (shots/skin-b/B-encounter-{big-sal,boss,rain,crowded}) in the
new design, drawn so their words can be counted the same way as today's.
Every number is the rules' number for that state (bible part 1, rules 47,
65, 154): intents after statuses, incoming after Block.
"""

RUN = lambda day, deck: {"day": day, "gold": 99, "deck": deck}

# Roundels: a crop of a picture the step is about.
IDA_FACE = {"kind": "crop", "img": "bust.ida", "x": 0.52, "y": 0.33, "span": 0.32}  # stand-in for the landlady
BRIDGET_FACE = {"kind": "crop", "img": "bust.bridget", "x": 0.55, "y": 0.38, "span": 0.32}
DOT_FACE = {"kind": "crop", "img": "bust.dot", "x": 0.53, "y": 0.31, "span": 0.3}
FLOORBOARD = {"kind": "crop", "img": "bg.case.somebodys_been_in_her_room", "x": 0.45, "y": 0.925, "span": 0.13}
THE_STREET = {"kind": "crop", "img": "bg.district.flats", "x": 0.34, "y": 0.42, "span": 0.3}
WINE_RACK = {"kind": "crop", "img": "bg.case.wine_cellar", "x": 0.31, "y": 0.64, "span": 0.17}
GREEN_DOOR = {"kind": "crop", "img": "bg.case.wine_cellar", "x": 0.53, "y": 0.24, "span": 0.2}
PICKPOCKET_FACE = {"kind": "crop", "img": "char.pickpocket.idle", "x": 0.535, "y": 0.085, "span": 0.22}
PEACOAT_FACE = {"kind": "crop", "img": "char.peacoat.idle", "x": 0.445, "y": 0.075, "span": 0.21}

LANDLADY = {"img": "bust.ida", "x": 0.47, "bottom": 0.648, "h": 150, "mirror": True,
            "occluder": [(0.185, 0.628), (0.62, 0.628), (0.62, 0.758), (0.185, 0.758)],
            "tip": "The landlady. Not in the fight."}
BRIDGET = {"img": "bust.bridget", "x": 0.085, "bottom": 0.59, "h": 150,
           "occluder": [(0.0, 0.53), (0.05, 0.518), (0.115, 0.535), (0.175, 0.53), (0.215, 0.56), (0.228, 0.9), (0.0, 0.92)],
           "tip": "Bridget, the Ashworths' maid. Not in the fight."}

DOTS_ROOM_RAIL = lambda landlady: [
    landlady,
    {"name": "The loose floorboard", "roundel": FLOORBOARD, "goals": [{"kind": "symbols", "syms": ["lens", "book"], "size": 2}]},
    {"name": "Down the stairs", "roundel": THE_STREET, "goals": [{"kind": "defeat", "icon": "crowd"}, {"kind": "symbols", "syms": ["boot", "key"], "size": 3}]},
]

CELLAR_RAIL = lambda calm, bottle: [
    {"name": "Calm her", "roundel": BRIDGET_FACE, **calm},
    {"name": "Find the bottle", "roundel": WINE_RACK, **bottle},
    {"name": "The locked door", "roundel": GREEN_DOOR, "goals": [{"kind": "symbols", "syms": ["key"], "size": 2}]},
    {"name": "Get her out", "roundel": BRIDGET_FACE, "goals": [{"kind": "symbols", "syms": ["boot", "lips"], "size": 1}]},
]

bite = [{"k": "hit", "weapon": "bite", "n": 2}]

SCREENS = {
    # Mock 1: the first case of a run, turn 1, staged so the talk comes before the fight (the owner's landlady note).
    "1-first-case-turn-1": {
        "title": "Stage: first case, turn 1",
        "bg": "bg.case.somebodys_been_in_her_room", "run": RUN(1, 10),
        "augie": {"x": 0.335, "pose": "lips", "hp": 70, "max": 70, "incoming": 5},
        "bystanders": [LANDLADY], "light": [(0.47, 0.5, 0.16)],
        "arrivals": [{"who": "ragpicker", "x": 0.87, "count": 1, "onfill": True, "dy": -12, "scale": 0.94,
                      "ghost_intent": [{"k": "hit", "weapon": "club", "n": 5}]}],
        "rail": DOTS_ROOM_RAIL({"name": "The landlady", "state": "now", "roundel": IDA_FACE, "onfill": True,
                                "goals": [{"kind": "symbols", "syms": ["lips"], "size": 1, "ghost": 1}]}),
        "hand": ["Jab", "Case File", "Duck", "Jab"], "staged": ["Shot of Rye"],
        "energy": (3, 3), "draw": 5, "discard": 0,
    },
    # Mock 2: an elite mid-fight, three enemies, statuses on both sides, a two-hit intent, one tooltip open.
    "2-elite-mid-fight": {
        "title": "Stage: elite mid-fight",
        "bg": "bg.district.flats", "run": RUN(7, 13),
        "augie": {"x": 0.17, "pose": "idle", "hp": 44, "max": 70, "block": 5, "incoming": 16,
                  "statuses": [{"id": "grit", "n": 3, "good": True}, {"id": "glass", "n": 3}, {"id": "drunkdebuff", "miss": 20, "dead": 20}]},
        "enemies": [
            {"who": "pickpocket", "x": 0.52, "hp": 9, "max": 14, "statuses": [{"id": "bleeding", "n": 2}], "intent": [{"k": "block", "n": 6}]},
            {"who": "peacoat", "x": 0.715, "hp": 38, "max": 52, "block": 7,
             "statuses": [{"id": "grit", "n": 2, "good": True}, {"id": "exposed", "n": 1}], "intent": [{"k": "hit", "weapon": "fist", "n": 9, "hits": 2}]},
            {"who": "pickpocket", "x": 0.905, "hp": 14, "max": 14, "statuses": [{"id": "shaken", "n": 1}], "intent": [{"k": "hit", "weapon": "fist", "n": 3}]},
        ],
        "rail": [
            {"name": "The payday crowd", "state": "done", "roundel": PICKPOCKET_FACE, "goals": [{"kind": "survive", "size": 1, "placed": 1}]},
            {"name": "Through the payday crowd", "state": "now", "roundel": PICKPOCKET_FACE, "goals": [{"kind": "symbols", "syms": ["lens", "key"], "size": 3, "placed": 1}]},
            {"group": [
                {"name": "Defeat the Peacoat", "roundel": {**PEACOAT_FACE, "strike": True}, "goals": []},
                {"name": "Who paid him", "roundel": PEACOAT_FACE, "goals": [{"kind": "symbols", "syms": ["boot", "lips"], "size": 3}]},
            ]},
        ],
        "hand": [("Jab", {"miss": True}), "Cheap Shot", "Sweet Talk", ("Index Cards", {"dead": True})],
        "energy": (1, 3), "draw": 3, "window": ["Case File"], "discard": 1, "exhaust": 1,
        "tooltip": {"x": 1086, "y": 92, "title": "TWO SWINGS · 2×9",
                    "body": "Two hits of 9: 7, plus his Grit 2. Your Block takes the first 5. Next: Laugh It Off."},
    },
    # Mock 3: a bystander in the picture and someone about to arrive; Jab aimed, Case File staged.
    "3-bystander-and-arrival": {
        "title": "Stage: bystander and arrival",
        "bg": "bg.case.wine_cellar", "run": RUN(3, 11),
        "augie": {"x": 0.30, "pose": "lens", "hp": 62, "max": 70, "incoming": 6},
        "bystanders": [BRIDGET], "light": [(0.30, 0.66, 0.15)],
        "enemies": [
            {"who": "sewer_rat", "x": 0.575, "hp": 3, "max": 5, "intent": bite, "aim": True, "plate": 0.8},
            {"who": "sewer_rat", "x": 0.685, "hp": 5, "max": 5, "intent": bite, "aim": True, "plate": 0.8},
            {"who": "sewer_rat", "x": 0.795, "hp": 5, "max": 5, "intent": bite, "aim": True, "plate": 0.8},
        ],
        "arrivals": [{"who": "sewer_rat", "x": 0.925, "count": 2, "dx": 0.055, "dy": -40, "scale": 0.86}],
        "rail": CELLAR_RAIL({"state": "done", "goals": [{"kind": "symbols", "syms": ["lips"], "size": 1, "placed": 1}]},
                            {"state": "now", "goals": [{"kind": "symbols", "syms": ["lens", "book"], "size": 2, "ghost": 2}]}),
        "hand": [("Jab", {"picked": True}), "Sweet Talk", "Snoop", "Duck"], "staged": ["Case File"],
        "energy": (3, 3), "draw": 0, "discard": 5,
    },
    # Mock 4: today's B-encounter-1440x900.png moment (seed 1, the landlady current, a Ragpicker hooking, one on the stairs).
    "4-same-moment-as-today": {
        "title": "Stage: today's moment",
        "bg": "bg.case.somebodys_been_in_her_room", "run": RUN(1, 10),
        "augie": {"x": 0.30, "pose": "idle", "hp": 70, "max": 70, "incoming": 5},
        "bystanders": [LANDLADY], "light": [(0.47, 0.5, 0.16)],
        "enemies": [{"who": "ragpicker", "x": 0.715, "hp": 14, "max": 14, "intent": [{"k": "hit", "weapon": "club", "n": 5}]}],
        "arrivals": [{"who": "ragpicker", "x": 0.965, "count": 1, "dy": -12, "scale": 0.94}],
        "rail": DOTS_ROOM_RAIL({"name": "The landlady", "state": "now", "roundel": IDA_FACE, "goals": [{"kind": "symbols", "syms": ["lips"], "size": 1}]}),
        "hand": ["Jab", "Shot of Rye", "Case File", "Duck", "Jab"],
        "energy": (3, 3), "draw": 5, "discard": 0,
    },
    # Today's other four moments, for the word count.
    "c-big-sal": {
        "title": "Count: Big Sal",
        "bg": "bg.case.big_sals_back_office", "run": RUN(4, 5),
        "augie": {"x": 0.17, "hp": 61, "max": 70, "incoming": 8, "statuses": [{"id": "exposed", "n": 2}]},
        "enemies": [
            {"who": "big_sal", "x": 0.585, "hp": 56, "max": 56, "intent": [{"k": "summon", "n": 0, "off": True}]},
            {"who": "goon", "x": 0.77, "hp": 4, "max": 14, "statuses": [{"id": "exposed", "n": 2}, {"id": "shaken", "n": 1}, {"id": "bleeding", "n": 2}],
             "intent": [{"k": "hit", "weapon": "fist", "n": 5}]},
            {"who": "goon", "x": 0.925, "hp": 14, "max": 14, "intent": [{"k": "hit", "weapon": "fist", "n": 3}, {"k": "onyou", "id": "exposed", "n": 2}], "idx": -40},
        ],
        "rail": [
            {"name": "Past the door", "state": "now", "roundel": {"kind": "crop", "img": "bg.case.big_sals_back_office", "x": 0.075, "y": 0.43, "span": 0.14},
             "goals": [{"kind": "symbols", "syms": ["lips", "key"], "size": 3}]},
            {"name": "Defeat Big Sal", "roundel": {"kind": "crop", "img": "char.big_sal.idle", "x": 0.45, "y": 0.075, "span": 0.2, "strike": True}, "goals": []},
            {"name": "The ledger", "roundel": {"kind": "crop", "img": "bg.case.big_sals_back_office", "x": 0.59, "y": 0.58, "span": 0.13},
             "goals": [{"kind": "symbols", "syms": ["lens", "book"], "size": 3}]},
        ],
        "hand": ["Get Under His Skin", "Jab", "Duck", ("Cheap Shot", {"paired_left": True}), ("Mutual Friend", {"paired_left": True})],
        "energy": (3, 3), "draw": 0, "discard": 0,
    },
    "c-boss": {
        "title": "Count: the boss",
        "bg": "bg.case.the_ledger_cage", "run": RUN(12, 10),
        "augie": {"x": 0.17, "hp": 30, "max": 70, "incoming": 3, "statuses": [{"id": "grit", "n": 1, "good": True}]},
        "enemies": [
            {"who": "debtor", "x": 0.6, "hp": 8, "max": 8, "intent": [{"k": "hit", "weapon": "fist", "n": 3}]},
            {"who": "ragman", "x": 0.8, "hp": 110, "max": 110, "intent": [{"k": "summon", "n": 1}], "plate": 1.3},
        ],
        "arrivals": [{"who": "mugger", "x": 0.975, "count": 1, "dy": -12, "scale": 0.94, "badge": False}],
        "rail": [
            {"name": "The wire cage", "state": "now", "roundel": {"kind": "crop", "img": "bg.case.the_ledger_cage", "x": 0.82, "y": 0.4, "span": 0.16},
             "goals": [{"kind": "symbols", "syms": ["boot", "key"], "size": 3}]},
            {"name": "Read the debts", "onfill": True, "roundel": {"kind": "crop", "img": "char.ragman.idle", "x": 0.5, "y": 0.38, "span": 0.22},
             "goals": [{"kind": "symbols", "syms": ["lips", "book"], "size": 3}]},
            {"name": "Defeat the Ragman", "roundel": {"kind": "crop", "img": "char.ragman.idle", "x": 0.53, "y": 0.17, "span": 0.2, "strike": True}, "goals": []},
            {"name": "Dot's page", "roundel": DOT_FACE, "goals": [{"kind": "symbols", "syms": ["lens", "book"], "size": 3}]},
            {"name": "Out the rag chute", "roundel": {"kind": "crop", "img": "bg.case.the_ledger_cage", "x": 0.42, "y": 0.62, "span": 0.2},
             "goals": [{"kind": "symbols", "syms": ["boot", "key"], "size": 3}]},
        ],
        "hand": ["Knuckle Up+", ("Double Cross+", {"paired_left": True}), ("Double Cross+", {"paired_left": True}), ("Index Cards", {"paired_left": True}), ("Cross-Reference", {"paired_left": True})],
        "energy": (3, 3), "draw": 5, "discard": 0,
    },
    "c-rain": {
        "title": "Count: rain",
        "bg": "bg.case.a_truck_off_pier_nine_act1", "rain": True, "run": RUN(1, 5),
        "augie": {"x": 0.42, "hp": 70, "max": 70, "incoming": 4},
        "scene_intent": {"x": 0.79, "y": 0.6, "parts": [{"k": "wave", "n": 4}]},
        "rail": [
            {"name": "The cab door", "state": "now", "roundel": {"kind": "crop", "img": "bg.case.a_truck_off_pier_nine_act1", "x": 0.5, "y": 0.62, "span": 0.14},
             "goals": [{"kind": "symbols", "syms": ["boot", "key"], "size": 2}]},
            {"name": "The driver's belt", "roundel": {"kind": "crop", "img": "bg.case.a_truck_off_pier_nine_act1", "x": 0.33, "y": 0.62, "span": 0.18},
             "goals": [{"kind": "symbols", "syms": ["lens", "lips"], "size": 2}]},
            {"name": "Up the ladder", "roundel": {"kind": "crop", "img": "bg.case.a_truck_off_pier_nine_act1", "x": 0.24, "y": 0.24, "span": 0.22},
             "goals": [{"kind": "symbols", "syms": ["boot", "book"], "size": 2}]},
        ],
        "optional": {"roundel": {"kind": "crop", "img": "bg.case.a_truck_off_pier_nine_act1", "x": 0.5, "y": 0.6, "span": 0.08}, "syms": ["book"], "size": 1, "reward": 10},
        "hand": ["Jab", "Duck", "Snoop", "Jab", "Case File"],
        "energy": (3, 3), "draw": 0, "discard": 0,
    },
    "c-crowded": {
        "title": "Count: crowded",
        "bg": "bg.case.wine_cellar", "run": RUN(1, 10),
        "augie": {"x": 0.215, "flip": True, "hp": 56, "max": 70, "incoming": 12},
        "bystanders": [BRIDGET], "light": [(0.085, 0.47, 0.14)],
        "enemies": [{"who": "sewer_rat", "x": 0.445 + 0.094 * i, "hp": 5, "max": 5, "intent": bite, "plate": 0.72} for i in range(6)],
        "rail": CELLAR_RAIL({"state": "now", "goals": [{"kind": "symbols", "syms": ["lips"], "size": 1}]},
                            {"goals": [{"kind": "symbols", "syms": ["lens", "book"], "size": 2}]}),
        "hand": ["Jab", "Sweet Talk", "Snoop", "Shot of Rye", "Duck"],
        "energy": (3, 3), "draw": 5, "discard": 0,
    },
}
