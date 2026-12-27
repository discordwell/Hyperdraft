"""A server on which a Finance match starts in a set street, by its seed. Test only."""
import os, sys
PORT = int(sys.argv[1])
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"; os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{PORT}"
sys.path.insert(0, os.getcwd())
from src.engine import finance_core as C
import src.cards.finance.floor
K = C.CARDS
real = C.new_floor
#        rate tape, capital you/foe, cash, your floor (name, debt, spent), hand, their floor
SCENES = {
    # polish-11: 200 the pump and the coin; 202 full street of the critic (six of theirs, three of them come, one of mine); 204 six v six, 206 eight v eight, 208 nine who fight, 210 one block
    200: ([1, 3, 2, 0], 38, 39, 3, [("Charging Bull", 0), ("Whale", 3)], ["Umbrella", "Dove", "Merger", "Fox", "Bailout"], [("Day Trader", 1), ("Lemming", 0)]),
    202: ([1, 0, 1, 1], 35, 38, 4, [("Bull Calf", 2), ("Groundhog", 1)], ["Umbrella", "Unicorn", "Bailout"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Magpie", 0)]),
    204: ([1, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0)]),
    212: ([1, 0, 1, 1], 35, 38, 0, [("Groundhog", 1)], ["Merger", "Bailout", "Umbrella", "Unicorn", "Bailout"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Bull Calf", 2), ("Night Owl", 2), ("Hawk", 0)]),
    214: ([1, 1, 2, 0], 24, 26, 0, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0)]),
    216: ([1, 1, 2, 0], 24, 26, 0, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0), ("Unicorn", 8), ("Pike", 1)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0), ("Cockroach", 0), ("Loan Shark", 2)]),
    206: ([1, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0), ("Unicorn", 8), ("Pike", 1)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0), ("Cockroach", 0), ("Loan Shark", 2)]),
    110: ([1, 3, 2, 0], 38, 39, 9, [("Bull Calf", 4), ("Fox", 0)], ["Merger", "Umbrella", "Dove"], [("Day Trader", 1), ("Lemming", 0)]),
    112: ([1, 1, 2, 0], 24, 26, 9, [("Fox", 1), ("Dove", 2)], ["Dove"], [("Fox", 1), ("Hawk", 0)]),
    114: ([0, 1, 2, 0], 24, 26, 9, [("Charging Bull", 1), ("Fox", 1), ("Dove", 2), ("Hawk", 0)], ["Dove"], [("Fox", 1), ("Hawk", 0), ("Loan Shark", 2), ("Elephant", 0)]),
    131: ([1, 1, 2, 0], 24, 26, 4, [("Elephant", 0), ("Charging Bull", 1), ("Hawk", 0)], ["Umbrella"], [("Fox", 1), ("Dove", 0), ("Grizzly", 0)], ["Hot Tip", "Dove"]),
    133: ([1, 1, 2, 0], 24, 26, 1, [("Elephant", 0)], [], [("Fox", 1), ("Lemming", 0)], ["Hot Tip", "Dove"]),
    120: ([0, 1, 2, 0], 24, 26, 9, [("Bull Calf", 2), ("Golden Calf", 0), ("Dove", 1)], ["Merger", "Bailout", "Unicorn", "Umbrella"], [("Cockroach", 0)]),
    116: ([1, 1, 2, 0], 24, 26, 9, [("Fox", 1), ("Dove", 2)], ["Dove"], []),
    118: ([1, 1, 2, 0], 24, 26, 9, [("Fox", 1), ("Dove", 2), ("Stag", 0), ("Hawk", 0), ("Bull Calf", 1), ("Whale", 0)], ["Dove"], [("Fox", 1), ("Hawk", 0), ("Loan Shark", 2), ("Elephant", 0), ("Grizzly", 0), ("Lemming", 0)]),
    60: ([1, 1, 2, 0], 24, 26, 9, [("Charging Bull", 0), ("Fox", 1), ("Hawk", 0), ("Elephant", 2)], ["Whale", "Dove", "Foreclose", "Umbrella"], [("Loan Shark", 3), ("Lemming", 0)]),
    64: ([2, 3, 0, 1], 9, 7, 3, [("Charging Bull", 2), ("Hawk", 1)], ["Dove", "Day Trader"], []),
    66: ([3, 0, 1, 2], 6, 20, 3, [("Dove", 3)], ["Fox"], [("Grizzly", 0), ("Crocodile", 0), ("Hawk", 0)]),
    68: ([0, 2, 1, 1], 24, 26, 7, [("Loan Shark", 0), ("Whale", 0)], ["Elephant", "Dove", "Stock Split", "Piggy Bank", "Riptide"], [("Fox", 0)]),
    72: ([1, 1, 2, 0], 24, 26, 10, [("Fox", 0), ("Dove", 1), ("Whale", 1)], ["Umbrella", "Trust Fund", "Riptide", "Rate Hike", "Merger"], [("Hawk", 1), ("Grizzly", 0)]),
    74: ([1, 1, 2, 0], 24, 26, 12, [("Fox", 3), ("Dove", 1), ("Whale", 1)], ["Stock Split", "Bailout", "Buyout", "Crash", "Poison Pill"], [("Hawk", 1), ("Lemming", 0)]),
    76: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Whale", 0)], ["Dove", "Short Sale"], [("Grizzly", 1), ("Crocodile", 0), ("Hawk", 0)]),
    80: ([1, 1, 2, 0], 9, 20, 9, [("Bull Calf", 24)], ["Dove"], [("Vulture", 2), ("Hedgehog", 0)]),
    82: ([1, 1, 2, 0], 9, 25, 9, [("Bull Calf", 24)], ["Dove"], [("Vulture", 2), ("Hedgehog", 0)]),
    84: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0), ("Whale", 0)], ["Estate Sale", "Umbrella", "Forced Sale", "Riptide"]),
    88: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Elephant", 0)], ["Dividend", "Hot Tip"], [("Hawk", 0), ("Whale", 0)], ["Umbrella", "Rocket Boots", "Estate Sale"]),
    86: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0), ("Whale", 0)], ["Audit", "Foreclose", "Short Sale", "Rate Hike"]),
    # the Crash: 140 theirs, with a Vulture who eats (as the critic had it); 142 mine, with mine who eat; 144 both sides full; 146 Black Swan; 148 a fight with a Vulture looking on
    140: ([0, 3, 1, 0], 21, 5, 3, [("Bull Calf", 5, 4), ("Bear Cub", 1), ("Dove", 0), ("Groundhog", 1)], ["Umbrella"], [("Vulture", 2, 5), ("Lemming", 0)], ["Crash"]),
    142: ([0, 1, 1, 0], 24, 26, 9, [("Vulture", 1, 3), ("Hyena", 1, 2), ("Cockroach", 0), ("Lemming", 0)], ["Crash", "Umbrella"], [("Fox", 2), ("Hawk", 1), ("Day Trader", 1), ("Cockroach", 0), ("Grizzly", 0)]),
    144: ([0, 1, 1, 0], 24, 26, 9, [("Vulture", 1, 3), ("Fox", 1), ("Dove", 1), ("Hawk", 0), ("Lemming", 0), ("Lemming", 0), ("Cockroach", 0), ("Groundhog", 1)], ["Crash"], [("Fox", 2), ("Hawk", 1), ("Day Trader", 1), ("Cockroach", 0), ("Grizzly", 0), ("Lemming", 0), ("Vulture", 0, 2), ("Magpie", 1)]),
    146: ([0, 1, 1, 0], 24, 26, 9, [("Fox", 0), ("Dove", 1)], ["Black Swan"], [("Fox", 2), ("Hawk", 1), ("Day Trader", 1), ("Vulture", 0)]),
    148: ([0, 1, 1, 0], 24, 26, 9, [("Day Trader", 1), ("Lemming", 0), ("Vulture", 0)], ["Dove"], [("Fox", 1), ("Hawk", 0), ("Vulture", 0)]),
    78: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0)], ["Whale", "Whale"]),
}
ATTACK = {212: ['Magpie', 'Night Owl', 'Bull Calf'], 214: ['Magpie', 'Hyena', 'Zombie Company', 'Vulture', 'Night Owl', 'Elephant'], 216: ['Magpie', 'Hyena', 'Zombie Company', 'Vulture', 'Night Owl', 'Elephant', 'Cockroach', 'Loan Shark']}   # they come: the match begins with your blocks
# finance-12. whose turn it is (`turn`), each side: capital, cash, floor [(name, debt, grown, [gear])], hand, fixtures, hidden, discard; `plan`: what they do first, by name
EIGHT_FOE = [("Night Owl", 1, 0, ["Golden Parachute"]), ("Golden Calf", 1, 0, ["Rocket Boots"]), ("Unicorn", 5), ("Stag", 2), ("Groundhog", 1), ("Dove", 0), ("Unicorn", 1), ("Bull Calf", 1)]
BIG = {
    300: dict(tape=[3,1,1,3], you=dict(capital=12, cash=6, floor=[("Jellyfish", 1), ("Loan Shark", 2)], hand=["Whale", "Crocodile", "Poison Pill"], fixtures=["Dark Pool"]),
              foe=dict(capital=23, cash=0, floor=EIGHT_FOE, hand=["Umbrella"], fixtures=["Too Big to Fail"])),
    302: dict(turn='foe', tape=[1,1,1,3], you=dict(capital=20, cash=4, floor=[("Jellyfish", 0), ("Loan Shark", 0)], hand=["Whale", "Crocodile"], fixtures=["Dark Pool"], hidden=["Riptide"]),
              foe=dict(capital=25, cash=2, floor=[("Night Owl", 0), ("Golden Calf", 5, 0, ["Umbrella", "Rocket Boots", "Golden Parachute"]), ("Stag", 1)], hand=["Umbrella"]), plan=[("send", "Golden Calf"), ("send", "Night Owl"), ("fight",)]),
    304: dict(turn='foe', tape=[1,1,2,1], you=dict(capital=20, cash=4, floor=[("Fox", 1), ("Lone Wolf", 2), ("Grasshopper", 0)], hand=["Hare"], fixtures=["Ticker"]),
              foe=dict(capital=25, cash=9, floor=[("Grizzly", 0), ("Bloodhound", 0)], hand=["Short Sale", "Foreclose", "Toxic Loan", "Margin Call"]), plan=[("play", "Short Sale", "Fox"), ("play", "Toxic Loan", "Lone Wolf"), ("play", "Foreclose", "Lone Wolf")]),
    306: dict(turn='foe', tape=[1,1,2,1], you=dict(capital=20, cash=4, floor=[("Fox", 1), ("Lone Wolf", 2, 0, ["Umbrella"]), ("Grasshopper", 0), ("Cheetah", 1), ("Hummingbird", 0)], hand=["Hare"], fixtures=["Ticker"]),
              foe=dict(capital=25, cash=9, floor=[("Pike", 0), ("Loan Shark", 0)], hand=["Whale", "Riptide"]), plan=[("play", "Whale")]),
    308: dict(tape=[1,1,1,3], you=dict(capital=20, cash=4, floor=[("Night Owl", 0), ("Golden Calf", 5, 0, ["Umbrella", "Rocket Boots", "Golden Parachute"])], hand=["Dove"]),
              foe=dict(capital=25, cash=2, floor=[("Jellyfish", 0), ("Loan Shark", 0)], hand=["Umbrella"], hidden=["Riptide"])),
    # who does what by its text: my Grizzly, Hyena and Weasel as theirs die; my Loan Shark; Jellyfish in a fight; what begins a turn
    310: dict(tape=[1,1,1,3], you=dict(capital=20, cash=9, floor=[("Grizzly", 0), ("Hedgehog", 0)], hand=["Foreclose", "Short Sale", "Toxic Loan", "Weasel"]),
              foe=dict(capital=25, cash=2, floor=[("Unicorn", 3), ("Dove", 0), ("Bull Calf", 0)], hand=["Umbrella"])),
    312: dict(turn='foe', tape=[1,1,1,3], you=dict(capital=20, cash=4, floor=[("Pilot Fish", 0), ("Cash Cow", 0), ("Squirrel", 0), ("Golden Goose", 0), ("Fat Cat", 0)], hand=["Dove"], fixtures=["Compound Interest"]),
              foe=dict(capital=25, cash=2, floor=[("Dove", 1), ("Bull Calf", 0)], hand=["Umbrella"]), plan=[("end",)]),
    314: dict(tape=[1,1,1,3], you=dict(capital=20, cash=9, floor=[("Charging Bull", 0), ("Golden Calf", 1), ("Dove", 1), ("Bull Calf", 1)], hand=["Fox"]),
              foe=dict(capital=25, cash=2, floor=[("Jellyfish", 0), ("Landlord", 0)], hand=["Umbrella"], fixtures=["Monopoly"])),
    316: dict(tape=[1,1,1,3], you=dict(capital=20, cash=9, floor=[("Hyena", 0), ("Lemming", 0), ("Zombie Company", 4), ("Cockroach", 0), ("Vulture", 0)], hand=["Default", "Crash", "Short Sale"], fixtures=["Estate Sale"]),
              foe=dict(capital=25, cash=2, floor=[("Dove", 1), ("Bull Calf", 0)], hand=["Umbrella"])),
    320: dict(tape=[3,1,1,3], you=dict(capital=22, cash=6, floor=[("Jellyfish", 1), ("Loan Shark", 2, 0, ["Umbrella"]), ("Pike", 1), ("Crocodile", 0), ("Whale", 4), ("Anglerfish", 1), ("Pilot Fish", 0), ("Pike", 0)], hand=["Whale", "Crocodile", "Poison Pill", "Riptide", "Tripwire", "Undertow", "Short Sale"], fixtures=["Dark Pool", "Dark Pool"], hidden=["Riptide", "Piranhas", "Tripwire"]),
              foe=dict(capital=23, cash=8, floor=EIGHT_FOE, hand=["Umbrella"] * 7, fixtures=["Too Big to Fail"], hidden=["Riptide", "Piranhas", "Tripwire"])),
    322: dict(turn='foe', tape=[3,1,1,3], you=dict(capital=22, cash=6, floor=[("Jellyfish", 1), ("Loan Shark", 2, 0, ["Umbrella"]), ("Pike", 1), ("Crocodile", 0), ("Whale", 4), ("Anglerfish", 1), ("Pilot Fish", 0), ("Pike", 0)], hand=["Whale", "Crocodile"], fixtures=["Dark Pool"], hidden=["Piranhas"]),
              foe=dict(capital=23, cash=8, floor=EIGHT_FOE, hand=["Umbrella"] * 5, fixtures=["Too Big to Fail"]), plan=[("send", "Unicorn"), ("send", "Night Owl"), ("send", "Bull Calf"), ("send", "Stag"), ("fight",)]),
    324: dict(tape=[0,1,2,3], you=dict(capital=30, cash=3, floor=[("Lone Wolf", 2), ("Lone Wolf", 2), ("Lone Wolf", 2), ("Cheetah", 1), ("Fox", 1), ("Hare", 0)], hand=["Hot Tip", "After Hours", "Ticker"]),
              foe=dict(capital=35, cash=8, floor=[("Bloodhound", 0), ("Bear Cub", 0), ("Hedgehog", 0)], hand=["Umbrella"] * 4)),
}
# ends: 340 one dies and its Debt takes the last; 342 a Grizzly and the Debt together; 344 the same for them; 346 three dead and a Grizzly
BIG[500] = dict(tape=[0,0,2,1], extra=[(2, 12)], you=dict(capital=24, cash=5, floor=[("Day Trader", 1), ("Dove", 1), ("Night Owl", 2), ("Unicorn", 0)], hand=["Forced Sale", "After Hours", "Merger", "Umbrella"]), foe=dict(capital=24, cash=0, floor=[("Hedgehog", 0), ("Bear Cub", 0), ("Bloodhound", 0)], hand=["Umbrella"] * 4, fixtures=["Bear Market"]))
BIG[502] = dict(tape=[1,3,0,2], you=dict(capital=24, cash=5, floor=[("Dove", 0), ("Unicorn", 2)], hand=["Forced Sale", "Rate Hike", "Hare", "Umbrella"]), foe=dict(capital=24, cash=0, floor=[("Hawk", 1), ("Fox", 1)], hand=["Umbrella"] * 4))
BIG[504] = dict(turn='foe', tape=[1,3,0,2], you=dict(capital=5, cash=5, floor=[("Dove", 0), ("Unicorn", 2)], hand=["Forced Sale", "Rate Hike", "Hare", "Umbrella"]), foe=dict(capital=24, cash=0, floor=[("Hawk", 1), ("Fox", 1), ("Dove", 1)], hand=["Umbrella"] * 4), plan=[("send", "Fox"), ("fight",)])
BIG[506] = dict(tape=[1,3,0,2], you=dict(capital=24, cash=9, floor=[('Dove', 0), ('Unicorn', 2)], hand=['Downgrade', 'Downgrade', 'Hare', 'Umbrella']), foe=dict(capital=24, cash=0, floor=[('Unicorn', 2), ('Bloodhound', 0)], hand=['Umbrella'] * 4))
BIG[508] = dict(tape=[3,3,0,2], you=dict(capital=35, cash=9, floor=[('Charging Bull', 3), ('Dove', 1), ('Fox', 1)], hand=['Umbrella']), foe=dict(capital=24, cash=0, floor=[('Unicorn', 2), ('Bloodhound', 0)], hand=['Umbrella'] * 4))
_end = lambda cap, floor, foe, plan, **more: dict(turn='foe', tape=[1,1,1,3], you=dict(capital=cap, cash=2, floor=floor, hand=["Dove"]), foe=dict(capital=25, cash=9, floor=foe, hand=["Short Sale", "Crash", "Umbrella"]), plan=plan)
BIG[340] = _end(1, [("Loan Shark", 1)], [("Unicorn", 6), ("Dove", 3), ("Groundhog", 1)], [("play", "Short Sale", "Loan Shark")])
BIG[342] = _end(4, [("Fox", 1), ("Dove", 0)], [("Grizzly", 1), ("Dove", 3)], [("play", "Short Sale", "Fox")])
BIG[346] = _end(5, [("Fox", 1), ("Hummingbird", 1), ("Hare", 1)], [("Securities Commission", 0), ("Grizzly", 1)] if "Securities Commission" in K else [("Grizzly", 1)], [("play", "Crash")])
for n in (5, 6, 7): # so many on each side
    BIG[330 + n] = dict(tape=[3,1,1,3], you=BIG[320]['you'] | dict(floor=BIG[320]['you']['floor'][:n]), foe=BIG[320]['foe'] | dict(floor=EIGHT_FOE[:n]))
_foe = dict(capital=25, cash=9, floor=[("Bear Cub", 0), ("Hedgehog", 0), ("Fox", 1)], hand=["Umbrella"] * 3)
S = ('spent',)
# 400 my After Hours on the Wolf who has attacked, then he attacks again; 402 theirs, and their Bluff
BIG[400] = dict(tape=[1,1,1,3], fought=True, you=dict(capital=20, cash=9, floor=[("Lone Wolf", 2, 0, [], S), ("Fox", 1), ("Grasshopper", 0)], hand=["After Hours", "Bluff", "Hot Tip"]), foe=_foe)
BIG[402] = dict(turn='foe', tape=[1,1,1,3], fought=True, you=dict(capital=20, cash=4, floor=[("Fox", 1), ("Dove", 0), ("Hedgehog", 0)], hand=["Hare"]),
    foe=dict(capital=25, cash=9, floor=[("Lone Wolf", 2, 0, [], S), ("Fox", 1), ("Grasshopper", 0)], hand=["After Hours", "Bluff"]), plan=[("play", "Bluff", "Dove"), ("play", "After Hours", "Lone Wolf"), ("send", "Lone Wolf"), ("fight",)])
# 404 mine: Rocket Boots on one who has just come, Hare, Umbrella, a Bluff that lets the Grasshopper by, a Riptide laid for the Pike
BIG[404] = dict(tape=[1,1,1,3], you=dict(capital=20, cash=20, floor=[("Lone Wolf", 2, 0, [], ('new',)), ("Grasshopper", 0), ("Pike", 1)], hand=["Rocket Boots", "Umbrella", "Bluff", "Riptide", "Hare", "Downgrade"]), foe=_foe)
BIG[406] = dict(tape=[1,1,1,3], you=dict(capital=20, cash=20, floor=[("Lone Wolf", 2, 0, [], S), ("Cheetah", 1, 0, [], S)], hand=["Dead Cat Bounce", "Chapter Eleven", "Buyout", "Stock Split"], discard=["Whale"]), foe=_foe)
# 408 the same of theirs
BIG[408] = dict(turn='foe', tape=[1,1,1,3], you=dict(capital=20, cash=4, floor=[("Fox", 1), ("Dove", 0), ("Hedgehog", 0)], hand=["Hare"]),
    foe=dict(capital=25, cash=20, floor=[("Lone Wolf", 2, 0, [], ('new',)), ("Grasshopper", 0), ("Pike", 1)], hand=["Rocket Boots", "Riptide", "Dead Cat Bounce", "Cheetah", "Downgrade"], discard=["Whale"]),
    plan=[("play", "Rocket Boots", "Lone Wolf"), ("play", "Riptide"), ("play", "Dead Cat Bounce"), ("play", "Cheetah"), ("play", "Downgrade", "Fox")])
BIG[410] = dict(tape=[1,1,1,3], you=dict(capital=11, cash=5, floor=[], hand=['Forced Sale', 'Crash', 'Night Owl']), foe=dict(capital=24, cash=4, floor=[('Lone Wolf', 3, 0, ['Umbrella']), ('Hummingbird', 1), ('Hare', 0)], hand=['Umbrella']))
BIG[412] = dict(tape=[1,1,1,3], you=dict(capital=20, cash=30, floor=[('Fox', 1), ('Dove', 0)], hand=['Phoenix', 'Hawk', 'Hummingbird', 'Buyout', 'Merger']), foe=dict(capital=24, cash=4, floor=[('Lone Wolf', 0), ('Hare', 0)], hand=['Umbrella']))
BIG[420] = dict(tape=[1,1,1,3], you=dict(capital=11, cash=5, floor=[('Fox', 1), ('Lone Wolf', 2)], hand=['Dove', 'Crash'], hidden=['Tripwire']), foe=dict(capital=4, cash=4, floor=[], hand=['Umbrella'], hidden=['Tripwire', 'Undertow']))
BIG[422] = dict(turn='foe', tape=[1,1,1,3], you=dict(capital=2, cash=5, floor=[('Dove', 0)], hand=['Crash']), foe=dict(capital=14, cash=0, floor=[('Fox', 1), ('Whale', 2), ('Hawk', 0)], hand=['Umbrella'], fixtures=['Dark Pool'], hidden=['Poison Pill']), plan=[('send', 'Whale'), ('fight',)])

# fin-19: 600 my Undertow takes the Unicorn they play, 602 their Buyout takes my Loan Shark; 604 six of mine to send; 606 Toxic Loan on a spent Squirrel; 608 they borrow and attack
BIG[600] = dict(turn='foe', tape=[1,1,0,2], you=dict(capital=24, cash=2, floor=[("Jellyfish", 0), ("Loan Shark", 1)], hand=["Pike", "Whale"], hidden=["Undertow"]), foe=dict(capital=20, cash=9, floor=[("Charging Bull", 1), ("Golden Calf", 0), ("Bull Calf", 0)], hand=["Unicorn"] + ["Umbrella"] * 3), plan=[("play", "Unicorn"), ("send", "Charging Bull"), ("fight",)])
BIG[602] = dict(turn='foe', tape=[1,1,0,2], you=dict(capital=24, cash=2, floor=[("Jellyfish", 0), ("Loan Shark", 1), ("Pike", 0)], hand=["Pike", "Whale"]), foe=dict(capital=20, cash=9, floor=[("Charging Bull", 1), ("Golden Calf", 0), ("Bull Calf", 0)], hand=["Buyout"] + ["Umbrella"] * 3), plan=[("borrow", "Bull Calf"), ("borrow", "Bull Calf"), ("play", "Buyout", "Loan Shark"), ("send", "Charging Bull"), ("fight",)])
BIG[604] = dict(tape=[1,1,2,0], you=dict(capital=24, cash=4, floor=[("Fox", 1), ("Dove", 1), ("Stag", 0), ("Hawk", 0), ("Bull Calf", 1), ("Hare", 0)], hand=["Umbrella", "Unicorn"]), foe=dict(capital=26, cash=2, floor=[("Hedgehog", 1), ("Bear Cub", 0)], hand=["Umbrella"] * 3))
BIG[606] = dict(tape=[3,0,1,2], you=dict(capital=34, cash=5, floor=[("Night Owl", 0)], hand=["Foreclose", "Toxic Loan", "Short Sale", "Hedgehog"]), foe=dict(capital=40, cash=1, floor=[("Squirrel", 0, 0, [], S), ("Day Trader", 0)], hand=["Umbrella"] * 4, fixtures=["Piggy Bank"]))
BIG[608] = dict(turn='foe', wait=16, tape=[1,1,0,2], you=dict(capital=42, cash=2, floor=[("Squirrel", 0), ("Landlord", 0), ("Golden Goose", 0)], hand=["Elephant"]), foe=dict(capital=28, cash=2, floor=[("Magpie", 0), ("Hyena", 0), ("Hedgehog", 0), ("Vulture", 0), ("Bull Calf", 0), ("Day Trader", 0)], hand=["Umbrella"] * 3), plan=[("borrow", "Hyena"), ("borrow", "Bull Calf"), ("borrow", "Vulture"), ("send", "Magpie"), ("send", "Hyena"), ("send", "Vulture"), ("send", "Bull Calf"), ("send", "Day Trader"), ("fight",)])
PLAN = {}
def big(seed, decks):
    b = BIG[seed]; f = real(seed, decks, 0); them = b.get('turn') == 'foe'
    f.phase, f.turn, f.day, f.active = "main", 12 if them else 11, 5, 1 if them else 0
    f.tape[5:9] = b['tape']; f.extra = list(b.get('extra', ())); k = 100
    for i, who in enumerate(('you', 'foe')):
        s, d = f.seats[i], b[who]; s.capital, s.cash, s.cash_most = d['capital'], d['cash'], max(6, d['cash'])
        s.hand = []
        for name, debt, *more in d['floor']:
            k += 1; p = C.Piece(f"s{i}c{k}", K[name], i, i); p.new = False; s.floor.append(p); p.debt = debt
            if more and more[0]: p.attack += more[0]; p.health += more[0]
            for g in more[1] if len(more) > 1 else (): k += 1; f.wear(p, f"s{i}c{k}", K[g], i)
            for flag in more[2] if len(more) > 2 else (): setattr(p, flag, True)
        f.fought = f.fought or b.get('fought', False)
        for key, row in (('hand', s.hand), ('discard', s.discard)):
            for name in d.get(key, ()): k += 1; row.append((f"s{i}c{k}", K[name]))
        for key, row in (('fixtures', s.fixtures), ('hidden', s.hidden)):
            for name in d.get(key, ()): k += 1; row.append(C.Piece(f"s{i}c{k}", K[name], i, i))
    return f
def scene(seed, decks, first=None):
    if seed in BIG: return big(seed, decks)
    if seed not in SCENES: return real(seed, decks, first)
    tape, mine, theirs, cash, floor, hand, foes, *more = SCENES[seed]
    f = real(seed, decks, 0); f.phase, f.turn, f.day = "main", 11, 5
    f.tape[5:9] = tape
    def row(i, names):
        for n, (name, debt, *grown) in enumerate(names):
            p = C.Piece(f"s{i}c{60+n}", K[name], i, i); p.new = False; p.debt = debt; f.seats[i].floor.append(p)
            if grown: p.attack += grown[0]; p.health += grown[0]
    f.seats[0].capital, f.seats[1].capital = mine, theirs
    f.seats[0].cash = f.seats[0].cash_most = cash
    f.seats[1].cash_most = 6
    row(0, floor); row(1, foes)
    f.seats[0].hand = [(f"s0c{80+n}", K[x]) for n, x in enumerate(hand)]
    if more: f.seats[1].hand = [(f"s1c{80+n}", K[x]) for n, x in enumerate(more[0])]; f.seats[1].cash_most = 8
    if seed in ATTACK: f.turn = 12; f.active, f.phase, f.sent = 1, 'block', [next(p.id for p in f.seats[1].floor if p.card.name == n) for n in ATTACK[seed]]; [setattr(p, 'spent', True) for p in f.seats[1].floor if p.id in f.sent]
    return f
C.new_floor = scene
import src.ai.finance.registry
from src.server.main import socket_app
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = scene
import time, json
from src.table.match import Match
SLOW = float(os.environ.get("SLOW", 5)); THINK = float(os.environ.get("THINK", 1500)) / 1000 * SLOW
# who blocks whom, by name, and after how long a thought (as the slowed page has it)
BLOCKS = {148: [("Fox", "Day Trader"), ("Hawk", "Lemming")], 110: [("Day Trader", "Bull Calf")], 112: [("Fox", "Fox")], 114: [("Fox", "Charging Bull"), ("Hawk", "Fox")], 118: [("Fox", "Bull Calf"), ("Hawk", "Fox"), ("Loan Shark", "Stag"), ("Elephant", "Dove")]}
real_step = Match.foe_step
PLAYS = {140: "Crash"}   # what they play first in their turn
def planned(self, f, seed):
    plan = BIG[seed].get('plan', ()); done = PLAN.setdefault(self.id, [0])
    if done[0] >= len(plan): return False
    if not done[0]: time.sleep(BIG[seed].get('wait', 0))
    kind, name, at = (*plan[done[0]], None, None)[:3]; done[0] += 1
    where = {p.id: p.card.name for p in f.traders()} | {c: card.name for c, card in f.seats[f.active].hand}
    for m in self.now.moves:
        move = json.loads(m.id)
        if m.disabled_reason or move[0] != kind or (name and where.get(move[1]) != name) or (at and where.get((move[2] or [None])[0]) != at): continue
        with self._hand_on: self._take(m)
        return True
    print("plan: no", kind, name, at, flush=True); return planned(self, f, seed)
def foe_step(self):
    f = getattr(self.now, "game", None); seed = self.setup.seed
    if self.now.mover in self.bots and f is not None and getattr(f, "phase", "") == "main" and seed in BIG and BIG[seed].get('plan') and planned(self, f, seed): return True
    if self.now.mover in self.bots and f is not None and getattr(f, "phase", "") == "main" and seed in PLAYS:
        want = {cid for cid, card in f.seats[f.active].hand if card.name == PLAYS[seed]}
        m = next((m for m in self.now.moves if not m.disabled_reason and json.loads(m.id)[0] == "play" and json.loads(m.id)[1] in want), None)
        if m is not None:
            with self._hand_on: self._take(m)
            return True
    if self.now.mover in self.bots and f is not None and getattr(f, "phase", "") == "block" and seed in SCENES:
        first = not f.blocks; time.sleep(THINK if first else 0.02)
        want = BLOCKS.get(seed)
        if want is not None:
            name = lambda i: f.find(i).card.name
            done = {(name(b), name(a)) for a, b in f.blocks.items()}
            for b, a in want:
                if (b, a) in done: continue
                m = next((m for m in self.now.moves if not m.disabled_reason and json.loads(m.id)[0] == "block" and (name(json.loads(m.id)[1]), name(json.loads(m.id)[2])) == (b, a)), None)
                if m is not None:
                    with self._hand_on: self._take(m)
                    return True
            m = next(m for m in self.now.moves if json.loads(m.id)[0] == "done")
            with self._hand_on: self._take(m)
            return True
    return real_step(self)
Match.foe_step = foe_step
import uvicorn
uvicorn.run(socket_app, host="127.0.0.1", port=PORT, log_level="warning")
