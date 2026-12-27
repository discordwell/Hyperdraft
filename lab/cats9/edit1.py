import re, pathlib
p = pathlib.Path('~/wt/mend2-cats/src/cards/cats/house.py'); s = p.read_text(encoding='utf-8')
theirs = {
 'SleepsForAll': '"{rosette}When he wins, {friend:theirs}the next cat of their deck comes to lie down beside him."',
 'Rent': 'f"{{sofa}}For each cat on your couch {{plate:+{rent} each}}they get {rent} point."',
 'HasOpinions': '"{rosette}When he wins, {signpost:theirs}they pick the place."',
 'Encore': '"{rosette}When she wins, {arrow:theirs}they lead the next round too."',
 'ShowsTheDoor': '"{rosette}When she wins, they may move {head:theirs}one of their cats {signpost:theirs}to another place."',
 'HerCouch': 'f"{{sofa:theirs}}While she is on their couch, {{plate:{each} each}}every cat on it is worth {each} points."',
 'Sits': '"{sofa:to theirs}Win or lose, she sits on their couch."',
 'Dignity': 'f"{{torn}}When he loses, {{plate:+{consolation}}}they get {consolation} points."',
 'Kneads': 'f"{{nap}}When he lies down, {{gift:+{gift}}}their next cat is {gift} better."',
 'Furniture': 'f"{{sofa:theirs}}On their couch {{brass:+{soft}}}he makes their cats {soft} better, not 1."',
 'Wronged': 'f"{{behind:theirs}}While they are behind, {{brass:+{anger}}}she is {anger} better."',
 'DoctorsOrders': '"{nap}When he lies down, everyone at {dish:theirs}their bowl goes {sun:to theirs}to the sunbeam."',
 'Squishes': 'f"{{brass:+{each} each}}{each} better for each of their cats already lying there."',
 'Yowls': 'f"{{quilt:theirs}}The cats of their hand are {{brass:-{worse}}}{worse} worse while he is in their house."',
 'EatsNextDoor': '"{rosette}When he wins, they may send both cats to eat {dish:to}at your bowl."',
 'TradesPlaces': '"{rosette}When she wins, {swap}they first trade every cat at that place with yours."',
 'ComesBack': '"{torn}When she loses, {quilt:to theirs}she comes back to their hand."',
 'Watches': '"{peek:quilt}While he is in their house, they see your hand."',
 'SacrificesWereMade': 'f"{{rosette}}When she wins, {{off:theirs}}they may send one of their cats away {{plate:+{price}}}for {price} points."',
 'BothWorlds': '"{sofa:also theirs}Counts on their couch as well, wherever she lies."',
 'DoNotPet': '"{torn}When she loses, {off}your cat that beat her runs off."',
 'WakesSomebody': '"{rosette}When she wins, they may wake {head:theirs}one of their cats: {quilt:to theirs}it goes to their hand."',
 'Jealous': '"{sofa:none}While she is in their house, your couch helps nobody."',
 'Burgles': '"{rosette}When she wins, {steal:theirs}they take one cat from your house."',
 'BestNotSteppedOn': 'f"{{brass:{big}+}}Against your cat of {big} or better {{rosette}}she wins."',
}
for name, t in theirs.items():
    s, n = re.subn(rf'(class {name}\(Power\):\n(?:    .*\n)*?    says = .*\n)', lambda m: m[1] + f'    theirs = {t}\n', s, count=1)
    assert n == 1, name
s = s.replace('''WHEN comes first''', '''``theirs`` is the same told to the side across the table, wherever it names a side: "you" is always who reads. WHEN comes first''') if '``theirs`` is the same' not in s else s
s = s.replace('SLEEK: f"Leads {SLEEK_LEADS} better.",', 'SLEEK: f"{SLEEK_LEADS} better when it leads.",')
p.write_text(s, encoding='utf-8')
p = pathlib.Path('~/wt/mend2-cats/src/engine/cat_house.py'); s = p.read_text(encoding='utf-8')
s = s.replace('''    text: str = ""  # the same without the signs
    adds: Adds''', '''    theirs: str = ""  # the same, told to the other side; empty where it names none
    text: str = ""  # what it does, without the signs
    adds: Adds''')
p.write_text(s, encoding='utf-8')
