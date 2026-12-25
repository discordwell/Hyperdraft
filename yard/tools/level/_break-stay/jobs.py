import sys
# Which decks are put into which case: strong ones, ones with many Habits or relics that fire each turn, and hurt ones.
ACT1 = ["strong:0", "strong:1", "strong:8", "strong:12", "strong:13"]
ACT3 = ["strong:4", "strong:11", "strong:15", "strong:7", "a23:174", "a23:60"]
PLAN = {
    "the_pot": ACT1,
    "the_back_room_at_dunphys": ACT1,
    "the_funhouse": ACT3 + ["a23:308"],
    "around_the_block": ACT3 + ["a23:189"],
    "five_chairs": ACT3 + ["a23:8"],
}
size = sys.argv[1] if len(sys.argv) > 1 else "nodes=150 beam=8 more=3"
deals = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else "0,1").split(",")]
only = sys.argv[3].split(",") if len(sys.argv) > 3 else list(PLAN)
for deal in deals:
    for diff in ("", " regular"):
        for case, decks in PLAN.items():
            if case in only:
                for d in decks:
                    print(f"{d} {case} deal={deal}{diff} {size}")
