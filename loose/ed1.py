import re, pathlib
p = pathlib.Path("src/cards/cats/house.py"); s = p.read_text()

s = s.replace('''"""The forty cats of the house, the six heads and the six decks (``DECKS``). The rules are ``src/engine/cat_house.py``.

A cat is a number, a breed and one power. The power's text stands beside the code that does it, with a ``short`` one of
a few words for under a cat in the hand, and each power is one cat's alone.''', '''"""The forty cats of the house, the six heads and the six decks (``DECKS``). The rules are ``src/engine/cat_house.py``.

A cat is a number, a breed and one power. What the power does is one sentence, ``says``, beside the code that does it. In
it a sign stands before the words it stands for, ``{plate:+4}``: the signs alone, in their order, are the row under a cat
in the hand, and the sentence comes to who points at it, so that the two cannot differ. ``text`` is the same without signs.
WHEN comes first (it wins, loses, lies down, leads; no sign: always), then where, then what with its number. One sign is
one thing in the whole game; ``paint/marks.ts`` of the client draws them and holds the list. Each power is one cat's alone.''')
s = s.replace('''BREED_SHORT = {  # the same in a few words, beside the patch each cat wears
    SLEEK: f"Leads: {SLEEK_LEADS} better",
    FLUFFY: "Loses: goes home",
    SCRAPPY: "Leads: smaller wins",
    SNEAKY: "Leads unseen",
}
''', '')

# every power: its marked sentence in place of text and short
says = {
 "SleepsForAll": '"{rosette}When he wins, {friend}the next cat of your deck comes to lie down beside him."',
 "Unimpressed": '"{hushed}The other cat\'s power does nothing in this trick."',
 "Rent": 'f"{{sofa:theirs}}For each cat on their couch {{plate:+{rent} each}}you get {rent} point."',
 "HasOpinions": '"{rosette}When he wins, {signpost}you pick the place."',
 "Encore": '"{rosette}When she wins, {arrow}you lead the next round too."',
 "ShowsTheDoor": '"{rosette}When she wins, you may move {head}one of your cats {signpost}to another place."',
 "HerCouch": 'f"{{sofa}}While she is on the couch, {{plate:{each} each}}every cat on it is worth {each} points."',
 "Sits": '"{sofa:to}Win or lose, she sits on your couch."',
 "Dignity": 'f"{{torn}}When he loses, {{plate:+{consolation}}}you get {consolation} points."',
 "Treasure": 'f"{{plate:+{worth}}}{worth} points to the house she lies in."',
 "Admired": '"{rosette}When she wins, {plate:+1 each}1 point for each cat already lying there."',
 "GuardsTheBowl": 'f"{{room:+{room}}}The bowl he eats at holds {room} more."',
 "Kneads": 'f"{{nap}}When he lies down, {{gift:+{gift}}}your next cat is {gift} better."',
 "Furniture": 'f"{{sofa}}On the couch {{brass:+{soft}}}he makes your cats {soft} better, not 1."',
 "Wronged": 'f"{{behind}}While you are behind, {{brass:+{anger}}}she is {anger} better."',
 "LongLoaf": 'f"{{sun}}In his sunbeam, {{head:{FULL_SUN}}}once {FULL_SUN} cats lie there, {{plate:{SUN_POINTS + more} each}}each is worth {SUN_POINTS + more}."',
 "Bun": 'f"{{dish}}At the bowl {{plate:{worth}}}he is worth {worth}, sick or not."',
 "DoctorsOrders": '"{nap}When he lies down, everyone at {dish}your bowl goes {sun:to}to the sunbeam."',
 "Squishes": 'f"{{brass:+{each} each}}{each} better for each of your cats already lying there."',
 "Large": '"{head:2}Counts as two cats."',
 "RuinsTheCouch": '"{nap}When he lands {sofa}on a couch, {off:all}everyone else runs off it."',
 "Yowls": 'f"{{quilt}}The cats of your hand are {{brass:-{worse}}}{worse} worse while he is in your house."',
 "BlocksTheSun": 'f"{{sun}}The sunbeam she lies in is worth {{plate:-{less} each}}{less} less a cat."',
 "Loud": '"{nap}When he lies down, {on}the others there run on to the next place."',
 "EatsNextDoor": '"{rosette}When he wins, you may send both cats to eat {dish:to theirs}at their bowl."',
 "CloseEnough": 'f"{{brass:±{close}}}When it is close, {close} apart or less, {{rosette}}he wins."',
 "TradesPlaces": '"{rosette}When she wins, {swap}first trade every cat at that place with theirs."',
 "SpoilsTheBowl": 'f"{{room:-{fewer}}}The bowl it lies at holds {fewer} fewer."',
 "ComesBack": '"{torn}When she loses, {quilt:to}she comes back to your hand."',
 "Watches": '"{peek}While he is in your house, you see their hand."',
 "NotEvenThePlace": '"{arrow}When she leads, {secret}the place is a secret too."',
 "SacrificesWereMade": 'f"{{rosette}}When she wins, {{off}}you may send one of your cats away {{plate:+{price}}}for {price} points."',
 "BothWorlds": '"{sofa:also}Counts on your couch as well, wherever she lies."',
 "DoNotPet": '"{torn}When she loses, {off:theirs}the cat that beat her runs off."',
 "WakesSomebody": '"{rosette}When she wins, you may wake {head}one of your cats: {quilt:to}it goes to your hand."',
 "TwoDinners": '"{both}Eats at both houses: counts at that place on both sides."',
 "Jealous": '"{sofa:theirs none}While she is in your house, their couch helps nobody."',
 "Burgles": '"{rosette}When she wins, {steal}take one cat from their house."',
 "LooksLikeNothing": 'f"{{arrow}}When she leads, {{brass:{leading}}}she is {leading}."',
 "BestNotSteppedOn": 'f"{{brass:{big}+ theirs}}Against a cat of {big} or better {{rosette}}she wins."',
}
n = 0
for cls, line in says.items():
    m = re.search(r"class %s\(Power\):.*?(?=\n\n\n)" % cls, s, re.S)
    body = m.group(0)
    new = re.sub(r"    text = .*\n    short = .*(?=\n|$)", lambda _: "    says = " + line, body)
    assert new != body, cls
    s = s.replace(body, new); n += 1
assert n == 40

heads = {
 "Karen": ('f"{{sofa}}Each cat on your couch {{brass:+{couch_gives} each}}makes the others {couch_gives} better, not 1."',
           'f"{{sofa}}Each cat on their couch {{brass:+{couch_gives} each}}makes the others {couch_gives} better, not 1."'),
 "Reginald": ('"Nothing goes wrong in {sun}the sunbeam: {home}your cats lie down in yours even when they lose."',
              '"Nothing goes wrong in {sun}the sunbeam: {home}their cats lie down in theirs even when they lose."'),
 "MayhemTheThird": ('f"{{room:{BOWL_HOLDS + room}}}Your bowl holds {BOWL_HOLDS + room}."', 'f"{{room:{BOWL_HOLDS + room}}}Their bowl holds {BOWL_HOLDS + room}."'),
 "Gary": ('"{peek}You always see their hand."', '"{peek}They always see your hand."'),
 "Greg": ('f"{{torn}}After you lose a trick {{arrow}}you lead the next, {{gift:+{after_loss}}}and that cat is {after_loss} better."',
          'f"{{torn}}After they lose a trick {{arrow}}they lead the next, {{gift:+{after_loss}}}and that cat is {after_loss} better."'),
 "Zoomies": ('f"Nobody naps: {{sun:theirs}}their sunbeam is worth {{plate:{SUN_POINTS + their_sun} each}}{SUN_POINTS + their_sun} a cat."',
             'f"Nobody naps: {{sun:theirs}}your sunbeam is worth {{plate:{SUN_POINTS + their_sun} each}}{SUN_POINTS + their_sun} a cat."'),
}
for cls, (mine, theirs) in heads.items():
    m = re.search(r"class %s\(Head\):.*?(?=\n\n\n)" % cls, s, re.S); body = m.group(0)
    new = re.sub(r"    text = .*\n    theirs = .*\n    short = .*(?=\n|$)", lambda _: f"    says = {mine}\n    theirs = {theirs}", body)
    assert new != body, cls
    s = s.replace(body, new)
p.write_text(s)
