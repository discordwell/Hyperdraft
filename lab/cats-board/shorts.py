import os,re
p=os.path.expanduser('~/wt/cats/src/cards/cats/house.py'); t=open(p).read()
S={
'SleepsForAll':'"Wins: brings a friend"',
'Unimpressed':'"Ignores their power"',
'Rent':'f"{rent} point per cat on their couch"',
'HasOpinions':'"Wins: you pick the place"',
'Encore':'"Wins: you lead again"',
'ShowsTheDoor':'"Wins: move one of your cats"',
'HerCouch':'f"On the couch: {each} points a cat there"',
'Sits':'"Always sits on your couch"',
'Dignity':'f"Loses: {consolation} points"',
'Treasure':'f"{worth} points where she lies"',
'Admired':'"Wins: 1 point per cat there"',
'GuardsTheBowl':'f"His bowl holds {room} more"',
'Kneads':'f"Lies down: your next cat +{gift}"',
'Furniture':'f"On the couch: +{soft}, not +1"',
'Wronged':'f"+{anger} while you are behind"',
'LongLoaf':'f"{FULL_SUN} in his sun: {SUN_POINTS + more} each"',
'Bun':'f"{worth} at the bowl, sick or not"',
'DoctorsOrders':'"Lies down: your bowl moves to the sun"',
'Squishes':'f"+{each} per cat of yours there"',
'Large':'"Counts as two"',
'RuinsTheCouch':'"Clears the couch he lands on"',
'Yowls':'f"Where he lives, cats are {worse} worse"',
'BlocksTheSun':'f"Her sunbeam pays {less} less"',
'Loud':'"Lies down: the others there move on"',
'EatsNextDoor':'"Wins: send both to their bowl"',
'CloseEnough':'f"Wins if {close} apart or less"',
'TradesPlaces':'"Wins: swaps that place with theirs"',
'SpoilsTheBowl':'f"Its bowl holds {fewer} fewer"',
'ComesBack':'"Loses: back to your hand"',
'Watches':'"In your house: you see their hand"',
'NotEvenThePlace':'"Leads: the place is secret too"',
'SacrificesWereMade':'f"Wins: a cat of yours for {price} points"',
'BothWorlds':'"Counts on your couch as well"',
'DoNotPet':'"Loses: the winner runs off"',
'WakesSomebody':'"Wins: take one cat back"',
'TwoDinners':'"Counts in both houses"',
'Jealous':'"In your house: their couch is off"',
'Burgles':'"Wins: steal a cat"',
'LooksLikeNothing':'f"{leading} when she leads"',
'BestNotSteppedOn':'f"Beats {big} or more"',
}
for c,s in S.items():
    m=re.search(r'class %s\(Power\):\n(?:.*\n)*?    text = .*\n'%c,t); assert m,c
    block=m.group(0)
    t=t.replace(block,block+f'    short = {s}\n',1)
H={'Karen':'f"Your couch cats give {couch_gives}, not 1"','Reginald':'"Your losers stay in your sunbeam"','MayhemTheThird':'f"Your bowl holds {BOWL_HOLDS + room}"','Gary':'"You see their hand"','Greg':'f"Lose: lead next, {after_loss} better"','Zoomies':'f"Their sunbeam pays {SUN_POINTS + their_sun}"'}
for c,s in H.items():
    m=re.search(r'class %s\(Head\):\n(?:    .*\n)*?    text = .*\n'%c,t); assert m,c
    t=t.replace(m.group(0),m.group(0)+f'    short = {s}\n',1)
t=t.replace('A cat is a number, a breed and one power. The power\'s text stands beside the code that does it, and each power is one\ncat\'s alone.','A cat is a number, a breed and one power. The power\'s text stands beside the code that does it, with a ``short`` one of\na few words for under a cat in the hand, and each power is one cat\'s alone.')
open(p,'w').write(t)
p=os.path.expanduser('~/wt/cats/src/engine/cat_house.py'); t=open(p).read()
t=t.replace('''    text: str = ""
    adds: Adds = Adds()''','''    text: str = ""
    short: str = ""  # the same in a few words
    adds: Adds = Adds()''')
t=t.replace('''    text: str = ""
    room = 0  # the bowl''','''    text: str = ""
    short: str = ""
    room = 0  # the bowl''')
t=t.replace('''    def tell(self, kind: str, **what: Any) -> None:
        if self.events is not None:
            self.events.append({"kind": kind, **what})''','''    def tell(self, kind: str, **what: Any) -> None:
        """Note what happened, with the match as it stands after it (``then``)."""
        if self.events is not None:
            self.events.append({"kind": kind, **what, "then": self.copy()})''')
open(p,'w').write(t)
