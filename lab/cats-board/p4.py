import os,re
B=os.path.expanduser('~/wt/cats/')
def edit(f,pairs):
    t=open(B+f).read()
    for a,b in pairs:
        assert t.count(a)>=1,(f,a[:80]); t=t.replace(a,b)
    open(B+f,'w').write(t)
G='frontend/src/table/games/cats/'
edit('src/cards/cats/house.py',[
('f"On the couch: {each} points a cat there"','f"Her couch: {each} points a cat"'),
('    text = f"Each cat on your couch makes the others {couch_gives} better, not 1."\n','    text = f"Each cat on your couch makes the others {couch_gives} better, not 1."\n    theirs = f"Each cat on their couch makes the others {couch_gives} better, not 1."\n'),
('    text = "Nothing goes wrong in the sunbeam: your cats lie down in yours even when they lose."\n','    text = "Nothing goes wrong in the sunbeam: your cats lie down in yours even when they lose."\n    theirs = "Nothing goes wrong in the sunbeam: their cats lie down in theirs even when they lose."\n'),
('    text = f"Your bowl holds {BOWL_HOLDS + room}."\n','    text = f"Your bowl holds {BOWL_HOLDS + room}."\n    theirs = f"Their bowl holds {BOWL_HOLDS + room}."\n'),
('    text = "You always see their hand."\n','    text = "You always see their hand."\n    theirs = "They always see your hand."\n'),
('    text = f"After you lose a trick you lead the next, and that cat is {after_loss} better."\n','    text = f"After you lose a trick you lead the next, and that cat is {after_loss} better."\n    theirs = f"After they lose a trick they lead the next, and that cat is {after_loss} better."\n'),
('    text = f"Nobody naps: their sunbeam is worth {SUN_POINTS + their_sun} a cat."\n','    text = f"Nobody naps: their sunbeam is worth {SUN_POINTS + their_sun} a cat."\n    theirs = f"Nobody naps: your sunbeam is worth {SUN_POINTS + their_sun} a cat."\n'),
('    short = "Your losers stay in your sunbeam"','    short = "Losers keep the sunbeam"'),
('    short = f"Your couch cats give {couch_gives}, not 1"','    short = f"Couch cats give {couch_gives}, not 1"'),
('    short = f"Your bowl holds {BOWL_HOLDS + room}"','    short = f"The bowl holds {BOWL_HOLDS + room}"'),
('    short = "You see their hand"','    short = "Sees the other hand"'),
('    short = f"Lose: lead next, {after_loss} better"','    short = f"Loses: leads next, {after_loss} better"'),
('    short = f"Their sunbeam pays {SUN_POINTS + their_sun}"','    short = f"The other sunbeam pays {SUN_POINTS + their_sun}"'),
])
edit('src/engine/cat_house.py',[('''    text: str = ""
    short: str = ""
    room = 0  # the bowl''','''    text: str = ""
    theirs: str = ""  # the same, told to the other side
    short: str = ""
    room = 0  # the bowl''')])
edit('src/table/games/cats.py',[
('            cards[f"{who}_head"] = {"name": head.name, "kind": "head", "key": head.key, "text": head.text,','            says = head.text if side == me else head.theirs\n            cards[f"{who}_head"] = {"name": head.name, "kind": "head", "key": head.key, "text": says,'),
('"head": {"key": head.key, "name": head.name, "text": head.text}','"head": {"key": head.key, "name": head.name, "text": says}'),
])
edit(G+'layout.ts',[
("hedge: { y: 284, h: 44 },","hedge: { y: 290, h: 40 },"),
("ears: { x: X(633), y: 318, w: 620, u: 0.56 }","ears: { x: X(633), y: 302, w: 660, u: 0.52 }"),
("bowl: { x: X(938), y: 244, w: 108 },","bowl: { x: X(938), y: 232, w: 104 },"),("bowl: { x: X(938), y: 227 } }","bowl: { x: X(938), y: 216 } }"),
("beam: [[X(556), 150], [X(716), 150], [X(806), 276], [X(552), 276]],","beam: [[X(556), 150], [X(716), 150], [X(800), 266], [X(552), 266]],"),
("couch: { x: X(210), y: 254, w: 306 }","couch: { x: X(210), y: 250, w: 306 }"),("couch: { x: X(363), y: 240 }","couch: { x: X(363), y: 236 }"),
])
edit(G+'Board.tsx',[("'Take a cat to the place it plays for'","'Take a cat to a place'")])
edit(G+'cats.css',[
("z-index: 1; pointer-events: none; opacity: var(--late-day);","z-index: 1; pointer-events: none; mix-blend-mode: multiply; opacity: calc(var(--late-day) * .9);"),
("linear-gradient(200deg, rgb(255 128 50 / .3), rgb(70 24 90 / .42) 75%)","linear-gradient(195deg, #ffd2a1, #e9b6c4 55%, #a99ad6)"),
])
